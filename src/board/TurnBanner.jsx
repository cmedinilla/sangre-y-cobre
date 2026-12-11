// src/board/TurnBanner.jsx
// Encabezado del turno: ronda, bando, unidades que faltan por actuar y si la IA está jugando.
// `compact` (diseño compacto, sobre el tablero): nombre corto del bando y sin la etiqueta «Por actuar».
import { Banner } from '@bruceblay/materia-ui';

const SIDE_LABELS = { '0': 'México (Defensores)', '1': 'EEUU (Atacantes)' };
const SHORT_LABELS = { '0': 'México', '1': 'EEUU' };

export const TurnBanner = ({ round, maxRounds, player, pending, total, aiTurn, compact = false }) => (
  <Banner className={`turn-banner turn-banner--p${player}${compact ? ' turn-banner--compacto' : ''}`}>
    <span className="mako-label">Ronda</span>
    <span className="mako-num">{round}/{maxRounds}</span>
    <span>{(compact ? SHORT_LABELS : SIDE_LABELS)[player]}</span>
    <span className="turn-banner__pending" title="Por actuar">
      {!compact && <span className="mako-label">Por actuar</span>} <span className="mako-num">{pending}/{total}</span>
    </span>
    {aiTurn && <span className="turn-banner__ai">{compact ? 'IA…' : 'IA jugando…'}</span>}
  </Banner>
);
