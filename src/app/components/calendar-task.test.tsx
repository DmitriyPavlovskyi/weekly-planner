import { render, screen, fireEvent } from '@testing-library/react';
import { CalendarTask } from './calendar-task';
import type { Task } from './weekly-planner';

describe('CalendarTask', () => {
  const baseTask: Task = {
    id: '1',
    title: 'Calendar task',
    priority: 'high',
    dayIndex: 0,
    timeSlot: '09:00',
    completed: false,
    createdAt: new Date().toISOString(),
    hasDuration: true,
    duration: 1,
  };

  it('renders task title, time slot and priority badge', () => {
    render(
      <CalendarTask
        task={baseTask}
        onDelete={() => {}}
        onToggleComplete={() => {}}
        onUpdate={() => {}}
      />,
    );

    expect(screen.getByText('Calendar task')).toBeInTheDocument();
    expect(screen.getByText('09:00')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('enters edit mode and saves updated title', () => {
    const handleUpdate = vi.fn();

    render(
      <CalendarTask
        task={baseTask}
        onDelete={() => {}}
        onToggleComplete={() => {}}
        onUpdate={handleUpdate}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /edit calendar task/i }));

    const input = screen.getByDisplayValue('Calendar task') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Updated title' } });

    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);

    expect(handleUpdate).toHaveBeenCalled();
    expect(handleUpdate.mock.calls[0][1].title).toBe('Updated title');
  });

  it('cancels edit mode without saving', () => {
    const handleUpdate = vi.fn();

    render(
      <CalendarTask
        task={baseTask}
        onDelete={() => {}}
        onToggleComplete={() => {}}
        onUpdate={handleUpdate}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /edit calendar task/i }));

    const input = screen.getByDisplayValue('Calendar task') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Changed but cancelled' } });

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

    expect(handleUpdate).not.toHaveBeenCalled();
    expect(screen.getByText('Calendar task')).toBeInTheDocument();
  });

  it('does not save when title is empty', () => {
    const handleUpdate = vi.fn();

    render(
      <CalendarTask
        task={baseTask}
        onDelete={() => {}}
        onToggleComplete={() => {}}
        onUpdate={handleUpdate}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /edit calendar task/i }));

    const input = screen.getByDisplayValue('Calendar task') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '   ' } });

    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    expect(handleUpdate).not.toHaveBeenCalled();
  });

  it('calls onDelete when delete button clicked', () => {
    const handleDelete = vi.fn();

    render(
      <CalendarTask
        task={baseTask}
        onDelete={handleDelete}
        onToggleComplete={() => {}}
        onUpdate={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /delete calendar task/i }));
    expect(handleDelete).toHaveBeenCalledWith('1');
  });
});

