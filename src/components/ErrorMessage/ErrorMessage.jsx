import './ErrorMessage.css';

const ICONS = {
  error: '⚠️',
  warning: '💡',
  info: 'ℹ️',
};

function ErrorMessage({ message, type = 'error', onDismiss }) {
  if (!message) return null;

  return (
    <div className={`error-message ${type}`}>
      <span className="error-message-icon">{ICONS[type]}</span>
      <span className="error-message-text">{message}</span>
      {onDismiss && (
        <button
          className="error-message-dismiss"
          onClick={onDismiss}
          aria-label="Fechar mensagem"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
