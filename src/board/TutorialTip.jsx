// src/board/TutorialTip.jsx
// Ventana del consejo del tutorial: texto, «Entendido» en los informativos y «Cerrar tutorial».
import { Button, Window } from '@bruceblay/materia-ui';

export const TutorialTip = ({ tip, index, total, player, onAcknowledge, onClose }) => (
  <Window className={`panel__section tutorial-tip tutorial-tip--p${player}`} role="status" aria-live="polite">
    <h2 className="mako-label">Consejo {index + 1}/{total}</h2>
    <p className="tutorial-tip__text">{tip.text}</p>
    <div className="tutorial-tip__actions">
      {tip.acknowledge && (
        <Button size="sm" onClick={onAcknowledge} sound="confirm">Entendido</Button>
      )}
      <Button size="sm" variant="ghost" onClick={onClose} sound="cancel">Cerrar tutorial</Button>
    </div>
  </Window>
);
