import { renderHook, act } from '@testing-library/react';
import { useWeeklyPlanner } from './useWeeklyPlanner';
import { TASK_DURATION_LIMITS } from '../constants';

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
      result.current.addTask();
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('My task');
  });

  it('clamps invalid duration when adding task', () => {
    const { result } = renderHook(() => useWeeklyPlanner());

    act(() => {
      result.current.setNewTaskTitle('With duration');
      result.current.setNewTaskHasDuration(true);
      result.current.setNewTaskDuration(TASK_DURATION_LIMITS.MAX + 10);
      result.current.addTask();
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].duration).toBe(TASK_DURATION_LIMITS.MAX);
  });
});

