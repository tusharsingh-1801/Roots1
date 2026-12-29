import { colors } from '../../ui/theme';

export const areas = {
  ai: {
    name: 'Personal AI', path: '/personal-ai', color: colors.sage,
    description: 'Think through an idea or plan your day.',
    examples: [
      ['Plan my evening', 'Try a 25-minute study block, a short walk, then 10 minutes to review your notes.'],
      ['Break down a project', 'Write one user story, sketch the first screen and decide how to test it.'],
    ],
  },
  routines: {
    name: 'Automations', path: '/automations', color: colors.peach,
    description: 'Choose which routines ROOTS can run.',
    examples: [
      ['Morning briefing', 'At 8 AM on weekdays, show today’s tasks. Calendar access would require your permission.'],
      ['Weekly review', 'On Sunday evening, list unfinished tasks and ask which ones to carry forward.'],
    ],
  },
  space: {
    name: 'Personal Space', path: '/personal-space', color: colors.lavender,
    description: 'Keep your notes and plans together.',
    examples: [
      ['Study notes', 'Binary search halves the search range at each step. Practice finding the first matching index.'],
      ['Project ideas', 'A shared grocery list that groups items by aisle and tracks a weekly budget.'],
    ],
  },
} as const;

export type Area = typeof areas[keyof typeof areas];
