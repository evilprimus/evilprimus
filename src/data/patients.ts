import type { Patient } from '../modules/medicalCases';
import type { CapacityTrack, CaseInteraction } from '../modules/capacity';
import { interactionModifier } from '../modules/capacity';

export const CASE_INTERACTIONS: CaseInteraction[] = [
  // Одновременная простуда и порез — организм тратит ресурсы на оба фронта, заживление обоих идёт медленнее.
  { caseIdA: 'commonCold', caseIdB: 'superficialCut', modifier: 1.15 },
];

export function createInitialPatients(): Patient[] {
  return [
    {
      id: 'tom', name: 'Том Хэдли', role: 'матрос',
      activeCases: [{ caseId: 'commonCold', discoveredSymptoms: ['cough', 'runnyNose', 'mildFever'], daysActive: 0 }],
      treatmentHistory: [], trust: 0,
    },
    {
      id: 'jorah', name: 'Джора Финч', role: 'канонир',
      activeCases: [{ caseId: 'superficialCut', discoveredSymptoms: ['bleeding', 'pain'], daysActive: 0 }],
      treatmentHistory: [], trust: 0,
    },
    {
      id: 'finn', name: 'Финн Аберт', role: 'старшина',
      // Скрытый симптом internalDamage пока не обнаружен — есть риск спутать с superficialCut.
      activeCases: [{ caseId: 'penetratingWound', discoveredSymptoms: ['bleeding', 'pain'], daysActive: 0 }],
      treatmentHistory: [], trust: 0,
    },
    {
      id: 'liam', name: 'Лиам О’Ши', role: 'кок',
      activeCases: [
        { caseId: 'commonCold', discoveredSymptoms: ['cough', 'runnyNose', 'mildFever'], daysActive: 0 },
        { caseId: 'superficialCut', discoveredSymptoms: ['bleeding', 'pain'], daysActive: 0 },
      ],
      treatmentHistory: [], trust: 0,
    },
  ];
}

function track(patientId: string, caseId: string, fromCapacity0: number, toCapacity: number, baseRampHours: number, modifier: number): CapacityTrack {
  return {
    patientId, caseId, fromCapacity0, toCapacity, baseRampHours,
    elapsedBaseHours: 0, currentModifier: modifier, lastRecalcHour: 0,
  };
}

export function createInitialCapacityTracks(): CapacityTrack[] {
  const tomMod = interactionModifier(['commonCold'], 'commonCold', CASE_INTERACTIONS);
  const jorahMod = interactionModifier(['superficialCut'], 'superficialCut', CASE_INTERACTIONS);
  const liamActiveCases = ['commonCold', 'superficialCut'];
  const liamColdMod = interactionModifier(liamActiveCases, 'commonCold', CASE_INTERACTIONS);
  const liamCutMod = interactionModifier(liamActiveCases, 'superficialCut', CASE_INTERACTIONS);

  return [
    track('tom', 'commonCold', 90, 100, 168, tomMod),
    track('jorah', 'superficialCut', 70, 100, 120, jorahMod),
    // Проникающее ранение без лечения не восстанавливается само — трек стоит на месте, пока не сработает эффект лечения.
    track('finn', 'penetratingWound', 0, 0, 0, 1),
    track('liam', 'commonCold', 90, 100, 168, liamColdMod),
    track('liam', 'superficialCut', 70, 100, 120, liamCutMod),
  ];
}
