import { useGameStore } from "../store/gameStore";
import { ROLE_LABELS } from "../types/game";

export function GameOverScreen() {
  const players = useGameStore((s) => s.players);
  const winner = useGameStore((s) => s.winner);
  const resetGame = useGameStore((s) => s.resetGame);

  return (
    <div className="screen gameover-screen">
      <h1>{winner === "mafia" ? "Перемагає мафія!" : "Перемагають мирні жителі!"}</h1>

      <section className="card">
        <h2>Ролі гравців</h2>
        <ul className="reveal-list">
          {players.map((p) => (
            <li key={p.id} className={p.alive ? "" : "eliminated"}>
              <span>{p.name}</span>
              <span className="role-badge">{ROLE_LABELS[p.role]}</span>
              <span>{p.alive ? "живий(-а)" : "вибув(-ла)"}</span>
            </li>
          ))}
        </ul>
      </section>

      <button className="primary-btn" onClick={resetGame}>
        Нова гра
      </button>
    </div>
  );
}
