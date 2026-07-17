import type { Player, Role } from "../types/game";

export interface RoleCounts {
  mafia: number;
  police: number;
  doctor: number;
  girl: number;
}

export function buildRolePool(totalPlayers: number, counts: RoleCounts): Role[] {
  const specialCount = counts.mafia + counts.police + counts.doctor + counts.girl;
  const civilianCount = Math.max(0, totalPlayers - specialCount);
  const pool: Role[] = [
    ...Array(counts.mafia).fill("mafia"),
    ...Array(counts.police).fill("police"),
    ...Array(counts.doctor).fill("doctor"),
    ...Array(counts.girl).fill("girl"),
    ...Array(civilianCount).fill("civilian"),
  ];
  return pool;
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildPlayersFromRoles(playerNames: string[], roles: Role[]): Player[] {
  return playerNames.map((name, i) => ({
    id: crypto.randomUUID(),
    name,
    role: roles[i] ?? "civilian",
    alive: true,
    eliminatedOn: null,
  }));
}

export function assignRandomRoles(playerNames: string[], counts: RoleCounts): Player[] {
  const pool = shuffle(buildRolePool(playerNames.length, counts));
  return buildPlayersFromRoles(playerNames, pool);
}

export type RoleAssignment =
  | { mode: "random"; counts: RoleCounts }
  | { mode: "manual"; roles: Role[] };

export function assignRoles(playerNames: string[], assignment: RoleAssignment): Player[] {
  return assignment.mode === "manual"
    ? buildPlayersFromRoles(playerNames, assignment.roles)
    : assignRandomRoles(playerNames, assignment.counts);
}
