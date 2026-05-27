export type PrincipleId =
  | 'raise-bar'
  | 'turn-action'
  | 'thrive-change'
  | 'move-fast';

// ─── Verdict / feedback model ──────────────────────────────────────────────
// Used for Decision Lab–style nuanced feedback. The game itself has a binary
// `category` per item; the verdict is computed at result time based on
// correctness, streak, and difficulty.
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
  glyph: string;            // e.g. "01"
  tagline: string;
  doMoreOf: string[];
  stop: string[];
};

// ─── Game model ────────────────────────────────────────────────────────────
export type SignalCategory = 'doMoreOf' | 'stop';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type GameItem = {
  id: string;
  /** Short workplace behaviour, 5–10 words. Same length across categories. */
  text: string;
  category: SignalCategory;
  principleId: PrincipleId;
  difficulty: Difficulty;
  /** Why this behaviour matters — shown after the answer. */
  feedback: string;
  /** What this behaviour leads to in practice. */
  consequence: string;
  /** Optional: extra coaching for ambiguous cases. */
  coachingNote?: string;
};

/** Which mini-game powers the round. */
export type RoundMechanic = 'signal-scanner' | 'signal-burst';

export type Round = {
  id: string;
  title: string;
  /** Short coaching: what the learner is practising in this round. */
  description: string;
  mechanic: RoundMechanic;
  itemIds: string[];
  /** Signal-burst specific: how fast bubbles drift, in seconds end-to-end. */
  driftSeconds?: number;
};

export type GameItemResult = {
  itemId: string;
  /** What the learner picked, or null if they ran out of time. */
  picked: SignalCategory | null;
  correct: boolean;
  /** ms taken to classify (null if timed out). */
  responseMs: number | null;
};

export type RoundResult = {
  roundId: string;
  results: GameItemResult[];
  bestStreak: number;
  score: number;
};

// ─── Reflection ────────────────────────────────────────────────────────────
export type ReflectionOption = {
  id: string;
  label: string;
  principleId: PrincipleId;
};

// ─── Phase state machine ───────────────────────────────────────────────────
export type Phase =
  | { kind: 'landing' }
  | { kind: 'discovery' }
  | { kind: 'game'; roundIndex: number }
  | { kind: 'debrief' }
  | { kind: 'achievement' };
