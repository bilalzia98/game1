import { Trait, DifficultyLevel, Progress, GameState } from '../types';
import { createEmptyTraits } from './Traits';

class GlobalStateManager {
  private static instance: GlobalStateManager;
  
  public traits: Record<Trait, number>;
  public difficulty: DifficultyLevel;
  public progress: Progress;

  private constructor() {
    this.traits = createEmptyTraits();
    this.difficulty = 'Bronze';
    this.progress = {
      general: false,
      ortho: false,
      peds: false,
      endo: false
    };
  }

  static getInstance(): GlobalStateManager {
    if (!GlobalStateManager.instance) {
      GlobalStateManager.instance = new GlobalStateManager();
    }
    return GlobalStateManager.instance;
  }

  resetTraits(): void {
    this.traits = createEmptyTraits();
  }

  addTrait(trait: Trait, amount: number): void {
    this.traits[trait] += amount;
  }

  setDifficulty(level: DifficultyLevel): void {
    this.difficulty = level;
  }

  setProgress(specialty: keyof Progress, completed: boolean): void {
    this.progress[specialty] = completed;
  }

  save(): void {
    const state: GameState = {
      traits: this.traits,
      difficulty: this.difficulty,
      progress: this.progress
    };
    localStorage.setItem('roots-game-state', JSON.stringify(state));
  }

  load(): void {
    const saved = localStorage.getItem('roots-game-state');
    if (saved) {
      try {
        const state: GameState = JSON.parse(saved);
        this.traits = state.traits;
        this.difficulty = state.difficulty;
        this.progress = state.progress;
      } catch (e) {
        console.warn('Failed to load saved state:', e);
      }
    }
  }

  reset(): void {
    this.resetTraits();
    this.progress = {
      general: false,
      ortho: false,
      peds: false,
      endo: false
    };
    this.save();
  }
}

export default GlobalStateManager;
