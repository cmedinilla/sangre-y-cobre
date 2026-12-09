// src/board/Board.jsx
import { useEffect, useState } from 'react';
import { PLAYER_NAMES } from '../game/ChapultepecGame';
import { TERRAIN, attackTargets, computeDamage, currentRound, reachableCells } from '../game/rules';
import { describeAIMove, nextAIMove } from '../game/ai';
import { actionDuration } from '../render/animations';
import { BRIEFING, HISTORICAL_CONTEXT, getEpilogue } from '../content/historia';
import {
  Alert, AlertDescription, AlertTitle, Badge, Banner, Button, Command, CommandItem,
  Gauge, StatTable, Switch, Window, useSound,
} from '@bruceblay/materia-ui';
import { Modal } from '../ui/Modal';
import { IsoBoard } from './IsoBoard';
import { UnitPortrait } from '../art/UnitPortrait';
import './Board.css';

const SIDE_LABELS = { '0': 'México (Defensores)', '1': 'EEUU (Atacantes)' };
const RIVAL = { '0': '1', '1': '0' };

// Ritmo del turno de la IA (ms): pausa antes de su primera acción, tiempo que se ve el anuncio
// de cada move y pausa tras ejecutarlo. Ninguna pasa de un segundo (spec modo-de-juego)
const PAUSA_INICIO_TURNO = 700;
const DURACION_ANUNCIO = 650;
const PAUSA_ENTRE_ACCIONES = 450;
// Margen tras la animación de la acción anterior antes de anunciar la siguiente (spec: Esperar a las animaciones)
const MARGEN_TRAS_ANIMACION = 120;

