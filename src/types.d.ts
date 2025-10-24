export type Trait = 
  | 'Communication'
  | 'Empathy'
  | 'Dexterity'
  | 'DetailOrientation'
  | 'HandsOn'
  | 'StressTolerance'
  | 'Teamwork';

export type DifficultyLevel = 'Bronze' | 'Silver' | 'Gold';

export interface DifficultyConfig {
  speed: number;
  rounds: number;
  allowedMistakes: number;
}

export interface Progress {
  general: boolean;
  ortho: boolean;
  peds: boolean;
  endo: boolean;
}

export interface GameState {
  traits: Record<Trait, number>;
  difficulty: DifficultyLevel;
  progress: Progress;
}
