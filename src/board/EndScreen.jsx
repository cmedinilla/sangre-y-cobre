// src/board/EndScreen.jsx
// Pantalla de victoria o derrota: titular desde el punto de vista del humano, epílogo y resumen
// (battleSummary.js). Sin onClose: Escape no la cierra.
import { Button } from '@bruceblay/materia-ui';
import { Modal } from '../ui/Modal';
import { ENDING } from '../content/historia';

export const EndScreen = ({ headline, epilogue, summary, playerNames, onRevancha, onMenu, onHistoria }) => (
  <Modal
    className={`modal--${headline.kind}`}
    title={headline.text}
    subtitle={epilogue.title}
    actions={<>
      <Button variant="ghost" onClick={onHistoria}>Contexto histórico</Button>
      <Button variant="ghost" sound="cancel" onClick={onMenu}>{ENDING.menu}</Button>
      <Button onClick={onRevancha} sound="save">{ENDING.revancha}</Button>
    </>}
  >
    <p>{epilogue.body}</p>
    <h3 className="mako-label">{ENDING.summaryHeading}</h3>
    <dl className="end-summary">
      <dt>{ENDING.rounds}</dt>
      <dd>{summary.rounds}</dd>
      <dt>{ENDING.losses} · {playerNames['0']}</dt>
      <dd>{summary.losses['0']}</dd>
      <dt>{ENDING.losses} · {playerNames['1']}</dt>
      <dd>{summary.losses['1']}</dd>
      <dt>{ENDING.ladders}</dt>
      <dd>{summary.ladders}</dd>
    </dl>
  </Modal>
);
