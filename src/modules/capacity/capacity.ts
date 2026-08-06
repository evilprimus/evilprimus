import type { Patient } from '../medicalCases';
import type { CapacityTrack, CaseInteraction } from './types';

export function capacityAt(track: CapacityTrack, atHour: number): number {
  const realElapsed = Math.max(0, atHour - track.lastRecalcHour);
  const baseElapsed = realElapsed / track.currentModifier;
  const totalBaseElapsed = Math.min(track.baseRampHours, track.elapsedBaseHours + baseElapsed);
  const fraction = track.baseRampHours === 0 ? 1 : totalBaseElapsed / track.baseRampHours;
  return Math.round(track.fromCapacity0 + (track.toCapacity - track.fromCapacity0) * fraction);
}

// Текущая дееспособность пациента = минимум по всем активным трекам
export function currentOverallCapacity(_patient: Patient, tracks: CapacityTrack[], atHour: number): number {
  if (tracks.length === 0) return 100;
  return Math.min(...tracks.map(t => capacityAt(t, atHour)));
}

// Пары не из списка не влияют друг на друга (модификатор 1) — это осознанный дефолт.
export function interactionModifier(activeCaseIds: string[], caseId: string, table: CaseInteraction[]): number {
  let mod = 1;
  for (const other of activeCaseIds) {
    if (other === caseId) continue;
    const found = table.find(i => (i.caseIdA === caseId && i.caseIdB === other) || (i.caseIdB === caseId && i.caseIdA === other));
    if (found) mod *= found.modifier;
  }
  return mod;
}

// При изменении набора активных кейсов пациента (новый появился/старый разрешился) —
// для КАЖДОГО активного трека вызвать пересчёт, зафиксировав уже пройденный биологический прогресс:
export function recalcModifier(track: CapacityTrack, atHour: number, newModifier: number) {
  const realElapsed = Math.max(0, atHour - track.lastRecalcHour);
  const baseElapsed = realElapsed / track.currentModifier;
  track.elapsedBaseHours = Math.min(track.baseRampHours, track.elapsedBaseHours + baseElapsed);
  track.lastRecalcHour = atHour;
  track.currentModifier = newModifier;
}
