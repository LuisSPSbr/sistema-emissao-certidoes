import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { X, Eye, FileText, Info } from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';
import BrasaoPrefeitura from '../components/BrasaoPrefeitura';

export default function EmissaoCertidao() {
  const { notificar } = useNotificacao();
  const [modelos, setModelos] = useState([]);
  const [requerimentos, setRequerimentos] = useState([]);
  const [contextoEmissao, setContextoEmissao] = useState(null);

  const [formData, setFormData] = useState({ modeloId: '', requerimentoId: '', responsavelId: 1 });
  const [requerimentoAtivo, setRequerimentoAtivo] = useState(null);

  const [pesquisaRequerimento, setPesquisaRequerimento] = useState('');
  const [tipoNumeracao, setTipoNumeracao] = useState('sequencial');
  const [numeroManual, setNumeroManual] = useState('');

  const [camposDinamicos, setCamposDinamicos] = useState([]);
  const [valoresDinamicos, setValoresDinamicos] = useState({});

  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(true);

  const [urlPrevia, setUrlPrevia] = useState(null);
  const [carregandoPrevia, setCarregandoPrevia] = useState(false);

  const navigate = useNavigate();

  const tagsAutomaticas = [
    'tipo_certidao', 'numero_doc', 'requerente_nome', 'requerente_cpf',
    'municipio_nome', 'municipio_uf', 'municipio_cep', 'data_emissao',
    'nome_prefeito', 'nome_funcao', 'data_requerimento', 'numero_requerimento',
    'nome_responsavel', 'funcao_responsavel'
  ];

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const [resModelos, resRequerimentos, resContexto] = await Promise.all([
          api.get('/modelos?ativos=true'),
          api.get('/requerimentos'),
          api.get('/certidoes/contexto-emissao')
        ]);

        setModelos(resModelos.data.filter(m => m.status));
        setRequerimentos(resRequerimentos.data);
        setContextoEmissao(resContexto.data);
      } catch (erro) {
        const msg = 'Erro ao carregar dados base. Verifique o servidor.';
        setMensagem(msg);
        notificar(msg, 'erro');
      } finally {
        setCarregando(false);
      }
    };
    carregarDados();
  }, [notificar]);

  const handlePesquisaRequerimento = (e) => {
    const valor = e.target.value;
    setPesquisaRequerimento(valor);

    const reqEncontrado = requerimentos.find(
      r => `Nº ${r.numero} - ${r.requerente?.nome}` === valor
    );

    if (reqEncontrado) {
      setFormData({ ...formData, requerimentoId: reqEncontrado.id });
      setRequerimentoAtivo(reqEncontrado);
    } else {
      setFormData({ ...formData, requerimentoId: '' });
      setRequerimentoAtivo(null);
    }
  };

  const handleModeloChange = (e) => {
    const idSelecionado = e.target.value;
    setFormData({ ...formData, modeloId: idSelecionado });

    if (!idSelecionado) {
      setCamposDinamicos([]);
      setValoresDinamicos({});
      return;
    }

    const modelo = modelos.find(m => m.id === parseInt(idSelecionado));
    const textoDoModelo = modelo?.textoBase || modelo?.textobase || modelo?.texto || modelo?.conteudo;

    if (textoDoModelo) {
      const regex = /\{\{(.*?)\}\}/g;
      const matches = [...textoDoModelo.matchAll(regex)].map(m => m[1].trim());
      const tagsAvulsas = matches.filter(tag => !tagsAutomaticas.includes(tag));
      const tagsUnicas = [...new Set(tagsAvulsas)];

      setCamposDinamicos(tagsUnicas);
      const valoresIniciais = {};
      tagsUnicas.forEach(tag => valoresIniciais[tag] = '');
      setValoresDinamicos(valoresIniciais);
    }
  };

  const handleGerarPrevia = async () => {
    setMensagem('');
    if (!formData.requerimentoId || !formData.modeloId) {
      const msg = 'Selecione um requerimento e um modelo para visualizar a prévia.';
      setMensagem(msg);
      notificar(msg, 'aviso');
      return;
    }

    setCarregandoPrevia(true);
    try {
      const userObj = localStorage.getItem('@PrefeituraBarao:usuario');
      const usuarioLogado = userObj ? JSON.parse(userObj) : null;

      const payload = {
        modeloId: parseInt(formData.modeloId),
        requerimentoId: parseInt(formData.requerimentoId),
        usuarioId: usuarioLogado ? usuarioLogado.id : 1,
        responsavelId: formData.responsavelId,
        tipoNumeracao,
        numeroCertidao: tipoNumeracao === 'manual' ? numeroManual : (tipoNumeracao === 'requerimento' ? requerimentoAtivo?.numero : null),
        dadosEspecificos: valoresDinamicos
      };

      const resposta = await api.post('/certidoes/previa/pdf', payload, {
        responseType: 'blob'
      });

      const pdfBlob = new Blob([resposta.data], { type: 'application/pdf' });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      setUrlPrevia(pdfUrl);
    } catch (erro) {
      const msg = 'Erro ao gerar a prévia do PDF. Verifique os campos.';
      setMensagem(msg);
      notificar(msg, 'erro');
    } finally {
      setCarregandoPrevia(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagem('');

    if (!formData.requerimentoId) {
      const msg = 'Selecione um requerimento válido da lista.';
      setMensagem(msg);
      notificar(msg, 'aviso');
      return;
    }

    try {
      const userObj = localStorage.getItem('@PrefeituraBarao:usuario');
      const usuarioLogado = userObj ? JSON.parse(userObj) : null;
      const usuarioId = usuarioLogado ? usuarioLogado.id : 1;

      const payload = {
        modeloId: parseInt(formData.modeloId),
        requerimentoId: parseInt(formData.requerimentoId),
        usuarioId: usuarioId,
        responsavelId: formData.responsavelId,
        tipoNumeracao,
        numeroCertidao: tipoNumeracao === 'manual' ? numeroManual : (tipoNumeracao === 'requerimento' ? requerimentoAtivo?.numero : null),
        dadosEspecificos: valoresDinamicos
      };

      const respostaEmissao = await api.post('/certidoes', payload);
      const certidaoEmitida = respostaEmissao.data;

      const respostaPdf = await api.get(`/certidoes/${certidaoEmitida.id}/pdf`, {
        responseType: 'blob'
      });

      const pdfBlob = new Blob([respostaPdf.data], { type: 'application/pdf' });
      const urlBlob = window.URL.createObjectURL(pdfBlob);
      const linkDownload = document.createElement('a');
      linkDownload.href = urlBlob;

      const nomeFicheiroLimpo = certidaoEmitida.numeroCertidao ? certidaoEmitida.numeroCertidao.replace(/[^a-zA-Z0-9]/g, '_') : certidaoEmitida.id;
      linkDownload.setAttribute('download', `certidao_${nomeFicheiroLimpo}.pdf`);

      document.body.appendChild(linkDownload);
      linkDownload.click();

      linkDownload.parentNode.removeChild(linkDownload);
      window.URL.revokeObjectURL(urlBlob);

      notificar('Certidão emitida e baixada com sucesso!', 'sucesso');
      navigate('/inicio');
    } catch (erro) {
      const msg = erro.response?.data?.erro || 'Erro ao emitir a certidão ou ao baixar o PDF.';
      setMensagem(msg);
      notificar(msg, 'erro');
    }
  };

  if (carregando) return <p style={{ textAlign: 'center', marginTop: '50px', color: '#64748b' }}>Carregando sistema...</p>;

  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', maxWidth: '850px', margin: '0 auto' };
  const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '6px', display: 'block' };
  const inputStyle = { width: '100%', padding: '12px 14px', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#334155', boxSizing: 'border-box', outline: 'none', backgroundColor: '#fff', fontSize: '14px' };
  const disabledInputStyle = { ...inputStyle, backgroundColor: '#f1f5f9', color: '#64748b', cursor: 'not-allowed' };

  const btnOutline = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
  const btnSolid = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: 'none', backgroundColor: '#1e293b', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };

  const isVice = contextoEmissao?.assinante?.cargo === 'Vice-Prefeito';

  return (
    <div style={cardStyle}>
      <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Emitir Nova Certidão</h2>
      <p style={{ margin: '0 0 24px 0', color: '#64748b', fontSize: '14px' }}>Preencha os dados abaixo para gerar um novo documento certificado.</p>

      {contextoEmissao && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc', padding: '16px 20px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <BrasaoPrefeitura tamanho={56} />
            <div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '15px', color: '#0f172a', fontWeight: '600' }}>{contextoEmissao.prefeitura.nome}</h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>CNPJ: {contextoEmissao.prefeitura.cnpj}</p>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0 0 6px 0', fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Autoridade Assinante</p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', backgroundColor: isVice ? '#fef08a' : '#dcfce7', color: isVice ? '#854d0e' : '#166534', borderRadius: '6px', fontSize: '13px', fontWeight: '600' }}>
              {isVice && <Info size={14} />}
              {contextoEmissao.assinante.nome} ({contextoEmissao.assinante.cargo})
            </div>
          </div>
        </div>
      )}

      <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', marginBottom: '24px' }} />

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
          <div>
            <label style={labelStyle}>Requerimento / Protocolo</label>
            <input
              list="lista-requerimentos"
              value={pesquisaRequerimento}
              onChange={handlePesquisaRequerimento}
              placeholder="Digite o número ou nome para buscar..."
              style={inputStyle}
              required
            />
            <datalist id="lista-requerimentos">
              {requerimentos.map(req => (
                <option key={req.id} value={`Nº ${req.numero} - ${req.requerente?.nome}`} />
              ))}
            </datalist>
          </div>

          <div>
            <label style={labelStyle}>Modelo de Certidão</label>
            <select value={formData.modeloId} onChange={handleModeloChange} required style={inputStyle}>
              <option value="">Selecione o modelo...</option>
              {modelos.map(modelo => (
                <option key={modelo.id} value={modelo.id}>
                  {modelo.nomemodelo}{modelo.setor ? ` — ${modelo.setor}` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
          <div>
            <label style={labelStyle}>Data do Requerimento</label>
            <input
              type="text"
              value={requerimentoAtivo ? new Date(requerimentoAtivo.data_criacao).toLocaleDateString('pt-BR') : ''}
              readOnly
              placeholder="Aguardando seleção..."
              style={disabledInputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Numeração da Certidão</label>
            <select
              value={tipoNumeracao}
              onChange={(e) => setTipoNumeracao(e.target.value)}
              style={{ ...inputStyle, marginBottom: tipoNumeracao === 'manual' ? '12px' : '0' }}
            >
              <option value="sequencial">Sequencial Automático (Ex: 1, 2, 3...)</option>
              <option value="requerimento">Mesmo Número do Requerimento</option>
              <option value="manual">Digitar Número Manualmente</option>
            </select>

            {tipoNumeracao === 'manual' && (
              <input
                type="text"
                placeholder="Ex: 2026-00123"
                value={numeroManual}
                onChange={(e) => setNumeroManual(e.target.value)}
                required
                style={inputStyle}
              />
            )}
            {tipoNumeracao === 'requerimento' && (
              <input
                type="text"
                value={requerimentoAtivo ? requerimentoAtivo.numero : ''}
                readOnly
                placeholder="Aguardando seleção do requerimento..."
                style={{ ...disabledInputStyle, marginTop: '12px' }}
              />
            )}
          </div>
        </div>

        {camposDinamicos.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '24px' }}>
            {camposDinamicos.map(tag => (
              <div key={tag}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={labelStyle}>{tag.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</label>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>Obrigatório</span>
                </div>
                <input
                  type="text"
                  required
                  style={inputStyle}
                  value={valoresDinamicos[tag] || ''}
                  onChange={(e) => setValoresDinamicos({ ...valoresDinamicos, [tag]: e.target.value })}
                  placeholder={`Informe os detalhes para ${tag.replace(/_/g, ' ')}...`}
                />
              </div>
            ))}
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '8px 0 24px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
          <button type="button" onClick={() => navigate('/inicio')} style={btnOutline}>
            <X size={16} /> CANCELAR
          </button>

          <button
            type="button"
            style={{ ...btnOutline, opacity: carregandoPrevia ? 0.7 : 1 }}
            onClick={handleGerarPrevia}
            disabled={carregandoPrevia}
          >
            <Eye size={16} /> {carregandoPrevia ? 'GERANDO...' : 'GERAR PRÉVIA'}
          </button>

          <button type="submit" style={btnSolid}>
            <FileText size={16} /> GERAR CERTIDÃO
          </button>
        </div>
      </form>

      {mensagem && <p style={{ color: '#ef4444', marginTop: '20px', fontWeight: '500', fontSize: '14px', textAlign: 'right' }}>{mensagem}</p>}

      {urlPrevia && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }}>
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', width: '100%', maxWidth: '900px', height: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc' }}>
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={20} color="#3b82f6" /> Pré-visualização da Certidão
              </h3>
              <button onClick={() => setUrlPrevia(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center' }}>
                <X size={24} />
              </button>
            </div>

            <div style={{ flex: 1, padding: 0, backgroundColor: '#e2e8f0' }}>
              <iframe src={urlPrevia} style={{ width: '100%', height: '100%', border: 'none' }} title="Prévia PDF" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}