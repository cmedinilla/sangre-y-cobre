// src/board/Board.jsx
import { useEffect, useState } from 'react';
import { PLAYER_NAMES } from '../game/ChapultepecGame';
import { TERRAIN, attackTargets, computeDamage, currentRound, reachableCells } from '../game/rules';
import { BRIEFING, HISTORICAL_CONTEXT, getEpilogue } from '../content/historia';
import { Modal } from '../ui/Modal';
import './Board.css';

const SIDE_LABELS = { '0': 'México (Defensores)', '1': 'EEUU (Atacantes)' };

export const ChapultepecBoard = ({ G, ctx, moves, events, reset }) => {
  const { cells, units, terrain, elevation, map, ladders, scenario } = G;

  // Estado local de la UI: unidad seleccionada, casilla bajo el cursor y ventana abierta
  const [selectedId, setSelectedId] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [dialog, setDialog] = useState('briefing'); // 'briefing' | 'historia' | null
  const [started, setStarted] = useState(false);

  // La unidad seleccionada puede morir o dejar de ser válida tras un cambio de turno
  const selected = units[selectedId]?.player === ctx.currentPlayer && !units[selectedId].hasActed
    ? units[selectedId]
    : null;

  const reachable = selected && !selected.hasMoved ? reachableCells(G, selected.id) : [];
  const targets = selected ? attackTargets(G, selected.id) : [];
  const gameOver = Boolean(ctx.gameover);
  const round = Math.min(currentRound(ctx), scenario.maxRounds);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCellClick = (index) => {
    if (gameOver) return;
    const unit = units[cells[index]];

    // Clic en una unidad propia que aún puede actuar: seleccionarla (o deseleccionarla)
    if (unit && unit.player === ctx.currentPlayer) {
      if (unit.hasActed) return;
      setSelectedId(unit.id === selected?.id ? null : unit.id);
      return;
    }
    if (!selected) return;

    if (unit && targets.includes(unit.id)) {
      moves.attack(selected.id, unit.id);
      setSelectedId(null);
    } else if (reachable.includes(index)) {
      moves.moveUnit(selected.id, index);
    } else {
      setSelectedId(null);
    }
  };

  // `selected?.id` y no `selected.id`: el React Compiler lee las dependencias de este handler en cada
  // render, incluso cuando no hay unidad seleccionada
  const handleWait = () => {
    moves.wait(selected?.id);
    setSelectedId(null);
  };

  const handleEndTurn = () => {
    events.endTurn();
    setSelectedId(null);
  };

  const handleRestart = () => {
    reset();
    setSelectedId(null);
    setStarted(false);
    setDialog('briefing');
  };

  const hoveredUnit = units[cells[hoverIndex]];
  const forecast = selected && hoveredUnit && targets.includes(hoveredUnit.id)
    ? { attacker: selected, target: hoveredUnit, damage: computeDamage(G, selected.id, hoveredUnit.id) }
    : null;
  const inspected = hoveredUnit ?? selected;

  const renderUnit = (unit) => {
    const hpPercent = (unit.hp / unit.maxHp) * 100;
    return (
      <div className={`unit unit--p${unit.player} ${unit.hasActed ? 'unit--done' : ''}`}>
        <span className="unit__flag">{unit.player === '0' ? '🇲🇽' : '🇺🇸'}</span>
        <span className="unit__label">{unit.short}</span>
        <div className="unit__hp"><div style={{ width: `${hpPercent}%` }} /></div>
      </div>
    );
  };

  const describeTile = (index) => {
    const extras = [
      scenario.objectives.includes(index) && 'objetivo',
      ladders[index] !== undefined && 'escala',
    ].filter(Boolean);
    return `${TERRAIN[terrain[index]].label} · altura ${elevation[index]}${extras.length ? ` · ${extras.join(', ')}` : ''}`;
  };

  const epilogue = gameOver ? getEpilogue(ctx.gameover) : null;

  return (
    <div className="game">
      <header className="game__header">
        <h1>Sangre y Bronce: Chapultepec</h1>
        <p className={`turn-banner turn-banner--p${ctx.currentPlayer}`}>
          Ronda {round} / {scenario.maxRounds} · {SIDE_LABELS[ctx.currentPlayer]}
        </p>
      </header>

      <div className="game__layout">
        <div
          className="board"
          style={{ gridTemplateColumns: `repeat(${map.width}, var(--cell))` }}
          onContextMenu={(event) => { event.preventDefault(); setSelectedId(null); }}
          onMouseLeave={() => setHoverIndex(null)}
        >
          {cells.map((unitId, index) => {
            const isTarget = unitId && targets.includes(unitId);
            const classes = [
              'cell',
              `cell--${terrain[index]}`,
              `cell--h${elevation[index]}`,
              scenario.objectives.includes(index) && 'cell--objective',
              reachable.includes(index) && 'cell--reachable',
              isTarget && 'cell--target',
              selected?.position === index && 'cell--selected',
            ].filter(Boolean).join(' ');

            return (
              <div
                key={index}
                className={classes}
                onClick={() => handleCellClick(index)}
                onMouseEnter={() => setHoverIndex(index)}
              >
                <span className="cell__height">{elevation[index]}</span>
                {ladders[index] !== undefined && <span className="cell__marker">🪜</span>}
                {scenario.objectives.includes(index) && !unitId && <span className="cell__marker">★</span>}
                {unitId && renderUnit(units[unitId])}
              </div>
            );
          })}
        </div>

        <aside className="panel">
          <section className="panel__section">
            <h2>Unidad</h2>
            {inspected ? (
              <dl className="stats">
                <dt>Nombre</dt><dd>{inspected.name} ({PLAYER_NAMES[inspected.player]})</dd>
                <dt>HP</dt><dd>{inspected.hp} / {inspected.maxHp}</dd>
                <dt>Ataque</dt><dd>{inspected.attack}</dd>
                <dt>Defensa</dt><dd>{inspected.defense}</dd>
                <dt>Movimiento</dt><dd>{inspected.movement}</dd>
                <dt>Alcance</dt>
                <dd>{inspected.minRange > 1 ? `${inspected.minRange}–${inspected.range}` : inspected.range}</dd>
                <dt>Terreno</dt><dd>{describeTile(inspected.position)}</dd>
              </dl>
            ) : (
              <p className="muted">Selecciona una unidad.</p>
            )}
            {hoverIndex !== null && !hoveredUnit && (
              <p className="muted">Casilla: {describeTile(hoverIndex)}</p>
            )}
          </section>

          {forecast && (
            <section className="panel__section forecast">
              <h2>Pronóstico</h2>
              <p>
                {forecast.attacker.name} → {forecast.target.name}: <strong>-{forecast.damage} HP</strong>
                {forecast.damage >= forecast.target.hp && ' (eliminado)'}
              </p>
            </section>
          )}

          <section className="panel__section panel__actions">
            <button type="button" onClick={handleWait} disabled={!selected || gameOver}>
              Esperar
            </button>
            <button type="button" onClick={handleEndTurn} disabled={gameOver}>
              Fin de turno
            </button>
          </section>

          <section className="panel__section">
            <h2>Objetivo</h2>
            <p className="muted">{BRIEFING.objectives[ctx.currentPlayer]}</p>
            <div className="panel__links">
              <button type="button" onClick={() => setDialog('briefing')}>Informe de misión</button>
              <button type="button" onClick={() => setDialog('historia')}>Contexto histórico</button>
            </div>
          </section>

          <section className="panel__section">
            <h2>Registro</h2>
            <ol className="log">
              {G.log.map((entry, i) => <li key={G.log.length - i}>{entry}</li>)}
            </ol>
          </section>
        </aside>
      </div>

      {dialog === 'briefing' && (
        <Modal
          title={BRIEFING.title}
          subtitle={BRIEFING.date}
          actions={<button type="button" onClick={() => { setStarted(true); setDialog(null); }}>
            {started ? 'Volver' : 'Comenzar batalla'}
          </button>}
        >
          {BRIEFING.intro.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <h3>Objetivos</h3>
          <ul>
            <li><strong>EEUU:</strong> {BRIEFING.objectives['1']}</li>
            <li><strong>México:</strong> {BRIEFING.objectives['0']}</li>
          </ul>
          <h3>Regla especial</h3>
          <p>{BRIEFING.specialRule}</p>
          <h3>Cómo jugar</h3>
          <ul>
            {BRIEFING.controls.map(line => <li key={line}>{line}</li>)}
          </ul>
        </Modal>
      )}

      {dialog === 'historia' && (
        <Modal
          title={HISTORICAL_CONTEXT.title}
          actions={<button type="button" onClick={() => setDialog(null)}>Volver</button>}
        >
          {HISTORICAL_CONTEXT.sections.map(section => (
            <div key={section.heading}>
              <h3>{section.heading}</h3>
              <p>{section.body}</p>
            </div>
          ))}
        </Modal>
      )}

      {gameOver && dialog === null && (
        <Modal
          title={epilogue.title}
          subtitle={`Victoria: ${PLAYER_NAMES[ctx.gameover.winner]}`}
          actions={<>
            <button type="button" onClick={() => setDialog('historia')}>Contexto histórico</button>
            <button type="button" onClick={handleRestart}>Jugar de nuevo</button>
          </>}
        >
          <p>{epilogue.body}</p>
        </Modal>
      )}
    </div>
  );
};
