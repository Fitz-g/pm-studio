"use client";

import { useState, type FormEvent } from "react";
import type { TaskPriority, TaskStatus } from "@/types";

interface AddTaskFormProps {
  columnStatus: TaskStatus;
  onAdd: (
    title: string,
    description: string,
    priority: TaskPriority
  ) => Promise<void>;
  onCancel: () => void;
}

export default function AddTaskForm({
  onAdd,
  onCancel,
}: Omit<AddTaskFormProps, "columnStatus"> & { columnStatus: TaskStatus }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Le titre est requis.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onAdd(title.trim(), description.trim(), priority);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d'ajouter la tâche.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-950 border border-gray-700 rounded-lg p-3 space-y-2.5"
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Titre de la tâche"
        maxLength={100}
        autoFocus
        className="w-full bg-transparent border-b border-gray-800 pb-1.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-gray-500"
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optionnelle)"
        rows={2}
        maxLength={500}
        className="w-full bg-gray-900 rounded px-2 py-1.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gray-600 resize-none"
      />

      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Priorité</span>
        {(["low", "medium", "high"] as TaskPriority[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPriority(p)}
            className={`px-2 py-0.5 rounded text-xs transition-colors ${
              priority === p
                ? p === "high"
                  ? "bg-red-900 text-red-300"
                  : p === "medium"
                  ? "bg-yellow-900 text-yellow-300"
                  : "bg-gray-700 text-gray-300"
                : "text-gray-600 hover:text-gray-400"
            }`}
          >
            {p === "low" ? "Faible" : p === "medium" ? "Moyenne" : "Haute"}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-1 bg-white text-gray-950 text-xs font-medium rounded hover:bg-gray-200 disabled:opacity-50 transition-colors"
        >
          {loading ? "Ajout…" : "Ajouter"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1 text-xs text-gray-500 hover:text-white transition-colors"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
