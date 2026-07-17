import type { Player } from "../types/game";

export function checkWinner(players: Player[]): "town" | "mafia" | null {
  const alive = players.filter((p) => p.alive);
  const mafiaAlive = alive.filter((p) => p.role === "mafia").length;
  const townAlive = alive.length - mafiaAlive;

  if (mafiaAlive === 0) return "town";
  if (townAlive === 0) return "mafia";
  return null;
}
