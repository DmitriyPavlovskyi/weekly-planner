import { renderHook, act } from '@testing-library/react';
import { useWeeklyPlanner } from './useWeeklyPlanner';
import { TASK_DURATION_LIMITS, STORAGE_KEYS } from '../constants';

describe('useWeeklyPlanner', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with empty task list', () => {
    const { result } = renderHook(() => useWeeklyPlanner());
    expect(result.current.tasks).toEqual([]);
  });

  it('validates empty title', () => {
    const { result } = renderHook(() => useWeeklyPlanner());

    act(() => {
      result.current.setNewTaskTitle('   ');
      result.current.addTask();
    });

    expect(result.current.tasks).toHaveLength(0);
    expect(result.current.validationError).toBeTruthy();
  });

  it('adds a valid task', () => {
    const { result } = renderHook(() => useWeeklyPlanner());

    act(() => {
      result.current.setNewTaskTitle('My task');
    });

    act(() => {
      result.current.addTask();
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('My task');
  });

  it('rejects invalid duration when adding task', () => {
    const { result } = renderHook(() => useWeeklyPlanner());

    act(() => {
      result.current.setNewTaskTitle('With duration');
      result.current.setNewTaskHasDuration(true);
      result.current.setNewTaskDuration(TASK_DURATION_LIMITS.MAX + 10);
    });

    act(() => {
      result.current.addTask();
    });

    expect(result.current.tasks).toHaveLength(0);
    expect(result.current.validationError).toBeTruthy();
  });

  it('loads tasks from localStorage on mount', () => {
    const stored = [
      {
        id: '1',
        title: 'Stored task',
        priority: 'medium',
        dayIndex: 0,
        completed: false,
        createdAt: new Date().toISOString(),
        hasDuration: false,
      },
    ];
    localStorage.setItem(STORAGE_KEYS.WEEKLY_TASKS, JSON.stringify(stored));

    const { result } = renderHook(() => useWeeklyPlanner());

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Stored task');
  });

  it('deletes and toggles task completion', () => {
    const { result } = renderHook(() => useWeeklyPlanner());

    act(() => {
      result.current.setNewTaskTitle('Task to toggle');
    });
    act(() => {
      result.current.addTask();
    });

    const id = result.current.tasks[0].id;

    act(() => {
      result.current.toggleTaskComplete(id);
    });
    expect(result.current.tasks[0].completed).toBe(true);

    act(() => {
      result.current.deleteTask(id);
    });
    expect(result.current.tasks).toHaveLength(0);
  });

  it('moves task and returns it via getDayTasks', () => {
    const { result } = renderHook(() => useWeeklyPlanner());

    act(() => {
      result.current.setNewTaskTitle('Movable task');
    });
    act(() => {
      result.current.addTask();
    });

    const id = result.current.tasks[0].id;

    act(() => {
      result.current.moveTask(id, 2, '10:00');
    });

    const tasksAtSlot = result.current.getDayTasks(2, '10:00');
    expect(tasksAtSlot).toHaveLength(1);
    expect(tasksAtSlot[0].id).toBe(id);
  });

  it('navigates weeks forward and backward', () => {
    const { result } = renderHook(() => useWeeklyPlanner());
    const initialFirstDay = result.current.weekDays[0];

    act(() => {
      result.current.navigateWeek('next');
    });
    const nextFirstDay = result.current.weekDays[0];

    act(() => {
      result.current.navigateWeek('prev');
    });
    const backToInitial = result.current.weekDays[0];

    expect(nextFirstDay.getTime()).not.toBe(initialFirstDay.getTime());
    expect(backToInitial.getTime()).toBe(initialFirstDay.getTime());
  });
});

