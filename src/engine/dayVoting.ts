import type { DayResult } from "../types/game";

export function resolveVote(votes: Record<string, number>, roundNumber: number): DayResult {
  const entries = Object.entries(votes).filter(([, count]) => count > 0);
  if (entries.length === 0) {
    return { roundNumber, votes, eliminatedPlayerId: null, tied: false };
  }

  const maxVotes = Math.max(...entries.map(([, count]) => count));
  const topCandidates = entries.filter(([, count]) => count === maxVotes);

  if (topCandidates.length > 1) {
    return { roundNumber, votes, eliminatedPlayerId: null, tied: true };
  }

  return { roundNumber, votes, eliminatedPlayerId: topCandidates[0][0], tied: false };
}
