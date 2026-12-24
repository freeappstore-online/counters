export type Sport = 'basketball' | 'tennis'| 'general';

export const GAME_SCORE_PRESET: Record<Sport, readonly number[]> = {
  basketball: [1, 2, 3],
  tennis: [1], // or [1, 2] if you want a quick test/undo-style step
  general: [1, 2, 5, 10],
} as const;