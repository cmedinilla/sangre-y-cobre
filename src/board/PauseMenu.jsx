// src/board/PauseMenu.jsx
// Pausa y confirmaciones. Con la pausa (o una ventana abierta desde ella) la IA se detiene: ver `paused` en Board.jsx.
import { Button, Command, CommandItem } from '@bruceblay/materia-ui';
import { Modal } from '../ui/Modal';

const OPTIONS = [
  ['continuar', 'Continuar'],
  ['informe', 'Informe de misión'],
  ['historia', 'Contexto histórico'],
  ['ajustes', 'Ajustes'],
  ['reiniciar', 'Reiniciar batalla'],
  ['salir', 'Salir al menú'],
];

// Escape cierra la pausa (= Continuar)
export const PauseMenu = ({ onSelect }) => (
  <Modal title="Pausa" subtitle="La batalla está detenida." onClose={() => onSelect('continuar')}>
    <Command aria-label="Pausa" value={null} onValueChange={onSelect}>
      {OPTIONS.map(([value, label]) => <CommandItem key={value} value={value}>{label}</CommandItem>)}
    </Command>
  </Modal>
);

// Escape o «Cancelar» vuelven a la pausa sin cambios
export const ConfirmDialog = ({ title, text, confirmLabel, onConfirm, onCancel }) => (
  <Modal
    title={title}
    onClose={onCancel}
    actions={<>
      <Button variant="ghost" sound="cancel" onClick={onCancel}>Cancelar</Button>
      <Button onClick={onConfirm} sound="confirm">{confirmLabel}</Button>
    </>}
  >
    <p>{text}</p>
  </Modal>
);
