import type { Decision } from "@/types";

interface DecisionCardProps {
  decision: Decision;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

interface FieldProps {
  label: string;
  value: string;
  accent?: boolean;
}

function Field({ label, value, accent = false }: FieldProps) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
        {label}
      </p>
      <p
        className={`text-sm leading-relaxed whitespace-pre-wrap ${
          accent ? "text-white" : "text-gray-300"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export default function DecisionCard({
  decision,
  onDelete,
  isDeleting,
}: DecisionCardProps) {
  return (
    <article className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-medium text-white leading-snug">
            {decision.title}
          </h3>
          <p className="text-xs text-gray-600 mt-1">
            {formatDate(decision.createdAt)}
          </p>
        </div>
        <button
          onClick={() => onDelete(decision.id)}
          disabled={isDeleting}
          title="Supprimer la décision"
          className="w-7 h-7 flex items-center justify-center rounded text-gray-700 hover:text-red-400 hover:bg-red-950 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs flex-shrink-0"
        >
          ✕
        </button>
      </div>

      {/* Fields */}
      <div className="space-y-3 border-t border-gray-800 pt-4">
        <Field label="Décision" value={decision.decision} accent />

        {decision.context && (
          <Field label="Contexte" value={decision.context} />
        )}

        {decision.alternatives && (
          <Field label="Alternatives considérées" value={decision.alternatives} />
        )}

        {decision.consequences && (
          <Field label="Conséquences" value={decision.consequences} />
        )}
      </div>
    </article>
  );
}
