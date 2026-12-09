// src/board/TurnBanner.jsx
// Encabezado del turno: ronda, bando, unidades que faltan por actuar y si la IA está jugando.
import { Banner } from '@bruceblay/materia-ui';

const SIDE_LABELS = { '0': 'México (Defensores)', '1': 'EEUU (Atacantes)' };

export const TurnBanner = ({ round, maxRounds, player, pending, total, aiTurn }) => (
  <Banner className={`turn-banner turn-banner--p${player}`}>
    <span className="mako-label">Ronda</span>
    <span className="mako-num">{round}/{maxRounds}</span>
    <span>{SIDE_LABELS[player]}</span>
    <span className="turn-banner__pending">
      <span className="mako-label">Por actuar</span> <span className="mako-num">{pending}/{total}</span>
    </span>
    {aiTurn && <span className="turn-banner__ai">IA jugando…</span>}
  </Banner>
);
