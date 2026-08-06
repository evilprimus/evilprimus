export type OutcomeTier = 'critFail' | 'fail' | 'partial' | 'success' | 'critSuccess';

export interface CheckResult {
  d1: number;
  d2: number;
  total: number;
  outcome: OutcomeTier;
}

export const DIFFICULTY = {
  trivial: 6,
  easy: 8,
  medium: 10,
  hard: 12,
  extreme: 14,
} as const;

const TIER_ORDER: OutcomeTier[] = ['critFail', 'fail', 'partial', 'success', 'critSuccess'];

export function tierAtLeast(tier: OutcomeTier, threshold: OutcomeTier): boolean {
  return TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(threshold);
}
