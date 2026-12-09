// src/board/Forecast.jsx
// Pronóstico de un ataque: total, desglose (de damageBreakdown, la misma fuente que aplica el daño)
// y la vida del objetivo antes → después. `fromMove`: se calculó desde una casilla a la que habría que moverse.
import { Alert, AlertDescription, AlertTitle } from '@bruceblay/materia-ui';
import { describeBreakdown } from './unitInfo';

export const Forecast = ({ attacker, target, breakdown, fromMove = false }) => {
  const after = Math.max(0, target.hp - breakdown.total);
  return (
    <Alert variant="destructive" compact className="forecast">
      <AlertTitle>{fromMove ? 'Pronóstico tras moverse' : 'Pronóstico'}</AlertTitle>
      <AlertDescription>
        <span className="forecast__line">
          {attacker.name} → {target.name}: <span className="mako-red">-{breakdown.total} HP</span>
          {after === 0 && ' (eliminado)'}
        </span>
        <span className="forecast__detail">{describeBreakdown(breakdown)}{breakdown.total === 1 ? ' (mínimo 1)' : ''}</span>
        <span className="forecast__detail">HP {target.hp} → {after}</span>
      </AlertDescription>
    </Alert>
  );
};
