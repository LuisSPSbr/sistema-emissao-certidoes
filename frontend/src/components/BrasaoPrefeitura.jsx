import { useState, useEffect } from 'react';
import api from '../services/api';
import { Shield } from 'lucide-react';

const montarUrlLogo = (caminho) => {
  if (!caminho) return null;
  if (caminho.startsWith('http') || caminho.startsWith('blob:')) return caminho;
  const caminhoLimpo = caminho.replace(/\\/g, '/').replace(/^\/+/, '');
  const baseUrl = (api.defaults.baseURL || 'http://localhost:3000').replace(/\/+$/, '');
  return `${baseUrl}/${caminhoLimpo}`;
};

export default function BrasaoPrefeitura({
  tamanho = 44,
  fundoEscuro = false,
  arredondado = '8px'
}) {
  const [logoUrl, setLogoUrl] = useState(null);
  const [erroImagem, setErroImagem] = useState(false);

  useEffect(() => {
    let ativo = true;

    const carregarLogo = async () => {
      try {
        const resposta = await api.get('/prefeitura');
        if (ativo && resposta.data?.logotipo) {
          setLogoUrl(montarUrlLogo(resposta.data.logotipo));
        }
      } catch {
        
      }
    };

    carregarLogo();
    return () => { ativo = false; };
  }, []);

  if (logoUrl && !erroImagem) {
    return (
      <div
        style={{
          width: `${tamanho}px`,
          height: `${tamanho}px`,
          borderRadius: arredondado,
          backgroundColor: fundoEscuro ? 'rgba(255, 255, 255, 0.95)' : '#ffffff',
          border: fundoEscuro ? 'none' : '1px solid #e2e8f0',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          flexShrink: 0,
          boxSizing: 'border-box'
        }}
      >
        <img
          src={logoUrl}
          alt="Brasão do Município"
          onError={() => setErroImagem(true)}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        width: `${tamanho}px`,
        height: `${tamanho}px`,
        borderRadius: arredondado,
        backgroundColor: fundoEscuro ? '#1e293b' : '#0f172a',
        border: fundoEscuro ? '1px solid rgba(148, 163, 184, 0.25)' : 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      <Shield color="#ffffff" size={Math.round(tamanho * 0.55)} />
    </div>
  );
}