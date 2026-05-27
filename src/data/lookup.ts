/**
 * Unified item lookup across the three rounds. Each round persists its own
 * id namespace (scenarios `s*`, game items `g-*`, portal signals `p*`).
 */

import { gameItems } from './gameItems';
import { scenarios } from './scenarios';
import { portalSignals } from './portalSignals';
import type { PrincipleId, SignalCategory } from '../types/course';

export type AnyItem = {
  id: string;
  text: string;
  category: SignalCategory;
  principleId: PrincipleId;
  feedback: string;
};

export function findItem(id: string): AnyItem | null {
  const s = scenarios.find((x) => x.id === id);
  if (s) {
    return {
      id: s.id,
      text: s.text,
      category: s.category,
      principleId: s.principleId,
      feedback: s.feedback,
    };
  }
  const g = gameItems.find((x) => x.id === id);
  if (g) {
    return {
      id: g.id,
      text: g.text,
      category: g.category,
      principleId: g.principleId,
      feedback: g.feedback,
    };
  }
  const p = portalSignals.find((x) => x.id === id);
  if (p) {
    return {
      id: p.id,
      text: p.text,
      category: p.category,
      principleId: p.correctPrincipleId,
      feedback: p.why,
    };
  }
  return null;
}
