import { render } from '@testing-library/react';
import { PriorityBadge } from './priority-badge';

describe('PriorityBadge', () => {
  it('renders label for each priority', () => {
    const { getByText, rerender } = render(<PriorityBadge priority="low" />);
    expect(getByText('Low')).toBeInTheDocument();

    rerender(<PriorityBadge priority="medium" />);
    expect(getByText('Med')).toBeInTheDocument();

    rerender(<PriorityBadge priority="high" />);
    expect(getByText('High')).toBeInTheDocument();
  });
});

