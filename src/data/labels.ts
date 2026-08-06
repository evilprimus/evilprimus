export const SYMPTOM_LABELS: Record<string, string> = {
  cough: 'Кашель',
  runnyNose: 'Насморк',
  mildFever: 'Небольшой жар',
  bleeding: 'Кровотечение',
  pain: 'Боль',
  internalDamage: 'Внутреннее повреждение (скрыто)',
};

export const ITEM_LABELS: Record<string, string> = {
  surgicalKit: 'Хирургический набор',
  ether: 'Эфир (наркоз)',
  bandages: 'Бинты',
};

export const PATH_LABELS: Record<string, string> = {
  restAndTea: 'Покой и чай',
  quickSuture: 'Наложить швы',
  cleanAndBandage: 'Очистить и перевязать',
  emergencySurgery: 'Экстренная операция',
  stabilizeAndObserve: 'Стабилизировать и наблюдать',
};

export const BRANCH_LABELS: Record<string, string> = {
  surgery: 'хирургия',
  therapy: 'терапия',
};

export const OUTCOME_LABELS: Record<string, string> = {
  critFail: 'катастрофа',
  fail: 'неудача',
  partial: 'частичный успех',
  success: 'успех',
  critSuccess: 'блестящий успех',
};
