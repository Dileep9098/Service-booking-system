import React, { useEffect } from "react";

export default function OperationsModal({ open, title, subtitle, onClose, children, footer, size = "medium" }) {
  useEffect(() => {
    if (!open) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="operations-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className={`operations-modal operations-modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="operations-modal-title"
      >
        <header className="operations-modal-head">
          <div>
            <h2 id="operations-modal-title">{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="operations-modal-close" onClick={onClose} aria-label="Close modal">×</button>
        </header>
        <div className="operations-modal-body">{children}</div>
        {footer && <footer className="operations-modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}
