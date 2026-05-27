export type PrincipleId =
  | 'raise-bar'
  | 'turn-action'
  | 'thrive-change'
  | 'move-fast';

// ─── Verdict / feedback model ──────────────────────────────────────────────
export type Verdict = 'strong' | 'reasonable' | 'risky' | 'missed';

export type VerdictMeta = {
  label: string;
  short: string;
  className: string;
};

// ─── Principle content ─────────────────────────────────────────────────────
export type Principle = {
  id: PrincipleId;
  title: string;
  glyph: string;
  /** One-sentence meaning, kept short for the discovery cards. */
  tagline: string;
  doMoreOf: string[];
  stop: string[];
};

// ─── Game model ────────────────────────────────────────────────────────────
export type SignalCategory = 'doMoreOf' | 'stop';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type FeedbackLabel =
  | 'Strong signal'
  | 'Useful but incomplete'
  | 'Risk building'
  | 'Missed signal';

/**
 * A short workplace scene that the learner classifies. Used by the Round 1
 * Scenario Signal Scanner. Round 2 (Signal Burst) reuses behaviour bullets.
 */
export type Scenario = {
  id: string;
  /** 1–2 sentence workplace scene, similar in length across all scenarios. */
  text: string;
  category: SignalCategory;
  principleId: PrincipleId;
  difficulty: Difficulty;
  /** Short coaching sentence shown after the answer. */
  feedback: string;
};

/** Used by Round 2 (Signal Burst). Bullets, not scenarios. */
export type GameItem = {
  id: string;
  text: string;
  category: SignalCategory;
  principleId: PrincipleId;
  difficulty: Difficulty;
  feedback: string;
  consequence: string;
};

/** Round 3 — Principle Portals. */
export type PortalSignal = {
  id: string;
  /** Short workplace behaviour signal. */
  text: string;
  /** Which Door 2 principle this signal points to. */
  correctPrincipleId: PrincipleId;
  /** Whether this signal is something to do more of, or stop. */
  category: SignalCategory;
  /** 1–2 sentences explaining why the correct principle + correct action is the right read. */
  why: string;
};

/** Which mini-game powers a round. */
export type RoundMechanic =
  | 'scenario-scanner'
  | 'signal-burst'
  | 'principle-portals';

export type Round = {
  id: string;
  title: string;
  description: string;
  mechanic: RoundMechanic;
  /** scenario-scanner: ids in scenarios.ts. signal-burst: ids in gameItems.ts. */
  itemIds: string[];
  /** signal-burst tuning: end-to-end drift seconds. */
  driftSeconds?: number;
};

export type GameItemResult = {
  itemId: string;
  picked: SignalCategory | null;
  correct: boolean;
  responseMs: number | null;
  /**
   * Verdict, set by Round 3 (Principle Portals) where partial credit is
   * possible. Other rounds leave this undefined.
   */
  verdict?: 'strong' | 'partial' | 'missed';
};

export type RoundResult = {
  roundId: string;
  results: GameItemResult[];
  bestStreak: number;
  score: number;
};

// ─── Phase state machine ───────────────────────────────────────────────────
export type Phase =
  | { kind: 'landing' }
  | { kind: 'discovery' }
  | { kind: 'game'; roundIndex: number }
  | { kind: 'debrief' }
  | { kind: 'action-plan' }
  | { kind: 'achievement' };
