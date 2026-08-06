import { resolveCheck } from '../modules/skillCheck';
import type { OutcomeTier } from '../modules/skillCheck';
import type { CharacterStats } from '../modules/characterStats';
import { DEFAULT_CHARACTER_STATS } from '../modules/characterStats';
import { resolveRequirements } from '../modules/medicalCases';
import type { CaseDefinition, Inventory, Patient, PatientEffect, TreatmentPath } from '../modules/medicalCases';
import { GameClock } from '../modules/gameClock';
import type { CapacityTrack } from '../modules/capacity';
import { capacityAt, currentOverallCapacity, interactionModifier } from '../modules/capacity';
import { CASE_REGISTRY } from '../data/cases';
import { OUTCOME_LABELS, PATH_LABELS } from '../data/labels';
import { CASE_INTERACTIONS, createInitialCapacityTracks, createInitialPatients } from '../data/patients';
import { createInitialInventory } from '../data/inventory';

export interface LogEntry {
  id: string;
  hour: number;
  text: string;
}

export interface TreatmentAttemptResult {
  requirementsModifier: number;
  check: ReturnType<typeof resolveCheck>;
  tier: OutcomeTier;
  caseMatched: boolean;
}

export class GameEngine {
  readonly stats: CharacterStats = DEFAULT_CHARACTER_STATS;
  private patients: Patient[] = createInitialPatients();
  private inventory: Inventory = createInitialInventory();
  private tracks: CapacityTrack[] = createInitialCapacityTracks();
  private clock = new GameClock((id: string) => CASE_REGISTRY.get(id));
  private deadPatients = new Set<string>();
  private log: LogEntry[] = [];
  private logCounter = 0;

  constructor() {
    for (const patient of this.patients) {
      for (const active of patient.activeCases) {
        const def = CASE_REGISTRY.get(active.caseId);
        if (def?.progression?.worsensIfUntreated) {
          this.clock.activateProgression(patient.id, def);
        }
      }
    }
    this.pushLog('Начало смены судового врача.');
  }

  private pushLog(text: string) {
    this.log.push({ id: `log_${this.logCounter++}`, hour: this.clock.currentHour, text });
  }

  get currentHour() {
    return this.clock.currentHour;
  }

  getLog(): readonly LogEntry[] {
    return this.log;
  }

  getPatients(): readonly Patient[] {
    return this.patients;
  }

  getInventory(): Inventory {
    return this.inventory;
  }

  isDead(patientId: string): boolean {
    return this.deadPatients.has(patientId);
  }

  getCaseDefinition(caseId: string): CaseDefinition | undefined {
    return CASE_REGISTRY.get(caseId);
  }

  getCapacity(patientId: string): number {
    const patient = this.patients.find(p => p.id === patientId);
    if (!patient) return 100;
    const patientTracks = this.tracks.filter(t => t.patientId === patientId);
    return currentOverallCapacity(patient, patientTracks, this.clock.currentHour);
  }

  private findOrCreateTrack(patientId: string, caseId: string): CapacityTrack {
    let track = this.tracks.find(t => t.patientId === patientId && t.caseId === caseId);
    if (!track) {
      const patient = this.patients.find(p => p.id === patientId);
      const activeCaseIds = patient?.activeCases.map(c => c.caseId) ?? [caseId];
      track = {
        patientId, caseId,
        fromCapacity0: 100, toCapacity: 100, baseRampHours: 0,
        elapsedBaseHours: 0,
        currentModifier: interactionModifier(activeCaseIds, caseId, CASE_INTERACTIONS),
        lastRecalcHour: this.clock.currentHour,
      };
      this.tracks.push(track);
    }
    return track;
  }

  private applyCapacityEffect(patientId: string, caseId: string, effect: PatientEffect) {
    if (!effect.capacity) return;
    const track = this.findOrCreateTrack(patientId, caseId);
    const atHour = this.clock.currentHour;
    track.fromCapacity0 = capacityAt(track, atHour);
    track.toCapacity = effect.capacity.to;
    track.baseRampHours = effect.capacity.rampHours;
    track.elapsedBaseHours = 0;
    track.lastRecalcHour = atHour;
  }

  revealHiddenSymptoms(patientId: string, caseId: string) {
    const patient = this.patients.find(p => p.id === patientId);
    const active = patient?.activeCases.find(c => c.caseId === caseId);
    const def = CASE_REGISTRY.get(caseId);
    if (!patient || !active || !def) return;
    for (const symptom of def.symptoms) {
      if (!active.discoveredSymptoms.includes(symptom.symptomId)) {
        active.discoveredSymptoms.push(symptom.symptomId);
      }
    }
  }

  attemptTreatment(patientId: string, realCaseId: string, chosenCase: CaseDefinition, path: TreatmentPath): TreatmentAttemptResult | undefined {
    const patient = this.patients.find(p => p.id === patientId);
    const realActive = patient?.activeCases.find(c => c.caseId === realCaseId);
    if (!patient || !realActive) return undefined;
    const caseMatched = chosenCase.id === realCaseId;

    const { totalModifier, consumedMedication } = resolveRequirements(path, this.inventory);
    const check = resolveCheck(this.stats[path.primaryStat], totalModifier, path.baseDifficulty);

    for (const item of consumedMedication) {
      const med = this.inventory.medications.find(m => m.id === item.itemId);
      if (med) med.quantity = Math.max(0, med.quantity - item.quantity);
    }

    this.clock.applyTreatment(patientId, chosenCase.id, realCaseId, path, check.outcome);
    patient.treatmentHistory.push({ caseId: chosenCase.id, pathId: path.id, outcome: check.outcome, day: Math.floor(this.clock.currentHour / 24) });
    if (!caseMatched) realActive.misdiagnosedAs = chosenCase.id;

    const pathLabel = PATH_LABELS[path.id] ?? path.id;
    const outcomeLabel = OUTCOME_LABELS[check.outcome] ?? check.outcome;
    this.pushLog(
      `${patient.name}: лечение «${chosenCase.name}» (${pathLabel}) — ${outcomeLabel}${caseMatched ? '' : ' (диагноз неверный!)'}`,
    );

    return { requirementsModifier: totalModifier, check, tier: check.outcome, caseMatched };
  }

  advanceTime(hours: number) {
    const due = this.clock.advance(hours);
    for (const { patientId, caseId, effect } of due) {
      const patient = this.patients.find(p => p.id === patientId);
      if (effect.type === 'death') {
        this.deadPatients.add(patientId);
        this.pushLog(`${patient?.name ?? patientId}: ${effect.detail}. Пациент умер.`);
        continue;
      }
      if (effect.type === 'capacityChange') {
        this.applyCapacityEffect(patientId, caseId, effect);
      }
      this.pushLog(`${patient?.name ?? patientId}: ${effect.detail}`);
    }
    this.pushLog(`Время: +${hours}ч (итого ${this.clock.currentHour}ч).`);
  }
}
