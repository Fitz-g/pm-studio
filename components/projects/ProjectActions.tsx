"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ProjectStatus } from "@/types";

interface ProjectActionsProps {
  projectId: string;
  currentStatus: ProjectStatus;
}

export default function ProjectActions({
  projectId,
  currentStatus,
}: ProjectActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<"archive" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleArchiveToggle() {
    setLoading("archive");
    setError(null);

    try {
      const nextStatus: ProjectStatus =
        currentStatus === "active" ? "archived" : "active";

      const response = await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) throw new Error("Impossible de modifier le statut.");

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(null);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Supprimer ce projet ? Toutes les tâches, décisions et PRDs seront définitivement supprimés."
    );
    if (!confirmed) return;

    setLoading("delete");
    setError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });

      if (!response.ok && response.status !== 204) {
        throw new Error("Impossible de supprimer le projet.");
      }

      router.push("/projects");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setLoading(null);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span className="text-xs text-red-400 mr-2">{error}</span>
      )}
      <button
        onClick={handleArchiveToggle}
        disabled={loading !== null}
        className="px-3 py-1.5 text-xs text-gray-300 border border-gray-700 rounded-md hover:border-gray-500 hover:text-white disabled:opacity-50 transition-colors"
      >
        {loading === "archive"
          ? "Mise à jour…"
          : currentStatus === "active"
          ? "Archiver"
          : "Désarchiver"}
      </button>
      <button
        onClick={handleDelete}
        disabled={loading !== null}
        className="px-3 py-1.5 text-xs text-red-400 border border-red-900 rounded-md hover:border-red-700 hover:text-red-300 disabled:opacity-50 transition-colors"
      >
        {loading === "delete" ? "Suppression…" : "Supprimer"}
      </button>
    </div>
  );
}
