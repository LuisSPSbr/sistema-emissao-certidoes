import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const NotificacaoContext = createContext(null);

const fontePadrao = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

export function NotificacaoProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [modalConfirmacao, setModalConfirmacao] = useState(null);

  const removerToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notificar = useCallback((mensagem, tipo = 'info', duracao = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, mensagem, tipo }]);

    if (duracao > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duracao);
    }
  }, []);

  const confirmar = useCallback(({
    titulo = 'Confirmar ação',
    mensagem = 'Tem certeza que deseja continuar?',
    textoConfirmar = 'Confirmar',
    textoCancelar = 'Cancelar',
    perigo = false
  }) => {
    return new Promise((resolve) => {
      setModalConfirmacao({
        titulo,
        mensagem,
        textoConfirmar,
        textoCancelar,
        perigo,
        resolver: resolve
      });
    });
  }, []);

  const responderConfirmacao = (resposta) => {
    if (modalConfirmacao?.resolver) {
      modalConfirmacao.resolver(resposta);
    }
    setModalConfirmacao(null);
  };

  const estilosToast = {
    sucesso: { bg: '#f0fdf4', border: '#86efac', cor: '#166534', icone: <CheckCircle2 size={20} color="#16a34a" /> },
    erro: { bg: '#fef2f2', border: '#fca5a5', cor: '#991b1b', icone: <XCircle size={20} color="#dc2626" /> },
    aviso: { bg: '#fffbeb', border: '#fcd34d', cor: '#92400e', icone: <AlertTriangle size={20} color="#d97706" /> },
    info: { bg: '#eff6ff', border: '#93c5fd', cor: '#1e40af', icone: <Info size={20} color="#2563eb" /> }
  };

  return (
    <NotificacaoContext.Provider value={{ notificar, confirmar }}>
      {children}

      <div
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          maxWidth: '380px',
          width: 'calc(100% - 40px)',
          pointerEvents: 'none',
          fontFamily: fontePadrao
        }}
      >
        {toasts.map((toast) => {
          const estilo = estilosToast[toast.tipo] || estilosToast.info;
          return (
            <div
              key={toast.id}
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '14px 16px',
                backgroundColor: estilo.bg,
                border: `1px solid ${estilo.border}`,
                borderRadius: '10px',
                boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                color: estilo.cor,
                fontSize: '14px',
                fontWeight: '500',
                lineHeight: '1.4',
                fontFamily: fontePadrao
              }}
            >
              <div style={{ flexShrink: 0, marginTop: '1px' }}>{estilo.icone}</div>
              <div style={{ flex: 1 }}>{toast.mensagem}</div>
              <button
                type="button"
                onClick={() => removerToast(toast.id)}
                style={{
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  color: estilo.cor,
                  opacity: 0.7,
                  padding: 0,
                  display: 'flex'
                }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>

      {modalConfirmacao && (
        <div
          onClick={() => responderConfirmacao(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px',
            fontFamily: fontePadrao
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '420px',
              padding: '24px',
              boxShadow: '0 20px 30px rgba(15, 23, 42, 0.2)',
              boxSizing: 'border-box',
              fontFamily: fontePadrao
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: modalConfirmacao.perigo ? '#fee2e2' : '#eff6ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {modalConfirmacao.perigo ? (
                  <AlertTriangle size={20} color="#dc2626" />
                ) : (
                  <Info size={20} color="#2563eb" />
                )}
              </div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
                {modalConfirmacao.titulo}
              </h3>
            </div>

            <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>
              {modalConfirmacao.mensagem}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => responderConfirmacao(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#334155',
                  fontSize: '14px',
                  fontWeight: '600',
                  fontFamily: 'inherit',
                  cursor: 'pointer'
                }}
              >
                {modalConfirmacao.textoCancelar}
              </button>
              <button
                type="button"
                onClick={() => responderConfirmacao(true)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: modalConfirmacao.perigo ? '#dc2626' : '#2563eb',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  fontFamily: 'inherit',
                  cursor: 'pointer'
                }}
              >
                {modalConfirmacao.textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificacaoContext.Provider>
  );
}

export function useNotificacao() {
  const contexto = useContext(NotificacaoContext);
  if (!contexto) {
    throw new Error('useNotificacao deve ser usado dentro de NotificacaoProvider');
  }
  return contexto;
}