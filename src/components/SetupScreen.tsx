import { useEffect, useState } from "react";
import { useGameStore } from "../store/gameStore";
import type { RoleCounts } from "../engine/assignRoles";
import type { Role } from "../types/game";
import { ROLE_LABELS } from "../types/game";

const NAMES_STORAGE_KEY = "mafia-manager-player-names";
const ASSIGNABLE_ROLES: Role[] = ["civilian", "mafia", "police", "doctor", "girl"];

function loadSavedNames(): string[] {
  try {
    const raw = localStorage.getItem(NAMES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : ["", "", "", ""];
  } catch {
    return ["", "", "", ""];
  }
}

export function SetupScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const [mode, setMode] = useState<"random" | "manual">("random");
  const [names, setNames] = useState<string[]>(loadSavedNames);
  const [manualRoles, setManualRoles] = useState<Role[]>(() => loadSavedNames().map(() => "civilian"));
  const [counts, setCounts] = useState<RoleCounts>({ mafia: 1, police: 1, doctor: 1, girl: 0 });

  useEffect(() => {
    localStorage.setItem(NAMES_STORAGE_KEY, JSON.stringify(names));
  }, [names]);

  const specialTotal = counts.mafia + counts.police + counts.doctor + counts.girl;

  const filledEntries = names
    .map((name, i) => ({ name: name.trim(), role: manualRoles[i] ?? "civilian" }))
    .filter((e) => e.name);
  const filledNames = filledEntries.map((e) => e.name);
  const filledManualRoles = filledEntries.map((e) => e.role);

  const civilianCount = Math.max(0, filledNames.length - specialTotal);

  const manualCounts = filledManualRoles.reduce(
    (acc, role) => ({ ...acc, [role]: acc[role] + 1 }),
    { civilian: 0, mafia: 0, police: 0, doctor: 0, girl: 0 } as Record<Role, number>
  );

  const canStart =
    mode === "random"
      ? filledNames.length >= 3 && specialTotal <= filledNames.length && counts.mafia >= 1
      : filledNames.length >= 3 && manualCounts.mafia >= 1;

  const updateName = (i: number, value: string) => {
    setNames((prev) => prev.map((n, idx) => (idx === i ? value : n)));
  };

  const updateManualRole = (i: number, role: Role) => {
    setManualRoles((prev) => prev.map((r, idx) => (idx === i ? role : r)));
  };

  const addPlayerField = () => {
    setNames((prev) => [...prev, ""]);
    setManualRoles((prev) => [...prev, "civilian"]);
  };

  const removePlayerField = (i: number) => {
    setNames((prev) => prev.filter((_, idx) => idx !== i));
    setManualRoles((prev) => prev.filter((_, idx) => idx !== i));
  };

  const updateCount = (role: keyof RoleCounts, value: number) => {
    setCounts((prev) => ({ ...prev, [role]: Math.max(0, value) }));
  };

  const handleStart = () => {
    if (mode === "manual") {
      startGame(filledNames, { mode: "manual", roles: filledManualRoles });
    } else {
      startGame(filledNames, { mode: "random", counts });
    }
  };

  return (
    <div className="screen setup-screen">
      <h1>Мафія — Налаштування гри</h1>

      <section className="card">
        <div className="section-header">
          <h2>Гравці</h2>
          <div className="mode-toggle">
            <button
              className={`secondary-btn ${mode === "random" ? "selected" : ""}`}
              onClick={() => setMode("random")}
            >
              Випадково
            </button>
            <button
              className={`secondary-btn ${mode === "manual" ? "selected" : ""}`}
              onClick={() => setMode("manual")}
            >
              Вручну
            </button>
          </div>
        </div>
        <div className="player-inputs">
          {names.map((name, i) => (
            <div className="player-input-row" key={i}>
              <input
                type="text"
                placeholder={`Гравець ${i + 1}`}
                value={name}
                onChange={(e) => updateName(i, e.target.value)}
              />
              {mode === "manual" && (
                <select
                  className="role-select"
                  value={manualRoles[i] ?? "civilian"}
                  onChange={(e) => updateManualRole(i, e.target.value as Role)}
                >
                  {ASSIGNABLE_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              )}
              {names.length > 1 && (
                <button className="icon-btn" onClick={() => removePlayerField(i)} aria-label="Видалити">
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <button className="secondary-btn" onClick={addPlayerField}>
          + Додати гравця
        </button>
      </section>

      {mode === "random" ? (
        <section className="card">
          <h2>Ролі</h2>
          <div className="role-counts">
            <RoleCountInput label="Мафія" value={counts.mafia} onChange={(v) => updateCount("mafia", v)} />
            <RoleCountInput label="Поліцейський" value={counts.police} onChange={(v) => updateCount("police", v)} max={1} />
            <RoleCountInput label="Лікар" value={counts.doctor} onChange={(v) => updateCount("doctor", v)} max={1} />
            <RoleCountInput label="Дівчина" value={counts.girl} onChange={(v) => updateCount("girl", v)} max={1} />
          </div>
          <p className="hint">
            Гравців: {filledNames.length} · Спеціальних ролей: {specialTotal} · Мирних жителів: {civilianCount}
          </p>
          {specialTotal > filledNames.length && (
            <p className="warning-text">Забагато спеціальних ролей для кількості гравців.</p>
          )}
        </section>
      ) : (
        <section className="card">
          <h2>Розподіл ролей</h2>
          <p className="hint">
            Мафія: {manualCounts.mafia} · Поліцейський: {manualCounts.police} · Лікар: {manualCounts.doctor} · Дівчина:{" "}
            {manualCounts.girl} · Мирних: {manualCounts.civilian}
          </p>
          {manualCounts.mafia === 0 && (
            <p className="warning-text">Потрібно призначити хоча б одного гравця з роллю "Мафія".</p>
          )}
        </section>
      )}

      <button className="primary-btn start-btn" disabled={!canStart} onClick={handleStart}>
        Почати гру
      </button>
    </div>
  );
}

function RoleCountInput({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max?: number;
}) {
  return (
    <div className="role-count-input">
      <span>{label}</span>
      <div className="stepper">
        <button className="icon-btn" onClick={() => onChange(value - 1)}>
          −
        </button>
        <span className="stepper-value">{value}</span>
        <button
          className="icon-btn"
          onClick={() => onChange(max !== undefined ? Math.min(max, value + 1) : value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}
