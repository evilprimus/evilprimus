import type { PatientEffect } from '../medicalCases';

export interface PendingEffect {
  id: string;
  patientId: string;
  caseId: string;
  effect: PatientEffect;
  scheduledAtHour: number;
  progressionKey?: string; // есть только у "тикающих" эффектов прогрессии — по нему их можно отменить
  cancelled: boolean;
}

export interface DueEffect {
  patientId: string;
  caseId: string; // кейс, к которому относился эффект в момент постановки в очередь (нужно, чтобы применить capacityChange к верному треку)
  effect: PatientEffect;
}
