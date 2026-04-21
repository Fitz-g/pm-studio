"use client";

import { useState, type FormEvent } from "react";
import type { Decision } from "@/types";

interface FormFields {
  title: string;
  decision: string;
  context: string;
  alternatives: string;
  consequences: string;
}

const INITIAL_FIELDS: FormFields = {
  title: "",
  decision: "",
  context: "",
  alternatives: "",
  consequences: "",
};

interface DecisionFormProps {
  projectId: string;
  onCreated: (decision: Decision) => void;
  onCancel: () => void;
}

interface TextareaFieldProps {
  id: string;
  label: string;
  optional?: boolean;
  value: string;
  placeholder: string;
  rows?: number;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

function TextareaField({
  id,
  label,
  optional = false,
  value,
  placeholder,
  rows = 3,
  onChange,
}: TextareaFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-gray-300 mb-1.5">
        {label}{" "}
        {optional && <span className="text-gray-600 text-xs">(optionnel)</span>}
      </label>
      <textarea
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        maxLength={2000}
        className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 transition-colors resize-none"
      />
    </div>
  );
}

export default function DecisionForm({
  projectId,
  onCreated,
  onCancel,
}: DecisionFormProps) {
  const [fields, setFields] = useState<FormFields>(INITIAL_FIELDS);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fields.title.trim()) {
      setError("Le titre est requis.");
      return;
    }
    if (!fields.decision.trim()) {
      setError("Le champ Décision est requis.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          title: fields.title,
          decision: fields.decision,
          context: fields.context || undefined,
          alternatives: fields.alternatives || undefined,
          consequences: fields.consequences || undefined,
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
            : "Impossible de créer la décision.";
        throw new Error(message);
      }

      const created: Decision = await response.json();
      onCreated(created as Decision);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-900 border border-gray-700 rounded-xl p-6 space-y-4"
    >
      <h2 className="text-sm font-medium text-white">Nouvelle décision</h2>

      <div>
        <label htmlFor="title" className="block text-sm text-gray-300 mb-1.5">
          Titre <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={fields.title}
          onChange={handleChange}
          placeholder="Choix du moteur de base de données"
          maxLength={200}
          className="w-full bg-gray-950 border border-gray-700 rounded-md px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 transition-colors"
        />
      </div>

      <TextareaField
        id="decision"
        label="Décision *"
        value={fields.decision}
        placeholder="Nous avons choisi PostgreSQL pour son support JSONB et sa maturité."
        rows={3}
        onChange={handleChange}
      />

      <TextareaField
        id="context"
        label="Contexte"
        optional
        value={fields.context}
        placeholder="Nous avions besoin d'une base relationnelle capable de gérer des données semi-structurées…"
        rows={3}
        onChange={handleChange}
      />

      <TextareaField
        id="alternatives"
        label="Alternatives considérées"
        optional
        value={fields.alternatives}
        placeholder="MySQL — écarté pour support JSON limité. MongoDB — écarté car nous avons besoin de relations strictes…"
        rows={3}
        onChange={handleChange}
      />

      <TextareaField
        id="consequences"
        label="Conséquences"
        optional
        value={fields.consequences}
        placeholder="Les migrations devront être gérées rigoureusement. Coût d'hébergement légèrement supérieur à SQLite."
        rows={2}
        onChange={handleChange}
      />

      {error && (
        <p className="text-sm text-red-400 bg-red-950 border border-red-800 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-white text-gray-950 text-sm font-medium rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
