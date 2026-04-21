"use client";

import { useState } from "react";
import KanbanColumn from "./KanbanColumn";
import type { Task, TaskPriority, TaskStatus } from "@/types";

const STATUS_ORDER: TaskStatus[] = ["todo", "in_progress", "done"];

interface KanbanBoardProps {
  initialTasks: Task[];
  projectId: string;
}

interface BusyState {
  taskId: string;
  action: "move" | "delete";
}

function groupByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  return {
    todo: tasks
      .filter((t) => t.status === "todo")
      .sort((a, b) => a.position - b.position),
    in_progress: tasks
      .filter((t) => t.status === "in_progress")
      .sort((a, b) => a.position - b.position),
    done: tasks
      .filter((t) => t.status === "done")
      .sort((a, b) => a.position - b.position),
  };
}

export default function KanbanBoard({ initialTasks, projectId }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [busy, setBusy] = useState<BusyState | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  async function handleMove(taskId: string, direction: "forward" | "backward") {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const currentIndex = STATUS_ORDER.indexOf(task.status);
    const nextStatus =
      direction === "forward"
        ? STATUS_ORDER[currentIndex + 1]
        : STATUS_ORDER[currentIndex - 1];

    if (!nextStatus) return;

    setBusy({ taskId, action: "move" });
    setGlobalError(null);

    // Optimistic update
    const nextPosition = tasks.filter((t) => t.status === nextStatus).length;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: nextStatus, position: nextPosition } : t
      )
    );

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, position: nextPosition }),
      });

      if (!response.ok) throw new Error("Impossible de déplacer la tâche.");

      const updated: Task = await response.json();
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? (updated as Task) : t))
      );
    } catch {
      // Revert optimistic update
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? task : t))
      );
      setGlobalError("Impossible de déplacer la tâche. Réessayez.");
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(taskId: string) {
    setBusy({ taskId, action: "delete" });
    setGlobalError(null);

    // Optimistic update
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      const response = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });

      if (!response.ok && response.status !== 204) {
        throw new Error("Impossible de supprimer la tâche.");
      }
    } catch {
      // Revert: re-fetch to get correct state
      await refetch();
      setGlobalError("Impossible de supprimer la tâche. Réessayez.");
    } finally {
      setBusy(null);
    }
  }

  async function handleAdd(
    status: TaskStatus,
    title: string,
    description: string,
    priority: TaskPriority
  ) {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, priority, status, projectId }),
    });

    if (!response.ok) {
      const data: unknown = await response.json();
      const message =
        typeof data === "object" &&
        data !== null &&
        "error" in data &&
        typeof (data as Record<string, unknown>).error === "string"
          ? (data as { error: string }).error
          : "Impossible de créer la tâche.";
      throw new Error(message);
    }

    const newTask: Task = await response.json();
    setTasks((prev) => [...prev, newTask as Task]);
  }

  async function refetch() {
    try {
      const response = await fetch(`/api/tasks?projectId=${projectId}`);
      if (response.ok) {
        const data: Task[] = await response.json();
        setTasks(data as Task[]);
      }
    } catch {
      // silently ignore — UI already shows error message
    }
  }

  const grouped = groupByStatus(tasks);

  return (
    <div>
      {globalError && (
        <div className="mb-4 px-3 py-2 bg-red-950 border border-red-800 rounded-md text-sm text-red-400">
          {globalError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {STATUS_ORDER.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={grouped[status]}
            onMove={handleMove}
            onDelete={handleDelete}
            onAdd={(title, description, priority) =>
              handleAdd(status, title, description, priority)
            }
            busyTaskId={busy?.taskId ?? null}
            busyAction={busy?.action ?? null}
          />
        ))}
      </div>
    </div>
  );
}
