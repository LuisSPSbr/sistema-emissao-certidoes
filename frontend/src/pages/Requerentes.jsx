import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, Plus, Edit, Trash2, RotateCcw, UserX } from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';
import { mascararDocumento } from '../utils/mascaraDocumento';

export default function Requerentes() {
  const { notificar, confirmar } = useNotificacao();
  const [requerentes, setRequerentes] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const carregarRequerentes = async () => {
      try {
        const resposta = await api.get('/requerentes');
        setRequerentes(resposta.data);
      } catch (erro) {
        console.error('Erro ao carregar requerentes:', erro);
        notificar('Erro ao carregar requerentes.', 'erro');
        setRequerentes([]);
      } finally {
        setCarregando(false);
      }
    };
    carregarRequerentes();
  }, [notificar]);

  const handleAlternarStatus = async (id, statusAtual) => {
    const novoStatus = !statusAtual;
    const acao = novoStatus ? 'reativar' : 'desativar';

    const ok = await confirmar({
      titulo: `${novoStatus ? 'Reativar' : 'Desativar'} requerente`,
      mensagem: `Tem certeza que deseja ${acao} este requerente?`,
      textoConfirmar: novoStatus ? 'Reativar' : 'Desativar',
      perigo: !novoStatus
    });

    if (!ok) return;

    try {
      await api.patch(`/requerentes/${id}/status`, { status: novoStatus });
      setRequerentes(requerentes.map(r =>
        r.id === id ? { ...r, status: novoStatus } : r
      ));
      notificar(`Requerente ${novoStatus ? 'reativado' : 'desativado'} com sucesso!`, 'sucesso');
    } catch (erro) {
      notificar(`Erro ao ${acao} requerente.`, 'erro');
    }
  };

  const handleExcluirDefinitivo = async (id) => {
    const ok = await confirmar({
      titulo: 'Excluir requerente definitivamente',
      mensagem: 'Tem certeza que deseja apagar definitivamente este requerente? Esta ação não pode ser desfeita.',
      textoConfirmar: 'Excluir definitivamente',
      perigo: true
    });

    if (!ok) return;

    try {
      await api.delete(`/requerentes/${id}`);
      setRequerentes(requerentes.filter(r => r.id !== id));
      notificar('Requerente excluído definitivamente.', 'sucesso');
    } catch (erro) {
      notificar(erro.response?.data?.erro || 'Erro ao excluir o requerente definitivamente.', 'erro');
    }
  };

  const requerentesFiltrados = requerentes.filter(req => {
    const termo = pesquisa.toLowerCase();
    const termoNumerico = pesquisa.replace(/\D/g, '');
    const nome = req.nome || '';
    const cpf = req.cpf || '';
    const cpfNumerico = cpf.replace(/\D/g, '');

    return (
      nome.toLowerCase().includes(termo) ||
      cpf.includes(termo) ||
      (termoNumerico.length > 0 && cpfNumerico.includes(termoNumerico))
    );
  });

  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box' };
  const inputContainer = { display: 'flex', alignItems: 'center', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 14px', flex: 1, maxWidth: '400px' };
  const inputStyle = { border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#334155', marginLeft: '8px' };
  const btnSolid = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', border: 'none', backgroundColor: '#1e293b', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
  const thStyle = { textAlign: 'left', padding: '16px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' };
  const tdStyle = { padding: '16px', borderBottom: '1px solid #e2e8f0', fontSize: '14px', color: '#1e293b' };

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Gerenciar Requerentes</h2>
        <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Consulta e gestão do cadastro de requerentes.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={inputContainer}>
          <Search size={18} color="#94a3b8" />
          <input
            type="text"
            placeholder="Buscar por nome ou CPF/CNPJ..."
            style={inputStyle}
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
          />
        </div>

        <button style={btnSolid} onClick={() => navigate('/requerentes/novo')}>
          <Plus size={16} /> Novo Requerente
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Nome</th>
              <th style={thStyle}>CPF/CNPJ</th>
              <th style={thStyle}>Telefone</th>
              <th style={thStyle}>E-mail</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Carregando dados...</td></tr>
            ) : requerentesFiltrados.length === 0 ? (
              <tr><td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Nenhum requerente encontrado.</td></tr>
            ) : (
              requerentesFiltrados.map((req) => (
                <tr key={req.id}>
                  <td style={{ ...tdStyle, fontWeight: '500' }}>{req.nome}</td>
                  <td style={tdStyle}>{mascararDocumento(req.cpf)}</td>
                  <td style={tdStyle}>{req.telefone || '-'}</td>
                  <td style={tdStyle}>{req.email || '-'}</td>
                  <td style={tdStyle}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: req.status ? '#dcfce7' : '#fee2e2', color: req.status ? '#166534' : '#991b1b', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: req.status ? '#22c55e' : '#ef4444' }}></span>
                      {req.status ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => navigate(`/requerentes/editar/${req.id}`)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }} title="Editar">
                        <Edit size={18} color="#64748b" />
                      </button>
                      <button onClick={() => handleAlternarStatus(req.id, req.status)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }} title={req.status ? 'Desativar' : 'Reativar'}>
                        {req.status ? <Trash2 size={18} color="#ef4444" /> : <RotateCcw size={18} color="#22c55e" />}
                      </button>

                      {!req.status && (
                        <button onClick={() => handleExcluirDefinitivo(req.id)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }} title="Excluir Definitivamente">
                          <UserX size={18} color="#7f1d1d" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}