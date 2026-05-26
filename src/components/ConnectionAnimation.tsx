import './ConnectionAnimation.css';

export default function ConnectionAnimation() {
  return (
    <div className="bg-main-shell screen-center" role="presentation">
      <div className="connect-anim-container">
        <div className="success-pulse-circle">
          <div className="lightning-icon">⚡</div>
        </div>
        <div className="success-msg-row">
          <span className="check-badge-ui">✓</span>
          <span className="success-text-ui">Успешно подключено!</span>
        </div>
      </div>
    </div>
  );
}