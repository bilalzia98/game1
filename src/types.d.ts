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

export interface MinigameCallbacks {
  onSuccess?: () => void;
  onFail?: () => void;
  onComplete?: (success: boolean) => void;
}

export interface EncounterData {
  id: string;
  title: string;
  description: string;
  minigame: string;
  config?: any;
  choices?: ChoiceData[];
  traits?: Record<string, number>;
}

export interface ChoiceData {
  text: string;
  traits: Record<string, number>;
}

export interface DialogueData {
  mentor: string;
  lowErrors: string[];
  mediumErrors: string[];
  highErrors: string[];
}
