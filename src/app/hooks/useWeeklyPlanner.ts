import { useEffect, useMemo, useState } from 'react';
import { addDays, addWeeks, format, isSameDay, startOfWeek, subWeeks } from 'date-fns';
import { STORAGE_KEYS, TASK_DURATION_LIMITS, TASK_TITLE_LIMITS, TIME_SLOT_CONFIG } from '../constants';
import type { Task } from '../components/weekly-planner';

export interface UseWeeklyPlannerResult {
  currentWeekStart: Date;
  weekDays: Date[];
  tasks: Task[];
  selectedDay: number;
  newTaskTitle: string;
  newTaskPriority: 'high' | 'medium' | 'low';
  newTaskHasDuration: boolean;
  newTaskDuration: number;
  timeSlots: string[];
  validationError: string | null;
  setSelectedDay: (day: number) => void;
  setNewTaskTitle: (title: string) => void;
  setNewTaskPriority: (priority: 'high' | 'medium' | 'low') => void;
  setNewTaskHasDuration: (hasDuration: boolean) => void;
  setNewTaskDuration: (duration: number) => void;
  addTask: () => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  moveTask: (taskId: string, dayIndex: number, timeSlot?: string) => void;
  getDayTasks: (dayIndex: number, timeSlot?: string) => Task[];
  navigateWeek: (direction: 'prev' | 'next') => void;
  clearValidationError: () => void;
}

const safeLoadTasks = (): Task[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.WEEKLY_TASKS);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
};

const safeSaveTasks = (tasks: Task[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.WEEKLY_TASKS, JSON.stringify(tasks));
  } catch {
    // Ignore write errors (e.g. private mode quota issues)
  }
};

const buildTimeSlots = () =>
  Array.from({ length: TIME_SLOT_CONFIG.SLOT_COUNT }, (_, i) => {
    const hour = i + TIME_SLOT_CONFIG.START_HOUR;
    return `${hour.toString().padStart(2, '0')}:00`;
  });

export const useWeeklyPlanner = (): UseWeeklyPlannerResult => {
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDay, setSelectedDay] = useState(0);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [newTaskHasDuration, setNewTaskHasDuration] = useState(false);
  const [newTaskDuration, setNewTaskDuration] = useState(TASK_DURATION_LIMITS.DEFAULT);
  const [validationError, setValidationError] = useState<string | null>(null);

  const timeSlots = useMemo(buildTimeSlots, []);

  useEffect(() => {
    setTasks(safeLoadTasks());
  }, []);

  useEffect(() => {
    safeSaveTasks(tasks);
  }, [tasks]);

  const validateNewTask = (): boolean => {
    const title = newTaskTitle.trim();
    if (title.length < TASK_TITLE_LIMITS.MIN_LENGTH) {
      setValidationError('Task title cannot be empty.');
      return false;
    }
    if (title.length > TASK_TITLE_LIMITS.MAX_LENGTH) {
      setValidationError(`Task title must be under ${TASK_TITLE_LIMITS.MAX_LENGTH} characters.`);
      return false;
    }
    if (newTaskHasDuration) {
      if (
        Number.isNaN(newTaskDuration) ||
        newTaskDuration < TASK_DURATION_LIMITS.MIN ||
        newTaskDuration > TASK_DURATION_LIMITS.MAX
      ) {
        setValidationError(
          `Duration must be between ${TASK_DURATION_LIMITS.MIN} and ${TASK_DURATION_LIMITS.MAX} hours.`,
        );
        return false;
      }
    }
    setValidationError(null);
    return true;
  };

  const addTask = () => {
    if (!validateNewTask()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      priority: newTaskPriority,
      dayIndex: selectedDay,
      completed: false,
      createdAt: new Date().toISOString(),
      hasDuration: newTaskHasDuration,
      duration: newTaskHasDuration ? newTaskDuration : undefined,
    };

    setTasks((prev) => [...prev, newTask]);
    setNewTaskTitle('');
    setNewTaskHasDuration(false);
    setNewTaskDuration(TASK_DURATION_LIMITS.DEFAULT);
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const toggleTaskComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)),
    );
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates } : task)));
  };

  const moveTask = (taskId: string, dayIndex: number, timeSlot?: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              dayIndex,
              timeSlot,
            }
          : task,
      ),
    );
  };

  const getDayTasks = (dayIndex: number, timeSlot?: string) =>
    tasks.filter(
      (task) =>
        task.dayIndex === dayIndex &&
        (timeSlot ? task.timeSlot === timeSlot : !task.timeSlot),
    );

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeekStart((current) =>
      direction === 'prev' ? subWeeks(current, 1) : addWeeks(current, 1),
    );
  };

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart],
  );

  const clearValidationError = () => setValidationError(null);

  return {
    currentWeekStart,
    weekDays,
    tasks,
    selectedDay,
    newTaskTitle,
    newTaskPriority,
    newTaskHasDuration,
    newTaskDuration,
    timeSlots,
    validationError,
    setSelectedDay,
    setNewTaskTitle,
    setNewTaskPriority,
    setNewTaskHasDuration,
    setNewTaskDuration,
    addTask,
    deleteTask,
    toggleTaskComplete,
    updateTask,
    moveTask,
    getDayTasks,
    navigateWeek,
    clearValidationError,
  };
};

