import type { CheckResult, OutcomeTier } from './types';

export function resolveCheck(statVal: number, mod: number, difficulty: number): CheckResult {
  const d1 = 1 + Math.floor(Math.random() * 6);
  const d2 = 1 + Math.floor(Math.random() * 6);
  const total = d1 + d2 + statVal + mod;

  let outcome: OutcomeTier;
  if (d1 === 1 && d2 === 1) outcome = 'critFail';
  else if (d1 === 6 && d2 === 6) outcome = 'critSuccess';
  else if (total >= difficulty + 4) outcome = 'critSuccess';
  else if (total >= difficulty) outcome = 'success';
  else if (total >= difficulty - 2) outcome = 'partial';
  else outcome = 'fail';

  return { d1, d2, total, outcome };
}
