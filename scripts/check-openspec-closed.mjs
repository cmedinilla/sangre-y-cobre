// scripts/check-openspec-closed.mjs
// Falla si hay cambios de OpenSpec abiertos (en openspec/changes/ y sin archivar).
// Un PR solo se fusiona con sus cambios ya archivados: los deltas pasaron a openspec/specs/.
// Uso: node scripts/check-openspec-closed.mjs   (lo usa CI en cada PR)
import { execFileSync } from 'node:child_process';
import process from 'node:process';

const output = execFileSync('npx', ['--no-install', 'openspec', 'list', '--json'], { encoding: 'utf8' });
const { changes = [] } = JSON.parse(output);

if (changes.length === 0) {
  console.log('Sin cambios de OpenSpec abiertos.');
  process.exit(0);
}

const inCI = Boolean(process.env.GITHUB_ACTIONS);
console.error(`Hay ${changes.length} cambio(s) de OpenSpec sin archivar:`);
for (const { name, completedTasks, totalTasks, status } of changes) {
  const detail = `${name}: ${completedTasks}/${totalTasks} tareas (${status})`;
  console.error(`  - ${detail}`);
  if (inCI) {
    console.log(`::error file=openspec/changes/${name}/tasks.md::Cambio de OpenSpec abierto: ${detail}. Termínalo y archívalo con openspec-archive-change antes de fusionar.`);
  }
}
console.error('\nTermina las tareas y archiva cada cambio (skill openspec-archive-change o `npx openspec archive <nombre>`) antes de fusionar el PR.');
process.exit(1);
