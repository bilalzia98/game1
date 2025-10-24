import type { EncounterData } from '../types';
import type { BinSortCard } from '../minigames/BinSort';

// General Dentistry Encounters
export const generalEncounters: EncounterData[] = [
  {
    id: 'gen-1',
    title: 'Anxious Patient - Routine Prophylaxis',
    description: 'Ms. Park is nervous about her cleaning. Complete the timing exercise to calm her.',
    minigame: 'TimingBar',
    choices: [
      {
        text: 'A) "I understand this is stressful. Let\'s take breaks as needed."',
        traits: { Empathy: 1, Communication: 1 },
      },
      {
        text: 'B) "You\'ll be fine. I do this all day."',
        traits: { StressTolerance: 1, Empathy: -1 },
      },
      {
        text: 'C) "Let\'s just get started."',
        traits: { Communication: -1, HandsOn: 1 },
      },
    ],
    traits: {
      pass: { Dexterity: 1, DetailOrientation: 1, HandsOn: 1 },
      fail: { Dexterity: -1 },
    },
  },
  {
    id: 'gen-2',
    title: 'Composite Restoration Sequence',
    description: 'Arrange the steps for a Class II composite in the correct order.',
    minigame: 'OrderPuzzle',
    config: {
      solution: ['Isolate', 'Etch', 'Rinse', 'Bond', 'Light-cure', 'Composite', 'Contour', 'Polish'],
    },
    traits: {
      pass: { DetailOrientation: 1, Dexterity: 1 },
      fail: { DetailOrientation: -1 },
      teamworkPrompt: 'Ask Leo for etch now?',
    },
  },
  {
    id: 'gen-3',
    title: 'Toothache Differential Diagnosis',
    description: 'Sort diagnostic findings into relevant and irrelevant categories.',
    minigame: 'BinSort',
    config: {
      threshold: 6,
      leftLabel: 'Relevant',
      rightLabel: 'Irrelevant',
    },
    traits: {
      pass: { DetailOrientation: 1, Communication: 1 },
      fail: { DetailOrientation: -1 },
    },
  },
];

export const generalBinSortCards: BinSortCard[] = [
  { label: 'Sharp, localized pain', correctBin: 'left' },
  { label: 'Pain on cold', correctBin: 'left' },
  { label: 'Recent filling', correctBin: 'left' },
  { label: 'Favorite color', correctBin: 'right' },
  { label: 'Pet ownership', correctBin: 'right' },
  { label: 'Swelling present', correctBin: 'left' },
  { label: 'Job stress', correctBin: 'right' },
  { label: 'Cracked tooth', correctBin: 'left' },
];

// Orthodontics Encounters
export const orthodonticsEncounters: EncounterData[] = [
  {
    id: 'ortho-1',
    title: 'Bracket Positioning Precision',
    description: 'Guide the bracket through the positioning path without errors.',
    minigame: 'PrecisionPath',
    choices: [
      {
        text: 'Ensure dry field first?',
        traits: { HandsOn: 1 },
      },
      {
        text: 'Skip drying step',
        traits: { DetailOrientation: -1 },
      },
    ],
    traits: {
      pass: { Dexterity: 1, DetailOrientation: 1 },
      fail: { Dexterity: -1 },
    },
  },
  {
    id: 'ortho-2',
    title: 'Wire Seating and Ligation',
    description: 'Complete the wire seating procedure in stages.',
    minigame: 'StepperStages',
    config: {
      stages: [
        { label: 'Seat wire in brackets' },
        { label: 'Cut distal end', requireTiming: true },
        { label: 'Ligate with elastics' },
        { label: 'Check occlusion' },
      ],
      maxMisses: 2,
    },
    traits: {
      pass: { HandsOn: 1, Teamwork: 1, StressTolerance: 1 },
      fail: { DetailOrientation: -1, Empathy: -1 },
      teamworkPrompt: 'Request ligatures from assistant?',
    },
  },
  {
    id: 'ortho-3',
    title: 'Patient Education - Expectations',
    description: 'Choose the best approach for explaining treatment expectations.',
    minigame: 'Quiz',
    choices: [
      {
        text: 'A) Explain soreness timeline, soft diet, use of wax',
        traits: { Communication: 1, Empathy: 1 },
      },
      {
        text: 'B) "Pain means progress, tough it out."',
        traits: { StressTolerance: 1, Empathy: -1 },
      },
      {
        text: 'C) Use technical jargon without explanation',
        traits: { Communication: -1 },
      },
    ],
  },
];

