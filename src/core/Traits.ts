import type { Trait } from '../types';

export const TraitList: Trait[] = [
  'Communication',
  'Empathy',
  'Dexterity',
  'DetailOrientation',
  'HandsOn',
  'StressTolerance',
  'Teamwork',
];

export function initializeTraits(): Record<Trait, number> {
  const traits: Record<string, number> = {};
  TraitList.forEach((trait) => {
    traits[trait] = 0;
  });
  return traits as Record<Trait, number>;
}

export function getTraitColor(trait: Trait): number {
  const colors: Record<Trait, number> = {
    Communication: 0x4a90e2,
    Empathy: 0xe74c3c,
    Dexterity: 0x2ecc71,
    DetailOrientation: 0x9b59b6,
    HandsOn: 0xf39c12,
    StressTolerance: 0x1abc9c,
    Teamwork: 0xe67e22,
  };
  return colors[trait];
}
