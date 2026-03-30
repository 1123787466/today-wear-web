

interface ModalProps {
  isOpen: boolean;
  title?: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
}

export function Modal({ 
  isOpen, 
  title, 
  message, 
  onClose, 
  onConfirm,
  confirmText = "确定",
  cancelText = "取消",
  showCancel = false
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 24,
        padding: '28px',
        width: '90%',
        maxWidth: 340,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.8)'
      }}>
        {title && (
          <h2 style={{ 
            textAlign: 'center', 
            marginBottom: 20,
            fontSize: '1.2rem',
            color: '#5a7a7a'
          }}>{title}</h2>
        )}
        <p style={{
          textAlign: 'center',
          marginBottom: 24,
          fontSize: '1rem',
          color: '#5a7a7a',
          lineHeight: 1.5
        }}>{message}</p>
        <div style={{ 
          display: 'flex', 
          gap: 12,
          justifyContent: showCancel ? 'space-between' : 'center'
        }}>
          {showCancel && (
            <button
              className="btn btn-ghost"
              style={{ 
                flex: 1,
                padding: '12px',
                borderRadius: 16,
                background: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid rgba(0, 0, 0, 0.1)'
              }}
              onClick={onClose}
            >
              {cancelText}
            </button>
          )}
          <button
            className="btn btn-primary"
            style={{ 
              flex: showCancel ? 1 : 'auto',
              padding: '12px 24px',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #a8d8c8 0%, #8ac8b8 100%)',
              boxShadow: '0 4px 16px rgba(168, 216, 200, 0.4)'
            }}
            onClick={onConfirm || onClose}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