// Pediatric Dentistry Encounters
export const pediatricEncounters: EncounterData[] = [
  {
    id: 'peds-1',
    title: 'Tell-Show-Do with a Fearful Child',
    description: 'Maintain the calm meter while introducing the dental mirror.',
    minigame: 'TimingBar',
    choices: [
      {
        text: 'A) "Let me show you the tooth-counter! It helps me see your super teeth."',
        traits: { Empathy: 1, Communication: 1 },
      },
      {
        text: 'B) "Just open your mouth, this won\'t hurt."',
        traits: { Empathy: -1, HandsOn: 1 },
      },
    ],
    traits: {
      pass: { Teamwork: 1, Communication: 1 },
      fail: { Communication: -1 },
    },
  },
  {
    id: 'peds-2',
    title: 'Caries Risk Assessment',
    description: 'Sort the risk factors correctly.',
    minigame: 'BinSort',
    config: {
      threshold: 7,
      leftLabel: 'High Risk',
      rightLabel: 'Low Risk',
    },
    traits: {
      pass: { DetailOrientation: 1, Communication: 1 },
      fail: { DetailOrientation: -1 },
      empathyPrompt: 'Offer sticker and set a brushing goal?',
    },
  },
  {
    id: 'peds-3',
    title: 'Fluoride Varnish Application',
    description: 'Arrange the steps in correct order.',
    minigame: 'OrderPuzzle',
    config: {
      solution: ['Dry teeth', 'Apply thin layer', 'No spitting', 'No eating 30 min', 'Brush in morning'],
    },
    traits: {
      pass: { DetailOrientation: 1, HandsOn: 1 },
      fail: { DetailOrientation: -1 },
    },
  },
];

export const pediatricBinSortCards: BinSortCard[] = [
  { label: 'Frequent snacking', correctBin: 'left' },
  { label: 'Bottle at night', correctBin: 'left' },
  { label: 'No fluoride exposure', correctBin: 'left' },
  { label: 'Regular brushing', correctBin: 'right' },
  { label: 'Dental sealants', correctBin: 'right' },
  { label: 'Sugary drinks daily', correctBin: 'left' },
  { label: 'Recent dental visit', correctBin: 'right' },
  { label: 'Poor oral hygiene', correctBin: 'left' },
  { label: 'Healthy diet', correctBin: 'right' },
];

// Endodontics Encounters
export const endodonticsEncounters: EncounterData[] = [
  {
    id: 'endo-1',
    title: 'Diagnosis and Access Opening',
    description: 'Navigate the access path carefully.',
    minigame: 'PrecisionPath',
    choices: [
      {
        text: 'Place rubber dam now?',
        traits: { HandsOn: 1 },
      },
      {
        text: 'Skip rubber dam',
        traits: { DetailOrientation: -1 },
      },
    ],
    traits: {
      pass: { Dexterity: 1, StressTolerance: 1 },
      fail: { Dexterity: -1 },
      diagnosisPrompt: 'Select 3 key symptoms',
    },
  },
  {
    id: 'endo-2',
    title: 'Working Length and Canal Prep',
    description: 'Complete each stage of canal preparation.',
    minigame: 'StepperStages',
    config: {
      stages: [
        { label: 'Electronic apex locator' },
        { label: 'Confirm radiograph' },
        { label: 'Glide path', requireTiming: true },
        { label: 'Rotary instrumentation' },
      ],
      maxMisses: 2,
    },
    traits: {
      pass: { DetailOrientation: 1, Dexterity: 1, Teamwork: 1 },
      fail: { DetailOrientation: -1 },
      safetyPrompt: 'Mention irrigant safety?',
    },
  },
  {
    id: 'endo-3',
    title: 'Obturation and Post-Op Instructions',
    description: 'Arrange the obturation steps correctly.',
    minigame: 'OrderPuzzle',
    config: {
      solution: ['Dry canals', 'Place sealer', 'Cone fit check', 'Fill laterally', 'Temporize'],
    },
    traits: {
      pass: { Communication: 1, HandsOn: 1 },
      fail: { DetailOrientation: -1 },
    },
  },
];
