"use client";

import { useState } from "react";
import TaskCard from "./TaskCard";
import AddTaskForm from "./AddTaskForm";
import type { Task, TaskPriority, TaskStatus } from "@/types";

const COLUMN_LABELS: Record<TaskStatus, string> = {
  todo: "À faire",
  in_progress: "En cours",
  done: "Terminé",
};

const COLUMN_ACCENT: Record<TaskStatus, string> = {
  todo: "border-gray-700",
  in_progress: "border-yellow-800",
  done: "border-emerald-900",
};

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onMove: (taskId: string, direction: "forward" | "backward") => void;
  onDelete: (taskId: string) => void;
  onAdd: (
    title: string,
    description: string,
    priority: TaskPriority
  ) => Promise<void>;
  busyTaskId: string | null;
  busyAction: "move" | "delete" | null;
}

export default function KanbanColumn({
  status,
  tasks,
  onMove,
  onDelete,
  onAdd,
  busyTaskId,
  busyAction,
}: KanbanColumnProps) {
  const [showForm, setShowForm] = useState(false);

  async function handleAdd(
    title: string,
    description: string,
    priority: TaskPriority
  ) {
    await onAdd(title, description, priority);
    setShowForm(false);
  }

  return (
    <div
      className={`flex flex-col bg-gray-900 rounded-xl border ${COLUMN_ACCENT[status]} min-h-[400px] w-full`}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">
            {COLUMN_LABELS[status]}
          </span>
          <span className="text-xs text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="text-gray-600 hover:text-white text-lg leading-none transition-colors"
            title="Ajouter une tâche"
          >
            +
          </button>
        )}
      </div>

      {/* Task list */}
      <div className="flex-1 p-3 space-y-2 overflow-y-auto">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onMove={onMove}
            onDelete={onDelete}
            isMoving={busyTaskId === task.id && busyAction === "move"}
            isDeleting={busyTaskId === task.id && busyAction === "delete"}
          />
        ))}

        {tasks.length === 0 && !showForm && (
          <p className="text-xs text-gray-700 text-center pt-6">Aucune tâche</p>
        )}
      </div>

      {/* Add task form */}
      {showForm && (
        <div className="p-3 border-t border-gray-800">
          <AddTaskForm
            columnStatus={status}
            onAdd={handleAdd}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}
    </div>
  );
}
