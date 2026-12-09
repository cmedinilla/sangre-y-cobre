// src/board/UnitPanel.jsx
// Ficha de la unidad bajo el cursor (o la seleccionada): retrato, bando, vida, estadísticas, estado en el turno
// y lo que le da su casilla. Solo presenta: los datos vienen de G.
import { Badge, Gauge, StatTable } from '@bruceblay/materia-ui';
import { PLAYER_NAMES } from '../game/ChapultepecGame';
import { describeTile, unitStatus } from './unitInfo';
import { UnitPortrait } from '../art/UnitPortrait';

// El estado en el turno solo se muestra para el bando en turno: el otro conserva las marcas de su último turno
export const UnitPanel = ({ G, unit, hoverIndex, currentPlayer }) => {
  const hoveredTile = hoverIndex !== null && !G.cells[hoverIndex] ? hoverIndex : null;
  return (
    <>
      <h2 className="mako-label">Unidad</h2>
      {unit ? (
        <>
          <div className="unit-card">
            <UnitPortrait type={unit.type} player={unit.player} label={`Retrato: ${unit.name}`} />
            <div className="unit-card__info">
              <p className="unit-name">{unit.name}</p>
              <div className="unit-card__badges">
                <Badge variant={unit.player === '0' ? 'cyan' : 'yellow'}>{PLAYER_NAMES[unit.player]}</Badge>
                {unit.player === currentPlayer && (
                  <Badge variant={unit.hasActed ? 'default' : unit.hasMoved ? 'yellow' : 'cyan'}>{unitStatus(unit)}</Badge>
                )}
              </div>
            </div>
          </div>
          <Gauge variant="hp" label="HP" value={unit.hp} max={unit.maxHp} />
          <StatTable
            className="stats"
            rows={[
              { label: 'Ataque', value: unit.attack },
              { label: 'Defensa', value: unit.defense },
              { label: 'Movimiento', value: unit.movement },
              { label: 'Alcance', value: unit.minRange > 1 ? `${unit.minRange}-${unit.range}` : unit.range },
            ]}
          />
          {unit.range > 1 && <p className="muted">+1 de alcance al disparar hacia una casilla más baja.</p>}
          <p className="muted">{describeTile(G, unit.position)}</p>
        </>
      ) : (
        <p className="muted">Selecciona una unidad.</p>
      )}
      {hoveredTile !== null && <p className="muted">Casilla: {describeTile(G, hoveredTile)}</p>}
    </>
  );
};
