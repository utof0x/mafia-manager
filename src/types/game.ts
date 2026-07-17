export type Role = "civilian" | "mafia" | "police" | "doctor" | "girl";

export const ROLE_LABELS: Record<Role, string> = {
  civilian: "Мирний житель",
  mafia: "Мафія",
  police: "Поліцейський",
  doctor: "Лікар",
  girl: "Дівчина",
};

export type EliminationReason =
  | "mafia_kill"
  | "police_shot_by_police" // civilian/other shot by mistake — pairs with police_suicide
  | "police_self_sacrifice" // the police officer, when the shot target wasn't mafia
  | "police_shot_mafia" // mafia player correctly shot by police
  | "day_vote"
  | "warnings";

export interface Player {
  id: string;
  name: string;
  role: Role;
  alive: boolean;
  warnings: number;
  eliminatedOn: { phase: "night" | "day"; roundNumber: number; reason: EliminationReason } | null;
}

export type PoliceNightAction =
  | { type: "check"; targetId: string }
  | { type: "shoot"; targetId: string }
  | null;

export interface NightActions {
  mafiaTargetId: string | null;
  police: PoliceNightAction;
  doctorSaveId: string | null;
  girlAlibiId: string | null;
}

export interface NightResult {
  roundNumber: number;
  actions: NightActions;
  eliminatedPlayerIds: string[];
  alibiPlayerId: string | null;
  policeCheckResult: { targetId: string; isMafia: boolean } | null;
}

export interface DayResult {
  roundNumber: number;
  votes: Record<string, number>;
  eliminatedPlayerId: string | null;
  tied: boolean;
}

export type NightSubPhase = "mafia" | "police" | "doctor" | "girl" | "resolve";

export type GamePhase = "setup" | "night" | "day" | "gameover";

export interface GameState {
  phase: GamePhase;
  roundNumber: number;
  players: Player[];
  nightSubPhase: NightSubPhase;
  currentNightActions: NightActions;
  nightHistory: NightResult[];
  dayHistory: DayResult[];
  currentAlibiPlayerId: string | null;
  currentBallot: string[];
  currentVotes: Record<string, number>;
  winner: "town" | "mafia" | null;
}
