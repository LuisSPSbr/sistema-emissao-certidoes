import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { X, Save } from 'lucide-react';

export default function EditarUsuario() {
  const navigate = useNavigate();
  const { id } = useParams(); 

  const [formData, setFormData] = useState({
    nome: '', cpf: '', telefone: '', email: '', matricula: '',
    cargo: '', setor: '', login: '', perfil: 'PADRAO',
    endereco: '', senha: '', confirmarSenha: ''
  });
  
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [cpfInvalido, setCpfInvalido] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregarUsuario = async () => {
      try {
        const res = await api.get(`/usuarios/${id}`);
        const user = res.data;
        
        setFormData({
          nome: user.servidor?.nome || '',
          cpf: user.servidor?.cpf || '',
          telefone: user.servidor?.telefone || '',
          email: user.servidor?.email || '',
          matricula: user.servidor?.matricula || '',
          cargo: user.servidor?.cargo || '',
          setor: user.servidor?.setor || '',
          login: user.login || '',
          perfil: user.perfil || 'PADRAO',
          endereco: user.servidor?.endereco || '',
          senha: '',
          confirmarSenha: ''
        });
      } catch (err) {
        setErro('Erro ao carregar os dados do usuário.');
      } finally {
        setCarregando(false);
      }
    };
    carregarUsuario();
  }, [id]);

  const mascaraCPF = (valor) => valor.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})/, '$1-$2').replace(/(-\d{2})\d+?$/, '$1');
  const mascaraTelefone = (valor) => {
    let v = valor.replace(/\D/g, '');
    if (v.length <= 10) return v.replace(/^(\d{2})(\d)/g, '($1) $2').replace(/(\d{4})(\d{1,4})$/, '$1-$2').substring(0, 14);
    return v.replace(/^(\d{2})(\d)/g, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2').substring(0, 15);
  };

  const validarCPF = (cpf) => {
    const limpo = cpf.replace(/\D/g, '');
    if (limpo.length !== 11 || /^(\d)\1{10}$/.test(limpo)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(limpo.substring(i-1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(limpo.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(limpo.substring(i-1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(limpo.substring(10, 11));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let valorFinal = value;
    if (name === 'cpf') {
      valorFinal = mascaraCPF(value);
      if (valorFinal.length === 14) setCpfInvalido(!validarCPF(valorFinal));
      else setCpfInvalido(false);
    }
    if (name === 'telefone') valorFinal = mascaraTelefone(value);
    setFormData({ ...formData, [name]: valorFinal });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagem(''); setErro('');

    if (!validarCPF(formData.cpf)) {
      setCpfInvalido(true);
      return setErro('CPF inválido.');
    }
    
    if (formData.senha && formData.senha !== formData.confirmarSenha) {
      return setErro('As senhas não coincidem.');
    }

    try {
      await api.put(`/usuarios/${id}`, formData);
      setMensagem('Usuário atualizado com sucesso!');
      setTimeout(() => navigate('/usuarios'), 1500);
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao atualizar o usuário.');
    }
  };

  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', maxWidth: '850px', margin: '0 auto', width: '100%', boxSizing: 'border-box' };
  const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '6px', display: 'block' };
  const inputStyle = { width: '100%', padding: '12px 14px', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#334155', boxSizing: 'border-box', outline: 'none', backgroundColor: '#fff', fontSize: '14px', transition: 'border-color 0.2s' };
  const btnOutline = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
  const btnSolid = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: 'none', backgroundColor: '#1e293b', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };

  if (carregando) return <p style={{ textAlign: 'center', marginTop: '50px', color: '#64748b' }}>Carregando dados do usuário...</p>;

  return (
    <div style={cardStyle}>
      <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Editar Usuário</h2>
      <p style={{ margin: '0 0 24px 0', color: '#64748b', fontSize: '14px' }}>Altere as informações necessárias e clique em salvar.</p>
      
      <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', marginBottom: '24px' }} />
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Nome Completo</label>
            <input type="text" name="nome" value={formData.nome} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>CPF</label>
            <input type="text" name="cpf" value={formData.cpf} onChange={handleChange} required style={{ ...inputStyle, borderColor: cpfInvalido ? '#ef4444' : '#cbd5e1' }} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Telefone</label>
            <input type="text" name="telefone" value={formData.telefone} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>E-mail</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required style={inputStyle} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Matrícula</label>
            <input type="text" name="matricula" value={formData.matricula} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Cargo</label>
            <input type="text" name="cargo" value={formData.cargo} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Setor</label>
            <input type="text" name="setor" value={formData.setor} onChange={handleChange} style={inputStyle} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Login de Acesso</label>
            <input type="text" name="login" value={formData.login} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Nível de Acesso</label>
            <select name="perfil" value={formData.perfil} onChange={handleChange} required style={inputStyle}>
              <option value="PADRAO">Usuário Padrão</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Endereço Completo</label>
          <input type="text" name="endereco" value={formData.endereco} onChange={handleChange} style={inputStyle} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
          <div>
            <label style={labelStyle}>Nova Senha <span style={{color: '#94a3b8', fontSize: '11px'}}>(Opcional)</span></label>
            <input type="password" name="senha" value={formData.senha} onChange={handleChange} placeholder="Deixe em branco para manter a atual" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Repetir Nova Senha</label>
            <input type="password" name="confirmarSenha" value={formData.confirmarSenha} onChange={handleChange} required={!!formData.senha} style={inputStyle} />
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '0 0 24px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
          <button type="button" onClick={() => navigate('/usuarios')} style={btnOutline}>
            <X size={16} /> Cancelar
          </button>
          
          <button type="submit" style={btnSolid}>
            <Save size={16} /> Salvar Alterações
          </button>
        </div>
      </form>

      {erro && <p style={{ color: '#ef4444', marginTop: '20px', fontWeight: '500', fontSize: '14px', textAlign: 'right' }}>{erro}</p>}
      {mensagem && <p style={{ color: '#22c55e', marginTop: '20px', fontWeight: '500', fontSize: '14px', textAlign: 'right' }}>{mensagem}</p>}
    </div>
  );
}