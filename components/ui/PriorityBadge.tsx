import type { TaskPriority } from "@/types";

interface PriorityBadgeProps {
  priority: TaskPriority;
}

const STYLES: Record<TaskPriority, string> = {
  low: "bg-gray-800 text-gray-400 border border-gray-700",
  medium: "bg-yellow-950 text-yellow-500 border border-yellow-900",
  high: "bg-red-950 text-red-400 border border-red-900",
};

const LABELS: Record<TaskPriority, string> = {
  low: "Faible",
  medium: "Moyenne",
  high: "Haute",
};

export default function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${STYLES[priority]}`}
    >
      {LABELS[priority]}
    </span>
  );
}
