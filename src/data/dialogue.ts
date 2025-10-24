import type { DialogueData } from '../types';

export const mentorDialogue: Record<string, DialogueData> = {
  general: {
    mentor: 'Dr. Nguyen',
    lowErrors: [
      'Excellent work! Your attention to detail and patient care are outstanding.',
      'You handled that beautifully. Keep up this level of precision.',
      'Great job! Your patients will feel confident in your care.',
    ],
    mediumErrors: [
      'Good effort. A few more practice sessions and you\'ll have this down perfectly.',
      'You\'re on the right track. Focus on staying calm under pressure.',
      'Nice work overall. Remember to double-check your sequencing.',
    ],
    highErrors: [
      'This takes practice. Review the steps and try again when ready.',
      'Don\'t be discouraged. Even experienced dentists had to learn these procedures.',
      'Take your time to understand each step. Rushing leads to mistakes.',
    ],
  },
  orthodontics: {
    mentor: 'Dr. Shah',
    lowErrors: [
      'Impressive precision! You have a natural feel for bracket placement.',
      'Outstanding! Your wire work is efficient and accurate.',
      'Excellent technique. Your patients will have beautiful smiles.',
    ],
    mediumErrors: [
      'Good work, but watch your hand positioning during wire cuts.',
      'You\'re getting there. Practice your timing on wire seating.',
      'Solid attempt. Remember that precision takes time to develop.',
    ],
    highErrors: [
      'Orthodontics requires patience and repetition. Keep practicing.',
      'Review the wire seating protocol. It\'s crucial for patient comfort.',
      'These are complex procedures. Don\'t rush through the steps.',
    ],
  },
  pediatrics: {
    mentor: 'Dr. Rivera',
    lowErrors: [
      'Wonderful! You connected with that child beautifully.',
      'Perfect approach. Your empathy shines through.',
      'Excellent! Parents will trust you with their children.',
    ],
    mediumErrors: [
      'Good effort. Try simplifying your language even more for young patients.',
      'You\'re doing well. Remember that play is how children learn.',
      'Nice try. Building trust takes time with fearful children.',
    ],
    highErrors: [
      'Working with children is challenging. Focus on the tell-show-do approach.',
      'Remember to get down to their eye level and use simple words.',
      'Pediatric dentistry is unique. Review behavior guidance techniques.',
    ],
  },
  endodontics: {
    mentor: 'Dr. Patel',
    lowErrors: [
      'Exceptional! Your canal work is precise and thorough.',
      'Outstanding technique. You handle stress beautifully.',
      'Impressive! You maintained sterility and accuracy throughout.',
    ],
    mediumErrors: [
      'Good work, but double-check your working length measurements.',
      'You\'re progressing well. Focus on maintaining that rubber dam isolation.',
      'Decent effort. Remember that endo is all about precision and patience.',
    ],
    highErrors: [
      'Endodontics demands extreme attention to detail. Take your time.',
      'Review the access opening landmarks. Precision is critical here.',
      'Don\'t rush. Endo cases can\'t be rushed without compromising quality.',
    ],
  },
};

export function getMentorFeedback(specialty: string, errorCount: number): string {
  const dialogue = mentorDialogue[specialty];
  if (!dialogue) return 'Keep practicing!';
  
  if (errorCount <= 1) {
    return dialogue.lowErrors[Math.floor(Math.random() * dialogue.lowErrors.length)];
  } else if (errorCount <= 3) {
    return dialogue.mediumErrors[Math.floor(Math.random() * dialogue.mediumErrors.length)];
  } else {
    return dialogue.highErrors[Math.floor(Math.random() * dialogue.highErrors.length)];
  }
}
