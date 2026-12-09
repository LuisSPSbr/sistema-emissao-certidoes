import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2, Pencil, FileText, Search } from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';

export default function Requerimentos() {
  const { notificar, confirmar } = useNotificacao();
  const [requerimentos, setRequerimentos] = useState([]);
  const [requerentes, setRequerentes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const [pesquisaRequerente, setPesquisaRequerente] = useState('');
  const [form, setForm] = useState({
    numero: '',
    requerenteId: '',
    descricao: '',
    dataCriacao: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setCarregando(true);
      const [resRequerimentos, resRequerentes] = await Promise.all([
        api.get('/requerimentos'),
        api.get('/requerentes')
      ]);
      setRequerimentos(resRequerimentos.data);
      setRequerentes(resRequerentes.data);
    } catch (err) {
      notificar('Erro ao carregar dados.', 'erro');
    } finally {
      setCarregando(false);
    }
  };

  const abrirModalNovo = () => {
    setEditandoId(null);
    setForm({
      numero: '',
      requerenteId: '',
      descricao: '',
      dataCriacao: new Date().toISOString().split('T')[0]
    });
    setPesquisaRequerente('');
    setModalAberto(true);
  };

  const abrirModalEditar = (req) => {
    setEditandoId(req.id);
    setForm({
      numero: req.numero || '',
      requerenteId: req.requerenteId || req.requerente?.id || '',
      descricao: req.descricao || '',
      dataCriacao: req.data_criacao
        ? new Date(req.data_criacao).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0]
    });
    setPesquisaRequerente(
      req.requerente ? `${req.requerente.cpf_cnpj} - ${req.requerente.nome}` : ''
    );
    setModalAberto(true);
  };

  const handlePesquisaRequerente = (e) => {
    const valor = e.target.value;
    setPesquisaRequerente(valor);

    const requerenteEncontrado = requerentes.find(
      r => `${r.cpf_cnpj} - ${r.nome}` === valor
    );

    setForm(prev => ({ ...prev, requerenteId: requerenteEncontrado ? requerenteEncontrado.id : '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const salvarRequerimento = async (e) => {
    e.preventDefault();
    if (!form.requerenteId) {
      notificar('Selecione um requerente válido na lista.', 'aviso');
      return;
    }

    try {
      if (editandoId) {
        await api.put(`/requerimentos/${editandoId}`, form);
        notificar('Requerimento atualizado com sucesso!', 'sucesso');
      } else {
        await api.post('/requerimentos', form);
        notificar('Requerimento cadastrado com sucesso!', 'sucesso');
      }
      setModalAberto(false);
      setEditandoId(null);
      carregarDados();
    } catch (err) {
      notificar(err.response?.data?.erro || 'Erro ao salvar o requerimento.', 'erro');
    }
  };

  const excluirRequerimento = async (id) => {
    const ok = await confirmar({
      titulo: 'Excluir requerimento',
      mensagem: 'Deseja realmente excluir este requerimento? Essa ação não pode ser desfeita.',
      textoConfirmar: 'Excluir',
      perigo: true
    });

    if (!ok) return;

    try {
      await api.delete(`/requerimentos/${id}`);
      notificar('Requerimento excluído com sucesso!', 'sucesso');
      carregarDados();
    } catch (err) {
      notificar(
        err.response?.data?.erro || 'Não é possível excluir um requerimento que já possui certidões emitidas.',
        'erro'
      );
    }
  };

  const thStyle = { padding: '16px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '13px', textTransform: 'uppercase' };
  const tdStyle = { padding: '16px', borderBottom: '1px solid #e2e8f0', color: '#1e293b', fontSize: '14px' };
  const inputStyle = { width: '100%', padding: '10px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', boxSizing: 'border-box' };

  return (
    <div style={{ padding: '24px', boxSizing: 'border-box', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Requerimentos / Protocolos</h2>
          <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Registre as solicitações iniciais para emissão de certidões.</p>
        </div>
        <button
          onClick={abrirModalNovo}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
        >
          <Plus size={18} /> Novo Requerimento
        </button>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f8fafc' }}>
            <tr>
              <th style={thStyle}>Número</th>
              <th style={thStyle}>Data</th>
              <th style={thStyle}>Requerente</th>
              <th style={thStyle}>Descritivo</th>
              <th style={thStyle}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '24px' }}>Carregando...</td></tr>
            ) : requerimentos.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>Nenhum requerimento cadastrado.</td></tr>
            ) : requerimentos.map(req => {
              const possuiCertidao = (req._count?.certidoes || 0) > 0;

              return (
                <tr key={req.id}>
                  <td style={{ ...tdStyle, fontWeight: '600', color: '#3b82f6' }}>{req.numero}</td>
                  <td style={tdStyle}>{new Date(req.data_criacao).toLocaleDateString('pt-BR')}</td>
                  <td style={tdStyle}>{req.requerente?.nome}</td>
                  <td style={{ ...tdStyle, color: '#64748b', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {req.descricao || 'Sem descrição'}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        onClick={() => abrirModalEditar(req)}
                        title="Editar requerimento"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', display: 'flex', padding: 0 }}
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => !possuiCertidao && excluirRequerimento(req.id)}
                        disabled={possuiCertidao}
                        title={possuiCertidao ? 'Não é possível excluir: já possui certidão emitida' : 'Excluir requerimento'}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: possuiCertidao ? 'not-allowed' : 'pointer',
                          color: possuiCertidao ? '#cbd5e1' : '#ef4444',
                          display: 'flex',
                          padding: 0
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalAberto && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '8px', width: '100%', maxWidth: '600px' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={20} color="#2563eb" /> {editandoId ? 'Editar Requerimento' : 'Cadastrar Requerimento'}
            </h3>

            <form onSubmit={salvarRequerimento}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Nº do Protocolo/Requerimento</label>
                  <input type="text" name="numero" value={form.numero} onChange={handleChange} required style={inputStyle} placeholder="Ex: 2026/001" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Data de Criação</label>
                  <input type="date" name="dataCriacao" value={form.dataCriacao} onChange={handleChange} required style={inputStyle} />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Requerente (Busque por Nome ou CPF/CNPJ)</label>
                <div style={{ position: 'relative' }}>
                  <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '14px', top: '12px' }} />
                  <input
                    list="lista-requerentes"
                    value={pesquisaRequerente}
                    onChange={handlePesquisaRequerente}
                    placeholder="Digite para pesquisar..."
                    style={{ ...inputStyle, paddingLeft: '40px' }}
                    required
                  />
                  <datalist id="lista-requerentes">
                    {requerentes.map(req => (
                      <option key={req.id} value={`${req.cpf_cnpj} - ${req.nome}`} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Descritivo / Assunto (Opcional)</label>
                <textarea
                  name="descricao"
                  value={form.descricao}
                  onChange={handleChange}
                  style={{ ...inputStyle, height: '100px', resize: 'vertical' }}
                  placeholder="Descreva brevemente o que foi solicitado neste requerimento..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setModalAberto(false)} style={{ padding: '10px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#fff', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 16px', borderRadius: '6px', border: 'none', backgroundColor: '#2563eb', color: '#fff', cursor: 'pointer', fontWeight: '600' }}>
                  {editandoId ? 'Salvar Alterações' : 'Salvar Requerimento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}