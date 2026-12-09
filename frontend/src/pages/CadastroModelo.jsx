import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Plus } from 'lucide-react';

const textoParaHtmlQuill = (texto) => {
  if (!texto) return '';
  if (/<(p|div|br)\b[^>]*>/i.test(texto)) return texto;

  return texto
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(linha => (linha.trim() === '' ? '<p><br></p>' : `<p>${linha}</p>`))
    .join('');
};

const htmlParaTextoLimpo = (html) => {
  if (!html) return '';
  if (!/<[a-z][\s\S]*>/i.test(html)) return html;

  return html
    .replace(/<p>\s*<br\s*\/?>\s*<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\u00A0/g, ' ')
    .replace(/\n$/, '');
};

export default function CadastroModelo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const quillRef = useRef(null);

  const [nomemodelo, setNomeModelo] = useState('');
  const [setor, setSetor] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const variaveisDinamicas = [
    '{{tipo_certidao}}', '{{numero_doc}}', '{{numero_requerimento}}',
    '{{data_requerimento}}', '{{requerente_nome}}', '{{requerente_cpf}}',
    '{{municipio_nome}}', '{{municipio_uf}}', '{{municipio_cep}}',
    '{{data_emissao}}', '{{nome_prefeito}}', '{{nome_funcao}}',
    '{{nome_responsavel}}', '{{funcao_responsavel}}'
  ];

  const modulosQuill = {
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ align: [] }],
      [{ size: ['small', false, 'large', 'huge'] }]
    ]
  };

  useEffect(() => {
    if (id) {
      const carregarModelo = async () => {
        try {
          const resposta = await api.get('/modelos');
          const modeloEdit = resposta.data.find(m => m.id === parseInt(id));
          if (modeloEdit) {
            setNomeModelo(modeloEdit.nomemodelo || '');
            setSetor(modeloEdit.setor || '');
            setConteudo(textoParaHtmlQuill(modeloEdit.conteudo || ''));
          }
        } catch (err) {
          console.error(err);
          setErro('Erro ao carregar os dados do modelo.');
        }
      };
      carregarModelo();
    }
  }, [id]);

  const inserirVariavel = (variavel) => {
    if (!quillRef.current) return;

    const editor = quillRef.current.getEditor();
    const selecao = editor.getSelection();
    const posicao = selecao ? selecao.index : editor.getLength();

    editor.insertText(posicao, variavel);
    editor.setSelection(posicao + variavel.length);
  };

  const salvarModelo = async () => {
    const conteudoLimpo = htmlParaTextoLimpo(conteudo);

    if (!nomemodelo.trim() || !conteudoLimpo.trim()) {
      setErro('O título e o conteúdo são obrigatórios.');
      return;
    }

    setSalvando(true);
    setErro('');

    try {
      const payload = {
        nomemodelo: nomemodelo.trim(),
        setor: setor.trim() || null,
        conteudo: conteudoLimpo
      };

      if (id) {
        await api.put(`/modelos/${id}`, payload);
      } else {
        await api.post('/modelos', payload);
      }
      navigate('/modelos');
    } catch (err) {
      setErro('Erro ao salvar o modelo. Verifique a conexão.');
      setSalvando(false);
    }
  };

  const containerStyle = { display: 'flex', gap: '24px', alignItems: 'flex-start' };
  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', flex: 2 };
  const sidebarStyle = { backgroundColor: '#f8fafc', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0', flex: 1, maxHeight: '80vh', overflowY: 'auto' };

  const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' };
  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', boxSizing: 'border-box' };
  const variavelBtnStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '10px 12px', marginBottom: '8px', backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', color: '#334155', fontWeight: '500' };

  return (
    <div style={{ padding: '24px', boxSizing: 'border-box', width: '100%' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Editor de Modelos de Certidão</h2>
        <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Personalize o layout e inclua variáveis dinâmicas que serão preenchidas automaticamente pelo sistema.</p>
      </div>

      {erro && <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', marginBottom: '20px' }}>{erro}</div>}

      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={labelStyle}>Título do Modelo</label>
              <input
                type="text"
                placeholder="Ex: Certidão de Localização"
                value={nomemodelo}
                onChange={(e) => setNomeModelo(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Setor Responsável</label>
              <input
                type="text"
                placeholder="Ex: Secretaria de Obras e Viação"
                value={setor}
                onChange={(e) => setSetor(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ marginBottom: '50px' }}>
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={conteudo}
              onChange={setConteudo}
              modules={modulosQuill}
              placeholder="Digite o texto padrão da certidão aqui..."
              style={{ height: '400px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
            <button
              type="button"
              onClick={() => navigate('/modelos')}
              style={{ padding: '10px 16px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={salvarModelo}
              disabled={salvando}
              style={{ padding: '10px 16px', border: 'none', backgroundColor: '#2563eb', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', opacity: salvando ? 0.7 : 1 }}
            >
              {salvando ? 'Salvando...' : 'Salvar Modelo'}
            </button>
          </div>
        </div>

        <div style={sidebarStyle}>
          <h3 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '16px' }}>Variáveis Dinâmicas</h3>
          <p style={{ margin: '0 0 20px 0', color: '#64748b', fontSize: '13px', lineHeight: '1.5' }}>
            Clique em uma variável abaixo para inseri-la automaticamente na posição atual do cursor no editor.
          </p>

          <div>
            {variaveisDinamicas.map((variavel, idx) => (
              <button
                type="button"
                key={idx}
                style={variavelBtnStyle}
                onClick={() => inserirVariavel(variavel)}
                onMouseOver={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
              >
                <span style={{ fontFamily: 'monospace', color: '#0f172a' }}>{variavel}</span>
                <Plus size={16} color="#3b82f6" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}