// src/board/CombatLog.jsx
// Registro de combate: el más nuevo arriba, coloreado por bando; las rondas son separadores y las caídas
// y escalas se destacan. Las entradas son { id, kind, player, text }; un texto suelto (partidas guardadas
// antes de este formato) se muestra como un ataque sin bando.
const ICONS = { caida: '✝ ', escala: '⇡ ' };

export const CombatLog = ({ entries }) => (
  <>
    <h2 className="mako-label">Registro</h2>
    <ol className="log mako-scroll">
      {entries.map((raw, i) => {
        const entry = typeof raw === 'string' ? { id: `t${entries.length - i}`, kind: 'ataque', text: raw } : raw;
        const side = entry.player !== undefined ? ` log__entry--p${entry.player}` : '';
        return (
          <li key={entry.id} className={`log__entry log__entry--${entry.kind}${side}`}>
            {ICONS[entry.kind] ?? ''}{entry.text}
          </li>
        );
      })}
    </ol>
  </>
);
