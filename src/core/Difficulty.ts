import type { DifficultyLevel, DifficultyConfig } from '../types';

export const DifficultySettings: Record<DifficultyLevel, DifficultyConfig> = {
  Bronze: {
    speed: 0.85,
    rounds: 2,
    allowedMistakes: 4,
  },
  Silver: {
    speed: 1.0,
    rounds: 3,
    allowedMistakes: 3,
  },
  Gold: {
    speed: 1.2,
    rounds: 4,
    allowedMistakes: 2,
  },
};

export function getDifficultyConfig(level: DifficultyLevel): DifficultyConfig {
  return DifficultySettings[level];
}
