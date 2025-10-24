import { Trait } from '../types';

export const ALL_TRAITS: Trait[] = [
  'Communication',
  'Empathy',
  'Dexterity',
  'DetailOrientation',
  'HandsOn',
  'StressTolerance',
  'Teamwork'
];

export function createEmptyTraits(): Record<Trait, number> {
  return {
    Communication: 0,
    Empathy: 0,
    Dexterity: 0,
    DetailOrientation: 0,
    HandsOn: 0,
    StressTolerance: 0,
    Teamwork: 0
  };
}

export function getTraitDisplay(trait: Trait): string {
  switch (trait) {
    case 'DetailOrientation':
      return 'Detail Orientation';
    case 'HandsOn':
      return 'Hands-On';
    case 'StressTolerance':
      return 'Stress Tolerance';
    default:
      return trait;
  }
}
