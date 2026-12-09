import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { X, Save } from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';

export default function CadastroRequerente() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { notificar } = useNotificacao();
  const isEdicao = !!id;

  const [formData, setFormData] = useState({
    nome: '', cpf: '', dataNascimento: '', telefone: '', email: '', endereco: ''
  });

  const [docInvalido, setDocInvalido] = useState(false);
  const [carregando, setCarregando] = useState(isEdicao);

  const numerosDocumento = formData.cpf.replace(/\D/g, '');
  const isPessoaFisica = numerosDocumento.length <= 11;

  useEffect(() => {
    if (isEdicao) {
      const carregarRequerente = async () => {
        try {
          const res = await api.get(`/requerentes/${id}`);
          let dataFormatada = '';
          if (res.data.dataNascimento) {
            dataFormatada = res.data.dataNascimento.split('T')[0];
          }

          setFormData({
            nome: res.data.nome || '',
            cpf: res.data.cpf || '',
            dataNascimento: dataFormatada,
            telefone: res.data.telefone || '',
            email: res.data.email || '',
            endereco: res.data.endereco || ''
          });
        } catch (err) {
          notificar('Erro ao carregar dados do requerente.', 'erro');
        } finally {
          setCarregando(false);
        }
      };
      carregarRequerente();
    }
  }, [id, isEdicao, notificar]);

  const mascaraCpfCnpj = (valor) => {
    const v = valor.replace(/\D/g, '');
    if (v.length <= 11) {
      return v.replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
      return v.replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
        .substring(0, 18);
    }
  };

  const mascaraTelefone = (valor) => {
    let v = valor.replace(/\D/g, '');
    if (v.length <= 10) return v.replace(/^(\d{2})(\d)/g, '($1) $2').replace(/(\d{4})(\d{1,4})$/, '$1-$2').substring(0, 14);
    return v.replace(/^(\d{2})(\d)/g, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2').substring(0, 15);
  };

  const validarCPF = (cpf) => {
    const limpo = cpf.replace(/\D/g, '');
    if (limpo.length !== 11 || /^(\d)\1{10}$/.test(limpo)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(limpo.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(limpo.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(limpo.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(limpo.substring(10, 11));
  };

  const validarCNPJ = (cnpj) => {
    const limpo = cnpj.replace(/\D/g, '');
    if (limpo.length !== 14 || /^(\d)\1{13}$/.test(limpo)) return false;
    let tamanho = limpo.length - 2;
    let numeros = limpo.substring(0, tamanho);
    let digitos = limpo.substring(tamanho);
    let soma = 0;
    let pos = tamanho - 7;
    for (let i = tamanho; i >= 1; i--) {
      soma += numeros.charAt(tamanho - i) * pos--;
      if (pos < 2) pos = 9;
    }
    let resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
    if (resultado != digitos.charAt(0)) return false;
    tamanho = tamanho + 1;
    numeros = limpo.substring(0, tamanho);
    soma = 0;
    pos = tamanho - 7;
    for (let i = tamanho; i >= 1; i--) {
      soma += numeros.charAt(tamanho - i) * pos--;
      if (pos < 2) pos = 9;
    }
    resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
    return resultado == digitos.charAt(1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let valorFinal = value;

    if (name === 'cpf') {
      valorFinal = mascaraCpfCnpj(value);
      const digits = valorFinal.replace(/\D/g, '');
      if (digits.length === 11) setDocInvalido(!validarCPF(valorFinal));
      else if (digits.length === 14) setDocInvalido(!validarCNPJ(valorFinal));
      else setDocInvalido(false);
    }

    if (name === 'telefone') valorFinal = mascaraTelefone(value);
    setFormData({ ...formData, [name]: valorFinal });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const numsDoc = formData.cpf.replace(/\D/g, '');
    if (numsDoc.length <= 11 && !validarCPF(formData.cpf)) {
      setDocInvalido(true);
      notificar('CPF inválido.', 'erro');
      return;
    } else if (numsDoc.length > 11 && !validarCNPJ(formData.cpf)) {
      setDocInvalido(true);
      notificar('CNPJ inválido.', 'erro');
      return;
    }

    const payload = { ...formData };
    if (!isPessoaFisica) {
      payload.dataNascimento = null;
    } else if (payload.dataNascimento) {
      payload.dataNascimento = new Date(payload.dataNascimento).toISOString();
    } else {
      payload.dataNascimento = null;
    }

    try {
      if (isEdicao) {
        await api.put(`/requerentes/${id}`, payload);
        notificar('Requerente atualizado com sucesso!', 'sucesso');
      } else {
        await api.post('/requerentes', payload);
        notificar('Requerente cadastrado com sucesso!', 'sucesso');
      }
      navigate('/requerentes');
    } catch (err) {
      notificar(err.response?.data?.erro || `Erro ao ${isEdicao ? 'atualizar' : 'cadastrar'} requerente.`, 'erro');
    }
  };

  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '100%', maxWidth: '850px', margin: '0 auto', boxSizing: 'border-box' };
  const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '6px', display: 'block' };
  const inputStyle = { width: '100%', padding: '12px 14px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s', color: '#334155', boxSizing: 'border-box' };
  const btnStyle = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };

  if (carregando) return <p style={{ textAlign: 'center', marginTop: '50px', color: '#64748b' }}>Carregando dados...</p>;

  return (
    <div style={cardStyle}>
      <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>
        {isEdicao ? 'Editar Requerente' : 'Cadastrar Novo Requerente'}
      </h2>
      <p style={{ margin: '0 0 24px 0', color: '#64748b', fontSize: '14px' }}>
        O tipo de pessoa (Física ou Jurídica) é identificado automaticamente pelo documento.
      </p>
      <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '16px 0 24px 0' }} />

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>{isPessoaFisica ? 'Nome Completo' : 'Razão Social'}</label>
            <input type="text" name="nome" value={formData.nome} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>CPF / CNPJ</label>
            <input type="text" name="cpf" value={formData.cpf} onChange={handleChange} placeholder=" " required style={{ ...inputStyle, borderColor: docInvalido ? '#ef4444' : '#cbd5e1' }} />
            {docInvalido && <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '6px', display: 'block' }}>Número inválido</span>}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isPessoaFisica ? '1fr 1fr 1fr' : '1fr 1fr', gap: '24px', marginBottom: '20px' }}>
          {isPessoaFisica && (
            <div>
              <label style={labelStyle}>Data de Nascimento</label>
              <input type="date" name="dataNascimento" value={formData.dataNascimento} onChange={handleChange} style={inputStyle} />
            </div>
          )}
          <div>
            <label style={labelStyle}>Telefone</label>
            <input type="text" name="telefone" value={formData.telefone} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>E-mail</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <label style={labelStyle}>Endereço Completo</label>
          <input type="text" name="endereco" value={formData.endereco} onChange={handleChange} style={inputStyle} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
          <button type="button" onClick={() => navigate('/requerentes')} style={{ ...btnStyle, border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155' }}>
            <X size={16} /> Cancelar
          </button>
          <button type="submit" style={{ ...btnStyle, border: 'none', backgroundColor: '#1e293b', color: '#fff' }}>
            <Save size={16} /> Salvar
          </button>
        </div>
      </form>
    </div>
  );
}