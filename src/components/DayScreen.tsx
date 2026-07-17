import { useGameStore } from "../store/gameStore";
import { ELIMINATION_REASON_LABELS } from "../types/game";

export function DayScreen() {
  const players = useGameStore((s) => s.players);
  const roundNumber = useGameStore((s) => s.roundNumber);
  const nightHistory = useGameStore((s) => s.nightHistory);
  const dayHistory = useGameStore((s) => s.dayHistory);
  const currentAlibiPlayerId = useGameStore((s) => s.currentAlibiPlayerId);
  const currentBallot = useGameStore((s) => s.currentBallot);
  const currentVotes = useGameStore((s) => s.currentVotes);
  const toggleBallotCandidate = useGameStore((s) => s.toggleBallotCandidate);
  const setVoteCount = useGameStore((s) => s.setVoteCount);
  const resolveDayVote = useGameStore((s) => s.resolveDayVote);
  const proceedToNextNight = useGameStore((s) => s.proceedToNextNight);

  const lastNight = nightHistory[nightHistory.length - 1];
  const todaysVote = dayHistory.find((d) => d.roundNumber === roundNumber);

  const alivePlayers = players.filter((p) => p.alive);

  return (
    <div className="screen day-screen">
      <h1>День {roundNumber}</h1>

      <section className="card">
        <h2>Оголошення</h2>
        {lastNight && lastNight.eliminatedPlayerIds.length > 0 ? (
          <ul className="summary-list">
            {lastNight.eliminatedPlayerIds.map((id) => {
              const p = players.find((pl) => pl.id === id);
              if (!p) return null;
              return (
                <li key={id}>
                  <strong>{p.name}</strong> — {p.eliminatedOn ? ELIMINATION_REASON_LABELS[p.eliminatedOn.reason] : ""}
                </li>
              );
            })}
          </ul>
        ) : (
          <p>Цієї ночі ніхто не вибув.</p>
        )}
        {currentAlibiPlayerId && (
          <p>
            Алібі отримав(-ла):{" "}
            <strong>{players.find((p) => p.id === currentAlibiPlayerId)?.name}</strong> — не може говорити
            сьогодні і не може бути виставлений(-а) на голосування.
          </p>
        )}
      </section>

      {!todaysVote && (
        <section className="card">
          <h2>Голосування</h2>
          <ul className="player-speech-list">
            {alivePlayers.map((p) => {
              const isAlibi = p.id === currentAlibiPlayerId;
              const isNominated = currentBallot.includes(p.id);
              return (
                <li key={p.id} className="player-speech-row">
                  <span className="player-name">
                    {p.name}
                    {isAlibi && <span className="alibi-badge">алібі — мовчить</span>}
                  </span>
                  <button
                    className={`icon-btn ${isNominated ? "selected" : ""}`}
                    disabled={isAlibi}
                    onClick={() => toggleBallotCandidate(p.id)}
                  >
                    {isNominated ? "У бюлетені ✓" : "Виставити на голосування"}
                  </button>
                </li>
              );
            })}
          </ul>

          {currentBallot.length === 0 ? (
            <p className="hint">Ніхто ще не висунутий на голосування.</p>
          ) : (
            <div className="vote-inputs">
              {currentBallot.map((id) => {
                const p = players.find((pl) => pl.id === id);
                if (!p) return null;
                return (
                  <div className="vote-input-row" key={id}>
                    <span>{p.name}</span>
                    <input
                      type="number"
                      min={0}
                      value={currentVotes[id] ?? 0}
                      onChange={(e) => setVoteCount(id, Number(e.target.value))}
                    />
                  </div>
                );
              })}
            </div>
          )}
          <button className="primary-btn" onClick={resolveDayVote}>
            Провести голосування
          </button>
        </section>
      )}

      {todaysVote && (
        <section className="card">
          <h2>Результат голосування</h2>
          {todaysVote.tied ? (
            <p>Нічия — сьогодні ніхто не вибуває.</p>
          ) : todaysVote.eliminatedPlayerId ? (
            <p>
              Вибуває: <strong>{players.find((p) => p.id === todaysVote.eliminatedPlayerId)?.name}</strong>
            </p>
          ) : (
            <p>Голосів не подано — ніхто не вибуває.</p>
          )}
          <button className="primary-btn" onClick={proceedToNextNight}>
            Наступна ніч →
          </button>
        </section>
      )}
    </div>
  );
}
