export const STORAGE_KEYS = {
  WEEKLY_TASKS: 'weeklyPlannerTasks',
} as const;

export const TIME_SLOT_CONFIG = {
  START_HOUR: 6,
  SLOT_COUNT: 17,
  HOUR_SLOT_HEIGHT_PX: 60,
  DURATION_PADDING_PX: 8,
} as const;

export const TASK_DURATION_LIMITS = {
  MIN: 0.5,
  MAX: 8,
  STEP: 0.5,
  DEFAULT: 1,
} as const;

export const TASK_TITLE_LIMITS = {
  MIN_LENGTH: 1,
  MAX_LENGTH: 200,
} as const;

