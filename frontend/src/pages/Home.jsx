import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import BrasaoPrefeitura from '../components/BrasaoPrefeitura';
import {
  Shield, Lock, FileBadge, CheckCircle2, Info, LogIn,
  XCircle, AlertTriangle, Loader2, RotateCcw
} from 'lucide-react';

export default function Home() {
  const [codigo, setCodigo] = useState('');
  const [validando, setValidando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const navigate = useNavigate();

  const handleValidar = async (e) => {
    e.preventDefault();
    const codigoLimpo = codigo.trim().toUpperCase();
    if (!codigoLimpo) return;

    setValidando(true);
    setResultado(null);

    try {
      const resposta = await api.get(`/certidoes/validar/${encodeURIComponent(codigoLimpo)}`);
      setResultado({
        tipo: resposta.data.valido ? 'valido' : 'inativado',
        mensagem: resposta.data.mensagem,
        dados: resposta.data.dadosCertidao || null
      });
    } catch (erro) {
      if (erro.response?.status === 404) {
        setResultado({
          tipo: 'nao_encontrado',
          mensagem: erro.response?.data?.mensagem || 'Nenhuma certidão encontrada com este código de autenticidade.',
          dados: null
        });
      } else {
        setResultado({
          tipo: 'erro',
          mensagem: 'Não foi possível conectar ao servidor para validar o documento. Tente novamente.',
          dados: null
        });
      }
    } finally {
      setValidando(false);
    }
  };

  const limparBusca = () => {
    setCodigo('');
    setResultado(null);
  };

  const renderResultado = () => {
    if (!resultado) return null;

    const { tipo, mensagem, dados } = resultado;
    const statusDoc = dados?.dados?.status || 'Emitida';

    const estilos = {
      valido: {
        bg: '#f0fdf4',
        border: '#86efac',
        tituloCor: '#166534',
        titulo: statusDoc === 'Retificada' ? 'Certidão Autêntica (Retificada)' : 'Certidão Autêntica e Válida',
        icone: <CheckCircle2 size={26} color="#16a34a" />
      },
      inativado: {
        bg: '#fef2f2',
        border: '#fca5a5',
        tituloCor: '#991b1b',
        titulo: 'Certidão Inativada (Sem Validade)',
        icone: <AlertTriangle size={26} color="#dc2626" />
      },
      nao_encontrado: {
        bg: '#fef2f2',
        border: '#fca5a5',
        tituloCor: '#991b1b',
        titulo: 'Código Não Encontrado',
        icone: <XCircle size={26} color="#dc2626" />
      },
      erro: {
        bg: '#fffbeb',
        border: '#fcd34d',
        tituloCor: '#92400e',
        titulo: 'Erro na Consulta',
        icone: <AlertTriangle size={26} color="#d97706" />
      }
    };

    const config = estilos[tipo] || estilos.erro;

    return (
      <div style={{
        width: '100%',
        maxWidth: '700px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: `1px solid ${config.border}`,
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        overflow: 'hidden',
        marginBottom: '32px'
      }}>
        <div style={{
          backgroundColor: config.bg,
          padding: '18px 24px',
          borderBottom: `1px solid ${config.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {config.icone}
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: config.tituloCor }}>
                {config.titulo}
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#475569' }}>
                {mensagem}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={limparBusca}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: '#fff',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#334155',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <RotateCcw size={14} /> Nova consulta
          </button>
        </div>

        {dados && (
          <div style={{
            padding: '24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '18px'
          }}>
            <div>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Protocolo / Número
              </span>
              <span style={{ fontSize: '15px', fontWeight: '600', color: '#0f172a' }}>
                #{dados.numeroCertidao}
              </span>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Código de Autenticidade
              </span>
              <span style={{ fontSize: '15px', fontWeight: '600', color: '#0f172a', fontFamily: 'monospace' }}>
                {dados.codigo_autenticidade}
              </span>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Tipo de Certidão
              </span>
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>
                {dados.modelo?.nomemodelo || '—'}
              </span>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Requerente
              </span>
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>
                {dados.requerente?.nome || '—'}
              </span>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Data e Hora de Emissão
              </span>
              <span style={{ fontSize: '14px', color: '#1e293b' }}>
                {dados.dataEmissao ? new Date(dados.dataEmissao).toLocaleString('pt-BR') : '—'}
              </span>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Autoridade Assinante
              </span>
              <span style={{ fontSize: '14px', color: '#1e293b' }}>
                {dados.autoridade || '—'}
              </span>
            </div>

            {dados.prefeitura && (
              <div style={{ gridColumn: '1 / -1', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Órgão Emissor
                </span>
                <span style={{ fontSize: '14px', color: '#334155', fontWeight: '500' }}>
                  {dados.prefeitura.nome}{dados.prefeitura.cnpj ? ` — CNPJ: ${dados.prefeitura.cnpj}` : ''}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ backgroundColor: '#0f172a', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BrasaoPrefeitura tamanho={42} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '15px', color: '#0f172a', fontWeight: 'bold', letterSpacing: '1px' }}>PREFEITURA MUNICIPAL</h1>
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Portal de Serviços</span>
          </div>
        </div>

        <button
          onClick={() => navigate('/login')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', transition: 'all 0.2s' }}
        >
          <LogIn size={16} />
          Acesso Restrito
        </button>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: '600px', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#0f172a', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>
            Portal de Validação de Certidões
          </h2>
          <p style={{ fontSize: '16px', color: '#64748b', lineHeight: '1.6', margin: '0' }}>
            Verifique a autenticidade e a validade de um documento público inserindo o código de validação abaixo.
          </p>
        </div>

        <form
          onSubmit={handleValidar}
          style={{ width: '100%', maxWidth: '700px', backgroundColor: '#ffffff', padding: '8px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', display: 'flex', gap: '8px', marginBottom: '28px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', paddingLeft: '16px', color: '#94a3b8' }}>
            <FileBadge size={24} />
          </div>
          <input
            type="text"
            placeholder="Ex: ABCD-1234-WXYZ"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            style={{ flex: 1, padding: '16px', border: 'none', outline: 'none', fontSize: '18px', color: '#1e293b', backgroundColor: 'transparent', fontFamily: 'monospace' }}
          />
          <button
            type="submit"
            disabled={validando || !codigo.trim()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '0 32px',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: validando || !codigo.trim() ? 'not-allowed' : 'pointer',
              opacity: validando || !codigo.trim() ? 0.7 : 1,
              transition: 'background-color 0.2s'
            }}
          >
            {validando ? <><Loader2 size={18} /> Validando...</> : 'Validar Certidão'}
          </button>
        </form>

        {renderResultado()}

        <div style={{ display: 'flex', gap: '40px', marginBottom: '48px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '14px', fontWeight: '500' }}>
            <Lock size={18} color="#0f172a" /> Código Único de Autenticidade
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '14px', fontWeight: '500' }}>
            <FileBadge size={18} color="#0f172a" /> Validação em Tempo Real
          </div>
        </div>

        <div style={{ width: '100%', maxWidth: '700px', backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ backgroundColor: '#f0fdf4', padding: '10px', borderRadius: '50%', color: '#16a34a' }}>
            <Info size={24} />
          </div>
          <div>
            <h3 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '16px', fontWeight: '600' }}>Onde encontrar o código?</h3>
            <p style={{ margin: '0', color: '#64748b', fontSize: '14px', lineHeight: '1.5' }}>
              O código de validação está impresso no rodapé ou no cabeçalho do documento emitido por esta prefeitura.
            </p>
          </div>
        </div>
      </main>

      <footer style={{ backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '24px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <p style={{ margin: '0', color: '#94a3b8', fontSize: '13px' }}>
          © 2026 Prefeitura Municipal. Todos os direitos reservados.
        </p>
        <div style={{ display: 'flex', gap: '24px', fontSize: '13px' }}>
          <a href="#" style={{ color: '#64748b', textDecoration: 'none', fontWeight: '500' }}>Privacidade</a>
          <a href="#" style={{ color: '#64748b', textDecoration: 'none', fontWeight: '500' }}>Suporte Técnico</a>
        </div>
      </footer>
    </div>
  );
}