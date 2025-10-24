import type { Trait, DifficultyLevel, Progress } from '../types';
import { initializeTraits } from './Traits';

class GlobalStateManager {
  private static instance: GlobalStateManager;
  
  public traits: Record<Trait, number>;
  public difficulty: DifficultyLevel = 'Bronze';
  public progress: Progress;
  
  private constructor() {
    this.traits = initializeTraits();
    this.progress = {
      general: false,
      ortho: false,
      peds: false,
      endo: false,
    };
    this.load();
  }
  
  public static getInstance(): GlobalStateManager {
    if (!GlobalStateManager.instance) {
      GlobalStateManager.instance = new GlobalStateManager();
    }
    return GlobalStateManager.instance;
  }
  
  public resetTraits(): void {
    this.traits = initializeTraits();
    this.progress = {
      general: false,
      ortho: false,
      peds: false,
      endo: false,
    };
  }
  
  public addTrait(trait: Trait, value: number): void {
    this.traits[trait] += value;
  }
  
  public setDifficulty(level: DifficultyLevel): void {
    this.difficulty = level;
    this.save();
  }
  
  public markSpecialtyComplete(specialty: 'general' | 'ortho' | 'peds' | 'endo'): void {
    this.progress[specialty] = true;
    this.save();
  }
  
  public save(): void {
    const data = {
      traits: this.traits,
      difficulty: this.difficulty,
      progress: this.progress,
    };
    localStorage.setItem('rootsBeneathTheSmile', JSON.stringify(data));
  }
  
  public load(): void {
    const saved = localStorage.getItem('rootsBeneathTheSmile');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.traits) this.traits = data.traits;
        if (data.difficulty) this.difficulty = data.difficulty;
        if (data.progress) this.progress = data.progress;
      } catch (e) {
        console.error('Failed to load save data:', e);
      }
    }
  }
  
  public getAllTraitTotals(): Record<Trait, number> {
    return { ...this.traits };
  }
}

export const GlobalState = GlobalStateManager.getInstance();
