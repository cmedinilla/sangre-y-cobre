// src/ui/Modal.jsx
import './Modal.css';

export const Modal = ({ title, subtitle, children, actions }) => (
  <div className="modal-backdrop">
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <h2 id="modal-title">{title}</h2>
      {subtitle && <p className="modal__subtitle">{subtitle}</p>}
      <div className="modal__body">{children}</div>
      {actions && <div className="modal__actions">{actions}</div>}
    </div>
  </div>
);
