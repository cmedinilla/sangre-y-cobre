// src/board/Board.jsx
import { useEffect, useState } from 'react';
import { PLAYER_NAMES } from '../game/ChapultepecGame';
import { attackTargets, bestAttackFrom, currentRound, damageBreakdown, reachableCells } from '../game/rules';
import { describeAIMove, nextAIMove } from '../game/ai';
import { actionDuration } from '../render/animations';
import { BRIEFING, HISTORICAL_CONTEXT, getEpilogue } from '../content/historia';
import { Button, Command, CommandItem, Switch, Window, useSound } from '@bruceblay/materia-ui';
import { Modal } from '../ui/Modal';
import { IsoBoard } from './IsoBoard';
import { UnitPanel } from './UnitPanel';
import { Forecast } from './Forecast';
import { CombatLog } from './CombatLog';
import { TurnBanner } from './TurnBanner';
import { TurnToast } from './TurnToast';
import { TutorialTip } from './TutorialTip';
import { acknowledgeEvent, currentTip, initialTutorial, recordEvent } from './tutorial';
import { loadTutorialEnabled, saveTutorialEnabled } from './tutorialStorage';
import { startAudio } from '../audio/engine';
import { MUSICA_KEY, loadPreference, savePreference } from '../audio/preferences';
import { useGameAudio } from '../audio/useGameAudio';
import './Board.css';

const RIVAL = { '0': '1', '1': '0' };

// Ritmo del turno de la IA (ms): pausa antes de su primera acción, tiempo que se ve el anuncio
// de cada move y pausa tras ejecutarlo. Ninguna pasa de un segundo (spec modo-de-juego)
const PAUSA_INICIO_TURNO = 700;
const DURACION_ANUNCIO = 650;
const PAUSA_ENTRE_ACCIONES = 450;
// Margen tras la animación de la acción anterior antes de anunciar la siguiente (spec: Esperar a las animaciones)
const MARGEN_TRAS_ANIMACION = 120;

