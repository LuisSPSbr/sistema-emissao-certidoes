import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import BrasaoPrefeitura from '../components/BrasaoPrefeitura';

export default function Login() {
  const [credencial, setCredencial] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    if (!credencial || !senha) {
      setErro('Por favor, preencha o Login e a senha.');
      setCarregando(false);
      return;
    }

    try {
      const resposta = await api.post('/auth/login', {
        login: credencial,
        senha
      });

      localStorage.setItem('@PrefeituraBarao:token', resposta.data.token);
      localStorage.setItem('@PrefeituraBarao:usuario', JSON.stringify(resposta.data.usuario));

      navigate('/inicio');
    } catch (err) {
      setErro(err.response?.data?.erro || 'Credenciais inválidas. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif', backgroundColor: '#f8fafc' }}>

      <div style={{
        flex: 1,
        backgroundColor: '#0f172a',
        color: '#ffffff',
        padding: '60px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              marginBottom: '48px',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              color: '#cbd5e1',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
              e.currentTarget.style.color = '#cbd5e1';
            }}
          >
            <ArrowLeft size={16} />
            Voltar ao Portal
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
            <BrasaoPrefeitura tamanho={56} fundoEscuro={true} arredondado="10px" />
            <div>
              <h2 style={{ fontSize: '14px', letterSpacing: '2px', textTransform: 'uppercase', color: '#94a3b8', margin: '0 0 4px 0' }}>
                Prefeitura Municipal
              </h2>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Sistema Oficial</span>
            </div>
          </div>

          <h1 style={{ fontSize: '36px', fontWeight: 'bold', margin: '0 0 40px 0', lineHeight: '1.2' }}>
            Sistema Municipal<br />de Certidões
          </h1>
          <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>Portal de Serviços Oficiais</h3>
            <p style={{ margin: '0', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.5' }}>
              Acesso restrito a servidores autorizados.
            </p>
          </div>
        </div>
      </div>

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px',
        backgroundColor: '#ffffff'
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '28px' }}>Acesso ao Sistema</h2>
            <p style={{ margin: '0', color: '#64748b', fontSize: '15px' }}>Insira suas credenciais para continuar</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {erro && (
              <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', fontSize: '14px', textAlign: 'center' }}>
                {erro}
              </div>
            )}

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#334155' }}>
                Login
              </label>
              <input
                type="text"
                value={credencial}
                onChange={(e) => setCredencial(e.target.value)}
                placeholder="Digite seu Login"
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: '6px', border: '1px solid #cbd5e1',
                  fontSize: '15px', outline: 'none', boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: '#334155' }}>Senha</label>
                <a href="/esqueci-senha" style={{ fontSize: '13px', color: '#3b82f6', textDecoration: 'none', fontWeight: '500' }}>Esqueci minha senha</a>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={mostrarSenha ? 'text' : 'password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '12px 40px 12px 16px', borderRadius: '6px', border: '1px solid #cbd5e1',
                    fontSize: '15px', outline: 'none', boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '0', display: 'flex'
                  }}
                >
                  {mostrarSenha ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={carregando}
              style={{
                width: '100%', padding: '14px', backgroundColor: '#2563eb', color: '#ffffff',
                border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: '600',
                cursor: carregando ? 'not-allowed' : 'pointer', marginTop: '8px',
                opacity: carregando ? 0.7 : 1
              }}
            >
              {carregando ? 'Acessando...' : 'Entrar'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <span style={{ color: '#64748b', fontSize: '14px' }}>Não possui acesso? </span>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('/solicitar-cadastro'); }} style={{ color: '#2563eb', textDecoration: 'none', fontWeight: '600', fontSize: '14px' }}>
                Cadastre-se
              </a>
            </div>
          </form>

          <div style={{ marginTop: '60px', textAlign: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
            <p style={{ margin: '0 0 8px 0', color: '#94a3b8', fontSize: '12px' }}>
              © 2026 Prefeitura Municipal. Todos os direitos reservados.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '12px' }}>
              <a href="#" style={{ color: '#64748b', textDecoration: 'none' }}>Privacidade</a>
              <a href="#" style={{ color: '#64748b', textDecoration: 'none' }}>Suporte Técnico</a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}