import { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { Upload, Save, Building2, Landmark } from 'lucide-react';

const montarUrlLogo = (caminho) => {
  if (!caminho) return null;
  if (caminho.startsWith('http') || caminho.startsWith('blob:')) return caminho;
  const caminhoLimpo = caminho.replace(/\\/g, '/').replace(/^\/+/, '');
  const baseUrl = (api.defaults.baseURL || 'http://localhost:3000').replace(/\/+$/, '');
  return `${baseUrl}/${caminhoLimpo}`;
};

export default function Configuracoes() {
  const fileInputRef = useRef(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });
  const [previewLogo, setPreviewLogo] = useState(null);

  const [dados, setDados] = useState({
    nome: '',
    cnpj: '',
    telefone: '',
    endereco: ''
  });

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const resposta = await api.get('/prefeitura');
        if (resposta.data) {
          setDados({
            nome: resposta.data.nome || '',
            cnpj: resposta.data.cnpj || '',
            telefone: resposta.data.telefone || '',
            endereco: resposta.data.endereco || ''
          });
          if (resposta.data.logotipo) {
            setPreviewLogo(montarUrlLogo(resposta.data.logotipo));
          }
        }
      } catch (erro) {
        console.error('Erro ao carregar configurações', erro);
      }
    };
    carregarDados();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDados(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) setPreviewLogo(URL.createObjectURL(file));
  };

  const salvarConfiguracoes = async (e) => {
    e.preventDefault();
    setSalvando(true);
    setMensagem({ tipo: '', texto: '' });

    try {
      const formData = new FormData();
      formData.append('nome', dados.nome);
      formData.append('cnpj', dados.cnpj);
      formData.append('telefone', dados.telefone);
      formData.append('endereco', dados.endereco);

      const file = fileInputRef.current.files[0];
      if (file) {
        formData.append('logotipo', file);
      }

      const resposta = await api.post('/prefeitura', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (resposta.data?.logotipo) {
        setPreviewLogo(`${montarUrlLogo(resposta.data.logotipo)}?t=${Date.now()}`);
      }

      setMensagem({ tipo: 'sucesso', texto: 'Configurações institucionais salvas com sucesso!' });
    } catch (err) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao salvar configurações.' });
    } finally {
      setSalvando(false);
    }
  };

  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', marginBottom: '24px' };
  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' };
  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', boxSizing: 'border-box', color: '#1e293b' };

  return (
    <div style={{ padding: '24px', boxSizing: 'border-box', width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Configurações Gerais</h2>
        <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Gerencie os dados institucionais da prefeitura.</p>
      </div>

      {mensagem.texto && (
        <div style={{ padding: '12px 16px', borderRadius: '6px', marginBottom: '20px', backgroundColor: mensagem.tipo === 'sucesso' ? '#dcfce7' : '#fee2e2', color: mensagem.tipo === 'sucesso' ? '#166534' : '#991b1b', fontWeight: '500' }}>
          {mensagem.texto}
        </div>
      )}

      <form onSubmit={salvarConfiguracoes}>
        <div style={cardStyle}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <Building2 size={20} color="#3b82f6" /> Dados da Instituição
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
            <div style={{ width: '88px', height: '88px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: '6px', boxSizing: 'border-box' }}>
              {previewLogo ? (
                <img
                  src={previewLogo}
                  alt="Brasão do Município"
                  onError={() => setPreviewLogo(null)}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <Landmark size={32} color="#94a3b8" />
              )}
            </div>
            <div>
              <input type="file" accept="image/png, image/jpeg" ref={fileInputRef} style={{ display: 'none' }} onChange={handleLogoUpload} />
              <button type="button" onClick={() => fileInputRef.current.click()} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#334155', fontSize: '14px', fontWeight: '500', cursor: 'pointer', marginBottom: '6px' }}>
                <Upload size={16} /> Atualizar Logotipo
              </button>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Formatos aceitos para o PDF: PNG ou JPG.</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div><label style={labelStyle}>Nome da Prefeitura</label><input type="text" name="nome" value={dados.nome} onChange={handleChange} style={inputStyle} /></div>
            <div><label style={labelStyle}>CNPJ</label><input type="text" name="cnpj" value={dados.cnpj} onChange={handleChange} style={inputStyle} /></div>
            <div><label style={labelStyle}>Telefone</label><input type="text" name="telefone" value={dados.telefone} onChange={handleChange} style={inputStyle} /></div>
          </div>
          <div><label style={labelStyle}>Endereço Completo</label><input type="text" name="endereco" value={dados.endereco} onChange={handleChange} style={inputStyle} /></div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={salvando} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>
            <Save size={18} /> Salvar Configurações
          </button>
        </div>
      </form>
    </div>
  );
}