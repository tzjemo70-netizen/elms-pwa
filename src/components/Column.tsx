import { Plus } from 'lucide-react';
import type { Task, Status } from '../types';
import TaskCard from './TaskCard';

interface ColumnDef {
  id: Status;
  label: string;
  accent: string;
  dot: string;
}

interface Props {
  column: ColumnDef;
  tasks: Task[];
  onAddTask: (status: Status) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onMoveTask: (id: string, newStatus: Status) => void;
}

export default function Column({ column, tasks, onAddTask, onEditTask, onDeleteTask, onMoveTask }: Props) {
  return (
    <div className="flex flex-col min-h-0 flex-1">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <span className={`w-2.5 h-2.5 rounded-full ${column.dot}`} />
          <h2 className="text-sm font-semibold text-gray-700">{column.label}</h2>
          <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded-full px-2 py-0.5 min-w-[24px] text-center">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(column.id)}
          className={`p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors`}
          title={`Add task to ${column.label}`}
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-3 flex-1 overflow-y-auto pb-4 min-h-[120px]">
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
            onMove={onMoveTask}
          />
        ))}
        {tasks.length === 0 && (
          <button
            onClick={() => onAddTask(column.id)}
            className="flex flex-col items-center justify-center gap-2 py-8 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:border-gray-300 hover:text-gray-500 hover:bg-gray-50/50 transition-all group"
          >
            <Plus size={20} className="group-hover:scale-110 transition-transform" />
            <span className="text-xs font-medium">Add task</span>
          </button>
        )}
      </div>
    </div>
  );
}
