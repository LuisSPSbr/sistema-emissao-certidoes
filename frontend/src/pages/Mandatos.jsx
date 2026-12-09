import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Edit2, Trash2, CheckSquare, Square } from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';

export default function Mandatos() {
  const { notificar, confirmar } = useNotificacao();
  const [mandatos, setMandatos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [modalAberto, setModalAberto] = useState(false);

  const [form, setForm] = useState({
    id: null,
    nomePrefeito: '',
    dataInicioMandato: '',
    dataFimMandato: '',
    viceEmExercicio: false,
    nomeVice: '',
    dataInicioExercicio: '',
    dataFimExercicio: ''
  });

  useEffect(() => {
    carregarMandatos();
  }, []);

  const carregarMandatos = async () => {
    try {
      setCarregando(true);
      const resposta = await api.get('/mandatos');
      setMandatos(resposta.data);
    } catch (err) {
      setErro('Erro ao carregar o histórico de mandatos.');
    } finally {
      setCarregando(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const abrirModalNovo = () => {
    setForm({ id: null, nomePrefeito: '', dataInicioMandato: '', dataFimMandato: '', viceEmExercicio: false, nomeVice: '', dataInicioExercicio: '', dataFimExercicio: '' });
    setModalAberto(true);
  };

  const abrirModalEdicao = (mandato) => {
    const temExercicio = mandato.exercicios && mandato.exercicios.length > 0;
    const exercicio = temExercicio ? mandato.exercicios[mandato.exercicios.length - 1] : null;

    setForm({
      id: mandato.id,
      nomePrefeito: mandato.nomeAutoridade,
      dataInicioMandato: mandato.dataInicio.split('T')[0],
      dataFimMandato: mandato.dataFim ? mandato.dataFim.split('T')[0] : '',
      viceEmExercicio: temExercicio,
      nomeVice: exercicio ? exercicio.nomeAutoridade : '',
      dataInicioExercicio: exercicio && exercicio.dataInicio ? exercicio.dataInicio.split('T')[0] : '',
      dataFimExercicio: exercicio && exercicio.dataFim ? exercicio.dataFim.split('T')[0] : ''
    });
    setModalAberto(true);
  };

  const salvarMandato = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await api.put(`/mandatos/${form.id}`, form);
        notificar('Mandato atualizado com sucesso!', 'sucesso');
      } else {
        await api.post('/mandatos', form);
        notificar('Mandato cadastrado com sucesso!', 'sucesso');
      }
      setModalAberto(false);
      carregarMandatos();
    } catch (err) {
      notificar(err.response?.data?.erro || 'Erro ao salvar os dados do mandato.', 'erro');
    }
  };

  const excluirMandato = async (id) => {
    const ok = await confirmar({
      titulo: 'Excluir mandato',
      mensagem: 'Tem certeza que deseja excluir este mandato e todos os seus vínculos?',
      textoConfirmar: 'Excluir',
      perigo: true
    });

    if (!ok) return;

    try {
      await api.delete(`/mandatos/${id}`);
      notificar('Mandato excluído com sucesso!', 'sucesso');
      carregarMandatos();
    } catch (err) {
      notificar(err.response?.data?.erro || 'Erro ao excluir o mandato.', 'erro');
    }
  };

  const thStyle = { padding: '16px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '13px', textTransform: 'uppercase' };
  const tdStyle = { padding: '16px', borderBottom: '1px solid #e2e8f0', color: '#1e293b', fontSize: '14px' };
  const inputStyle = { width: '100%', padding: '10px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', boxSizing: 'border-box' };

  return (
    <div style={{ padding: '24px', boxSizing: 'border-box', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Gestão de Mandatos</h2>
          <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Cadastre e gerencie o histórico de prefeitos e substituições.</p>
        </div>
        <button onClick={abrirModalNovo} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
          <Plus size={18} /> Novo Mandato
        </button>
      </div>

      {erro && <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', marginBottom: '20px' }}>{erro}</div>}

      <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f8fafc' }}>
            <tr>
              <th style={thStyle}>Titular (Prefeito)</th>
              <th style={thStyle}>Período</th>
              <th style={thStyle}>Situação</th>
              <th style={thStyle}>Vice em Exercício?</th>
              <th style={thStyle}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '24px' }}>Carregando...</td></tr>
            ) : mandatos.map(mandato => (
              <tr key={mandato.id}>
                <td style={tdStyle}><strong>{mandato.nomeAutoridade}</strong></td>
                <td style={tdStyle}>{new Date(mandato.dataInicio).getFullYear()} - {mandato.dataFim ? new Date(mandato.dataFim).getFullYear() : 'Atual'}</td>
                <td style={tdStyle}>
                  <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', backgroundColor: mandato.status ? '#dcfce7' : '#f1f5f9', color: mandato.status ? '#166534' : '#64748b' }}>
                    {mandato.status ? 'ATIVO' : 'ENCERRADO'}
                  </span>
                </td>
                <td style={tdStyle}>
                  {mandato.exercicios?.length > 0 ? (
                    <span style={{ color: '#0369a1', fontSize: '13px', fontWeight: '500' }}>Sim ({mandato.exercicios[0].nomeAutoridade})</span>
                  ) : <span style={{ color: '#94a3b8' }}>Não</span>}
                </td>
                <td style={tdStyle}>
                  <button onClick={() => abrirModalEdicao(mandato)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', marginRight: '12px' }} title="Editar"><Edit2 size={18} /></button>
                  <button onClick={() => excluirMandato(mandato.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }} title="Excluir"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAberto && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '8px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', color: '#0f172a' }}>{form.id ? 'Editar Mandato' : 'Novo Mandato'}</h3>

            <form onSubmit={salvarMandato}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Nome do Prefeito Titular</label>
                  <input type="text" name="nomePrefeito" value={form.nomePrefeito} onChange={handleChange} required style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Data de Início</label>
                  <input type="date" name="dataInicioMandato" value={form.dataInicioMandato} onChange={handleChange} required style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Data de Término</label>
                  <input type="date" name="dataFimMandato" value={form.dataFimMandato} onChange={handleChange} style={inputStyle} />
                </div>
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', color: '#334155' }}>
                  <input type="checkbox" name="viceEmExercicio" checked={form.viceEmExercicio} onChange={handleChange} style={{ display: 'none' }} />
                  {form.viceEmExercicio ? <CheckSquare size={20} color="#2563eb" /> : <Square size={20} color="#94a3b8" />}
                  Vice-Prefeito em Exercício Temporário
                </label>

                {form.viceEmExercicio && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Nome do Vice</label>
                      <input type="text" name="nomeVice" value={form.nomeVice} onChange={handleChange} required style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Início da Substituição</label>
                      <input type="date" name="dataInicioExercicio" value={form.dataInicioExercicio} onChange={handleChange} required style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Término da Substituição</label>
                      <input type="date" name="dataFimExercicio" value={form.dataFimExercicio} onChange={handleChange} required style={inputStyle} />
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setModalAberto(false)} style={{ padding: '10px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#fff', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 16px', borderRadius: '6px', border: 'none', backgroundColor: '#2563eb', color: '#fff', cursor: 'pointer', fontWeight: '600' }}>Salvar Mandato</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}