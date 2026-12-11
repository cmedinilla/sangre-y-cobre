// src/board/Board.jsx
import { useEffect, useEffectEvent, useState } from 'react';
import { PLAYER_NAMES } from '../game/ChapultepecGame';
import { attackTargets, bestAttackFrom, currentRound, damageBreakdown, reachableCells } from '../game/rules';
import { describeAIMove, nextAIMove } from '../game/ai';
import { BRIEFING, HISTORICAL_CONTEXT, getEpilogue } from '../content/historia';
import { CHAPULTEPEC_MAP } from '../game/maps/chapultepec';
import { Button, Command, CommandItem, Switch, Window, useSound } from '@bruceblay/materia-ui';
import { Modal } from '../ui/Modal';
import { IsoBoard } from './IsoBoard';
import { UnitPanel } from './UnitPanel';
import { Forecast } from './Forecast';
import { CombatLog } from './CombatLog';
import { TurnBanner } from './TurnBanner';
import { TurnToast } from './TurnToast';
import { TutorialTip } from './TutorialTip';
import { TitleScreen } from './TitleScreen';
import { StartScreen } from './StartScreen';
import { CreditsDialog, SettingsDialog } from './SettingsDialog';
import { ConfirmDialog, PauseMenu } from './PauseMenu';
import { EndScreen } from './EndScreen';
import { battleSummary, endingHeadline } from './battleSummary';
import { acknowledgeEvent, currentTip, initialTutorial, recordEvent } from './tutorial';
import { aiDelay, announceDuration } from './aiPacing';
import { resolveTap } from './touch';
import { useDisplayMode } from './useDisplayMode';
import { RotateNotice } from './RotateNotice';
import { loadSpeed, saveSpeed } from './speedStorage';
import { loadTutorialEnabled, saveTutorialEnabled } from './tutorialStorage';
import { startAudio } from '../audio/engine';
import { MUSICA_KEY, loadPreference, savePreference } from '../audio/preferences';
import { useGameAudio } from '../audio/useGameAudio';
import './Board.css';

const RIVAL = { '0': '1', '1': '0' };


