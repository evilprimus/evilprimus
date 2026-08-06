import type { CaseDefinition } from '../modules/medicalCases';

export const commonCold: CaseDefinition = {
  id: 'commonCold',
  name: 'Простуда',
  category: 'illness',
  symptoms: [
    { symptomId: 'cough', visibility: 'obvious' },
    { symptomId: 'runnyNose', visibility: 'obvious' },
    { symptomId: 'mildFever', visibility: 'obvious' },
  ],
  treatmentPaths: [
    {
      id: 'restAndTea',
      branch: 'therapy',
      requirements: [],
      primaryStat: 'therapy',
      baseDifficulty: 6,
      outcomeEffects: {
        critFail: [{
          type: 'complication', detail: 'Простуда переходит в затяжной бронхит',
          resolvesAfterHours: 2, appliesOnCaseMatch: false, capacity: { to: 40, rampHours: 6 },
        }],
        fail: [{
          type: 'capacityChange', detail: 'Лечение не помогло, болезнь идёт своим ходом',
          resolvesAfterHours: 2, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 168 },
        }],
        partial: [{
          type: 'capacityChange', detail: 'Частичное облегчение симптомов',
          resolvesAfterHours: 2, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 120 },
        }],
        success: [{
          type: 'capacityChange', detail: 'Лечение помогает, простуда идёт на убыль',
          resolvesAfterHours: 2, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 72 },
        }],
        critSuccess: [{
          type: 'capacityChange', detail: 'Отличный уход, быстрое выздоровление',
          resolvesAfterHours: 2, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 60 },
        }],
      },
    },
  ],
};

export const superficialCut: CaseDefinition = {
  id: 'superficialCut',
  name: 'Поверхностный порез',
  category: 'injury',
  symptoms: [
    { symptomId: 'bleeding', visibility: 'obvious' },
    { symptomId: 'pain', visibility: 'obvious' },
  ],
  differentials: ['penetratingWound'],
  treatmentPaths: [
    {
      id: 'quickSuture',
      branch: 'surgery',
      requirements: [
        { itemId: 'surgicalKit', itemType: 'instrument', modifierIfMissing: -4, modifierIfPresent: 1 },
      ],
      primaryStat: 'surgery',
      baseDifficulty: 8,
      outcomeEffects: {
        critFail: [{
          type: 'complication', detail: 'Швы наложены неровно, рана воспаляется',
          resolvesAfterHours: 3, appliesOnCaseMatch: false, capacity: { to: 30, rampHours: 24 },
        }],
        fail: [{
          type: 'capacityChange', detail: 'Швы держат плохо, рана заживает своим ходом',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 96 },
        }],
        partial: [{
          type: 'capacityChange', detail: 'Рана зашита неидеально, но держится',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 72 },
        }],
        success: [{
          type: 'capacityChange', detail: 'Рана аккуратно зашита',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 36 },
        }],
        critSuccess: [{
          type: 'capacityChange', detail: 'Идеальный шов, заживление на глазах',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 18 },
        }],
      },
    },
    {
      id: 'cleanAndBandage',
      branch: 'therapy',
      requirements: [
        { itemId: 'bandages', itemType: 'medication', quantity: 1, modifierIfMissing: -2, modifierIfPresent: 0 },
      ],
      primaryStat: 'therapy',
      baseDifficulty: 6,
      outcomeEffects: {
        critFail: [{
          type: 'complication', detail: 'Рана недостаточно очищена, начинается воспаление',
          resolvesAfterHours: 3, appliesOnCaseMatch: false, capacity: { to: 50, rampHours: 24 },
        }],
        fail: [{
          type: 'capacityChange', detail: 'Перевязка не особо помогла',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 120 },
        }],
        partial: [{
          type: 'capacityChange', detail: 'Рана чистая, но заживает медленно',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 96 },
        }],
        success: [{
          type: 'capacityChange', detail: 'Рана очищена и перевязана',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 72 },
        }],
        critSuccess: [{
          type: 'capacityChange', detail: 'Образцовая перевязка',
          resolvesAfterHours: 3, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 60 },
        }],
      },
    },
  ],
};

