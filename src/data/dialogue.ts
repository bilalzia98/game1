export interface MentorDialogue {
  low: string;
  medium: string;
  high: string;
}

export const MENTORS = {
  nguyen: {
    name: 'Dr. Nguyen',
    specialty: 'General Dentistry',
    low: 'Excellent work! You handled that with confidence and precision.',
    medium: 'Good effort. A few hiccups, but you recovered well.',
    high: 'That was challenging, but every dentist faces tough cases. Let\'s review what we can improve.'
  },
  shah: {
    name: 'Dr. Shah',
    specialty: 'Orthodontics',
    low: 'Perfect! Your attention to detail really shows.',
    medium: 'Nice job. Bracket placement takes practice, and you\'re getting there.',
    high: 'Don\'t worry—precision comes with repetition. Keep at it.'
  },
  rivera: {
    name: 'Dr. Rivera',
    specialty: 'Pediatric Dentistry',
    low: 'Wonderful! You connected with that patient beautifully.',
    medium: 'Good approach. Kids can be unpredictable, but you adapted well.',
    high: 'Working with children is an art. You\'ll develop your style with more exposure.'
  },
  patel: {
    name: 'Dr. Patel',
    specialty: 'Endodontics',
    low: 'Outstanding! You navigated that canal system expertly.',
    medium: 'Solid work. Endo requires patience, and you showed that.',
    high: 'Root canals can be complex. Review the anatomy and you\'ll improve.'
  }
};

export function getMentorFeedback(mentor: keyof typeof MENTORS, errors: number, maxErrors: number): string {
  const ratio = errors / maxErrors;
  const dialogue = MENTORS[mentor];
  
  if (ratio < 0.3) return dialogue.low;
  if (ratio < 0.7) return dialogue.medium;
  return dialogue.high;
}
