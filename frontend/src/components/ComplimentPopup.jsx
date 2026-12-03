import { memo } from "react";

const STYLES = `
  .popup-wrapper {
    position: fixed;
    top: 18%;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;
    pointer-events: none;
    width: max-content;
    max-width: calc(100vw - 32px);
  }

  .popup-card {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 26px;
    border-radius: 100px;
    background: rgba(15, 23, 42, 0.92);
    border: 1.5px solid rgba(255, 255, 255, 0.15);
    color: #f8fafc;
    font-weight: 600;
    box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.5), 0 0 20px -5px rgba(34, 211, 238, 0.8);
    animation: slideUpBounce 2.4s cubic-bezier(0.19, 1, 0.22, 1) forwards;
  }

  .popup-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 100px;
    padding: 1.5px;
    background: linear-gradient(135deg, rgba(34, 211, 238, 0.8), rgba(168, 85, 247, 0.8));
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
  }

  @keyframes slideUpBounce {
    0% { transform: translateY(30px) scale(0.9); opacity: 0; }
    10% { transform: translateY(0) scale(1.02); opacity: 1; }
    20% { transform: translateY(0) scale(1); opacity: 1; }
    90% { transform: translateY(-10px) scale(1); opacity: 1; }
    100% { transform: translateY(-30px) scale(0.95); opacity: 0; }
  }
`;

function SparkleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path
        d="M12 2L14.5 9.5H22L16 14L18.5 21.5L12 17L5.5 21.5L8 14L2 9.5H9.5L12 2Z"
        fill="rgba(34, 211, 238, 0.85)"
      />
    </svg>
  );
}

// A short welcome toast. The parent shows it for 2.5s; the animation fades
// it out on its own, so it needs no state of its own.
function ComplimentPopup({ message, visible }) {
  if (!visible) return null;

  return (
    <div className="popup-wrapper" role="status">
      <style>{STYLES}</style>
      <div className="popup-card">
        <SparkleIcon />
        <span>{message}</span>
      </div>
    </div>
  );
}

export default memo(ComplimentPopup);
