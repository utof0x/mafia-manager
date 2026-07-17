import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  GameState,
  NightSubPhase,
  PoliceNightAction,
} from "../types/game";
import type { RoleCounts } from "../engine/assignRoles";
import { assignRandomRoles } from "../engine/assignRoles";
import { resolveNight } from "../engine/nightResolution";
import { resolveVote } from "../engine/dayVoting";
import { checkWinner } from "../engine/winCondition";

const EMPTY_NIGHT_ACTIONS = {
  mafiaTargetId: null,
  police: null,
  doctorSaveId: null,
  girlAlibiId: null,
};

interface GameStore extends GameState {
  startGame: (playerNames: string[], counts: RoleCounts) => void;
  setMafiaTarget: (playerId: string | null) => void;
  setPoliceAction: (action: PoliceNightAction) => void;
  setDoctorSave: (playerId: string | null) => void;
  setGirlAlibi: (playerId: string | null) => void;
  advanceNightSubPhase: () => void;
  resolveCurrentNight: () => void;
  toggleBallotCandidate: (playerId: string) => void;
  setVoteCount: (playerId: string, count: number) => void;
  addWarning: (playerId: string) => void;
  resolveDayVote: () => void;
  proceedToNextNight: () => void;
  resetGame: () => void;
}

const initialState: GameState = {
  phase: "setup",
  roundNumber: 0,
  players: [],
  nightSubPhase: "mafia",
  currentNightActions: { ...EMPTY_NIGHT_ACTIONS },
  nightHistory: [],
  dayHistory: [],
  currentAlibiPlayerId: null,
  currentBallot: [],
  currentVotes: {},
  winner: null,
};

const NIGHT_ORDER: NightSubPhase[] = ["mafia", "police", "doctor", "girl", "resolve"];

function nextSubPhaseForRoles(current: NightSubPhase, players: GameState["players"]): NightSubPhase {
  const roleForPhase: Partial<Record<NightSubPhase, GameState["players"][number]["role"]>> = {
    mafia: "mafia",
    police: "police",
    doctor: "doctor",
    girl: "girl",
  };
  let idx = NIGHT_ORDER.indexOf(current) + 1;
  while (idx < NIGHT_ORDER.length - 1) {
    const phase = NIGHT_ORDER[idx];
    const role = roleForPhase[phase];
    if (role && players.some((p) => p.alive && p.role === role)) {
      return phase;
    }
    idx++;
  }
  return "resolve";
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: (playerNames, counts) => {
        const players = assignRandomRoles(playerNames, counts);
        const startSubPhase = players.some((p) => p.role === "mafia")
          ? "mafia"
          : nextSubPhaseForRoles("mafia", players);
        set({
          ...initialState,
          players,
          phase: "night",
          roundNumber: 1,
          nightSubPhase: startSubPhase,
        });
      },

      setMafiaTarget: (playerId) =>
        set((s) => ({ currentNightActions: { ...s.currentNightActions, mafiaTargetId: playerId } })),

      setPoliceAction: (action) =>
        set((s) => ({ currentNightActions: { ...s.currentNightActions, police: action } })),

      setDoctorSave: (playerId) =>
        set((s) => ({ currentNightActions: { ...s.currentNightActions, doctorSaveId: playerId } })),

      setGirlAlibi: (playerId) =>
        set((s) => ({ currentNightActions: { ...s.currentNightActions, girlAlibiId: playerId } })),

      advanceNightSubPhase: () =>
        set((s) => ({ nightSubPhase: nextSubPhaseForRoles(s.nightSubPhase, s.players) })),

      resolveCurrentNight: () => {
        const s = get();
        const result = resolveNight(s.players, s.currentNightActions, s.roundNumber);
        const players = s.players.map((p) =>
          result.eliminatedPlayerIds.includes(p.id)
            ? {
                ...p,
                alive: false,
                eliminatedOn: {
                  phase: "night" as const,
                  roundNumber: s.roundNumber,
                  reason:
                    p.id === s.currentNightActions.mafiaTargetId
                      ? ("mafia_kill" as const)
                      : p.role === "mafia"
                        ? ("police_shot_mafia" as const)
                        : ("police_shot_by_police" as const),
                },
              }
            : p
        );
        const winner = checkWinner(players);
        set({
          players,
          nightHistory: [...s.nightHistory, result],
          currentAlibiPlayerId: result.alibiPlayerId,
          phase: winner ? "gameover" : "day",
          winner,
          currentBallot: [],
          currentVotes: {},
        });
      },

      toggleBallotCandidate: (playerId) =>
        set((s) => ({
          currentBallot: s.currentBallot.includes(playerId)
            ? s.currentBallot.filter((id) => id !== playerId)
            : [...s.currentBallot, playerId],
        })),

      setVoteCount: (playerId, count) =>
        set((s) => ({ currentVotes: { ...s.currentVotes, [playerId]: Math.max(0, count) } })),

      addWarning: (playerId) =>
        set((s) => {
          const players = s.players.map((p) => {
            if (p.id !== playerId) return p;
            const warnings = p.warnings + 1;
            const excluded = warnings >= 3;
            return {
              ...p,
              warnings,
              alive: excluded ? false : p.alive,
              eliminatedOn:
                excluded && !p.eliminatedOn
                  ? { phase: "day" as const, roundNumber: s.roundNumber, reason: "warnings" as const }
                  : p.eliminatedOn,
            };
          });
          const winner = checkWinner(players);
          return { players, phase: winner ? "gameover" : s.phase, winner };
        }),

      resolveDayVote: () => {
        const s = get();
        const result = resolveVote(s.currentVotes, s.roundNumber);
        const players = result.eliminatedPlayerId
          ? s.players.map((p) =>
              p.id === result.eliminatedPlayerId
                ? {
                    ...p,
                    alive: false,
                    eliminatedOn: { phase: "day" as const, roundNumber: s.roundNumber, reason: "day_vote" as const },
                  }
                : p
            )
          : s.players;
        const winner = checkWinner(players);
        set({
          players,
          dayHistory: [...s.dayHistory, result],
          phase: winner ? "gameover" : s.phase,
          winner,
        });
      },

      proceedToNextNight: () => {
        const s = get();
        const nextRound = s.roundNumber + 1;
        const startPhase = s.players.some((p) => p.alive && p.role === "mafia")
          ? "mafia"
          : nextSubPhaseForRoles("mafia", s.players);
        set({
          phase: "night",
          roundNumber: nextRound,
          nightSubPhase: startPhase,
          currentNightActions: { ...EMPTY_NIGHT_ACTIONS },
          currentAlibiPlayerId: null,
        });
      },

      resetGame: () => set({ ...initialState }),
    }),
    { name: "mafia-manager-game" }
  )
);
