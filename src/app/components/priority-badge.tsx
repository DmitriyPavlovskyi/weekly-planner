import React from 'react';

export type Priority = 'high' | 'medium' | 'low';

interface PriorityBadgeProps {
  priority: Priority;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => {
  const colors: Record<Priority, string> = {
    high: 'bg-red-500/10 text-red-700 border-red-200',
    medium: 'bg-amber-500/10 text-amber-700 border-amber-200',
    low: 'bg-green-500/10 text-green-700 border-green-200',
  };

  const labels: Record<Priority, string> = {
    high: 'High',
    medium: 'Med',
    low: 'Low',
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs border ${colors[priority]}`}>
      {labels[priority]}
    </span>
  );
};

