import { useEffect, useState } from "react";
import { useGameStore } from "../store/gameStore";
import type { RoleCounts } from "../engine/assignRoles";

const NAMES_STORAGE_KEY = "mafia-manager-player-names";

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
  const [names, setNames] = useState<string[]>(loadSavedNames);
  const [counts, setCounts] = useState<RoleCounts>({ mafia: 1, police: 1, doctor: 1, girl: 0 });

  useEffect(() => {
    localStorage.setItem(NAMES_STORAGE_KEY, JSON.stringify(names));
  }, [names]);

  const specialTotal = counts.mafia + counts.police + counts.doctor + counts.girl;
  const filledNames = names.map((n) => n.trim()).filter(Boolean);
  const civilianCount = Math.max(0, filledNames.length - specialTotal);
  const canStart = filledNames.length >= 3 && specialTotal <= filledNames.length && counts.mafia >= 1;

  const updateName = (i: number, value: string) => {
    setNames((prev) => prev.map((n, idx) => (idx === i ? value : n)));
  };

  const addPlayerField = () => setNames((prev) => [...prev, ""]);
  const removePlayerField = (i: number) => setNames((prev) => prev.filter((_, idx) => idx !== i));

  const updateCount = (role: keyof RoleCounts, value: number) => {
    setCounts((prev) => ({ ...prev, [role]: Math.max(0, value) }));
  };

  return (
    <div className="screen setup-screen">
      <h1>Мафія — Налаштування гри</h1>

      <section className="card">
        <h2>Гравці</h2>
        <div className="player-inputs">
          {names.map((name, i) => (
            <div className="player-input-row" key={i}>
              <input
                type="text"
                placeholder={`Гравець ${i + 1}`}
                value={name}
                onChange={(e) => updateName(i, e.target.value)}
              />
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

      <button
        className="primary-btn start-btn"
        disabled={!canStart}
        onClick={() => startGame(filledNames, counts)}
      >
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
