// src/board/SettingsDialog.jsx
// Ajustes (Sonido, Música, Tutorial, Velocidad) y créditos. Comparten estado y preferencias guardadas con los
// interruptores del encabezado y del informe: Board.jsx pasa los mismos valores y setters.
import { Button, RadioGroup, RadioGroupItem, Switch } from '@bruceblay/materia-ui';
import { Modal } from '../ui/Modal';
import { CREDITS } from '../content/historia';
import { SPEEDS } from './speedStorage';

const Setting = ({ label, hint, checked, onChange }) => (
  <div className="settings__row">
    <span className="mako-label">{label}</span>
    <Switch aria-label={label} checked={checked} onCheckedChange={onChange} offLabel="No" onLabel="Sí" />
    {hint && <span className="muted">{hint}</span>}
  </div>
);

export const SettingsDialog = ({ sound, onSound, music, onMusic, tutorial, onTutorial, speed, onSpeed, onClose }) => (
  <Modal
    title="Ajustes"
    onClose={onClose}
    actions={<Button variant="ghost" sound="cancel" onClick={onClose}>Volver</Button>}
  >
    <Setting label="Sonido" hint="Efectos de combate y de los menús." checked={sound} onChange={onSound} />
    <Setting label="Música" hint="Marcha del título y tema de cada bando." checked={music} onChange={onMusic} />
    <Setting label="Tutorial" hint="Consejos durante las tres primeras rondas." checked={tutorial} onChange={onTutorial} />
    <div className="settings__row">
      <span className="mako-label">Velocidad</span>
      <RadioGroup
        aria-label="Velocidad"
        className="settings__speed"
        orientation="horizontal"
        value={String(speed)}
        onValueChange={value => onSpeed(Number(value))}
      >
        {SPEEDS.map(option => <RadioGroupItem key={option} value={String(option)}>×{option}</RadioGroupItem>)}
      </RadioGroup>
      <span className="muted">Turnos de la IA y animaciones. Espacio salta el turno de la IA.</span>
    </div>
  </Modal>
);

export const CreditsDialog = ({ onClose }) => (
  <Modal
    title={CREDITS.title}
    onClose={onClose}
    actions={<Button variant="ghost" sound="cancel" onClick={onClose}>Volver</Button>}
  >
    <p>{CREDITS.intro}</p>
    <p>{CREDITS.original}</p>
    <p>{CREDITS.music}</p>
    <h3 className="mako-label">{CREDITS.techHeading}</h3>
    <ul>
      {CREDITS.tech.map(line => <li key={line}>{line}</li>)}
    </ul>
  </Modal>
);
