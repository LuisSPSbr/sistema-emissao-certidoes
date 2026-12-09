import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Users, FileSignature, Plus, Eye, ArrowRight, FileDown, X } from 'lucide-react';
import api from '../services/api';
import { useNotificacao } from '../contexts/NotificacaoContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { notificar } = useNotificacao();
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  const [estatisticas, setEstatisticas] = useState({
    certidoesMes: 0,
    requerentes: 0,
    modelos: 0
  });

  const [ultimasCertidoes, setUltimasCertidoes] = useState([]);
  const [modalVisualizar, setModalVisualizar] = useState(null);
  const [carregandoPdf, setCarregandoPdf] = useState(false);

  useEffect(() => {
    const carregarDashboard = async () => {
      try {
        const resposta = await api.get('/dashboard/resumo');
        const dados = resposta.data;

        setEstatisticas({
          certidoesMes: dados.indicadoresGerais.certidoesNoMes,
          requerentes: dados.indicadoresGerais.totalRequerentes,
          modelos: dados.indicadoresGerais.totalModelosAtivos
        });

        const ultimas = dados.ultimasCertidoes.map(cert => ({
          id: cert.id,
          protocolo: cert.numeroCertidao,
          data: new Date(cert.dataEmissao).toLocaleDateString('pt-BR'),
          requerente: cert.requerente?.nome || '',
          modelo: cert.modelo?.nomemodelo || '',
          codigoAutenticidade: cert.codigo_autenticidade || ''
        }));

        setUltimasCertidoes(ultimas);
        setCarregando(false);
      } catch (err) {
        console.error('Erro ao carregar dados do dashboard:', err);
        setErro(true);
        setCarregando(false);
      }
    };

    carregarDashboard();
  }, []);

  const abrirVisualizacao = async (cert) => {
    if (!cert.id) {
      navigate('/consultar', { state: { busca: cert.protocolo } });
      return;
    }

    setCarregandoPdf(true);
    setModalVisualizar({ cert, pdfUrl: null });

    try {
      const resposta = await api.get(`/certidoes/${cert.id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([resposta.data], { type: 'application/pdf' });
      const pdfUrl = URL.createObjectURL(blob);
      setModalVisualizar({ cert, pdfUrl });
    } catch (err) {
      console.error('Erro ao carregar PDF:', err);
      notificar('Não foi possível carregar o PDF desta certidão.', 'erro');
      setModalVisualizar(null);
    } finally {
      setCarregandoPdf(false);
    }
  };

  const fecharVisualizacao = () => {
    if (modalVisualizar?.pdfUrl) {
      URL.revokeObjectURL(modalVisualizar.pdfUrl);
    }
    setModalVisualizar(null);
  };

  const baixarPdf = async (cert) => {
    if (!cert.id) return;
    try {
      const resposta = await api.get(`/certidoes/${cert.id}/pdf?download=true`, { responseType: 'blob' });
      const blob = new Blob([resposta.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      const numeroLimpo = (cert.protocolo || cert.id).toString().replace(/[^a-zA-Z0-9]/g, '_');
      link.href = url;
      link.download = `certidao_${numeroLimpo}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao baixar PDF:', err);
      notificar('Erro ao baixar o PDF da certidão.', 'erro');
    }
  };

  const cardStyle = { backgroundColor: '#fff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '20px' };
  const iconContainer = { width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
  const btnSolid = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: 'none', backgroundColor: '#1e293b', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };
  const btnOutline = { display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
  const thStyle = { textAlign: 'left', padding: '16px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' };
  const tdStyle = { padding: '16px', borderBottom: '1px solid #e2e8f0', fontSize: '14px', color: '#1e293b' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '24px' }}>Página Inicial</h2>
          <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Acompanhe as emissões de certidões municipais atualizadas.</p>
        </div>
        <button style={btnSolid} onClick={() => navigate('/emissao')}>
          <Plus size={18} /> Nova Certidão
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        <div style={cardStyle}>
          <div style={{ ...iconContainer, backgroundColor: '#eff6ff', color: '#3b82f6' }}>
            <FileText size={28} />
          </div>
          <div>
            <p style={{ margin: '0 0 4px 0', color: '#64748b', fontSize: '13px', fontWeight: '600', textTransform: 'uppercase' }}>Certidões Emitidas no Mês</p>
            <h3 style={{ margin: '0', color: '#0f172a', fontSize: '28px', fontWeight: '700' }}>{carregando ? '...' : estatisticas.certidoesMes}</h3>
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ ...iconContainer, backgroundColor: '#f0fdf4', color: '#22c55e' }}>
            <Users size={28} />
          </div>
          <div>
            <p style={{ margin: '0 0 4px 0', color: '#64748b', fontSize: '13px', fontWeight: '600', textTransform: 'uppercase' }}>Requerentes Cadastrados</p>
            <h3 style={{ margin: '0', color: '#0f172a', fontSize: '28px', fontWeight: '700' }}>{carregando ? '...' : estatisticas.requerentes}</h3>
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ ...iconContainer, backgroundColor: '#fef2f2', color: '#ef4444' }}>
            <FileSignature size={28} />
          </div>
          <div>
            <p style={{ margin: '0 0 4px 0', color: '#64748b', fontSize: '13px', fontWeight: '600', textTransform: 'uppercase' }}>Modelos Ativos</p>
            <h3 style={{ margin: '0', color: '#0f172a', fontSize: '28px', fontWeight: '700' }}>{carregando ? '...' : estatisticas.modelos}</h3>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: '0', color: '#0f172a', fontSize: '16px' }}>Últimas Certidões Emitidas</h3>
          <button
            onClick={() => navigate('/consultar')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#3b82f6', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
          >
            Ver histórico completo <ArrowRight size={16} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Protocolo</th>
                <th style={thStyle}>Data</th>
                <th style={thStyle}>Requerente</th>
                <th style={thStyle}>Modelo</th>
                <th style={thStyle}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                <tr><td colSpan="5" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Carregando dados...</td></tr>
              ) : erro ? (
                <tr><td colSpan="5" style={{ ...tdStyle, textAlign: 'center', color: '#ef4444' }}>Erro ao carregar as certidões recentes.</td></tr>
              ) : ultimasCertidoes.length === 0 ? (
                <tr><td colSpan="5" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Nenhuma certidão emitida até o momento.</td></tr>
              ) : (
                ultimasCertidoes.map((cert, index) => (
                  <tr key={cert.id || index}>
                    <td style={{ ...tdStyle, fontWeight: '600', color: '#334155' }}>#{cert.protocolo}</td>
                    <td style={tdStyle}>{cert.data}</td>
                    <td style={tdStyle}>{cert.requerente}</td>
                    <td style={tdStyle}>{cert.modelo}</td>
                    <td style={tdStyle}>
                      <button
                        onClick={() => abrirVisualizacao(cert)}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', color: '#475569' }}
                        title="Visualizar Certidão"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalVisualizar && (
        <div
          onClick={fecharVisualizacao}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 120, padding: '24px' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: '#fff', borderRadius: '10px', width: '100%', maxWidth: '920px', height: '88vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>
                  Certidão #{modalVisualizar.cert.protocolo} — {modalVisualizar.cert.modelo}
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                  Requerente: {modalVisualizar.cert.requerente}
                  {modalVisualizar.cert.codigoAutenticidade && (
                    <> | Código de Autenticidade: <strong>{modalVisualizar.cert.codigoAutenticidade}</strong></>
                  )}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button onClick={() => baixarPdf(modalVisualizar.cert)} style={btnOutline}>
                  <FileDown size={15} /> Baixar PDF
                </button>
                <button onClick={fecharVisualizacao} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }}>
                  <X size={20} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {carregandoPdf || !modalVisualizar.pdfUrl ? (
                <span style={{ color: '#64748b', fontSize: '14px' }}>Carregando documento PDF...</span>
              ) : (
                <iframe
                  src={modalVisualizar.pdfUrl}
                  title="Visualização da Certidão"
                  style={{ width: '100%', height: '100%', border: 'none' }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}