export const ChapultepecBoard = ({ G, ctx, moves, events, reset }) => {
  const { cells, units, terrain, elevation, ladders, scenario } = G;

  // Estado local de la UI: unidad seleccionada, casilla bajo el cursor y ventana abierta
  const [selectedId, setSelectedId] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [dialog, setDialog] = useState('briefing'); // 'briefing' | 'historia' | null
  // Modo de juego: null hasta elegirlo en el informe; `ai` es el bando que controla la IA (null en dos jugadores)
  const [mode, setMode] = useState(null);
  // Move de la IA anunciado y todavía sin ejecutar: { G, next, announce }
  const [aiPreview, setAiPreview] = useState(null);
  const sound = useSound();

  const gameOver = Boolean(ctx.gameover);
  const aiPlayer = mode?.ai ?? null;
  const humanTurn = mode !== null && aiPlayer !== ctx.currentPlayer;
  const aiTurn = mode !== null && aiPlayer === ctx.currentPlayer && !gameOver;

  // La unidad seleccionada puede morir o dejar de ser válida tras un cambio de turno
  const selected = humanTurn && units[selectedId]?.player === ctx.currentPlayer && !units[selectedId].hasActed
    ? units[selectedId]
    : null;

  const reachable = selected && !selected.hasMoved ? reachableCells(G, selected.id) : [];
  const targets = selected ? attackTargets(G, selected.id) : [];

  // El anuncio solo vale para el estado en que se calculó: tras ejecutarse, reiniciar o terminar la partida
  // deja de mostrarse sin esperar a limpiarlo
  const announce = aiTurn && aiPreview?.G === G ? aiPreview.announce : null;
  const announcedUnit = announce ? units[announce.unitId] : null;
  const boardReachable = announce ? (announce.moveTo !== null ? [announce.moveTo] : []) : reachable;
  const boardTargets = announce ? (announce.targetId !== null ? [announce.targetId] : []) : targets;
  const boardSelectedPosition = announce ? announce.position : selected?.position ?? null;
  const round = Math.min(currentRound(ctx), scenario.maxRounds);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Turno de la IA, un move por estado nuevo y en dos fases para que el jugador pueda seguirlo:
  // 1) tras una pausa decide el move y lo anuncia (o termina el turno si no queda nada);
  // 2) tras mostrar el anuncio, despacha el move. La limpieza de cada fase evita despachos duplicados (StrictMode)
  const turnStarted = Object.values(units)
    .some(unit => unit.player === ctx.currentPlayer && (unit.hasMoved || unit.hasActed));

  const pauseAfterAction = Math.max(PAUSA_ENTRE_ACCIONES, actionDuration(G.lastAction) + MARGEN_TRAS_ANIMACION);

  useEffect(() => {
    if (!aiTurn || announce) return undefined;
    const timer = setTimeout(() => {
      const next = nextAIMove(G, ctx.currentPlayer);
      if (next) setAiPreview({ G, next, announce: describeAIMove(G, next) });
      else events.endTurn();
    }, turnStarted ? pauseAfterAction : PAUSA_INICIO_TURNO);
    return () => clearTimeout(timer);
  }, [aiTurn, announce, turnStarted, pauseAfterAction, G, ctx.currentPlayer, events]);

  useEffect(() => {
    if (!announce) return undefined;
    const { next } = aiPreview;
    const timer = setTimeout(() => {
      setAiPreview(null);
      moves[next.move](...next.args);
    }, DURACION_ANUNCIO);
    return () => clearTimeout(timer);
  }, [announce, aiPreview, moves]);

  const handleCellClick = (index) => {
    if (gameOver || !humanTurn) return;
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
    if (!humanTurn) return;
    events.endTurn();
    setSelectedId(null);
  };

  const startBattle = (ai) => {
    setMode({ ai });
    setDialog(null);
  };

  const handleRestart = () => {
    reset();
    setSelectedId(null);
    setMode(null);
    setDialog('briefing');
  };

  const hoveredUnit = units[cells[hoverIndex]];
  const announcedTarget = announce?.targetId != null ? units[announce.targetId] : null;
  let forecast = null;
  if (selected && hoveredUnit && targets.includes(hoveredUnit.id)) {
    forecast = { attacker: selected, target: hoveredUnit, damage: computeDamage(G, selected.id, hoveredUnit.id) };
  } else if (announcedUnit && announcedTarget) {
    // Anuncio de un ataque de la IA: el mismo pronóstico que vería el jugador
    forecast = { attacker: announcedUnit, target: announcedTarget, damage: computeDamage(G, announcedUnit.id, announcedTarget.id) };
  }
  const inspected = hoveredUnit ?? selected ?? announcedUnit;

  const describeTile = (index) => {
    const extras = [
      scenario.objectives.includes(index) && 'objetivo',
      ladders[index] !== undefined && 'escala',
    ].filter(Boolean);
    return `${TERRAIN[terrain[index]].label} · altura ${elevation[index]}${extras.length ? ` · ${extras.join(', ')}` : ''}`;
  };


  const epilogue = gameOver ? getEpilogue(ctx.gameover) : null;

  // Menú de comandos estilo FF7: el valor queda en null para que cada clic vuelva a disparar la acción
  const handleCommand = (command) => {
    if (command === 'esperar') handleWait();
    else if (command === 'fin') handleEndTurn();
    else if (command === 'informe') setDialog('briefing');
    else if (command === 'historia') setDialog('historia');
  };

  return (
    <div className="game">
      <header className="game__header">
        <Window badge className="game__title">
          <h1>Sangre y Bronce: Chapultepec</h1>
        </Window>
        <Banner className={`turn-banner turn-banner--p${ctx.currentPlayer}`}>
          <span className="mako-label">Ronda</span>
          <span className="mako-num">{round}/{scenario.maxRounds}</span>
          <span>{SIDE_LABELS[ctx.currentPlayer]}</span>
          {aiTurn && <span className="turn-banner__ai">IA jugando…</span>}
        </Banner>
        <div className="game__sound">
          <span className="mako-label">Sonido</span>
          <Switch
            aria-label="Sonido"
            checked={sound.enabled}
            onCheckedChange={sound.setEnabled}
            offLabel="No"
            onLabel="Sí"
          />
        </div>
      </header>

      <div className="game__layout">
        <Window flush className="board-frame">
          <IsoBoard
            G={G}
            reachable={boardReachable}
            targets={boardTargets}
            selectedPosition={boardSelectedPosition}
            onCellClick={handleCellClick}
            onCellHover={setHoverIndex}
            onCancel={() => setSelectedId(null)}
          />
        </Window>

        <aside className="panel">
          <Window className="panel__section">
            <h2 className="mako-label">Unidad</h2>
            {inspected ? (
              <>
                <div className="unit-card">
                  <UnitPortrait
                    type={inspected.type}
                    player={inspected.player}
                    label={`Retrato: ${inspected.name}`}
                  />
                  <div className="unit-card__info">
                    <p className="unit-name">{inspected.name}</p>
                    <Badge variant={inspected.player === '0' ? 'cyan' : 'yellow'}>
                      {PLAYER_NAMES[inspected.player]}
                    </Badge>
                  </div>
                </div>
                <Gauge variant="hp" label="HP" value={inspected.hp} max={inspected.maxHp} />
                <StatTable
                  className="stats"
                  rows={[
                    { label: 'Ataque', value: inspected.attack },
                    { label: 'Defensa', value: inspected.defense },
                    { label: 'Movimiento', value: inspected.movement },
                    {
                      label: 'Alcance',
                      value: inspected.minRange > 1 ? `${inspected.minRange}-${inspected.range}` : inspected.range,
                    },
                  ]}
                />
                <p className="muted">{describeTile(inspected.position)}</p>
              </>
            ) : (
              <p className="muted">Selecciona una unidad.</p>
            )}
            {hoverIndex !== null && !hoveredUnit && (
              <p className="muted">Casilla: {describeTile(hoverIndex)}</p>
            )}
          </Window>

          {forecast && (
            <Alert variant="destructive" compact className="forecast">
              <AlertTitle>Pronóstico</AlertTitle>
              <AlertDescription>
                {forecast.attacker.name} → {forecast.target.name}:{' '}
                <span className="mako-red">-{forecast.damage} HP</span>
                {forecast.damage >= forecast.target.hp && ' (eliminado)'}
              </AlertDescription>
            </Alert>
          )}

          <Window className="panel__section panel__menu">
            <Command aria-label="Comandos" value={null} onValueChange={handleCommand}>
              <CommandItem value="esperar" disabled={!selected || gameOver}>Esperar</CommandItem>
              <CommandItem value="fin" disabled={gameOver || !humanTurn}>Fin de turno</CommandItem>
              <CommandItem value="informe">Informe de misión</CommandItem>
              <CommandItem value="historia">Contexto histórico</CommandItem>
            </Command>
          </Window>

          <Window className="panel__section">
            <h2 className="mako-label">Objetivo</h2>
            <p className="objective">{BRIEFING.objectives[aiPlayer !== null ? RIVAL[aiPlayer] : ctx.currentPlayer]}</p>
          </Window>

          <Window className="panel__section">
            <h2 className="mako-label">Registro</h2>
            <ol className="log mako-scroll">
              {G.log.map((entry, i) => <li key={G.log.length - i}>{entry}</li>)}
            </ol>
          </Window>
        </aside>
      </div>

      {dialog === 'briefing' && (
        <Modal
          title={BRIEFING.title}
          subtitle={BRIEFING.date}
          // El informe inicial no se cierra sin elegir modo (sin onClose, Escape no lo cierra)
          onClose={mode ? () => setDialog(null) : undefined}
          actions={mode ? (
            <Button onClick={() => setDialog(null)} sound="confirm">Volver</Button>
          ) : (
            <>
              <Button onClick={() => startBattle('1')} sound="confirm">{BRIEFING.modes['0']}</Button>
              <Button onClick={() => startBattle('0')} sound="confirm">{BRIEFING.modes['1']}</Button>
              <Button variant="ghost" onClick={() => startBattle(null)} sound="confirm">{BRIEFING.modes.both}</Button>
            </>
          )}
        >
          {BRIEFING.intro.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <h3 className="mako-label">Objetivos</h3>
          <ul>
            <li><strong>EEUU:</strong> {BRIEFING.objectives['1']}</li>
            <li><strong>México:</strong> {BRIEFING.objectives['0']}</li>
          </ul>
          <h3 className="mako-label">Regla especial</h3>
          <p>{BRIEFING.specialRule}</p>
          <h3 className="mako-label">Cómo jugar</h3>
          <ul>
            {BRIEFING.controls.map(line => <li key={line}>{line}</li>)}
          </ul>
          {!mode && (
            <>
              <h3 className="mako-label">{BRIEFING.modes.heading}</h3>
              <p>{BRIEFING.modes.hint}</p>
            </>
          )}
        </Modal>
      )}

      {dialog === 'historia' && (
        <Modal
          title={HISTORICAL_CONTEXT.title}
          onClose={() => setDialog(null)}
          actions={<Button variant="ghost" sound="cancel" onClick={() => setDialog(null)}>Volver</Button>}
        >
          {HISTORICAL_CONTEXT.sections.map(section => (
            <div key={section.heading}>
              <h3 className="mako-label">{section.heading}</h3>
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
            <Button variant="ghost" onClick={() => setDialog('historia')}>Contexto histórico</Button>
            <Button onClick={handleRestart} sound="save">Jugar de nuevo</Button>
          </>}
        >
          <p>{epilogue.body}</p>
        </Modal>
      )}
    </div>
  );
};
