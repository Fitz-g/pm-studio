"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

interface FormFields {
  name: string;
  description: string;
  stack: string;
  deadline: string;
}

const INITIAL_FIELDS: FormFields = {
  name: "",
  description: "",
  stack: "",
  deadline: "",
};

export default function ProjectForm() {
  const router = useRouter();
  const [fields, setFields] = useState<FormFields>(INITIAL_FIELDS);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fields.name.trim()) {
      setError("Le nom du projet est requis.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name,
          description: fields.description || undefined,
          stack: fields.stack || undefined,
          deadline: fields.deadline || undefined,
        }),
      });

      if (!response.ok) {
        const data: unknown = await response.json();
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof (data as Record<string, unknown>).error === "string"
            ? (data as { error: string }).error
            : "Impossible de créer le projet.";
        throw new Error(message);
      }

      router.push("/projects");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
      <div>
        <label htmlFor="name" className="label">
          Nom <span className="text-red-400">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={fields.name}
          onChange={handleChange}
          placeholder="Mon super projet"
          maxLength={100}
          className="input"
        />
      </div>

      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={fields.description}
          onChange={handleChange}
          placeholder="À quoi sert ce projet ?"
          rows={3}
          maxLength={500}
          className="input resize-none"
        />
      </div>

      <div>
        <label htmlFor="stack" className="label">
          Stack technique
        </label>
        <input
          id="stack"
          name="stack"
          type="text"
          value={fields.stack}
          onChange={handleChange}
          placeholder="Next.js, TypeScript, Prisma…"
          maxLength={200}
          className="input"
        />
      </div>

      <div>
        <label htmlFor="deadline" className="label">
          Échéance
        </label>
        <input
          id="deadline"
          name="deadline"
          type="date"
          value={fields.deadline}
          onChange={handleChange}
          className="input w-auto"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-950/50 border border-red-800/50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Création…" : "Créer le projet"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-ghost"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
