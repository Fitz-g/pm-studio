import PriorityBadge from "@/components/ui/PriorityBadge";
import type { Task, TaskStatus } from "@/types";

const STATUS_ORDER: TaskStatus[] = ["todo", "in_progress", "done"];

interface TaskCardProps {
  task: Task;
  onMove: (taskId: string, direction: "forward" | "backward") => void;
  onDelete: (taskId: string) => void;
  isMoving: boolean;
  isDeleting: boolean;
}

export default function TaskCard({
  task,
  onMove,
  onDelete,
  isMoving,
  isDeleting,
}: TaskCardProps) {
  const currentIndex = STATUS_ORDER.indexOf(task.status);
  const canMoveBack = currentIndex > 0;
  const canMoveForward = currentIndex < STATUS_ORDER.length - 1;
  const isBusy = isMoving || isDeleting;

  return (
    <div className="bg-gray-950 border border-gray-800 rounded-lg p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-white leading-snug flex-1">{task.title}</p>
        <PriorityBadge priority={task.priority} />
      </div>

      {task.description && (
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onMove(task.id, "backward")}
            disabled={!canMoveBack || isBusy}
            title="Déplacer à gauche"
            className="w-6 h-6 flex items-center justify-center rounded text-gray-600 hover:text-white hover:bg-gray-800 disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-xs"
          >
            ←
          </button>
          <button
            onClick={() => onMove(task.id, "forward")}
            disabled={!canMoveForward || isBusy}
            title="Déplacer à droite"
            className="w-6 h-6 flex items-center justify-center rounded text-gray-600 hover:text-white hover:bg-gray-800 disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-xs"
          >
            →
          </button>
        </div>

        <button
          onClick={() => onDelete(task.id)}
          disabled={isBusy}
          title="Supprimer la tâche"
          className="w-6 h-6 flex items-center justify-center rounded text-gray-700 hover:text-red-400 hover:bg-red-950 disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-xs"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