export const penetratingWound: CaseDefinition = {
  id: 'penetratingWound',
  name: 'Проникающее ранение',
  category: 'injury',
  symptoms: [
    { symptomId: 'bleeding', visibility: 'obvious' },
    { symptomId: 'pain', visibility: 'obvious' },
    { symptomId: 'internalDamage', visibility: 'hidden' },
  ],
  differentials: ['superficialCut'],
  progression: {
    worsensIfUntreated: true,
    hoursUntilCritical: 3,
    stopsOnOutcomeTier: 'partial',
    onCritical: [{
      type: 'death', detail: 'Внутреннее кровотечение оказалось смертельным',
      resolvesAfterHours: 0, appliesOnCaseMatch: false,
    }],
  },
  treatmentPaths: [
    {
      id: 'emergencySurgery',
      branch: 'surgery',
      requirements: [
        { itemId: 'surgicalKit', itemType: 'instrument', modifierIfMissing: -6, modifierIfPresent: 2 },
        { itemId: 'ether', itemType: 'medication', quantity: 1, modifierIfMissing: -4, modifierIfPresent: 1 },
      ],
      primaryStat: 'surgery',
      baseDifficulty: 12,
      outcomeEffects: {
        critFail: [{
          type: 'death', detail: 'Катастрофа на операционном столе',
          resolvesAfterHours: 0, appliesOnCaseMatch: false,
        }],
        fail: [{
          type: 'complication', detail: 'Операция не удалась, кровотечение продолжается',
          resolvesAfterHours: 1, appliesOnCaseMatch: false, capacity: { to: 20, rampHours: 12 },
        }],
        partial: [{
          type: 'capacityChange', detail: 'Кровотечение остановлено частично',
          resolvesAfterHours: 1, appliesOnCaseMatch: true, capacity: { to: 70, rampHours: 140 },
        }],
        success: [{
          type: 'capacityChange', detail: 'Операция прошла успешно',
          resolvesAfterHours: 1, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 120 },
        }],
        critSuccess: [{
          type: 'capacityChange', detail: 'Блестящая операция',
          resolvesAfterHours: 1, appliesOnCaseMatch: true, capacity: { to: 100, rampHours: 96 },
        }],
      },
    },
    {
      id: 'stabilizeAndObserve',
      branch: 'therapy',
      requirements: [
        { itemId: 'bandages', itemType: 'medication', quantity: 1, modifierIfMissing: -2, modifierIfPresent: 0 },
      ],
      primaryStat: 'therapy',
      baseDifficulty: 8,
      outcomeEffects: {
        critFail: [{
          type: 'complication', detail: 'Стабилизировать не удалось, рана хуже, чем казалось',
          resolvesAfterHours: 1, appliesOnCaseMatch: false, capacity: { to: 30, rampHours: 12 },
        }],
        fail: [{
          type: 'complication', detail: 'Стабилизация не помогает',
          resolvesAfterHours: 1, appliesOnCaseMatch: false, capacity: { to: 40, rampHours: 24 },
        }],
        partial: [{
          type: 'capacityChange', detail: 'Кровотечение остановлено, но источник неясен',
          resolvesAfterHours: 1, appliesOnCaseMatch: true, capacity: { to: 70, rampHours: 140 },
        }],
        success: [{
          type: 'capacityChange', detail: 'Пациент стабилизирован',
          resolvesAfterHours: 1, appliesOnCaseMatch: true, capacity: { to: 90, rampHours: 130 },
        }],
        critSuccess: [{
          type: 'capacityChange', detail: 'Отличная стабилизация, кровотечение под контролем',
          resolvesAfterHours: 1, appliesOnCaseMatch: true, capacity: { to: 95, rampHours: 110 },
        }],
      },
    },
  ],
};

export const CASES: CaseDefinition[] = [commonCold, superficialCut, penetratingWound];

export const CASE_REGISTRY = new Map(CASES.map(c => [c.id, c]));