// `savedGame` ({ round, mode } o null), `persistGame`, `resumeGame` y `discardGame` vienen de GameClient.jsx
export const ChapultepecBoard = ({
  G, ctx, moves, events, reset, savedGame = null, persistGame = () => {}, resumeGame = () => null, discardGame = () => {},
}) => {
  const { cells, units, scenario } = G;

  // Estado local de la UI: unidad seleccionada, casilla bajo el cursor (o enfocada con el dedo) y ventana abierta
  const [selectedId, setSelectedId] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  // Si la casilla de hoverIndex se enfocó con el dedo: { turn, selectedId } del momento del toque. Con el dedo no
  // hay un `pointerover` que la corrija, así que el foco caduca solo al cambiar el turno o la selección
  const [touchFocus, setTouchFocus] = useState(null);
  // Ventana abierta: 'inicio' («Pulsa para empezar») | 'titulo' | 'briefing' | 'historia' | 'ajustes' | 'creditos' | 'pausa'
  // | 'confirmar-reinicio' | 'confirmar-salida' | null. `returnTo` es la ventana a la que vuelve «Volver»
  const [dialog, setDialog] = useState('inicio');
  const [returnTo, setReturnTo] = useState(null);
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
  // Velocidad del juego (×1, ×2, ×4), recordada entre visitas; divide pausas de la IA, animaciones y efectos
  const [speed, setSpeed] = useState(loadSpeed);
  // Turno de la IA que el jugador pidió saltar (ctx.turn), o null. El salto acaba solo al cambiar de turno
  const [skipTurn, setSkipTurn] = useState(null);
  // Dispositivo (spec juego-en-movil): dedo como puntero principal, ventana baja y teléfono en vertical
  const { coarse, compact, rotate } = useDisplayMode();

  const gameOver = Boolean(ctx.gameover);
  const aiPlayer = mode?.ai ?? null;
  const humanTurn = mode !== null && aiPlayer !== ctx.currentPlayer;
  // Con la batalla en marcha, cualquier ventana abierta viene de la pausa: la IA y el tablero se detienen.
  // El aviso para girar el teléfono detiene igual, sin abrir ventana: al girar, todo sigue donde estaba
  const paused = mode !== null && !gameOver && (dialog !== null || rotate);
  const aiTurn = mode !== null && aiPlayer === ctx.currentPlayer && !gameOver && !paused;
  // Saltando el turno de la IA: sin anuncios, pausas, animaciones ni efectos de combate. La pausa lo detiene
  // (aiTurn es falso) y al continuar sigue, porque el salto es de este turno
  const skipping = mode !== null && aiPlayer === ctx.currentPlayer && !gameOver && skipTurn === ctx.turn;

  // La unidad seleccionada puede morir o dejar de ser válida tras un cambio de turno
  const selected = humanTurn && units[selectedId]?.player === ctx.currentPlayer && !units[selectedId].hasActed
    ? units[selectedId]
    : null;

  const touchFocusStale = touchFocus !== null
    && (touchFocus.turn !== ctx.turn || touchFocus.selectedId !== (selected?.id ?? null));
  // La casilla que hace de cursor: la del ratón o la enfocada con el dedo (si no caducó)
  const pointIndex = touchFocusStale ? null : hoverIndex;
  const focusPosition = touchFocus !== null && !touchFocusStale ? hoverIndex : null;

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

  // Escape: deselecciona; sin selección, con la batalla en marcha, abre la pausa. Si había una ventana
  // abierta al pulsarlo, la cierra su propio diálogo (Radix) y aquí no se hace nada. Se escucha en captura en
  // window para leer el DOM antes de que Radix cierre la ventana (si no, la pausa se reabriría al cerrarla)
  const canPause = mode !== null && !gameOver && dialog === null && !rotate;
  // Espacio salta el turno de la IA (solo en su turno y sin ventanas abiertas). Fuera de las ventanas nunca
  // activa el control con foco: un Espacio de más tras el salto no debe pulsar «Fin de turno» (Enter sí lo hace)
  const turn = ctx.turn;
  useEffect(() => {
    const onKeyDown = (event) => {
      if (document.querySelector('[role="dialog"]')) return;
      if (event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        if (aiTurn && !event.repeat) setSkipTurn(turn);
        return;
      }
      if (event.key !== 'Escape') return;
      if (selectedId !== null) setSelectedId(null);
      else if (canPause) setDialog('pausa');
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedId, canPause, aiTurn, turn]);

  // Turno de la IA, un move por estado nuevo y en dos fases para que el jugador pueda seguirlo:
  // 1) tras una pausa decide el move y lo anuncia (o termina el turno si no queda nada); las esperas y,
  //    al saltar el turno, todos los moves se aplican sin anuncio;
  // 2) tras mostrar el anuncio, despacha el move. La limpieza de cada fase evita despachos duplicados (StrictMode).
  // Los tiempos salen de aiPacing.js y se dividen por la velocidad
  const turnStarted = Object.values(units)
    .some(unit => unit.player === ctx.currentPlayer && (unit.hasMoved || unit.hasActed));

  const delay = aiDelay({ lastAction: G.lastAction, turnStarted, speed, skipping });

  useEffect(() => {
    if (!aiTurn || announce) return undefined;
    const timer = setTimeout(() => {
      const next = nextAIMove(G, ctx.currentPlayer);
      if (!next) events.endTurn();
      else if (skipping || next.move === 'wait') moves[next.move](...next.args);
      else setAiPreview({ G, next, announce: describeAIMove(G, next) });
    }, delay);
    return () => clearTimeout(timer);
  }, [aiTurn, announce, delay, skipping, G, ctx.currentPlayer, events, moves]);

  useEffect(() => {
    if (!announce) return undefined;
    const { next } = aiPreview;
    const timer = setTimeout(() => {
      setAiPreview(null);
      moves[next.move](...next.args);
    }, skipping ? 0 : announceDuration(speed));
    return () => clearTimeout(timer);
  }, [announce, aiPreview, moves, skipping, speed]);

  // Partida guardada: con la batalla en marcha se guarda en cada estado nuevo; al terminar se borra.
  // Sin modo (título, informe) no se toca, así que «Salir al menú» conserva el último guardado
  const saveBattle = useEffectEvent(() => {
    if (gameOver) discardGame();
    else persistGame(mode);
  });
  useEffect(() => {
    if (mode !== null) saveBattle();
  }, [G, ctx, mode]);

  // Registra lo que hace el bando humano en turno; el tutorial avanza con estos eventos
  const tutorialEvent = (event) => setTutorial(state => recordEvent(state, ctx.currentPlayer, event));

  const clearTouchFocus = () => {
    setHoverIndex(null);
    setTouchFocus(null);
  };

  // Con el dedo (spec juego-en-movil): el primer toque enfoca y el segundo, sobre la misma casilla, mueve o ataca.
  // La decisión es de touch.js; aquí solo se despacha con los mismos moves y eventos del tutorial que el clic
  const handleTap = (index) => {
    if (gameOver || paused || mode === null) return;
    const unit = units[cells[index]];
    const tap = resolveTap({
      index,
      focus: focusPosition,
      unit,
      selected,
      currentPlayer: ctx.currentPlayer,
      humanTurn,
      reachable,
      targets,
    });
    if (tap.type === 'focus') {
      handleHover(index);
      setTouchFocus({ turn: ctx.turn, selectedId: selected?.id ?? null });
      return;
    }
    clearTouchFocus();
    if (tap.type === 'select') {
      tutorialEvent('seleccionar');
      if (unit.heavy) tutorialEvent('seleccionarArtilleria');
      setSelectedId(unit.id);
    } else if (tap.type === 'deselect' || tap.type === 'cancel') {
      setSelectedId(null);
    } else if (tap.type === 'attack') {
      moves.attack(selected?.id, unit.id);
      tutorialEvent('actuar');
      setSelectedId(null);
    } else if (tap.type === 'move') {
      moves.moveUnit(selected?.id, index);
      tutorialEvent('mover');
    }
  };

  const handleCellClick = (index, detail) => {
    if (detail?.touch) {
      handleTap(index);
      return;
    }
    if (gameOver || !humanTurn || paused) return;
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

  useGameAudio({ G, ctx, mode, menu: dialog !== 'inicio', sfxEnabled: sound.enabled, musicEnabled, speed, skipping });

  const handleSpeed = (next) => {
    setSpeed(next);
    saveSpeed(next);
  };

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

  // «Pulsa para empezar»: el gesto que deja crear el audio; desde aquí suena la música del título
  const handleStart = () => {
    startAudio();
    setDialog('titulo');
  };

  const startBattle = (ai) => {
    // Por si el contexto quedó suspendido; no cuesta nada si ya existe
    startAudio();
    setMode({ ai });
    setDialog(null);
  };

  // Revancha y «Reiniciar batalla»: desde el principio con el mismo modo, sin pasar por el informe
  const restartBattle = () => {
    startAudio();
    reset();
    setTutorial(initialTutorial());
    setSelectedId(null);
    setSkipTurn(null);
    setReturnTo(null);
    setDialog(null);
  };

  // «Salir al menú» y «Menú principal»: vuelve al título con una partida nueva detrás; la jugada queda guardada
  // para «Continuar» (si terminó, ya se borró). Sin modo, la IA no juega y vuelve la música del título
  const exitToTitle = () => {
    reset();
    setTutorial(initialTutorial());
    setSelectedId(null);
    setSkipTurn(null);
    setMode(null);
    setReturnTo(null);
    setDialog('titulo');
  };

  // Abre una ventana secundaria recordando a dónde vuelve
  const openFrom = (from, next) => {
    setReturnTo(from);
    setDialog(next);
  };
  const goBack = () => {
    setDialog(returnTo);
    setReturnTo(null);
  };

  // «Continuar»: restaura la partida guardada con su modo. La restaurada no trae lastAction, así que nada se
  // anima, y useGameAudio no suena en el render en que empieza la batalla (ni turno ni escalas por el salto)
  const continueBattle = () => {
    startAudio();
    const savedMode = resumeGame();
    if (!savedMode) return;
    setMode(savedMode);
    setTutorial(initialTutorial());
    setSelectedId(null);
    setSkipTurn(null);
    setReturnTo(null);
    setDialog(null);
  };

  const handleTitle = (option) => {
    if (option === 'nueva') setDialog('briefing');
    else if (option === 'continuar') continueBattle();
    else openFrom('titulo', option);
  };

  const handlePause = (option) => {
    if (option === 'continuar') setDialog(null);
    else if (option === 'informe') openFrom('pausa', 'briefing');
    else if (option === 'reiniciar') setDialog('confirmar-reinicio');
    else if (option === 'salir') setDialog('confirmar-salida');
    else openFrom('pausa', option);
  };

  const hoveredUnit = units[cells[pointIndex]];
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

  // El ratón manda: un hover real sustituye al foco del dedo (portátiles con pantalla táctil)
  const handleMouseHover = (index) => {
    setTouchFocus(null);
    handleHover(index);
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
  const headline = gameOver ? endingHeadline(ctx.gameover, aiPlayer, PLAYER_NAMES) : null;
  const summary = gameOver ? battleSummary(G, round, CHAPULTEPEC_MAP.units) : null;

  // Menú de comandos estilo FF7: el valor queda en null para que cada clic vuelva a disparar la acción
  const handleCommand = (command) => {
    if (command === 'esperar') handleWait();
    else if (command === 'fin') handleEndTurn();
    else if (command === 'pausa' && canPause) setDialog('pausa');
    else if (command === 'saltar' && aiTurn) setSkipTurn(ctx.turn);
  };

  const turnBanner = (
    <TurnBanner
      round={round}
      maxRounds={scenario.maxRounds}
      player={ctx.currentPlayer}
      pending={pending}
      total={sideUnits.length}
      aiTurn={aiTurn}
      compact={compact}
    />
  );

  const gameClass = ['game', (dialog === 'titulo' || dialog === 'inicio') && 'game--titulo', compact && 'game--compacta']
    .filter(Boolean).join(' ');

  return (
    <div className={gameClass}>
      {/* En el diseño compacto no hay encabezado: «Sonido» y «Música» siguen en Ajustes y el turno va sobre el tablero */}
      {!compact && <header className="game__header">
        <Window badge className="game__title">
          <h1>Sangre y Bronce: Chapultepec</h1>
        </Window>
        {turnBanner}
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
      </header>}

      <div className="game__layout">
        <Window flush className="board-frame">
          {compact && <div className="board-frame__turn">{turnBanner}</div>}
          <TurnToast turnKey={ctx.turn} round={round} player={ctx.currentPlayer} active={mode !== null && !gameOver} />
          <IsoBoard
            G={G}
            reachable={boardReachable}
            targets={boardTargets}
            selectedPosition={boardSelectedPosition}
            previewPosition={previewPosition}
            focusPosition={focusPosition}
            speed={speed}
            instant={skipping}
            onCellClick={handleCellClick}
            onCellHover={handleMouseHover}
            onCancel={() => setSelectedId(null)}
          />
        </Window>

        <aside className="panel">
          {tutorialStep && (
            <TutorialTip
              {...tutorialStep}
              player={ctx.currentPlayer}
              touch={coarse}
              onAcknowledge={() => tutorialEvent(acknowledgeEvent(tutorialStep.tip.id))}
              onClose={() => setTutorialPreference(false)}
            />
          )}

          <Window className="panel__section">
            <UnitPanel G={G} unit={inspected} hoverIndex={pointIndex} currentPlayer={ctx.currentPlayer} />
          </Window>

          {forecast && <Forecast {...forecast} />}

          <Window className="panel__section panel__menu">
            <Command aria-label="Comandos" value={null} onValueChange={handleCommand}>
              <CommandItem value="esperar" disabled={!selected || gameOver}>Esperar</CommandItem>
              <CommandItem value="fin" disabled={gameOver || !humanTurn}>Fin de turno</CommandItem>
              <CommandItem value="saltar" disabled={!aiTurn}>Saltar turno</CommandItem>
              <CommandItem value="pausa" disabled={!canPause}>Pausa</CommandItem>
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
          onClose={mode ? goBack : undefined}
          actions={mode ? (
            <Button onClick={goBack} sound="confirm">Volver</Button>
          ) : (
            <>
              <Button variant="ghost" sound="cancel" onClick={() => setDialog('titulo')}>Volver al menú</Button>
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
            {(coarse ? BRIEFING.controlsTouch : BRIEFING.controls).map(line => <li key={line}>{line}</li>)}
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
          onClose={goBack}
          actions={<Button variant="ghost" sound="cancel" onClick={goBack}>Volver</Button>}
        >
          {HISTORICAL_CONTEXT.sections.map(section => (
            <div key={section.heading}>
              <h3 className="mako-label">{section.heading}</h3>
              <p>{section.body}</p>
            </div>
          ))}
        </Modal>
      )}

      {rotate && <RotateNotice />}

      {dialog === 'inicio' && <StartScreen onStart={handleStart} />}
      {dialog === 'titulo' && <TitleScreen savedGame={savedGame} onSelect={handleTitle} />}

      {dialog === 'ajustes' && (
        <SettingsDialog
          sound={sound.enabled}
          onSound={sound.setEnabled}
          music={musicEnabled}
          onMusic={handleMusic}
          tutorial={tutorialEnabled}
          onTutorial={setTutorialPreference}
          speed={speed}
          onSpeed={handleSpeed}
          onClose={goBack}
        />
      )}

      {dialog === 'creditos' && <CreditsDialog onClose={goBack} />}

      {dialog === 'pausa' && <PauseMenu onSelect={handlePause} />}

      {dialog === 'confirmar-reinicio' && (
        <ConfirmDialog
          title="Reiniciar batalla"
          text="La batalla empezará otra vez desde la ronda 1, con el mismo bando. Se pierde lo jugado."
          confirmLabel="Reiniciar"
          onConfirm={restartBattle}
          onCancel={() => setDialog('pausa')}
        />
      )}

      {dialog === 'confirmar-salida' && (
        <ConfirmDialog
          title="Salir al menú"
          text="La partida queda guardada; podrás continuarla desde el título."
          confirmLabel="Salir"
          onConfirm={exitToTitle}
          onCancel={() => setDialog('pausa')}
        />
      )}

      {gameOver && dialog === null && (
        <EndScreen
          headline={headline}
          epilogue={epilogue}
          summary={summary}
          playerNames={PLAYER_NAMES}
          onRevancha={restartBattle}
          onMenu={exitToTitle}
          onHistoria={() => setDialog('historia')}
        />
      )}
    </div>
  );
};
