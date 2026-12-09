// src/ui/Modal.jsx
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@bruceblay/materia-ui';
import './Modal.css';

// Ventana modal estilo Materia UI. Sin `onClose` no se puede descartar con Escape ni clic fuera.
// `className` añade estilos propios (p. ej. modal--victoria y modal--derrota de la pantalla de final).
export const Modal = ({ title, subtitle, children, actions, onClose, className = '' }) => (
  <Dialog open onOpenChange={(open) => { if (!open) onClose?.(); }}>
    <DialogContent className={`modal mako-scroll ${className}`.trim()}>
      <DialogTitle className="modal__title">{title}</DialogTitle>
      {subtitle && <DialogDescription className="modal__subtitle">{subtitle}</DialogDescription>}
      <div className="modal__body">{children}</div>
      {actions && <div className="modal__actions">{actions}</div>}
    </DialogContent>
  </Dialog>
);
