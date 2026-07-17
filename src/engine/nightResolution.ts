import type { NightActions, NightResult, Player } from "../types/game";

export function resolveNight(
  players: Player[],
  actions: NightActions,
  roundNumber: number
): NightResult {
  const byId = new Map(players.map((p) => [p.id, p]));
  const eliminated = new Set<string>();
  let policeCheckResult: NightResult["policeCheckResult"] = null;

  // Mafia kill, unless doctor saved the exact same target.
  if (actions.mafiaTargetId && actions.mafiaTargetId !== actions.doctorSaveId) {
    eliminated.add(actions.mafiaTargetId);
  }

  // Police action.
  if (actions.police) {
    if (actions.police.type === "check") {
      const target = byId.get(actions.police.targetId);
      if (target) {
        policeCheckResult = { targetId: target.id, isMafia: target.role === "mafia" };
      }
    } else {
      const target = byId.get(actions.police.targetId);
      const police = players.find((p) => p.role === "police" && p.alive);
      if (target) {
        if (target.role === "mafia") {
          eliminated.add(target.id);
        } else {
          eliminated.add(target.id);
          if (police) eliminated.add(police.id);
        }
      }
    }
  }

  // A player with an alibi can still die at night — alibi only protects from day voting.
  return {
    roundNumber,
    actions,
    eliminatedPlayerIds: [...eliminated],
    alibiPlayerId: actions.girlAlibiId,
    policeCheckResult,
  };
}
