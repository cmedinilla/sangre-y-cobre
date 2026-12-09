// src/board/unitInfo.js
// Textos del panel de unidad, puros (probados en unitInfo.test.js).
import { TERRAIN } from '../game/rules';

export const unitStatus = (unit) => {
  if (unit.hasActed) return 'Ya actuó';
  if (unit.hasMoved) return 'Ya se movió';
  return 'Puede moverse';
};

// "Bosque · altura 2 · cobertura +1 · objetivo"
export const describeTile = (G, index) => {
  const terrain = TERRAIN[G.terrain[index]];
  const parts = [terrain.label, `altura ${G.elevation[index]}`];
  if (terrain.cover) parts.push(`cobertura +${terrain.cover}`);
  if (G.scenario.objectives.includes(index)) parts.push('objetivo');
  if (G.ladders[index] !== undefined) parts.push('escala');
  return parts.join(' · ');
};

// "Ataque 4 + base 2 + altura 1 − defensa 2 − cobertura 1"; los términos en 0 de altura y cobertura se omiten
export const describeBreakdown = ({ attack, base, height, defense, cover }) => [
  `Ataque ${attack}`,
  `+ base ${base}`,
  height > 0 && `+ altura ${height}`,
  height < 0 && `− altura ${-height}`,
  `− defensa ${defense}`,
  cover !== 0 && `− cobertura ${cover}`,
].filter(Boolean).join(' ');