export const ChapultepecBoard = ({ G, ctx, moves, events, reset }) => {
  const { cells, units, scenario } = G;

  // Estado local de la UI: unidad seleccionada, casilla bajo el cursor y ventana abierta
  const [selectedId, setSelectedId] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [dialog, setDialog] = useState('briefing'); // 'briefing' | 'historia' | null
  // Modo de juego: null hasta elegirlo en el informe; `ai` es el bando que controla la IA (null en dos jugadores)
  const [mode, setMode] = useState(null);
  // Move de la IA anunciado y todavía sin ejecutar: { G, next, announce }
  const [aiPreview, setAiPreview] = useState(null);
  // Tutorial: preferencia recordada entre visitas y eventos de lo que hizo cada bando humano (src/board/tutorial.js)
  const [tutorialEnabled, setTutorialEnabled] = useState(loadTutorialEnabled);
  const [tutorial, setTutorial] = useState(initialTutorial);
  const sound = useSound();
  // «Música» se recuerda entre visitas; «Sonido» lo guarda SoundProvider en main.jsx
  const [musicEnabled, setMusicEnabled] = useState(() => loadPreference(MUSICA_KEY));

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

  // Registra lo que hace el bando humano en turno; el tutorial avanza con estos eventos
  const tutorialEvent = (event) => setTutorial(state => recordEvent(state, ctx.currentPlayer, event));

  const handleCellClick = (index) => {
    if (gameOver || !humanTurn) return;
    const unit = units[cells[index]];

    // Clic en una unidad propia que aún puede actuar: seleccionarla (o deseleccionarla)
    if (unit && unit.player === ctx.currentPlayer) {
      if (unit.hasActed) return;
      if (unit.id !== selected?.id) {
        tutorialEvent('seleccionar');
        if (unit.heavy) tutorialEvent('seleccionarArtilleria');
      }
      setSelectedId(unit.id === selected?.id ? null : unit.id);
      return;
    }
    if (!selected) return;

    if (unit && targets.includes(unit.id)) {
      moves.attack(selected.id, unit.id);
      tutorialEvent('actuar');
      setSelectedId(null);
    } else if (reachable.includes(index)) {
      moves.moveUnit(selected.id, index);
      tutorialEvent('mover');
    } else {
      setSelectedId(null);
    }
  };

  useGameAudio({ G, ctx, mode, sfxEnabled: sound.enabled, musicEnabled });

  const handleMusic = (enabled) => {
    setMusicEnabled(enabled);
    savePreference(MUSICA_KEY, enabled);
  };

  // `selected?.id` y no `selected.id`: el React Compiler lee las dependencias de este handler en cada
  // render, incluso cuando no hay unidad seleccionada
  const handleWait = () => {
    moves.wait(selected?.id);
    tutorialEvent('actuar');
    setSelectedId(null);
  };

  const handleEndTurn = () => {
    if (!humanTurn) return;
    tutorialEvent('finTurno');
    events.endTurn();
    setSelectedId(null);
  };

  const startBattle = (ai) => {
    // El audio necesita un gesto del usuario: se crea aquí, al elegir bando
    startAudio();
    setMode({ ai });
    setDialog(null);
  };

  const handleRestart = () => {
    reset();
    setTutorial(initialTutorial());
    setSelectedId(null);
    setMode(null);
    setDialog('briefing');
  };

  const hoveredUnit = units[cells[hoverIndex]];
  const announcedTarget = announce?.targetId != null ? units[announce.targetId] : null;

  // Pronóstico: enemigo a tiro bajo el cursor; si no, desde la mejor casilla a la que podría moverse
  // (solo informativo: el tablero marca esa casilla); y en el turno de la IA, el de su ataque anunciado
  let forecast = null;
  let previewPosition = null;
  if (selected && hoveredUnit && targets.includes(hoveredUnit.id)) {
    forecast = { attacker: selected, target: hoveredUnit, breakdown: damageBreakdown(G, selected.id, hoveredUnit.id) };
  } else if (selected && hoveredUnit && hoveredUnit.player !== selected.player) {
    const best = bestAttackFrom(G, selected.id, hoveredUnit.id);
    if (best) {
      forecast = { attacker: selected, target: hoveredUnit, breakdown: best.breakdown, fromMove: true };
      previewPosition = best.cell;
    }
  } else if (announcedUnit && announcedTarget) {
    forecast = { attacker: announcedUnit, target: announcedTarget, breakdown: damageBreakdown(G, announcedUnit.id, announcedTarget.id) };
  }
  const inspected = hoveredUnit ?? selected ?? announcedUnit;

  // El pronóstico tras moverse se registra al pasar el cursor, no en un efecto: se calcula igual que arriba
  const handleHover = (index) => {
    setHoverIndex(index);
    const target = units[cells[index]];
    if (humanTurn && selected && target && target.player !== selected.player && bestAttackFrom(G, selected.id, target.id)) {
      tutorialEvent('pronosticoTrasMover');
    }
  };

  const setTutorialPreference = (enabled) => {
    setTutorialEnabled(enabled);
    saveTutorialEnabled(enabled);
  };
  const tutorialStep = tutorialEnabled && humanTurn && !gameOver && dialog === null
    ? currentTip(tutorial, { player: ctx.currentPlayer, round })
    : null;

  const sideUnits = Object.values(units).filter(unit => unit.player === ctx.currentPlayer);
  const pending = sideUnits.filter(unit => !unit.hasActed).length;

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
        <TurnBanner
          round={round}
          maxRounds={scenario.maxRounds}
          player={ctx.currentPlayer}
          pending={pending}
          total={sideUnits.length}
          aiTurn={aiTurn}
        />
        <div className="game__sound">
          <span className="mako-label">Sonido</span>
          <Switch
            aria-label="Sonido"
            checked={sound.enabled}
            onCheckedChange={sound.setEnabled}
            offLabel="No"
            onLabel="Sí"
          />
          <span className="mako-label">Música</span>
          <Switch
            aria-label="Música"
            checked={musicEnabled}
            onCheckedChange={handleMusic}
            offLabel="No"
            onLabel="Sí"
          />
        </div>
      </header>

      <div className="game__layout">
        <Window flush className="board-frame">
          <TurnToast turnKey={ctx.turn} round={round} player={ctx.currentPlayer} active={mode !== null && !gameOver} />
          <IsoBoard
            G={G}
            reachable={boardReachable}
            targets={boardTargets}
            selectedPosition={boardSelectedPosition}
            previewPosition={previewPosition}
            onCellClick={handleCellClick}
            onCellHover={handleHover}
            onCancel={() => setSelectedId(null)}
          />
        </Window>

        <aside className="panel">
          {tutorialStep && (
            <TutorialTip
              {...tutorialStep}
              player={ctx.currentPlayer}
              onAcknowledge={() => tutorialEvent(acknowledgeEvent(tutorialStep.tip.id))}
              onClose={() => setTutorialPreference(false)}
            />
          )}

          <Window className="panel__section">
            <UnitPanel G={G} unit={inspected} hoverIndex={hoverIndex} currentPlayer={ctx.currentPlayer} />
          </Window>

          {forecast && <Forecast {...forecast} />}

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
            <CombatLog entries={G.log} />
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
              <div className="briefing__tutorial">
                <span className="mako-label">Tutorial</span>
                <Switch
                  aria-label="Tutorial"
                  checked={tutorialEnabled}
                  onCheckedChange={setTutorialPreference}
                  offLabel="No"
                  onLabel="Sí"
                />
                <span className="muted">Consejos durante las tres primeras rondas.</span>
              </div>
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
