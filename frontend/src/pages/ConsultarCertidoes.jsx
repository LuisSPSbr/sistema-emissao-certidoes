import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import {
  Search, Filter, Download, Plus, Eye, FileDown,
  MoreHorizontal, Copy, Edit3, Ban, RotateCcw, Trash2, X
} from 'lucide-react';
import { useNotificacao } from '../contexts/NotificacaoContext';
import { mascararDocumento } from '../utils/mascaraDocumento';

export default function ConsultarCertidoes() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notificar, confirmar } = useNotificacao();

  const [certidoes, setCertidoes] = useState([]);
  const [pesquisa, setPesquisa] = useState(location.state?.busca || '');
  const [carregando, setCarregando] = useState(true);

  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [filtroStatus, setFiltroStatus] = useState('Todos');
  const [filtroModelo, setFiltroModelo] = useState('Todos');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 10;

  const [menuAberto, setMenuAberto] = useState(null);

  const [modalVisualizar, setModalVisualizar] = useState(null);
  const [carregandoPdf, setCarregandoPdf] = useState(false);

  const [modalRetificar, setModalRetificar] = useState(null);
  const [formRetificar, setFormRetificar] = useState({
    textoFinalRenderizado: '',
    observacao: '',
    motivoRetificacao: ''
  });
  const [salvandoRetificacao, setSalvandoRetificacao] = useState(false);

  const carregarCertidoes = async () => {
    try {
      setCarregando(true);
      const resposta = await api.get('/certidoes');
      setCertidoes(resposta.data);
    } catch (erro) {
      console.error('Erro ao carregar certidões:', erro);
      notificar('Erro ao carregar a lista de certidões.', 'erro');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarCertidoes();
  }, []);

  useEffect(() => {
    const fecharMenu = () => setMenuAberto(null);
    window.addEventListener('click', fecharMenu);
    window.addEventListener('scroll', fecharMenu, true);
    return () => {
      window.removeEventListener('click', fecharMenu);
      window.removeEventListener('scroll', fecharMenu, true);
    };
  }, []);

  useEffect(() => {
    setPaginaAtual(1);
  }, [pesquisa, filtroStatus, filtroModelo, dataInicio, dataFim]);

  const obterStatus = (cert) => cert.dados?.status || 'Emitida';

  const abrirVisualizacao = async (cert) => {
    setMenuAberto(null);
    setCarregandoPdf(true);
    setModalVisualizar({ cert, pdfUrl: null });

    try {
      const resposta = await api.get(`/certidoes/${cert.id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([resposta.data], { type: 'application/pdf' });
      const pdfUrl = URL.createObjectURL(blob);
      setModalVisualizar({ cert, pdfUrl });
    } catch (erro) {
      console.error('Erro ao carregar PDF:', erro);
      notificar('Erro ao carregar a visualização do PDF.', 'erro');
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

  const baixarPdf = async (cert, segundaVia = false) => {
    setMenuAberto(null);
    try {
      const query = `?download=true${segundaVia ? '&segundaVia=true' : ''}`;
      const resposta = await api.get(`/certidoes/${cert.id}/pdf${query}`, { responseType: 'blob' });
      const blob = new Blob([resposta.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      const numeroLimpo = (cert.numeroCertidao || cert.id).toString().replace(/[^a-zA-Z0-9]/g, '_');
      link.href = url;
      link.download = `${segundaVia ? 'certidao_2via_' : 'certidao_'}${numeroLimpo}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (erro) {
      console.error('Erro ao baixar PDF:', erro);
      notificar('Erro ao baixar o PDF da certidão.', 'erro');
    }
  };

  const abrirModalRetificar = (cert) => {
    setMenuAberto(null);
    setModalRetificar(cert);
    setFormRetificar({
      textoFinalRenderizado: cert.dados?.textoFinalRenderizado || '',
      observacao: cert.observacao || '',
      motivoRetificacao: cert.dados?.motivoRetificacao || ''
    });
  };

  const salvarRetificacao = async (e) => {
    e.preventDefault();
    if (!modalRetificar) return;

    try {
      setSalvandoRetificacao(true);
      await api.put(`/certidoes/${modalRetificar.id}/retificar`, formRetificar);
      setModalRetificar(null);
      await carregarCertidoes();
      notificar('Certidão retificada com sucesso!', 'sucesso');
    } catch (erro) {
      notificar(erro.response?.data?.erro || 'Erro ao retificar certidão.', 'erro');
    } finally {
      setSalvandoRetificacao(false);
    }
  };

  const alterarStatusCertidao = async (cert, novoStatus) => {
    setMenuAberto(null);
    const inativando = novoStatus === 'Inativada';
    const acao = inativando ? 'inativar' : 'reativar';

    const ok = await confirmar({
      titulo: `${inativando ? 'Inativar' : 'Reativar'} certidão`,
      mensagem: `Deseja realmente ${acao} a certidão #${cert.numeroCertidao}?`,
      textoConfirmar: inativando ? 'Inativar' : 'Reativar',
      perigo: inativando
    });

    if (!ok) return;

    try {
      await api.patch(`/certidoes/${cert.id}/status`, { status: novoStatus });
      await carregarCertidoes();
      notificar(
        `Certidão #${cert.numeroCertidao} ${inativando ? 'inativada' : 'reativada'} com sucesso!`,
        'sucesso'
      );
    } catch (erro) {
      notificar(erro.response?.data?.erro || `Erro ao ${acao} certidão.`, 'erro');
    }
  };

  const excluirCertidao = async (cert) => {
    setMenuAberto(null);
    if (obterStatus(cert) !== 'Inativada') return;

    const ok = await confirmar({
      titulo: 'Excluir certidão',
      mensagem: `Excluir definitivamente a certidão #${cert.numeroCertidao}? Essa ação não pode ser desfeita.`,
      textoConfirmar: 'Excluir',
      perigo: true
    });

    if (!ok) return;

    try {
      await api.delete(`/certidoes/${cert.id}`);
      await carregarCertidoes();
      notificar(`Certidão #${cert.numeroCertidao} excluída com sucesso!`, 'sucesso');
    } catch (erro) {
      notificar(erro.response?.data?.erro || 'Erro ao excluir certidão.', 'erro');
    }
  };

  const abrirMenuOpcoes = (e, cert) => {
    e.stopPropagation();
    if (menuAberto?.cert?.id === cert.id) {
      setMenuAberto(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuAberto({
      cert,
      top: rect.bottom + 6,
      left: Math.max(16, rect.right - 200)
    });
  };

  const modelosDisponiveis = [...new Set(certidoes.map(c => c.modelo?.nomemodelo).filter(Boolean))];

  const limparFiltros = () => {
    setFiltroStatus('Todos');
    setFiltroModelo('Todos');
    setDataInicio('');
    setDataFim('');
    setPesquisa('');
  };

  const certidoesFiltradas = certidoes.filter(cert => {
    const termo = pesquisa.toLowerCase();
    const termoNumerico = pesquisa.replace(/\D/g, '');
    const cpfCnpj = cert.requerente?.cpf_cnpj || '';
    const cpfNumerico = cpfCnpj.replace(/\D/g, '');

    const batePesquisa =
      cert.numeroCertidao?.toLowerCase().includes(termo) ||
      cert.requerente?.nome?.toLowerCase().includes(termo) ||
      cpfCnpj.includes(termo) ||
      (termoNumerico.length > 0 && cpfNumerico.includes(termoNumerico));

    const statusAtual = obterStatus(cert);
    const bateStatus = filtroStatus === 'Todos' || statusAtual === filtroStatus;
    const bateModelo = filtroModelo === 'Todos' || cert.modelo?.nomemodelo === filtroModelo;

    const dataCert = new Date(cert.dataEmissao);
    const bateInicio = !dataInicio || dataCert >= new Date(`${dataInicio}T00:00:00`);
    const bateFim = !dataFim || dataCert <= new Date(`${dataFim}T23:59:59`);

    return batePesquisa && bateStatus && bateModelo && bateInicio && bateFim;
  });

  const totalPaginas = Math.max(1, Math.ceil(certidoesFiltradas.length / itensPorPagina));
  const indiceInicio = (paginaAtual - 1) * itensPorPagina;
  const certidoesPaginadas = certidoesFiltradas.slice(indiceInicio, indiceInicio + itensPorPagina);

  const exportarCsv = () => {
    if (certidoesFiltradas.length === 0) {
      notificar('Não há certidões para exportar.', 'aviso');
      return;
    }

    const escapar = (valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`;

    const cabecalho = [
      'Protocolo',
      'Data de Emissão',
      'Hora',
      'Requerente',
      'CPF/CNPJ',
      'Modelo',
      'Status',
      'Código de Autenticidade'
    ];

    const linhas = certidoesFiltradas.map((cert) => {
      const dataObj = new Date(cert.dataEmissao);
      return [
        `#${cert.numeroCertidao || ''}`,
        dataObj.toLocaleDateString('pt-BR'),
        dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        cert.requerente?.nome || '',
        cert.requerente?.cpf_cnpj || '',
        cert.modelo?.nomemodelo || '',
        obterStatus(cert),
        cert.codigo_autenticidade || ''
      ].map(escapar).join(';');
    });

    const conteudoCsv = '\uFEFF' + [cabecalho.join(';'), ...linhas].join('\r\n');
    const blob = new Blob([conteudoCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const hoje = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `certidoes_emitidas_${hoje}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    notificar('Planilha CSV exportada com sucesso!', 'sucesso');
  };

  const cardStyle = { backgroundColor: '#fff', padding: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box' };
  const inputContainer = { display: 'flex', alignItems: 'center', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 14px', flex: 1, maxWidth: '400px' };
  const inputStyle = { border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#334155', marginLeft: '8px' };

  const btnOutline = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };
  const btnSolid = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', border: 'none', backgroundColor: '#1e293b', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' };

  const thStyle = { textAlign: 'left', padding: '16px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' };
  const tdStyle = { padding: '16px', borderBottom: '1px solid #e2e8f0', fontSize: '14px', color: '#1e293b' };

  const menuItemStyle = (desabilitado = false, perigo = false) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '10px 14px',
    border: 'none',
    background: 'transparent',
    textAlign: 'left',
    fontSize: '13px',
    fontWeight: '500',
    color: desabilitado ? '#cbd5e1' : perigo ? '#dc2626' : '#334155',
    cursor: desabilitado ? 'not-allowed' : 'pointer'
  });

  const renderStatusBadge = (status = 'Emitida') => {
    const cores = {
      'Emitida': { bg: '#dcfce7', text: '#166534', dot: '#22c55e' },
      'Retificada': { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
      'Inativada': { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' }
    };
    const cor = cores[status] || cores['Emitida'];

    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: cor.bg, color: cor.text, padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: cor.dot }}></span>
        {status}
      </span>
    );
  };

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '22px' }}>Consultar Certidões</h2>
        <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>Gestão e acompanhamento de certidões emitidas.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={inputContainer}>
          <Search size={18} color="#94a3b8" />
          <input
            type="text"
            placeholder="Buscar por protocolo, requerente ou CPF/CNPJ..."
            style={inputStyle}
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            style={{
              ...btnOutline,
              backgroundColor: mostrarFiltros ? '#eff6ff' : '#fff',
              borderColor: mostrarFiltros ? '#3b82f6' : '#cbd5e1',
              color: mostrarFiltros ? '#1d4ed8' : '#334155'
            }}
            onClick={() => setMostrarFiltros(!mostrarFiltros)}
          >
            <Filter size={16} /> Filtros Avançados
          </button>
          <button style={btnOutline} onClick={exportarCsv}>
            <Download size={16} /> Exportar
          </button>
          <button style={btnSolid} onClick={() => navigate('/emissao')}>
            <Plus size={16} /> Nova Certidão
          </button>
        </div>
      </div>

      {mostrarFiltros && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          padding: '18px 20px',
          marginBottom: '24px',
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          alignItems: 'end'
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Status</label>
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#fff', color: '#334155' }}
            >
              <option value="Todos">Todos</option>
              <option value="Emitida">Emitida</option>
              <option value="Retificada">Retificada</option>
              <option value="Inativada">Inativada</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Modelo</label>
            <select
              value={filtroModelo}
              onChange={(e) => setFiltroModelo(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#fff', color: '#334155' }}
            >
              <option value="Todos">Todos</option>
              {modelosDisponiveis.map((nome) => (
                <option key={nome} value={nome}>{nome}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Data Inicial</label>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#fff', color: '#334155', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Data Final</label>
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#fff', color: '#334155', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <button
              type="button"
              onClick={limparFiltros}
              style={{ ...btnOutline, width: '100%', justifyContent: 'center', padding: '9px 12px' }}
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Protocolo</th>
              <th style={thStyle}>Data de Emissão</th>
              <th style={thStyle}>Requerente</th>
              <th style={thStyle}>Modelo</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Carregando dados...</td></tr>
            ) : certidoesFiltradas.length === 0 ? (
              <tr><td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>Nenhuma certidão encontrada.</td></tr>
            ) : (
              certidoesPaginadas.map((cert) => {
                const statusAtual = obterStatus(cert);
                return (
                  <tr key={cert.id}>
                    <td style={{ ...tdStyle, fontWeight: '600' }}>#{cert.numeroCertidao}</td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{new Date(cert.dataEmissao).toLocaleDateString('pt-BR')}</span>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>
                          {new Date(cert.dataEmissao).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '500' }}>{cert.requerente?.nome}</span>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>
                          {mascararDocumento(cert.requerente?.cpf_cnpj)}
                        </span>
                      </div>
                    </td>
                    <td style={tdStyle}>{cert.modelo?.nomemodelo}</td>
                    <td style={tdStyle}>
                      {renderStatusBadge(statusAtual)}
                    </td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: '8px', color: '#64748b' }}>
                        <button
                          onClick={() => abrirVisualizacao(cert)}
                          style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                          title="Consultar certidão"
                        >
                          <Eye size={18} color="#475569" />
                        </button>
                        <button
                          onClick={() => baixarPdf(cert, false)}
                          style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                          title="Baixar PDF original"
                        >
                          <FileDown size={18} color="#475569" />
                        </button>
                        <button
                          onClick={(e) => abrirMenuOpcoes(e, cert)}
                          style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                          title="Mais opções"
                        >
                          <MoreHorizontal size={18} color="#475569" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {menuAberto && (() => {
        const cert = menuAberto.cert;
        const statusAtual = obterStatus(cert);
        const inativada = statusAtual === 'Inativada';

        return (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: `${menuAberto.top}px`,
              left: `${menuAberto.left}px`,
              width: '200px',
              backgroundColor: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
              zIndex: 100,
              padding: '6px 0'
            }}
          >
            <button
              onClick={() => !inativada && baixarPdf(cert, true)}
              disabled={inativada}
              style={menuItemStyle(inativada)}
              title={inativada ? 'Não disponível para certidão inativada' : 'Emitir 2ª via em PDF'}
            >
              <Copy size={15} /> Emitir 2ª Via
            </button>

            <button
              onClick={() => !inativada && abrirModalRetificar(cert)}
              disabled={inativada}
              style={menuItemStyle(inativada)}
              title={inativada ? 'Reative a certidão antes de retificar' : 'Retificar conteúdo/observação'}
            >
              <Edit3 size={15} /> Retificar
            </button>

            <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '4px 0' }} />

            {!inativada ? (
              <button
                onClick={() => alterarStatusCertidao(cert, 'Inativada')}
                style={menuItemStyle(false, true)}
              >
                <Ban size={15} /> Inativar
              </button>
            ) : (
              <button
                onClick={() => alterarStatusCertidao(cert, 'Emitida')}
                style={menuItemStyle(false)}
              >
                <RotateCcw size={15} /> Reativar
              </button>
            )}

            <button
              onClick={() => inativada && excluirCertidao(cert)}
              disabled={!inativada}
              style={menuItemStyle(!inativada, true)}
              title={!inativada ? 'Inative a certidão antes de excluir' : 'Excluir certidão inativada'}
            >
              <Trash2 size={15} /> Excluir
            </button>
          </div>
        );
      })()}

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
                  Certidão #{modalVisualizar.cert.numeroCertidao} — {modalVisualizar.cert.modelo?.nomemodelo}
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                  Requerente: {modalVisualizar.cert.requerente?.nome} | Código de Autenticidade: <strong>{modalVisualizar.cert.codigo_autenticidade}</strong>
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button onClick={() => baixarPdf(modalVisualizar.cert, false)} style={btnOutline}>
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

      {modalRetificar && (
        <div
          onClick={() => setModalRetificar(null)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 120, padding: '24px' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: '#fff', borderRadius: '10px', width: '100%', maxWidth: '720px', padding: '28px', boxSizing: 'border-box' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '19px', color: '#0f172a' }}>
                Retificar Certidão #{modalRetificar.numeroCertidao}
              </h3>
              <button onClick={() => setModalRetificar(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={salvarRetificacao}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
                  Texto da Certidão
                </label>
                <textarea
                  value={formRetificar.textoFinalRenderizado}
                  onChange={(e) => setFormRetificar(prev => ({ ...prev, textoFinalRenderizado: e.target.value }))}
                  required
                  style={{ width: '100%', height: '220px', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
                  Observação do Documento (Opcional)
                </label>
                <input
                  type="text"
                  value={formRetificar.observacao}
                  onChange={(e) => setFormRetificar(prev => ({ ...prev, observacao: e.target.value }))}
                  placeholder="Observação exibida no PDF..."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
                  Motivo da Retificação (Registro Interno)
                </label>
                <input
                  type="text"
                  value={formRetificar.motivoRetificacao}
                  onChange={(e) => setFormRetificar(prev => ({ ...prev, motivoRetificacao: e.target.value }))}
                  placeholder="Ex: Correção de metragem ou dado cadastral..."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setModalRetificar(null)} style={btnOutline}>
                  Cancelar
                </button>
                <button type="submit" disabled={salvandoRetificacao} style={btnSolid}>
                  {salvandoRetificacao ? 'Salvando...' : 'Salvar Retificação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {!carregando && certidoesFiltradas.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>
            Mostrando {indiceInicio + 1} a {Math.min(indiceInicio + itensPorPagina, certidoesFiltradas.length)} de {certidoesFiltradas.length} resultados
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setPaginaAtual(p => Math.max(1, p - 1))}
              disabled={paginaAtual === 1}
              style={{ ...btnOutline, padding: '6px 12px', opacity: paginaAtual === 1 ? 0.5 : 1, cursor: paginaAtual === 1 ? 'not-allowed' : 'pointer' }}
            >
              Anterior
            </button>
            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                onClick={() => setPaginaAtual(num)}
                style={{
                  ...btnOutline,
                  padding: '6px 12px',
                  backgroundColor: paginaAtual === num ? '#1e293b' : '#fff',
                  borderColor: paginaAtual === num ? '#1e293b' : '#cbd5e1',
                  color: paginaAtual === num ? '#fff' : '#334155'
                }}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => setPaginaAtual(p => Math.min(totalPaginas, p + 1))}
              disabled={paginaAtual === totalPaginas}
              style={{ ...btnOutline, padding: '6px 12px', opacity: paginaAtual === totalPaginas ? 0.5 : 1, cursor: paginaAtual === totalPaginas ? 'not-allowed' : 'pointer' }}
            >
              Próximo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}