export type StatId =
  | 'diagnostics' | 'surgery' | 'therapy' | 'firstAid'  // firstAid — зарезервирован, механика не реализуется в MVP
  | 'seamanship' | 'naturalPhilosophy'                   // Мореходство, Натурфилософия
  | 'empathy' | 'will' | 'observation' | 'persuasion';   // Эмпатия, Воля, Наблюдательность, Убеждение

export type CharacterStats = Record<StatId, number>;
