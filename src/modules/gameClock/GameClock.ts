import { tierAtLeast } from '../skillCheck';
import type { OutcomeTier } from '../skillCheck';
import type { CaseDefinition, TreatmentPath } from '../medicalCases';
import type { DueEffect, PendingEffect } from './types';

export type CaseLookup = (caseId: string) => CaseDefinition | undefined;

export class GameClock {
  currentHour = 0;
  private queue: PendingEffect[] = [];
  private idCounter = 0;
  private getCaseDefinition: CaseLookup;

  constructor(getCaseDefinition: CaseLookup) {
    this.getCaseDefinition = getCaseDefinition;
  }

  private nextId() { return `pe_${this.idCounter++}`; }

  activateProgression(patientId: string, caseDef: CaseDefinition): string | undefined {
    const p = caseDef.progression;
    if (!p?.worsensIfUntreated) return;
    const progressionKey = `${patientId}:${caseDef.id}`;
    p.onCritical.forEach(effect => {
      this.queue.push({
        id: this.nextId(), patientId, caseId: caseDef.id, effect,
        scheduledAtHour: this.currentHour + p.hoursUntilCritical,
        progressionKey, cancelled: false,
      });
    });
    return progressionKey;
  }

  applyTreatment(patientId: string, chosenCaseId: string, realCaseId: string, path: TreatmentPath, tier: OutcomeTier) {
    const caseMatched = chosenCaseId === realCaseId;
    path.outcomeEffects[tier].forEach(effect => {
      if (effect.type === 'capacityChange' && effect.appliesOnCaseMatch && !caseMatched) return;
      this.queue.push({
        id: this.nextId(), patientId, caseId: chosenCaseId, effect,
        scheduledAtHour: this.currentHour + effect.resolvesAfterHours, cancelled: false,
      });
    });

    if (caseMatched) {
      const realCase = this.getCaseDefinition(realCaseId);
      const progression = realCase?.progression;
      if (progression?.worsensIfUntreated && tierAtLeast(tier, progression.stopsOnOutcomeTier)) {
        this.stopProgression(`${patientId}:${realCaseId}`);
      }
    }
  }

  stopProgression(progressionKey: string) {
    this.queue.forEach(pe => { if (pe.progressionKey === progressionKey) pe.cancelled = true; });
  }

  advance(hours: number): DueEffect[] {
    this.currentHour += hours;
    const due = this.queue.filter(pe => !pe.cancelled && pe.scheduledAtHour <= this.currentHour);
    this.queue = this.queue.filter(pe => pe.cancelled || pe.scheduledAtHour > this.currentHour);
    return due.map(pe => ({ patientId: pe.patientId, caseId: pe.caseId, effect: pe.effect }));
  }

  peekQueue(): readonly PendingEffect[] {
    return this.queue;
  }
}
