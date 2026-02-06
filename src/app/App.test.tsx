import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App / WeeklyPlanner integration', () => {
  it('renders main heading and allows adding a task', () => {
    render(<App />);

    expect(
      screen.getByText('Weekly Focus Planner'),
    ).toBeInTheDocument();

    const input = screen.getByPlaceholderText('New task...');
    fireEvent.change(input, { target: { value: 'Integration task' } });

    const addButton = screen.getByRole('button', { name: /add task/i });
    fireEvent.click(addButton);

    expect(
      screen.getByText('Integration task'),
    ).toBeInTheDocument();
  });
});

