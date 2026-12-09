import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import api from '../services/api';
import BrasaoPrefeitura from '../components/BrasaoPrefeitura';

export default function RedefinirSenha() {
  const [senha, setSenha] = useState('');
  const [repetirSenha, setRepetirSenha] = useState('');
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const handleSalvarSenha = async (e) => {
    e.preventDefault();
    setMensagem({ tipo: '', texto: '' });

    if (!token) {
      setMensagem({ tipo: 'erro', texto: 'Token de recuperação inválido ou ausente.' });
      return;
    }

    if (senha !== repetirSenha) {
      setMensagem({ tipo: 'erro', texto: 'As senhas não coincidem.' });
      return;
    }

    setCarregando(true);
    try {
      await api.post('/auth/redefinir-senha', { token, novaSenha: senha });
      setMensagem({ tipo: 'sucesso', texto: 'Senha atualizada com sucesso! Redirecionando para a tela de login...' });

      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (erro) {
      setMensagem({ tipo: 'erro', texto: erro.response?.data?.erro || 'Erro ao redefinir a senha. O link pode ter expirado.' });
    } finally {
      setCarregando(false);
    }
  };

  const inputStyle = { width: '100%', padding: '12px 14px 12px 40px', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#334155', boxSizing: 'border-box', outline: 'none', fontSize: '14px' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ backgroundColor: '#fff', padding: '40px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', width: '100%', maxWidth: '400px' }}>

          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <BrasaoPrefeitura tamanho={64} arredondado="12px" />
            </div>
            <h1 style={{ margin: '0 0 4px 0', fontSize: '18px', color: '#0f172a', fontWeight: 'bold' }}>PREFEITURA MUNICIPAL</h1>
            <h2 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#3b82f6', fontWeight: '600' }}>Sistema Municipal de Certidões</h2>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Portal de Serviços Oficiais<br />Acesso restrito a servidores autorizados</p>
          </div>

          <div style={{ marginBottom: '24px', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#0f172a' }}>Crie uma nova senha</h3>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Informe sua nova senha de acesso.</p>
          </div>

          {mensagem.texto && (
            <div style={{ padding: '12px', borderRadius: '6px', marginBottom: '20px', fontSize: '13px', backgroundColor: mensagem.tipo === 'sucesso' ? '#dcfce7' : '#fee2e2', color: mensagem.tipo === 'sucesso' ? '#166534' : '#991b1b', textAlign: 'center' }}>
              {mensagem.texto}
            </div>
          )}

          <form onSubmit={handleSalvarSenha}>
            <div style={{ marginBottom: '16px', position: 'relative' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '6px' }}>Senha</label>
              <Lock size={18} color="#94a3b8" style={{ position: 'absolute', left: '14px', top: '34px' }} />
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                placeholder="Informe sua nova senha"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: '24px', position: 'relative' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '6px' }}>Repetir senha</label>
              <Lock size={18} color="#94a3b8" style={{ position: 'absolute', left: '14px', top: '34px' }} />
              <input
                type="password"
                value={repetirSenha}
                onChange={(e) => setRepetirSenha(e.target.value)}
                required
                placeholder="Repita sua nova senha"
                style={inputStyle}
              />
            </div>

            <button type="submit" disabled={carregando} style={{ width: '100%', padding: '12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
              {carregando ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </form>
        </div>
      </div>

      <footer style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '12px', borderTop: '1px solid #e2e8f0' }}>
        <p style={{ margin: '0 0 4px 0' }}>© 2026 Prefeitura Municipal - Todos os direitos reservados</p>
        <p style={{ margin: 0 }}>Privacidade • Suporte Técnico</p>
      </footer>
    </div>
  );
}