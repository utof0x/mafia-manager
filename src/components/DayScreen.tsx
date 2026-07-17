import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../store/gameStore";

const SPEECH_SECONDS = 60;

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
  const addWarning = useGameStore((s) => s.addWarning);
  const resolveDayVote = useGameStore((s) => s.resolveDayVote);
  const proceedToNextNight = useGameStore((s) => s.proceedToNextNight);

  const lastNight = nightHistory[nightHistory.length - 1];
  const todaysVote = dayHistory.find((d) => d.roundNumber === roundNumber);

  const alivePlayers = players.filter((p) => p.alive);

  const [speakerId, setSpeakerId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(SPEECH_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = window.setInterval(() => {
        setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      }, 1000);
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running]);

  const startSpeech = (playerId: string) => {
    setSpeakerId(playerId);
    setSecondsLeft(SPEECH_SECONDS);
    setRunning(true);
  };

  const stopSpeech = () => {
    setRunning(false);
  };

  return (
    <div className="screen day-screen">
      <h1>День {roundNumber}</h1>

      <section className="card">
        <h2>Оголошення</h2>
        {lastNight && lastNight.eliminatedPlayerIds.length > 0 ? (
          <p>
            Вибули цієї ночі:{" "}
            <strong>
              {lastNight.eliminatedPlayerIds
                .map((id) => players.find((p) => p.id === id)?.name)
                .filter(Boolean)
                .join(", ")}
            </strong>
          </p>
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

      <section className="card">
        <h2>Виступи</h2>
        <div className="speaker-timer">
          <div className="timer-display">{secondsLeft}s</div>
          {speakerId && <div className="hint">Говорить: {players.find((p) => p.id === speakerId)?.name}</div>}
          <div className="timer-controls">
            <button className="secondary-btn" disabled={!speakerId || running} onClick={() => setRunning(true)}>
              Старт
            </button>
            <button className="secondary-btn" disabled={!running} onClick={stopSpeech}>
              Пауза
            </button>
            <button
              className="secondary-btn"
              disabled={!speakerId}
              onClick={() => setSecondsLeft(SPEECH_SECONDS)}
            >
              Скинути
            </button>
          </div>
        </div>

        <ul className="player-speech-list">
          {alivePlayers.map((p) => {
            const isAlibi = p.id === currentAlibiPlayerId;
            const isNominated = currentBallot.includes(p.id);
            return (
              <li key={p.id} className="player-speech-row">
                <span className="player-name">
                  {p.name} {p.warnings > 0 && <span className="warning-badge">⚠ {p.warnings}/3</span>}
                  {isAlibi && <span className="alibi-badge">алібі — мовчить</span>}
                </span>
                <div className="row-actions">
                  <button className="icon-btn" disabled={isAlibi} onClick={() => startSpeech(p.id)}>
                    Говорить
                  </button>
                  <button className="icon-btn warn-btn" onClick={() => addWarning(p.id)}>
                    Попередження
                  </button>
                  <button
                    className={`icon-btn ${isNominated ? "selected" : ""}`}
                    disabled={isAlibi}
                    onClick={() => toggleBallotCandidate(p.id)}
                  >
                    {isNominated ? "У бюлетені ✓" : "Виставити на голосування"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {!todaysVote && (
        <section className="card">
          <h2>Голосування</h2>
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
          <button className="primary-btn" disabled={currentBallot.length === 0} onClick={resolveDayVote}>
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
