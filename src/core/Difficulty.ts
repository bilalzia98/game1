import { DifficultyLevel, DifficultyConfig } from '../types';

const DIFFICULTY_MAP: Record<DifficultyLevel, DifficultyConfig> = {
  Bronze: { speed: 0.85, rounds: 2, allowedMistakes: 4 },
  Silver: { speed: 1.0, rounds: 3, allowedMistakes: 3 },
  Gold: { speed: 1.2, rounds: 4, allowedMistakes: 2 }
};

export function getDifficultyConfig(level: DifficultyLevel): DifficultyConfig {
  return DIFFICULTY_MAP[level];
}

export function getDifficultyColor(level: DifficultyLevel): number {
  switch (level) {
    case 'Bronze': return 0xCD7F32;
    case 'Silver': return 0xC0C0C0;
    case 'Gold': return 0xFFD700;
  }
}
