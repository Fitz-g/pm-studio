"use client";

import { useState } from "react";
import DecisionCard from "./DecisionCard";
import DecisionForm from "./DecisionForm";
import type { Decision } from "@/types";

interface DecisionManagerProps {
  initialDecisions: Decision[];
  projectId: string;
}

export default function DecisionManager({
  initialDecisions,
  projectId,
}: DecisionManagerProps) {
  const [decisions, setDecisions] = useState<Decision[]>(initialDecisions);
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleCreated(decision: Decision) {
    setDecisions((prev) => [decision, ...prev]);
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setError(null);

    // Optimistic update
    setDecisions((prev) => prev.filter((d) => d.id !== id));

    try {
      const response = await fetch(`/api/decisions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok && response.status !== 204) {
        throw new Error("Failed to delete decision.");
      }
    } catch {
      // Revert on failure
      const response = await fetch(`/api/decisions?projectId=${projectId}`);
      if (response.ok) {
        const data: Decision[] = await response.json();
        setDecisions(data as Decision[]);
      }
      setError("Impossible de supprimer la décision. Réessayez.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      {error && (
        <div className="mb-4 px-3 py-2 bg-red-950 border border-red-800 rounded-md text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Add button / form toggle */}
      {showForm ? (
        <div className="mb-6">
          <DecisionForm
            projectId={projectId}
            onCreated={handleCreated}
            onCancel={() => setShowForm(false)}
          />
        </div>
      ) : (
        <div className="mb-6">
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-white text-gray-950 text-sm font-medium rounded-md hover:bg-gray-200 transition-colors"
          >
            + Ajouter une décision
          </button>
        </div>
      )}

      {/* Decision list */}
      {decisions.length === 0 && !showForm ? (
        <div className="text-center py-20 border border-dashed border-gray-800 rounded-xl">
          <p className="text-sm text-gray-500">Aucune décision enregistrée.</p>
          <p className="text-xs text-gray-600 mt-1">
            Documentez chaque choix d&apos;architecture avant d&apos;oublier pourquoi vous l&apos;avez fait.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {decisions.map((decision) => (
            <DecisionCard
              key={decision.id}
              decision={decision}
              onDelete={handleDelete}
              isDeleting={deletingId === decision.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
