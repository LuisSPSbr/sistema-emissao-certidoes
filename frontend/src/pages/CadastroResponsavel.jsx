import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { Save, User, CreditCard, BadgeInfo, Mail } from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';

const cardStyle = { backgroundColor: '#fff', padding: '40px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', maxWidth: '900px', width: '100%', margin: '0 auto', boxSizing: 'border-box' };
const inputStyle = { width: '100%', padding: '12px 14px 12px 42px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', color: '#334155', boxSizing: 'border-box', outline: 'none' };
const labelStyle = { display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' };
const formGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' };

const InputComIcone = ({ icon: Icon, ...props }) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', display: 'flex' }}>
      <Icon size={18} />
    </div>
    <input {...props} style={inputStyle} />
  </div>
);

export default function CadastroResponsavel() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { notificar } = useNotificacao();
  const [salvando, setSalvando] = useState(false);

  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    tipo: 'Arquiteto(a) e Urbanista',
    registro: '',
    email: ''
  });

  useEffect(() => {
    if (id) {
      const buscarResponsavel = async () => {
        try {
          const resposta = await api.get(`/responsaveis/${id}`);
          setFormData({
            ...resposta.data,
            email: resposta.data.email || ''
          });
        } catch (erro) {
          notificar('Erro ao buscar dados do responsável.', 'erro');
          navigate('/responsaveis');
        }
      };
      buscarResponsavel();
    }
  }, [id, navigate, notificar]);

  const aplicarMascaraCPF = (valor) => {
    return valor
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'cpf' ? aplicarMascaraCPF(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSalvando(true);

    try {
      if (id) {
        await api.put(`/responsaveis/${id}`, formData);
        notificar('Responsável técnico atualizado com sucesso!', 'sucesso');
      } else {
        await api.post('/responsaveis', formData);
        notificar('Responsável técnico cadastrado com sucesso!', 'sucesso');
      }
      navigate('/responsaveis');
    } catch (erro) {
      console.error(erro);
      notificar(erro.response?.data?.erro || 'Erro ao salvar os dados.', 'erro');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '26px' }}>
          {id ? 'Editar Responsável Técnico' : 'Cadastrar Novo Responsável Técnico'}
        </h2>
        <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Preencha os dados do responsável técnico para prosseguir com o registro.</p>
        <div style={{ width: '48px', height: '3px', backgroundColor: '#0f172a', marginTop: '16px' }}></div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '8px', marginBottom: '32px' }}>
          <p style={{ margin: '0 0 16px 0', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            TIPO DE RESPONSÁVEL
          </p>
          <div style={{ display: 'flex', gap: '32px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#334155', cursor: 'pointer' }}>
              <input type="radio" name="tipo" value="Arquiteto(a) e Urbanista" checked={formData.tipo === 'Arquiteto(a) e Urbanista'} onChange={handleChange} style={{ cursor: 'pointer', accentColor: '#0f172a' }} />
              Arquiteto(a) e Urbanista
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#334155', cursor: 'pointer' }}>
              <input type="radio" name="tipo" value="Engenheiro(a) Civil" checked={formData.tipo === 'Engenheiro(a) Civil'} onChange={handleChange} style={{ cursor: 'pointer', accentColor: '#0f172a' }} />
              Engenheiro(a) Civil
            </label>
          </div>
        </div>

        <div style={formGrid}>
          <div>
            <label style={labelStyle}>Nome Completo</label>
            <InputComIcone icon={User} type="text" name="nome" value={formData.nome} onChange={handleChange} required placeholder="Ex: João da Silva" />
          </div>
          <div>
            <label style={labelStyle}>CPF</label>
            <InputComIcone icon={CreditCard} type="text" name="cpf" value={formData.cpf} onChange={handleChange} required placeholder="000.000.000-00" maxLength="14" />
          </div>
        </div>

        <div style={formGrid}>
          <div>
            <label style={labelStyle}>Número Registro</label>
            <InputComIcone icon={BadgeInfo} type="text" name="registro" value={formData.registro} onChange={handleChange} required placeholder="Registro CREA/CAU" />
          </div>
          <div>
            <label style={labelStyle}>E-mail</label>
            <InputComIcone icon={Mail} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="contato@exemplo.com" />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '48px' }}>
          <button type="button" onClick={() => navigate('/responsaveis')} style={{ padding: '12px 24px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>
            Cancelar
          </button>

          <button type="submit" disabled={salvando} style={{ padding: '12px 24px', border: 'none', backgroundColor: '#1e293b', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', opacity: salvando ? 0.7 : 1 }}>
            <Save size={18} /> {salvando ? 'Salvando...' : 'Salvar Cadastro'}
          </button>
        </div>
      </form>
    </div>
  );
}