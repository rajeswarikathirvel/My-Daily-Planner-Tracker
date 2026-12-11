export const STORAGE_KEY = 'daycraft_react_v1';

export const SET_DEFS = [
  { id: 'routine', name: 'Daily Routine', sub: 'Auto-loaded from your active profile', hasTime: true },
  { id: 'study_work', name: 'Study / Work', sub: 'Focused blocks with built-in timer', hasTime: true, hasTimer: true },
  { id: 'habit', name: 'Habit', sub: 'Daily habits & streak tracking', hasTime: false },
  { id: 'health', name: 'Health', sub: 'Workout, hydration, sleep & wellness', hasTime: true },
  { id: 'todo', name: 'Things to Do', sub: 'Specific errands & one-off tasks', hasTime: true },
  { id: 'not_completed', name: 'Not Completed', sub: 'Missed or rolled-over items', hasTime: false }
];

export const ROUTINE_PROFILES = {
  regular: [
    { title: 'Wake up, hydrate & sunlight (10m)', time: '07:00', energy: 'low', points: 10 },
    { title: 'Morning breakfast & plan review', time: '08:00', energy: 'low', points: 10 },
    { title: 'Evening wind-down & prep tomorrow', time: '21:30', energy: 'low', points: 10 }
  ],
  weekend: [
    { title: 'Slow morning coffee & stretch', time: '08:30', energy: 'low', points: 10 },
    { title: 'Weekly room reset & laundry', time: '11:00', energy: 'medium', points: 15 },
    { title: 'Sunday evening weekly planning', time: '20:00', energy: 'low', points: 15 }
  ],
  crunch: [
    { title: 'Early wake-up & 5m cold water', time: '06:00', energy: 'medium', points: 15 },
    { title: 'Zero-distraction morning desk setup', time: '06:30', energy: 'low', points: 10 },
    { title: 'Strict lights-out sleep cutoff', time: '22:30', energy: 'low', points: 15 }
  ]
};

export const DEFAULT_STATE = {
  profile: 'regular',
  streak: 6,
  points: 145,
  energyFilter: 'all',
  topPriority: 'Finish System Design Notes',
  targetRewardId: 'rw-1',
  eodMood: 4,
  eodNote: '',
  tasks: [
    { id: 't-1', set: 'routine', title: 'Wake up, hydrate & sunlight (10m)', time: '07:00', energy: 'low', points: 10, completed: true, streak: 0, missedCount: 0, focusMins: 0 },
    { id: 't-2', set: 'routine', title: 'Morning breakfast & plan review', time: '08:00', energy: 'low', points: 10, completed: true, streak: 0, missedCount: 0, focusMins: 0 },
    { id: 't-3', set: 'routine', title: 'Evening wind-down & prep tomorrow', time: '21:30', energy: 'low', points: 10, completed: false, streak: 0, missedCount: 0, focusMins: 0 },

    { id: 't-4', set: 'study_work', title: 'Finish System Design Notes', time: '14:00', energy: 'high', points: 25, completed: false, streak: 0, missedCount: 0, focusMins: 25 },
    { id: 't-5', set: 'study_work', title: 'Practice 2 coding problems', time: '16:30', energy: 'high', points: 20, completed: false, streak: 0, missedCount: 0, focusMins: 0 },

    { id: 't-6', set: 'habit', title: 'Read 15 pages non-fiction', time: '', energy: 'low', points: 15, completed: true, streak: 5, missedCount: 0, focusMins: 0 },
    { id: 't-7', set: 'habit', title: 'No added sugar today', time: '', energy: 'medium', points: 15, completed: false, streak: 4, missedCount: 0, focusMins: 0 },

    { id: 't-8', set: 'health', title: 'Drink 2.5L water', time: '', energy: 'low', points: 10, completed: false, streak: 0, missedCount: 0, focusMins: 0 },
    { id: 't-9', set: 'health', title: '30m brisk walk / workout', time: '18:00', energy: 'medium', points: 20, completed: false, streak: 0, missedCount: 0, focusMins: 0 },

    { id: 't-10', set: 'todo', title: 'Reply to mentor email', time: '13:00', energy: 'medium', points: 10, completed: true, streak: 0, missedCount: 0, focusMins: 0 },
    { id: 't-11', set: 'todo', title: 'Buy notebook & pens', time: '19:00', energy: 'low', points: 10, completed: false, streak: 0, missedCount: 0, focusMins: 0 },

    { id: 't-12', set: 'not_completed', title: 'Clean desk drawer (from yesterday)', time: '', energy: 'low', points: 10, completed: false, streak: 0, missedCount: 3, focusMins: 0 },
    { id: 't-13', set: 'extra', title: 'Call internet provider', time: '', energy: 'medium', points: 10, completed: false, streak: 0, missedCount: 0, focusMins: 0 }
  ],
  rewards: [
    { id: 'rw-1', title: '☕ Iced Coffee Treat', cost: 40, isFreeze: false, claimed: 2 },
    { id: 'rw-2', title: '🎮 30m Gaming / Show', cost: 60, isFreeze: false, claimed: 1 },
    { id: 'rw-3', title: '🧊 Streak Freeze Pass', cost: 80, isFreeze: true, claimed: 0 },
    { id: 'rw-4', title: '🎬 Weekend Movie Night', cost: 120, isFreeze: false, claimed: 0 }
  ],
  history: [
    { day: 'Mon', pct: 82 },
    { day: 'Tue', pct: 90 },
    { day: 'Wed', pct: 68 },
    { day: 'Thu', pct: 85 },
    { day: 'Fri', pct: 74 },
    { day: 'Sat', pct: 92 }
  ]
};

export function energyLabel(level) {
  if (level === 'high') return '⚡ High';
  if (level === 'low') return '🌙 Low';
  return '🌤 Med';
}
