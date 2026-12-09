import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import BrasaoPrefeitura from '../components/BrasaoPrefeitura';
import { useNotificacao } from '../contexts/NotificacaoContext';

export default function SolicitarCadastro() {
  const navigate = useNavigate();
  const { notificar } = useNotificacao();

  const [form, setForm] = useState({
    nome: '',
    cpf: '',
    telefone: '',
    email: '',
    matricula: '',
    setor: '',
    endereco: '',
    cargo: '',
    login: '',
    perfil: 'padrao',
    senha: '',
    confirmarSenha: ''
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    setErro('');

    if (form.senha !== form.confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setCarregando(true);

    try {
      const { confirmarSenha, ...dadosEnvio } = form;

      await api.post('/usuarios/solicitar', dadosEnvio);
      notificar('Solicitação enviada com sucesso! Aguarde a aprovação do gestor.', 'sucesso');
      navigate('/login');
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao solicitar cadastro. Verifique os dados.');
    } finally {
      setCarregando(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    color: '#334155'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#1e293b'
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fff', fontFamily: 'Inter, sans-serif' }}>

      <div style={{ width: '35%', backgroundColor: '#0f172a', padding: '48px 40px', color: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              marginBottom: '40px',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              color: '#cbd5e1',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={16} />
            Voltar ao Login
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
            <BrasaoPrefeitura tamanho={52} fundoEscuro={true} arredondado="10px" />
            <div>
              <h2 style={{ fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase', color: '#94a3b8', margin: '0 0 4px 0' }}>
                Prefeitura Municipal
              </h2>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Sistema Oficial</span>
            </div>
          </div>

          <h1 style={{ fontSize: '32px', fontWeight: 'bold', margin: '0 0 32px 0', lineHeight: '1.2' }}>
            Sistema Municipal<br />de Certidões
          </h1>
          <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600' }}>Portal de Serviços Oficiais</h3>
            <p style={{ margin: '0', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.5' }}>
              Acesso restrito a servidores autorizados.
            </p>
          </div>
        </div>
      </div>

      <div style={{ width: '65%', padding: '40px 48px', overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '24px', fontWeight: 'bold' }}>Solicitar Cadastro</h2>
          <p style={{ margin: '0 0 24px 0', color: '#64748b', fontSize: '14px' }}>Preencha os dados abaixo para prosseguir com o registro.</p>

          {erro && (
            <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', fontSize: '14px', marginBottom: '24px' }}>
              {erro}
            </div>
          )}

          <form onSubmit={handleSalvar} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Nome Completo</label>
              <input type="text" name="nome" value={form.nome} onChange={handleChange} required placeholder="Ex: João da Silva" style={inputStyle} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>CPF</label>
                <input type="text" name="cpf" value={form.cpf} onChange={handleChange} required placeholder="000.000.000-00" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Telefone</label>
                <input type="text" name="telefone" value={form.telefone} onChange={handleChange} placeholder="(00) 00000-0000" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>E-mail</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="contato@exemplo.com" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Matrícula</label>
                <input type="text" name="matricula" value={form.matricula} onChange={handleChange} required placeholder="0000" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Setor</label>
                <input type="text" name="setor" value={form.setor} onChange={handleChange} placeholder="Ex: Engenharia" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Cargo</label>
                <input type="text" name="cargo" value={form.cargo} onChange={handleChange} placeholder="Ex: Secretário" style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Endereço Completo</label>
              <input type="text" name="endereco" value={form.endereco} onChange={handleChange} placeholder="Rua, Número, Complemento, Bairro, Cidade - UF" style={inputStyle} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Nome de Usuário (Login)</label>
                <input type="text" name="login" value={form.login} onChange={handleChange} required placeholder="Ex: joao.silva" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Perfil de Acesso</label>
                <select name="perfil" value={form.perfil} onChange={handleChange} style={inputStyle}>
                  <option value="padrao">Padrão</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Senha</label>
                <div style={{ position: 'relative' }}>
                  <input type={mostrarSenha ? 'text' : 'password'} name="senha" value={form.senha} onChange={handleChange} required placeholder="••••••••" style={inputStyle} />
                  <button type="button" onClick={() => setMostrarSenha(!mostrarSenha)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                    {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Repetir Senha</label>
                <div style={{ position: 'relative' }}>
                  <input type={mostrarConfirmar ? 'text' : 'password'} name="confirmarSenha" value={form.confirmarSenha} onChange={handleChange} required placeholder="••••••••" style={inputStyle} />
                  <button type="button" onClick={() => setMostrarConfirmar(!mostrarConfirmar)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                    {mostrarConfirmar ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
              <button type="button" onClick={() => navigate('/login')} style={{ padding: '12px 24px', backgroundColor: '#fff', color: '#64748b', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                Cancelar
              </button>
              <button type="submit" disabled={carregando} style={{ padding: '12px 24px', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: carregando ? 'not-allowed' : 'pointer' }}>
                {carregando ? 'Salvando...' : 'Salvar Cadastro'}
              </button>
            </div>
          </form>
        </div>

        <div style={{ marginTop: '40px', borderTop: '1px solid #e2e8f0', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ margin: '0', color: '#94a3b8', fontSize: '12px' }}>© 2026 Prefeitura Municipal. Todos os direitos reservados.</p>
          <div style={{ display: 'flex', gap: '16px', fontSize: '12px' }}>
            <a href="#" style={{ color: '#64748b', textDecoration: 'none' }}>Privacidade</a>
            <a href="#" style={{ color: '#64748b', textDecoration: 'none' }}>Suporte Técnico</a>
          </div>
        </div>
      </div>
    </div>
  );
}