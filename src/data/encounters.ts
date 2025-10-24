export interface EncounterConfig {
  title: string;
  description: string;
  minigameType: 'timing' | 'order' | 'precision' | 'binsort' | 'stepper';
  config?: any;
  choices?: Array<{ text: string; id: string }>;
  correctOrder?: string[];
  correctBin?: Record<string, string>;
  stages?: string[];
}

export const ENCOUNTERS = {
  general: [
    {
      id: 'e1',
      title: 'Anxious Patient - Routine Prophylaxis',
      description: 'Patient Ramirez is nervous about their cleaning. How will you approach consent?',
      minigameType: 'timing' as const,
      choices: [
        { text: 'A) Explain calmly, acknowledge fears, answer questions', id: 'empathy' },
        { text: 'B) Stay professional, minimize small talk, proceed', id: 'stress' },
        { text: 'C) Jump right in, hands-on approach', id: 'handson' }
      ]
    },
    {
      id: 'e2',
      title: 'Composite Restoration',
      description: 'Restore tooth #30 with proper composite technique. Arrange steps in order:',
      minigameType: 'order' as const,
      correctOrder: ['Isolate', 'Etch', 'Rinse', 'Bond', 'Light-cure', 'Composite', 'Contour', 'Polish'],
      config: { hasTeamworkPrompt: true }
    },
    {
      id: 'e3',
      title: 'Differential Diagnosis - Toothache',
      description: 'Patient reports pain on #19. Sort diagnostic questions into helpful vs. less relevant:',
      minigameType: 'binsort' as const,
      config: { 
        cards: [
          { id: 'duration', text: 'Duration of pain?', correct: 'good' },
          { id: 'trigger', text: 'Hot/cold trigger?', correct: 'good' },
          { id: 'night', text: 'Worse at night?', correct: 'good' },
          { id: 'color', text: 'Favorite color?', correct: 'bad' },
          { id: 'swelling', text: 'Any swelling?', correct: 'good' },
          { id: 'hobbies', text: 'Hobbies?', correct: 'bad' },
          { id: 'bite', text: 'Pain on biting?', correct: 'good' },
          { id: 'weather', text: 'Weather preference?', correct: 'bad' }
        ],
        threshold: 6
      }
    }
  ],
  ortho: [
    {
      id: 'e1',
      title: 'Bracket Positioning',
      description: 'Position brackets on anterior teeth. Keep marker in the safe zone.',
      minigameType: 'precision' as const,
      choices: [
        { text: 'Ensure dry field first?', id: 'dryfield' }
      ]
    },
    {
      id: 'e2',
      title: 'Archwire Seating',
      description: 'Complete the wire sequence: Seat → Cut distal ends → Ligate brackets',
      minigameType: 'stepper' as const,
      stages: ['Seat wire', 'Cut distal ends', 'Ligate brackets'],
      config: { hasTeamworkPrompt: true, hasTimingGate: true }
    },
    {
      id: 'e3',
      title: 'Patient Expectations',
      description: 'Teen patient asks about soreness and diet. What do you say?',
      minigameType: 'timing' as const,
      choices: [
        { text: 'A) Explain soreness timeline, suggest soft foods, offer wax', id: 'communicate' },
        { text: 'B) "Pain means progress—tough it out"', id: 'stress' },
        { text: 'C) Use technical jargon about force systems', id: 'jargon' }
      ],
      config: { hasQuiz: true }
    }
  ],
  peds: [
    {
      id: 'e1',
      title: 'Tell-Show-Do Technique',
      description: '6-year-old patient is scared. Use Tell-Show-Do to build trust.',
      minigameType: 'timing' as const,
      choices: [
        { text: 'A) Show instrument, explain gently, praise bravery', id: 'empathy' },
        { text: 'B) Just do it quickly, less time to worry', id: 'quick' }
      ]
    },
    {
      id: 'e2',
      title: 'Caries Risk Assessment',
      description: 'Review patient history. Sort factors into high-risk vs low-risk:',
      minigameType: 'binsort' as const,
      config: {
        cards: [
          { id: 'sugar', text: 'Frequent sugar intake', correct: 'high' },
          { id: 'fluoride', text: 'Fluoride exposure', correct: 'low' },
          { id: 'hygiene', text: 'Poor oral hygiene', correct: 'high' },
          { id: 'sealants', text: 'Has sealants', correct: 'low' },
          { id: 'cavities', text: 'Prior cavities', correct: 'high' },
          { id: 'water', text: 'Drinks water', correct: 'low' },
          { id: 'sippy', text: 'Bedtime bottle', correct: 'high' },
          { id: 'checkup', text: 'Regular checkups', correct: 'low' },
          { id: 'snacks', text: 'Frequent snacking', correct: 'high' }
        ],
        threshold: 7
      },
      choices: [
        { text: 'Offer sticker and set goals?', id: 'empathy' }
      ]
    },
    {
      id: 'e3',
      title: 'Fluoride Varnish Application',
      description: 'Apply fluoride varnish safely. Arrange steps in correct order:',
      minigameType: 'order' as const,
      correctOrder: ['Dry teeth', 'Apply thin layer', 'No spitting', 'No eating 30min', 'Brush tomorrow morning']
    }
  ],
  endo: [
    {
      id: 'e1',
      title: 'Diagnosis & Access',
      description: 'Patient has lingering cold sensitivity on #30. Select diagnostic indicators:',
      minigameType: 'precision' as const,
      choices: [
        { text: 'Place rubber dam now?', id: 'dam' }
      ],
      config: {
        diagnosticChoices: [
          { text: 'Spontaneous pain', correct: true },
          { text: 'Lingers to cold', correct: true },
          { text: 'Pain at night', correct: true },
          { text: 'Pain on sweets only', correct: false },
          { text: 'No response to cold', correct: false }
        ]
      }
    },
    {
      id: 'e2',
      title: 'Working Length & Canal Prep',
      description: 'Complete canal preparation sequence:',
      minigameType: 'stepper' as const,
      stages: ['EAL measurement', 'Confirm apex', 'Create glide path', 'Rotary shaping'],
      config: { hasTimingGate: true, safetyPrompt: true }
    },
    {
      id: 'e3',
      title: 'Obturation & Post-Op Instructions',
      description: 'Complete the obturation sequence:',
      minigameType: 'order' as const,
      correctOrder: ['Dry canals', 'Place sealer', 'Fit master cone', 'Fill laterally', 'Temporize']
    }
  ]
};
