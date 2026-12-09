// scripts/simulate.mjs
// Simula partidas completas de Chapultepec y mide el balance del nivel (ver src/game/simulation.js).
// Uso: npm run sim              (informe en texto)
//      npm run -s sim -- --json (el mismo informe en JSON, para comparar antes y después de un cambio;
//                               -s quita la cabecera de npm para poder guardarlo en un archivo)
import process from 'node:process';
import { runnerImport } from 'vite';

// Vite resuelve los imports sin extensión de src/ igual que en el juego y en las pruebas
const { module: sim } = await runnerImport('/src/game/simulation.js', { configFile: false, logLevel: 'silent' });
const { module: game } = await runnerImport('/src/game/ChapultepecGame.js', { configFile: false, logLevel: 'silent' });

const SIDE = { 0: 'México', 1: 'EEUU' };
const MATCHES = [
  { name: 'IA contra IA', policies: { 0: 'ia', 1: 'ia' } },
  { name: 'México pasivo', policies: { 0: 'pasivo', 1: 'ia' } },
  { name: 'EEUU pasivo', policies: { 0: 'ia', 1: 'pasivo' } },
];

const G = game.createInitialState();
const report = {
  matches: MATCHES.map(({ name, policies }) => ({ name, policies, ...sim.simulateMatch({ policies }) })),
  artillery: Object.values(G.units)
    .filter(unit => unit.type === 'artilleria')
    .map(unit => ({ id: unit.id, cells: sim.coverage(G, unit.id) })),
  threat: sim.threatMap(G),
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

for (const match of report.matches) {
  console.log(`\n## ${match.name}`);
  console.log(`Gana ${SIDE[match.winner]} (${match.reason}) en la ronda ${match.rounds}. ` +
    `Primer ataque: ronda ${match.firstAttackRound ?? '—'}. Escalas colocadas: ${match.ladders}.`);
  console.table(match.byType.map(s => ({
    bando: SIDE[s.player], tipo: s.type, unidades: s.units, ataques: s.attacks, daño: s.damage, eliminó: s.kills, perdió: s.losses,
  })));
}

console.log('\n## Cobertura de la artillería sin moverse');
for (const { id, cells } of report.artillery) {
  const slope = cells.filter(({ y }) => y >= 4).length;
  console.log(`${id}: ${cells.length} casillas, ${slope} en la ladera (fila 4 o más)`);
}

console.log('\n## Mapa de amenaza');
console.log('Daño máximo combinado de México en un turno sobre un Asalto con escalas (12 HP) en cada casilla.');
console.log(sim.formatThreatMap(G, report.threat));
