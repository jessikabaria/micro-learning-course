/**
 * Round 3 — Principle Portals.
 *
 * Eight workplace signals. The learner must read which Door 2 Principle a
 * behaviour connects to AND whether it should be boosted (Do more of) or
 * cleared (Stop).
 *
 * Each signal carries a single `why` field — 1–2 sentences explaining why
 * the correct principle + correct action is the right read. The screen
 * uses this to teach the learner after every decision, especially when
 * the answer is partial or wrong.
 */

import type { PortalSignal } from '../types/course';

export const portalSignals: PortalSignal[] = [
  // ── 01 — Easy ────────────────────────────────────────────────────────
  {
    id: 'p1',
    text: 'Someone names a clear outcome before the team starts the work.',
    correctPrincipleId: 'turn-action',
    category: 'doMoreOf',
    why: 'Outcome-first is how teams turn effort into traction. Boost it so it becomes the default.',
  },
  // ── 02 — Easy ────────────────────────────────────────────────────────
  {
    id: 'p2',
    text: 'A team keeps using a familiar process even after the goal has shifted.',
    correctPrincipleId: 'thrive-change',
    category: 'stop',
    why: 'Thriving in change means letting the process follow the goal, not the other way around. Clear the stale process.',
  },
  // ── 03 — Moderate ────────────────────────────────────────────────────
  {
    id: 'p3',
    text: 'A peer turns honest feedback into one concrete next step the same week.',
    correctPrincipleId: 'raise-bar',
    category: 'doMoreOf',
    why: 'Acting on feedback is how the bar is raised over time. Boost it so quality compounds.',
  },
  // ── 04 — Moderate ────────────────────────────────────────────────────
  {
    id: 'p4',
    text: 'A decision is treated as agreed because nobody objected in the room.',
    correctPrincipleId: 'move-fast',
    category: 'stop',
    why: 'Real speed needs decisions people commit to. Silence-as-agreement looks fast but creates rework — clear it.',
  },
  // ── 05 — Moderate ────────────────────────────────────────────────────
  {
    id: 'p5',
    text: 'A risk is named early, before there is full evidence it will happen.',
    correctPrincipleId: 'thrive-change',
    category: 'doMoreOf',
    why: 'Reading early signals is how teams thrive in change. Boost it before the cost of waiting catches up.',
  },
  // ── 06 — Nuanced ─────────────────────────────────────────────────────
  {
    id: 'p6',
    text: 'A conversation stays polite, but the real concern is left unnamed.',
    correctPrincipleId: 'raise-bar',
    category: 'stop',
    why: 'Avoiding the harder conversation is how the bar quietly drops. Clear it — the polite version still costs the team.',
  },
  // ── 07 — Nuanced ─────────────────────────────────────────────────────
  {
    id: 'p7',
    text: 'Progress is reported through activity rather than through impact.',
    correctPrincipleId: 'turn-action',
    category: 'stop',
    why: 'Activity-as-progress hides the real read. Clear the framing so the team can see traction, not motion.',
  },
  // ── 08 — Nuanced ─────────────────────────────────────────────────────
  {
    id: 'p8',
    text: 'Someone asks for the outcome before starting, even when the task looks simple.',
    correctPrincipleId: 'turn-action',
    category: 'doMoreOf',
    why: 'It looks like overhead, but it is how small tasks land on the right thing. Boost the habit, not the task.',
  },
];
