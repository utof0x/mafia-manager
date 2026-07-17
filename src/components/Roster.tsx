import { useGameStore } from "../store/gameStore";
import { ROLE_LABELS } from "../types/game";

export function Roster() {
  const players = useGameStore((s) => s.players);
  const resetGame = useGameStore((s) => s.resetGame);

  if (players.length === 0) return null;

  return (
    <aside className="roster">
      <h3>Гравці ({players.filter((p) => p.alive).length} живих)</h3>
      <ul>
        {players.map((p) => (
          <li key={p.id} className={`roster-row ${p.alive ? "" : "eliminated"}`}>
            <span className="player-name">{p.name}</span>
            <span className="role-badge">{ROLE_LABELS[p.role]}</span>
          </li>
        ))}
      </ul>
      <button className="secondary-btn reset-btn" onClick={() => confirm("Скинути поточну гру?") && resetGame()}>
        Скинути гру
      </button>
    </aside>
  );
}
