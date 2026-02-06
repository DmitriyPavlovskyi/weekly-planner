import { render, screen, fireEvent } from '@testing-library/react';
import { WeeklyPlanner } from './weekly-planner';

describe('WeeklyPlanner', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows validation error when adding empty task', () => {
    render(<WeeklyPlanner />);

    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    expect(screen.getByText(/task title cannot be empty/i)).toBeInTheDocument();
  });

  it('clears validation error when typing', () => {
    render(<WeeklyPlanner />);

    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    expect(screen.getByText(/task title cannot be empty/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('New task...'), { target: { value: 'X' } });
    expect(screen.queryByText(/task title cannot be empty/i)).not.toBeInTheDocument();
  });

  it('can add, complete, and delete a task', () => {
    render(<WeeklyPlanner />);

    fireEvent.change(screen.getByPlaceholderText('New task...'), { target: { value: 'My task' } });
    fireEvent.click(screen.getByRole('button', { name: /add task/i }));

    const title = screen.getByText('My task');
    expect(title).toBeInTheDocument();

    // Complete it (find a checkbox that isn't the duration checkbox)
    const checkboxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
    const completeCheckbox = checkboxes.find((cb) => cb.id !== 'duration-checkbox');
    expect(completeCheckbox).toBeTruthy();
    fireEvent.click(completeCheckbox!);
    expect(title.className).toMatch(/line-through/);

    // Delete it
    fireEvent.click(screen.getByRole('button', { name: /delete task/i }));
    expect(screen.queryByText('My task')).not.toBeInTheDocument();
  });

  it('navigates week forward and backward', () => {
    render(<WeeklyPlanner />);

    const rangeBefore = screen.getByText(/\w+\s+\d+\s+-\s+\w+\s+\d+,\s+\d{4}/).textContent;

    fireEvent.click(screen.getByRole('button', { name: /next week/i }));
    const rangeAfterNext = screen.getByText(/\w+\s+\d+\s+-\s+\w+\s+\d+,\s+\d{4}/).textContent;
    expect(rangeAfterNext).not.toBe(rangeBefore);

    fireEvent.click(screen.getByRole('button', { name: /previous week/i }));
    const rangeAfterPrev = screen.getByText(/\w+\s+\d+\s+-\s+\w+\s+\d+,\s+\d{4}/).textContent;
    expect(rangeAfterPrev).toBe(rangeBefore);
  });
});

