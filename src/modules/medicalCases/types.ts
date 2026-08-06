import type { OutcomeTier } from '../skillCheck';
import type { StatId } from '../characterStats';

export interface CaseDefinition {
  id: string;
  name: string;
  category: 'illness' | 'injury' | 'venereal' | 'faunaEncounter' | 'poisoning';
  symptoms: { symptomId: string; visibility: 'obvious' | 'hidden' }[];
  differentials?: string[]; // id кейсов с похожими явными симптомами — источник ошибочного диагноза
  treatmentPaths: TreatmentPath[]; // может быть несколько валидных путей с разными трейд-оффами
  progression?: {
    worsensIfUntreated: boolean;
    hoursUntilCritical: number;
    stopsOnOutcomeTier: OutcomeTier; // минимальный тир ПОДХОДЯЩЕГО (совпавшего) лечения, который останавливает тиканье
    onCritical: PatientEffect[];
  };
}

export interface TreatmentPath {
  id: string;
  branch: 'surgery' | 'therapy';
  requirements: CheckRequirement[];
  primaryStat: StatId;
  baseDifficulty: number;
  outcomeEffects: Record<OutcomeTier, PatientEffect[]>;
}

export interface CheckRequirement {
  itemId: string;
  itemType: 'instrument' | 'medication';
  quantity?: number;            // расходуется, если есть в наличии (только для медикаментов)
  modifierIfMissing: number;    // штраф при отсутствии — без жёсткого блока, может быть очень большим (напр. -10)
  modifierIfPresent?: number;   // необязательный бонус за использование
}

export type EffectType = 'capacityChange' | 'complication' | 'addictionRisk' | 'death' | 'statusChange';

export interface PatientEffect {
  type: EffectType;
  detail: string;
  resolvesAfterHours: number;     // задержка перед проявлением эффекта
  appliesOnCaseMatch: boolean;    // 'heal'-подобные эффекты (capacityChange к лучшему) применяются
                                   // только если лечили ДЕЙСТВИТЕЛЬНО этот кейс, а не ошибочно другой
  capacity?: { to: number; rampHours: number }; // только для type === 'capacityChange'
}

export interface Patient {
  id: string;
  name: string;
  role: string;
  activeCases: {
    caseId: string;
    discoveredSymptoms: string[]; // подмножество symptoms из CaseDefinition — то, что игрок уже узнал
    misdiagnosedAs?: string;
    daysActive: number;
  }[];
  treatmentHistory: { caseId: string; pathId: string; outcome: OutcomeTier; day: number }[];
  addiction?: { substanceId: string; dependencyLevel: number };
  trust: number; // модификатор для Эмпатии/Убеждения с этим пациентом
}

export interface MedicationItem { id: string; name: string; quantity: number; addictive?: boolean }
export interface InstrumentItem { id: string; name: string; available: boolean } // бинарно в MVP

export interface Inventory {
  instruments: InstrumentItem[];
  medications: MedicationItem[];
}
