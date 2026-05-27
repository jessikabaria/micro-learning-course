/**
 * Game items — workplace behaviour signals.
 *
 * Authoring rules:
 *   - Keep `text` short (5–10 words) and similar in length across categories.
 *   - Avoid "always", "never", "ignore", "do nothing" — too obvious.
 *   - Mix difficulties: easy = clearly do-more / clearly stop, medium = needs
 *     a beat of thought, hard = ambiguous, requires applying the principle.
 *   - Keep balance between `doMoreOf` and `stop` items so the right answer
 *     isn't always one side.
 *
 * The game shuffles items at runtime, so position bias does not exist.
 */

import type { GameItem } from '../types/course';

export const gameItems: GameItem[] = [
  // ─── DO MORE OF ─────────────────────────────────────────────────────────
  {
    id: 'g-do-1',
    text: 'Asking clarifying questions before acting',
    category: 'doMoreOf',
    principleId: 'turn-action',
    difficulty: 'easy',
    feedback:
      'A short clarifying question costs minutes; building the wrong thing costs days.',
    consequence: 'Work lands on target the first time.',
  },
  {
    id: 'g-do-2',
    text: 'Sharing context early with the people affected',
    category: 'doMoreOf',
    principleId: 'turn-action',
    difficulty: 'easy',
    feedback:
      'Context shared early prevents the rework and second-guessing of context shared late.',
    consequence: 'Decisions stick because the right people were in the loop.',
  },
  {
    id: 'g-do-3',
    text: 'Naming a risk early, even when uncomfortable',
    category: 'doMoreOf',
    principleId: 'thrive-change',
    difficulty: 'medium',
    feedback:
      'Risks compound when they go unnamed. Surfacing them early is leadership, not pessimism.',
    consequence: 'The team can act before the risk turns into a crisis.',
  },
  {
    id: 'g-do-4',
    text: 'Asking what outcome matters before starting',
    category: 'doMoreOf',
    principleId: 'turn-action',
    difficulty: 'easy',
    feedback:
      'Starting without the outcome in mind is how teams stay busy and still miss the goal.',
    consequence: 'Effort lands on what actually moves the metric.',
  },
  {
    id: 'g-do-5',
    text: 'Protecting time for the most important work',
    category: 'doMoreOf',
    principleId: 'raise-bar',
    difficulty: 'medium',
    feedback:
      'Calendars fill with what is urgent, not what is important. Protecting space is a leadership skill.',
    consequence: 'The work that defines the quarter gets the deepest thought.',
  },
  {
    id: 'g-do-6',
    text: 'Turning feedback into a concrete next step',
    category: 'doMoreOf',
    principleId: 'raise-bar',
    difficulty: 'medium',
    feedback:
      'Feedback that does not become action is just noise on both sides.',
    consequence: 'Quality compounds, and the feedback giver keeps investing.',
  },
  {
    id: 'g-do-7',
    text: 'Helping a teammate see the trade-offs',
    category: 'doMoreOf',
    principleId: 'thrive-change',
    difficulty: 'hard',
    feedback:
      'The best collaborators do not just give answers — they make trade-offs visible so the decision is informed.',
    consequence: 'Decisions get sharper and fewer get re-litigated later.',
  },
  {
    id: 'g-do-8',
    text: 'Creating alignment before execution kicks in',
    category: 'doMoreOf',
    principleId: 'turn-action',
    difficulty: 'medium',
    feedback:
      'Misaligned teams move fast in different directions. Alignment up front is speed insurance.',
    consequence: 'Execution accelerates instead of stalling at the integration step.',
  },
  {
    id: 'g-do-9',
    text: 'Escalating a blocker as soon as it costs a day',
    category: 'doMoreOf',
    principleId: 'move-fast',
    difficulty: 'medium',
    feedback:
      'Quiet blockers are the most expensive kind. Naming them quickly is how teams keep velocity.',
    consequence: 'Blockers clear in hours instead of weeks.',
  },

  // ─── STOP ───────────────────────────────────────────────────────────────
  {
    id: 'g-stop-1',
    text: 'Making assumptions without checking them',
    category: 'stop',
    principleId: 'turn-action',
    difficulty: 'easy',
    feedback:
      'Untested assumptions become invisible bugs in your plan. They only appear when it is expensive to fix them.',
    consequence: 'Plans fail at the moment when changing course is hardest.',
  },
  {
    id: 'g-stop-2',
    text: 'Waiting too long to flag a risk',
    category: 'stop',
    principleId: 'thrive-change',
    difficulty: 'easy',
    feedback:
      'Late risk-flagging removes everyone\'s options. Early flags keep options open.',
    consequence: 'A small problem becomes an expensive escalation.',
  },
  {
    id: 'g-stop-3',
    text: 'Focusing on activity instead of outcome',
    category: 'stop',
    principleId: 'turn-action',
    difficulty: 'medium',
    feedback:
      'A long activity log is not the same as progress. The metric only moves with finished outcomes.',
    consequence: 'Teams look productive while the metric flatlines.',
  },
  {
    id: 'g-stop-4',
    text: 'Avoiding a difficult conversation',
    category: 'stop',
    principleId: 'raise-bar',
    difficulty: 'medium',
    feedback:
      'Avoidance does not delete the conversation — it makes the eventual one harder and later.',
    consequence: 'Trust erodes quietly until it shows up as turnover or attrition.',
  },
  {
    id: 'g-stop-5',
    text: 'Continuing work that no longer adds value',
    category: 'stop',
    principleId: 'turn-action',
    difficulty: 'medium',
    feedback:
      'Sunk cost is the enemy of judgement. Stopping fast is how teams free capacity for what matters.',
    consequence: 'Capacity stays trapped in work that nobody will use.',
  },
  {
    id: 'g-stop-6',
    text: 'Treating silence as agreement',
    category: 'stop',
    principleId: 'thrive-change',
    difficulty: 'hard',
    feedback:
      'Silence often means "I have a concern I am not raising yet." Test for understanding instead.',
    consequence: 'Decisions get re-litigated weeks later when objections finally surface.',
  },
  {
    id: 'g-stop-7',
    text: 'Repeating a process without checking it still works',
    category: 'stop',
    principleId: 'thrive-change',
    difficulty: 'hard',
    feedback:
      'Most processes outlive their usefulness. Reviewing them is how you avoid carrying dead weight.',
    consequence: 'The team pays a tax every cycle for a process the situation has outgrown.',
  },
  {
    id: 'g-stop-8',
    text: 'Letting a meeting replace a decision',
    category: 'stop',
    principleId: 'move-fast',
    difficulty: 'medium',
    feedback:
      'Meetings can build alignment, but they cannot decide on their own. Someone has to make the call.',
    consequence: 'Hours are spent and the same decision shows up on next week\'s agenda.',
  },
  {
    id: 'g-stop-9',
    text: 'Pushing decisions upward you are empowered to make',
    category: 'stop',
    principleId: 'move-fast',
    difficulty: 'hard',
    feedback:
      'Escalating up is sometimes right. Doing it by default slows everything and trains your skip-level to expect it.',
    consequence: 'The organisation slows to the speed of the most senior calendar.',
  },
];

export function getGameItem(id: string): GameItem | undefined {
  return gameItems.find((g) => g.id === id);
}
