import { useGameStore } from "../store/gameStore";
import type { Player, Role } from "../types/game";
import { ROLE_LABELS } from "../types/game";

function PlayerPicker({
  players,
  selectedId,
  onSelect,
  disabledIds = [],
}: {
  players: Player[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  disabledIds?: string[];
}) {
  return (
    <div className="player-picker">
      {players.map((p) => (
        <button
          key={p.id}
          className={`player-chip ${selectedId === p.id ? "selected" : ""}`}
          disabled={disabledIds.includes(p.id)}
          onClick={() => onSelect(selectedId === p.id ? null : p.id)}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}

function NightRolePanel({
  role,
  title,
  description,
  children,
}: {
  role: Role;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card night-panel">
      <h2>
        {title} <span className="role-badge">{ROLE_LABELS[role]}</span>
      </h2>
      <p className="hint">{description}</p>
      {children}
    </section>
  );
}

export function NightScreen() {
  const players = useGameStore((s) => s.players);
  const roundNumber = useGameStore((s) => s.roundNumber);
  const nightSubPhase = useGameStore((s) => s.nightSubPhase);
  const currentNightActions = useGameStore((s) => s.currentNightActions);
  const setMafiaTarget = useGameStore((s) => s.setMafiaTarget);
  const setPoliceAction = useGameStore((s) => s.setPoliceAction);
  const setDoctorSave = useGameStore((s) => s.setDoctorSave);
  const setGirlAlibi = useGameStore((s) => s.setGirlAlibi);
  const advanceNightSubPhase = useGameStore((s) => s.advanceNightSubPhase);
  const resolveCurrentNight = useGameStore((s) => s.resolveCurrentNight);

  const alivePlayers = players.filter((p) => p.alive);

  return (
    <div className="screen night-screen">
      <h1>Ніч {roundNumber}</h1>

      {nightSubPhase === "mafia" && (
        <NightRolePanel role="mafia" title="Мафія обирає жертву" description="Оберіть одного гравця, якого мафія хоче вбити цієї ночі.">
          <PlayerPicker
            players={alivePlayers}
            selectedId={currentNightActions.mafiaTargetId}
            onSelect={setMafiaTarget}
          />
          <button className="primary-btn" onClick={advanceNightSubPhase}>
            Далі →
          </button>
        </NightRolePanel>
      )}

      {nightSubPhase === "police" && (
        <NightRolePanel
          role="police"
          title="Поліцейський діє"
          description="Оберіть дію: перевірити гравця (чи він мафія) або застрелити гравця."
        >
          <div className="police-action-toggle">
            <button
              className={`secondary-btn ${currentNightActions.police?.type === "check" ? "selected" : ""}`}
              onClick={() =>
                setPoliceAction(
                  currentNightActions.police?.type === "check"
                    ? null
                    : { type: "check", targetId: currentNightActions.police?.targetId ?? "" }
                )
              }
            >
              Перевірити
            </button>
            <button
              className={`secondary-btn ${currentNightActions.police?.type === "shoot" ? "selected" : ""}`}
              onClick={() =>
                setPoliceAction(
                  currentNightActions.police?.type === "shoot"
                    ? null
                    : { type: "shoot", targetId: currentNightActions.police?.targetId ?? "" }
                )
              }
            >
              Застрелити
            </button>
          </div>
          {currentNightActions.police && (
            <PlayerPicker
              players={alivePlayers}
              selectedId={currentNightActions.police.targetId || null}
              onSelect={(id) =>
                setPoliceAction(id && currentNightActions.police ? { ...currentNightActions.police, targetId: id } : null)
              }
            />
          )}
          {currentNightActions.police?.type === "check" && currentNightActions.police.targetId && (
            <p className="hint">
              Результат перевірки:{" "}
              <strong>
                {players.find((p) => p.id === currentNightActions.police?.targetId)?.role === "mafia"
                  ? "Мафія"
                  : "Не мафія"}
              </strong>
            </p>
          )}
          <button className="primary-btn" onClick={advanceNightSubPhase}>
            Далі →
          </button>
        </NightRolePanel>
      )}

      {nightSubPhase === "doctor" && (
        <NightRolePanel role="doctor" title="Лікар рятує" description="Оберіть гравця, якого лікар хоче врятувати цієї ночі (можна себе).">
          <PlayerPicker players={alivePlayers} selectedId={currentNightActions.doctorSaveId} onSelect={setDoctorSave} />
          <button className="primary-btn" onClick={advanceNightSubPhase}>
            Далі →
          </button>
        </NightRolePanel>
      )}

      {nightSubPhase === "girl" && (
        <NightRolePanel role="girl" title="Дівчина дає алібі" description="Оберіть гравця, якому дівчина дає алібі на цей день (можна себе).">
          <PlayerPicker players={alivePlayers} selectedId={currentNightActions.girlAlibiId} onSelect={setGirlAlibi} />
          <button className="primary-btn" onClick={advanceNightSubPhase}>
            Далі →
          </button>
        </NightRolePanel>
      )}

      {nightSubPhase === "resolve" && (
        <section className="card night-panel">
          <h2>Підсумок ночі</h2>
          <ul className="summary-list">
            <li>
              Мафія вбиває:{" "}
              {players.find((p) => p.id === currentNightActions.mafiaTargetId)?.name ?? "—"}
            </li>
            <li>
              Поліція:{" "}
              {currentNightActions.police
                ? `${currentNightActions.police.type === "check" ? "перевіряє" : "стріляє в"} ${
                    players.find((p) => p.id === currentNightActions.police?.targetId)?.name ?? "—"
                  }`
                : "без дії"}
            </li>
            <li>Лікар рятує: {players.find((p) => p.id === currentNightActions.doctorSaveId)?.name ?? "—"}</li>
            <li>Алібі від дівчини: {players.find((p) => p.id === currentNightActions.girlAlibiId)?.name ?? "—"}</li>
          </ul>
          {currentNightActions.police?.type === "check" && (
            <p className="hint">
              Результат перевірки (тільки для ведучого):{" "}
              <strong>
                {players.find((p) => p.id === currentNightActions.police?.targetId)?.role === "mafia"
                  ? "Мафія"
                  : "Не мафія"}
              </strong>
            </p>
          )}
          <button className="primary-btn" onClick={resolveCurrentNight}>
            Завершити ніч і оголосити результати
          </button>
        </section>
      )}
    </div>
  );
}
