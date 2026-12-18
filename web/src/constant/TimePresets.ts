// src/constants/gamePresets.ts

export interface TimerSegment {
  label: string;
  durationSeconds: number;
  type: 'play' | 'break';
}

export interface GamePreset {
  id: string;
  name: string;
  isTimeBased: boolean;
  totalDurationSeconds?: number;
  segments: TimerSegment[];
  notes?: string;
}

export const GAME_TIME_PRESETS: Record<string, GamePreset> = Object.freeze({
  BASKETBALL_FIBA: {
    id: 'basketball_fiba',
    name: 'Basketball (FIBA Standard)',
    isTimeBased: true,
    totalDurationSeconds: 2400, // 40 mins active play
    segments: [
      { label: 'Quarter 1', durationSeconds: 600, type: 'play' },      // 10 mins
      { label: 'Quarter Break', durationSeconds: 120, type: 'break' }, // 2 mins
      { label: 'Quarter 2', durationSeconds: 600, type: 'play' },      // 10 mins
      { label: 'Halftime', durationSeconds: 900, type: 'break' },      // 15 mins
      { label: 'Quarter 3', durationSeconds: 600, type: 'play' },      // 10 mins
      { label: 'Quarter Break', durationSeconds: 120, type: 'break' }, // 2 mins
      { label: 'Quarter 4', durationSeconds: 600, type: 'play' },      // 10 mins
    ],
    notes: 'NBA uses 12-minute quarters (720s) instead of 10-minute quarters.',
  },

  TENNIS_STANDARD: {
    id: 'tennis_standard',
    name: 'Tennis (Standard Intervals)',
    isTimeBased: false, // Tennis is score-based, timers apply to rules/breaks
    segments: [
      { label: 'Warm-up', durationSeconds: 300, type: 'play' },             // 5 mins
      { label: 'Between Points', durationSeconds: 25, type: 'break' },      // 25 secs (Shot clock)
      { label: 'Changeover', durationSeconds: 90, type: 'break' },          // 1 min 30 secs
      { label: 'Set Break', durationSeconds: 120, type: 'break' },          // 2 mins
      { label: 'Medical Timeout', durationSeconds: 180, type: 'break' },    // 3 mins
    ],
    notes: 'Match length is determined by sets/games rather than a countdown clock.',
  },

  GENERAL_CUSTOM_60: {
    id: 'general_custom_60',
    name: 'General Game (60m Total)',
    isTimeBased: true,
    totalDurationSeconds: 3600, // 60 mins total elapsed
    segments: [
      { label: 'First Half', durationSeconds: 1800, type: 'play' },   // 30 mins
      { label: 'Break', durationSeconds: 600, type: 'break' },        // 10 mins
      { label: 'Second Half', durationSeconds: 1200, type: 'play' },  // 20 mins (remaining to hit 60m)
    ],
  },
});
