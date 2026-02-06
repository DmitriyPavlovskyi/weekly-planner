import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import { GripVertical, Edit2, Trash2, Clock, X, Check } from 'lucide-react';
import { Task } from './weekly-planner';
import { TIME_SLOT_CONFIG, TASK_DURATION_LIMITS } from '../constants';
import { PriorityBadge } from './priority-badge';

interface CalendarTaskProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
}

export const CalendarTask: React.FC<CalendarTaskProps> = ({ task, onDelete, onToggleComplete, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editPriority, setEditPriority] = useState(task.priority);
  const [editHasDuration, setEditHasDuration] = useState(task.hasDuration);
  const [editDuration, setEditDuration] = useState(task.duration || 1);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'TASK',
    item: { id: task.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const handleSave = () => {
    if (!editTitle.trim()) {
      return;
    }
    const normalizedDuration =
      editHasDuration && !Number.isNaN(editDuration)
        ? Math.min(
            TASK_DURATION_LIMITS.MAX,
            Math.max(TASK_DURATION_LIMITS.MIN, editDuration),
          )
        : undefined;

    onUpdate(task.id, {
      title: editTitle.trim(),
      priority: editPriority,
      hasDuration: !!normalizedDuration,
      duration: normalizedDuration,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setEditHasDuration(task.hasDuration);
    setEditDuration(task.duration || 1);
    setIsEditing(false);
  };

  // Calculate height based on duration
  const getHeight = () => {
    if (!task.hasDuration || !task.duration) return 'auto';
    return `${task.duration * TIME_SLOT_CONFIG.HOUR_SLOT_HEIGHT_PX - TIME_SLOT_CONFIG.DURATION_PADDING_PX}px`;
  };

  if (isEditing) {
    return (
      <div className="p-2 bg-white rounded-lg border-2 border-blue-500 shadow-lg">
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className="w-full px-2 py-1 border border-gray-300 rounded mb-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        
        <select
          value={editPriority}
          onChange={(e) => setEditPriority(e.target.value as 'high' | 'medium' | 'low')}
          className="w-full px-2 py-1 border border-gray-300 rounded mb-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>

        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={editHasDuration}
            onChange={(e) => setEditHasDuration(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300"
          />
          <label className="text-xs text-gray-600">Duration</label>
          <input
            type="number"
            value={editDuration}
            onChange={(e) => setEditDuration(Number(e.target.value))}
            min="0.5"
            max="8"
            step="0.5"
            disabled={!editHasDuration}
            className="w-16 px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-xs text-gray-600">hrs</span>
        </div>

        <div className="flex gap-1">
          <button
            onClick={handleSave}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-xs"
          >
            <Check className="w-3 h-3" />
            Save
          </button>
          <button
            onClick={handleCancel}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-xs"
          >
            <X className="w-3 h-3" />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={drag}
      style={{ minHeight: getHeight(), height: task.hasDuration && task.duration ? getHeight() : 'auto' }}
      className={`p-2 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg shadow-sm hover:shadow-md transition-all cursor-move group relative ${
        isDragging ? 'opacity-50' : ''
      } ${task.completed ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-1 mb-1">
        <GripVertical className="w-3 h-3 mt-0.5 flex-shrink-0 opacity-50" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-1">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => onToggleComplete(task.id)}
              className="w-3 h-3 rounded border-white/50"
              onClick={(e) => e.stopPropagation()}
            />
            <span className={`text-xs flex-1 ${task.completed ? 'line-through opacity-70' : ''}`}>
              {task.title}
            </span>
          </div>
          
          <div className="flex items-center gap-1 text-xs opacity-80">
            <Clock className="w-2.5 h-2.5" />
            <span>{task.timeSlot}</span>
            {task.hasDuration && task.duration && (
              <span className="ml-1">({task.duration}h)</span>
            )}
          </div>

          <div className="mt-1">
            <PriorityBadge priority={task.priority} />
          </div>
        </div>
      </div>

      <div className="flex gap-1 mt-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
          }}
          aria-label="Edit calendar task"
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-white/20 hover:bg-white/30 rounded"
        >
          <Edit2 className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          aria-label="Delete calendar task"
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-red-500/50 hover:bg-red-500/70 rounded"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
