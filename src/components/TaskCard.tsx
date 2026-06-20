import { Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Task, Status } from '../types';

const STATUS_ORDER: Status[] = ['todo', 'in_progress', 'done'];

const PRIORITY_STYLES = {
  low: 'text-emerald-600 bg-emerald-50',
  medium: 'text-amber-600 bg-amber-50',
  high: 'text-red-600 bg-red-50',
};

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, newStatus: Status) => void;
}

export default function TaskCard({ task, onEdit, onDelete, onMove }: Props) {
  const currentIndex = STATUS_ORDER.indexOf(task.status);
  const canMoveLeft = currentIndex > 0;
  const canMoveRight = currentIndex < STATUS_ORDER.length - 1;

  return (
    <div className="group bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200 overflow-hidden">
      <div className="h-1 w-full" style={{ backgroundColor: task.color }} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-sm font-semibold text-gray-800 leading-snug flex-1">{task.title}</h3>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {task.description && (
          <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center justify-between mt-3">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority}
          </span>

          <div className="flex items-center gap-1">
            {canMoveLeft && (
              <button
                onClick={() => onMove(task.id, STATUS_ORDER[currentIndex - 1])}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                title="Move left"
              >
                <ChevronLeft size={14} />
              </button>
            )}
            {canMoveRight && (
              <button
                onClick={() => onMove(task.id, STATUS_ORDER[currentIndex + 1])}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors"
                title="Move right"
              >
                <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
