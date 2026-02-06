import '@testing-library/jest-dom';

// react-dnd relies on browser drag/drop APIs that aren't fully supported in jsdom.
// For unit/integration tests, we mock it to a lightweight no-op implementation.
import { vi } from 'vitest';

vi.mock('react-dnd', () => {
  return {
    DndProvider: ({ children }: { children: unknown }) => children as any,
    useDrag: () => [{ isDragging: false }, () => {}],
    useDrop: () => [{ isOver: false }, () => {}],
  };
});

vi.mock('react-dnd-html5-backend', () => {
  return { HTML5Backend: {} };
});

