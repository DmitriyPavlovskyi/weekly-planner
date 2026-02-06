import React from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Calendar,
  Clock,
  Trash2,
  GripVertical,
  Edit2,
  X
} from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { CalendarTask } from './calendar-task';
import { useWeeklyPlanner } from '../hooks/useWeeklyPlanner';
import { PriorityBadge } from './priority-badge';
import { TASK_DURATION_LIMITS } from '../constants';

// Types
export interface Task {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  dayIndex?: number; // 0-6 for days of week
  timeSlot?: string; // e.g., "09:00"
  completed: boolean;
  createdAt: string;
  hasDuration: boolean;
  duration?: number; // duration in hours (0.5, 1, 1.5, 2, etc.)
}

interface TaskItemProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

interface TimeSlotProps {
  time: string;
  dayIndex: number;
  tasks: Task[];
  onDropTask: (taskId: string, dayIndex: number, timeSlot: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
}

// Draggable task item
const TaskItem: React.FC<TaskItemProps> = ({ task, onDelete, onToggleComplete }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'TASK',
    item: { id: task.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`p-3 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-move group ${
        isDragging ? 'opacity-50' : ''
      } ${task.completed ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-2">
        <GripVertical className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => onToggleComplete(task.id)}
              className="w-4 h-4 rounded border-gray-300"
              onClick={(e) => e.stopPropagation()}
            />
            <span className={`text-sm flex-1 ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
              {task.title}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <PriorityBadge priority={task.priority} />
            {task.hasDuration && task.duration && (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {task.duration}h
              </span>
            )}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          aria-label="Delete task"
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded"
        >
          <Trash2 className="w-4 h-4 text-red-500" />
        </button>
      </div>
    </div>
  );
};

// Time slot component with drop zone
const TimeSlot: React.FC<TimeSlotProps> = ({ time, dayIndex, tasks, onDropTask, onDeleteTask, onToggleComplete, onUpdateTask }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'TASK',
    drop: (item: { id: string }) => onDropTask(item.id, dayIndex, time),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  return (
    <div
      ref={drop}
      className={`min-h-[60px] p-2 border-b border-gray-100 transition-colors ${
        isOver ? 'bg-blue-50' : ''
      }`}
    >
      {tasks.map((task) => (
        <div key={task.id} className="mb-2 last:mb-0">
          <CalendarTask 
            task={task} 
            onDelete={onDeleteTask} 
            onToggleComplete={onToggleComplete} 
            onUpdate={onUpdateTask}
          />
        </div>
      ))}
    </div>
  );
};

export const WeeklyPlanner: React.FC = () => {
  const {
    weekDays,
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
  } = useWeeklyPlanner();

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-[1600px] mx-auto p-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl mb-2 text-gray-900">Weekly Focus Planner</h1>
            <p className="text-gray-600">Organize your week with drag-and-drop tasks</p>
          </div>

          {/* Week Navigation */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between">
              <button
                onClick={() => navigateWeek('prev')}
                aria-label="Previous week"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-600" />
                <span className="text-lg">
                  {format(weekDays[0], 'MMM d')} - {format(weekDays[6], 'MMM d, yyyy')}
                </span>
              </div>
              <button
                onClick={() => navigateWeek('next')}
                aria-label="Next week"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
            {/* Daily Todo Panel */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit lg:sticky lg:top-6">
              <h2 className="text-xl mb-4 text-gray-900">Daily Todos</h2>
              
              {/* Day Selector */}
              <div className="grid grid-cols-7 gap-1 mb-4">
                {weekDays.map((day, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedDay(index)}
                    className={`p-2 rounded-lg text-center transition-colors ${
                      selectedDay === index
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="text-xs">{format(day, 'EEE')}</div>
                    <div className="text-sm mt-1">{format(day, 'd')}</div>
                  </button>
                ))}
              </div>

              {/* Add Task Form */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                {validationError && (
                  <div className="mb-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
                    {validationError}
                  </div>
                )}
                <input
                  type="text"
                  placeholder="New task..."
                  value={newTaskTitle}
                  onChange={(e) => {
                    if (validationError) clearValidationError();
                    setNewTaskTitle(e.target.value);
                  }}
                  onKeyPress={(e) => e.key === 'Enter' && addTask()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex items-center gap-2 mb-3">
                  <label className="text-sm text-gray-600">Priority:</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as 'high' | 'medium' | 'low')}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="checkbox"
                    checked={newTaskHasDuration}
                    onChange={(e) => setNewTaskHasDuration(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300"
                    id="duration-checkbox"
                  />
                  <label htmlFor="duration-checkbox" className="text-sm text-gray-600">Duration:</label>
                  <input
                    type="number"
                    value={newTaskDuration}
                    onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                    min={TASK_DURATION_LIMITS.MIN}
                    max={TASK_DURATION_LIMITS.MAX}
                    step={TASK_DURATION_LIMITS.STEP}
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!newTaskHasDuration}
                  />
                  <span className="text-xs text-gray-600">hrs</span>
                </div>
                <button
                  onClick={addTask}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Task
                </button>
              </div>

              {/* Todo List */}
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                <h3 className="text-sm text-gray-600 mb-2">
                  {format(weekDays[selectedDay], 'EEEE')} Tasks
                </h3>
                {getDayTasks(selectedDay).length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">No tasks yet</p>
                ) : (
                  getDayTasks(selectedDay).map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onDelete={deleteTask}
                      onToggleComplete={toggleTaskComplete}
                    />
                  ))
                )}
              </div>
            </div>

            {/* Weekly Calendar Grid */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="grid grid-cols-[80px_repeat(7,1fr)]">
                {/* Time column header */}
                <div className="bg-gray-50 border-b border-r border-gray-200 p-3">
                  <Clock className="w-5 h-5 text-gray-600" />
                </div>
                
                {/* Day headers */}
                {weekDays.map((day, index) => {
                  const isToday = isSameDay(day, new Date());
                  return (
                    <div
                      key={index}
                      className={`bg-gray-50 border-b border-r last:border-r-0 border-gray-200 p-3 text-center ${
                        isToday ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="text-sm text-gray-600">{format(day, 'EEE')}</div>
                      <div className={`text-xl mt-1 ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  );
                })}

                {/* Time slots and calendar cells */}
                {timeSlots.map((time) => (
                  <React.Fragment key={time}>
                    {/* Time label */}
                    <div className="border-r border-gray-200 p-2 text-sm text-gray-600 text-right">
                      {time}
                    </div>
                    
                    {/* Day cells */}
                    {weekDays.map((_, dayIndex) => (
                      <div key={dayIndex} className="border-r last:border-r-0 border-gray-200">
                        <TimeSlot
                          time={time}
                          dayIndex={dayIndex}
                          tasks={getDayTasks(dayIndex, time)}
                          onDropTask={moveTask}
                          onDeleteTask={deleteTask}
                          onToggleComplete={toggleTaskComplete}
                          onUpdateTask={updateTask}
                        />
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
};
