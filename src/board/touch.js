// src/board/touch.js
// Qué hace un toque con el dedo en el tablero (spec juego-en-movil). Puro: Board.jsx lo despacha.
// Con el dedo no hay cursor: el primer toque enfoca la casilla (hace de «hover») y el segundo sobre la misma
// casilla mueve o ataca. Seleccionar una unidad propia sigue siendo un solo toque.

// tap: { index, focus, unit, selected, currentPlayer, humanTurn, reachable, targets }
//   index: casilla tocada; focus: casilla enfocada antes del toque (o null); unit: unidad en la casilla (o null);
//   selected: unidad seleccionada (o null); reachable: casillas alcanzables; targets: ids de enemigos atacables
// Devuelve { type, index } con type: 'focus' | 'select' | 'deselect' | 'move' | 'attack' | 'cancel'
export const resolveTap = ({ index, focus, unit, selected, currentPlayer, humanTurn, reachable, targets }) => {
  // Fuera del turno humano solo se consulta
  if (!humanTurn) return { type: 'focus', index };

  // Unidad propia que aún puede actuar: un solo toque la selecciona o la deselecciona
  if (unit && unit.player === currentPlayer && !unit.hasActed) {
    return { type: unit.id === selected?.id ? 'deselect' : 'select', index };
  }

  // Primer toque en una casilla: enfocarla (panel, pronóstico, casilla «tras moverse»)
  if (index !== focus) return { type: 'focus', index };

  // Segundo toque: actuar si se puede; si no, cancelar la selección
  if (selected && unit && targets.includes(unit.id)) return { type: 'attack', index };
  if (selected && reachable.includes(index)) return { type: 'move', index };
  return { type: 'cancel', index };
};
