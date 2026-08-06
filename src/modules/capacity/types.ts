export interface CapacityTrack {
  patientId: string;
  caseId: string;
  fromCapacity0: number;
  toCapacity: number;
  baseRampHours: number;      // неизменная "биологическая" длительность рампы
  elapsedBaseHours: number;   // сколько биологического прогресса уже случилось
  currentModifier: number;
  lastRecalcHour: number;
}

export interface CaseInteraction { caseIdA: string; caseIdB: string; modifier: number; }
