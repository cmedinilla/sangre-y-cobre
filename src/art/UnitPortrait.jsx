// src/art/UnitPortrait.jsx
import { useEffect, useRef } from 'react';
import { cachedCanvas } from './pixelCanvas';
import { PORTRAIT_SIZE, unitPortrait } from './sprites';
import './UnitPortrait.css';

export const UnitPortrait = ({ type, player, scale = 3, label }) => {
  const ref = useRef(null);

  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    ctx.clearRect(0, 0, PORTRAIT_SIZE.width, PORTRAIT_SIZE.height);
    ctx.drawImage(cachedCanvas(`portrait:${type}`, () => unitPortrait(type)), 0, 0);
  }, [type]);

  return (
    <canvas
      ref={ref}
      className={`unit-portrait unit-portrait--p${player}`}
      width={PORTRAIT_SIZE.width}
      height={PORTRAIT_SIZE.height}
      style={{ width: PORTRAIT_SIZE.width * scale, height: PORTRAIT_SIZE.height * scale }}
      role="img"
      aria-label={label}
    />
  );
};
