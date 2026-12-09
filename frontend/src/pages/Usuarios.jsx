import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, Plus, Edit, Trash2, RotateCcw, UserX } from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';
import { mascararDocumento } from '../utils/mascaraDocumento';

export default function Usuarios() {
  const { notificar, confirmar } = useNotificacao();
  const [usuarios, setUsuarios] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 10;
  const navigate = useNavigate();

  useEffect(() => {
    const carregarUsuarios = async () => {
      try {
        const resposta = await api.get('/usuarios');
        setUsuarios(resposta.data);
      } catch (erro) {
        console.error('Erro ao carregar usuários:', erro);
        notificar('Erro ao carregar usuários.', 'erro');
        setUsuarios([]);
      } finally {
        setCarregando(false);
      }
    };
    carregarUsuarios();
  }, [notificar]);

  useEffect(() => {
    setPaginaAtual(1);
  }, [pesquisa]);

  const handleAlternarStatus = async (id, statusAtual) => {
    const novoStatus = !statusAtual;
    const acao = novoStatus ? 'reativar' : 'desativar';

    const ok = await confirmar({
      titulo: `${novoStatus ? 'Reativar' : 'Desativar'} usuário`,
      mensagem: `Tem certeza que deseja ${acao} este usuário?`,
      textoConfirmar: novoStatus ? 'Reativar' : 'Desativar',
      perigo: !novoStatus
    });

    if (!ok) return;

    try {
      await api.patch(`/usuarios/${id}/status`, { status: novoStatus });
      setUsuarios(usuarios.map(u =>
        u.id === id ? { ...u, status: novoStatus } : u
      ));
      notificar(`Usuário ${novoStatus ? 'reativado' : 'desativado'} com sucesso!`, 'sucesso');
    } catch (erro) {
      notificar(`Erro ao ${acao} usuário.`, 'erro');
    }
  };

  const handleExcluirDefinitivo = async (id) => {
    const ok = await confirmar({
      titulo: 'Excluir usuário definitivamente',
      mensagem: 'Tem certeza que deseja apagar definitivamente este usuário? Esta ação removerá também o registro do Servidor associado e não pode ser desfeita.',
      textoConfirmar: 'Excluir definitivamente',
      perigo: true
    });

    if (!ok) return;

    try {
      await api.delete(`/usuarios/${id}`);
      setUsuarios(usuarios.filter(u => u.id !== id));
      notificar('Usuário excluído definitivamente.', 'sucesso');
    } catch (erro) {
      notificar(erro.response?.data?.erro || 'Erro ao excluir o usuário definitivamente.', 'erro');
    }
  };

  const usuariosFiltrados = usuarios.filter(user => {
    const termo = pesquisa.toLowerCase();
    const termoNumerico = pesquisa.replace(/\D/g, '');
    const nome = user.nome || user.servidor?.nome || '';
    const cpf = user.cpf || user.servidor?.cpf || '';
    const cpfNumerico = cpf.replace(/\D/g, '');
    const matricula = user.matricula || user.servidor?.matricula || '';

    return (
      nome.toLowerCase().includes(termo) ||
      cpf.includes(termo) ||
      (termoNumerico.length > 0 && cpfNumerico.includes(termoNumerico)) ||
      String(matricula).includes(termo)
    );
  });

  const totalPaginas = Math.max(1, Math.ceil(usuariosFiltrados.length / itensPorPagina));
  const indiceInicio = (paginaAtual - 1) * itensPorPagina;
  const usuariosPaginados = usuariosFiltrados.slice(indiceInicio, indiceInicio + itensPorPagina);

  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box' };
  const inputContainer = { display: 'flex', alignItems: 'center', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 14px', flex: 1, maxWidth: '400px' };
  const inputStyle = { border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#334155', marginLeft: '8px' };
  const btnSolid = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', border: 'none', backgroundColor: '#1e293b', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
  const btnPaginacao = { padding: '6px 12px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };

  const thStyle = { textAlign: 'left', padding: '16px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' };
  const tdStyle = { padding: '16px', borderBottom: '1px solid #e2e8f0', fontSize: '14px', color: '#1e293b' };

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Gerenciar Usuários</h2>
        <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Gestão e cadastro de usuários no sistema.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={inputContainer}>
          <Search size={18} color="#94a3b8" />
          <input
            type="text"
            placeholder="Buscar por nome, CPF ou matrícula..."
            style={inputStyle}
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
          />
        </div>

        <button style={btnSolid} onClick={() => navigate('/usuarios/novo')}>
          <Plus size={16} /> Novo Usuário
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Nome</th>
              <th style={thStyle}>CPF</th>
              <th style={thStyle}>Matrícula</th>
              <th style={thStyle}>Setor</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Carregando dados...</td></tr>
            ) : usuariosFiltrados.length === 0 ? (
              <tr><td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Nenhum usuário encontrado.</td></tr>
            ) : (
              usuariosPaginados.map((user) => (
                <tr key={user.id}>
                  <td style={{ ...tdStyle, fontWeight: '500' }}>{user.nome || user.servidor?.nome}</td>
                  <td style={tdStyle}>{mascararDocumento(user.cpf || user.servidor?.cpf)}</td>
                  <td style={tdStyle}>{user.matricula || user.servidor?.matricula}</td>
                  <td style={tdStyle}>{user.setor || user.servidor?.setor}</td>
                  <td style={tdStyle}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '6px',
                      backgroundColor: user.status ? '#dcfce7' : '#fee2e2',
                      color: user.status ? '#166534' : '#991b1b',
                      padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600'
                    }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: user.status ? '#22c55e' : '#ef4444' }}></span>
                      {user.status ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => navigate(`/usuarios/editar/${user.id}`)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }} title="Editar">
                        <Edit size={18} color="#64748b" />
                      </button>
                      <button onClick={() => handleAlternarStatus(user.id, user.status)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }} title={user.status ? 'Desativar' : 'Reativar'}>
                        {user.status ? <Trash2 size={18} color="#ef4444" /> : <RotateCcw size={18} color="#22c55e" />}
                      </button>

                      {!user.status && (
                        <button onClick={() => handleExcluirDefinitivo(user.id)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }} title="Excluir Definitivamente">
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

      {!carregando && usuariosFiltrados.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>
            Mostrando {indiceInicio + 1} a {Math.min(indiceInicio + itensPorPagina, usuariosFiltrados.length)} de {usuariosFiltrados.length} resultados
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setPaginaAtual(p => Math.max(1, p - 1))}
              disabled={paginaAtual === 1}
              style={{ ...btnPaginacao, opacity: paginaAtual === 1 ? 0.5 : 1, cursor: paginaAtual === 1 ? 'not-allowed' : 'pointer' }}
            >
              Anterior
            </button>
            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                onClick={() => setPaginaAtual(num)}
                style={{
                  ...btnPaginacao,
                  backgroundColor: paginaAtual === num ? '#1e293b' : '#fff',
                  borderColor: paginaAtual === num ? '#1e293b' : '#cbd5e1',
                  color: paginaAtual === num ? '#fff' : '#334155'
                }}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => setPaginaAtual(p => Math.min(totalPaginas, p + 1))}
              disabled={paginaAtual === totalPaginas}
              style={{ ...btnPaginacao, opacity: paginaAtual === totalPaginas ? 0.5 : 1, cursor: paginaAtual === totalPaginas ? 'not-allowed' : 'pointer' }}
            >
              Próximo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}