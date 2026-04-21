"use client";

import { useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import type { Prd } from "@/types";

interface PrdGeneratorProps {
  projectId: string;
  lastPrd: Prd | null;
  prdCount: number;
  prdLimit: number;
}

type GenerationState = "idle" | "loading" | "done" | "error";

const PROSE_CLASSES =
  "bg-surface border border-white/10 rounded-xl p-6 prose prose-invert prose-sm max-w-none " +
  "prose-headings:text-white prose-headings:font-semibold " +
  "prose-h2:text-base prose-h2:mt-6 prose-h2:mb-3 prose-h2:border-b prose-h2:border-white/10 prose-h2:pb-2 " +
  "prose-h3:text-sm prose-h3:mt-4 prose-h3:mb-2 " +
  "prose-p:text-gray-300 prose-p:leading-relaxed " +
  "prose-li:text-gray-300 prose-li:leading-relaxed " +
  "prose-strong:text-white " +
  "prose-ul:my-2 prose-ol:my-2 " +
  "prose-hr:border-white/10";

function PrdContent({ prd }: { prd: Prd }) {
  return (
    <div className={PROSE_CLASSES}>
      <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{prd.content}</ReactMarkdown>
    </div>
  );
}

function BriefSummary({ brief }: { brief: string }) {
  const truncated = brief.length > 80 ? brief.slice(0, 80) + "…" : brief;
  return <span className="text-gray-500 italic">{truncated}</span>;
}

export default function PrdGenerator({
  projectId,
  lastPrd,
  prdCount,
  prdLimit,
}: PrdGeneratorProps) {
  const [brief, setBrief] = useState("");
  const [prd, setPrd] = useState<Prd | null>(lastPrd);
  const [state, setState] = useState<GenerationState>("idle");
  const [error, setError] = useState<string | null>(null);

  const isLimitReached = prdCount >= prdLimit;
  const remaining = prdLimit - prdCount;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!brief.trim() || isLimitReached) return;

    setState("loading");
    setError(null);

    try {
      const response = await fetch("/api/prd/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, projectId }),
      });

      if (!response.ok) {
        const data: unknown = await response.json();
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof (data as Record<string, unknown>).error === "string"
            ? (data as { error: string }).error
            : "La génération a échoué.";
        throw new Error(message);
      }

      const result = (await response.json()) as { prd: Prd };
      setPrd(result.prd as Prd);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setState("error");
    }
  }

  function handleReset() {
    setState("idle");
    setBrief("");
  }

  return (
    <div>
      {/* Form — hidden once PRD is generated */}
      {state !== "done" && (
        <form onSubmit={handleSubmit} className="mb-8 max-w-2xl">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="brief" className="text-sm text-gray-300">
              Brief du projet <span className="text-red-400">*</span>
            </label>
            <span
              className={`text-xs ${
                isLimitReached ? "text-red-400" : "text-gray-600"
              }`}
            >
              {prdCount} / {prdLimit} générations utilisées
            </span>
          </div>

          {isLimitReached ? (
            <div className="border border-red-800 bg-red-950/40 rounded-lg px-4 py-3 text-sm text-red-400">
              Limite atteinte — {prdLimit} PRDs maximum par projet.
            </div>
          ) : (
            <>
              <textarea
                id="brief"
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Décrivez votre projet : le problème résolu, la cible, les contraintes, les fonctionnalités envisagées…"
                rows={6}
                maxLength={3000}
                disabled={state === "loading"}
                className="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none disabled:opacity-50"
              />
              <div className="flex items-center justify-between mt-1 mb-4">
                <span className="text-xs text-gray-600">
                  {brief.length} / 3000 · {remaining} génération{remaining !== 1 ? "s" : ""} restante{remaining !== 1 ? "s" : ""}
                </span>
              </div>

              {error && (
                <p className="mb-4 text-sm text-red-400 bg-red-950 border border-red-800 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={state === "loading" || !brief.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {state === "loading" ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 border-2 border-indigo-300 border-t-white rounded-full animate-spin" />
                    Génération en cours…
                  </span>
                ) : (
                  "Générer le PRD"
                )}
              </button>
            </>
          )}
        </form>
      )}

      {/* PRD output — after fresh generation */}
      {prd && state === "done" && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-medium text-white">PRD généré</h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Sauvegardé · Brief : <BriefSummary brief={prd.brief} />
              </p>
            </div>
            <button onClick={handleReset} className="btn-secondary text-xs">
              Nouveau PRD
            </button>
          </div>
          <PrdContent prd={prd} />
        </div>
      )}

      {/* PRD output — existing PRD on page load */}
      {prd && state === "idle" && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-medium text-white">Dernier PRD sauvegardé</h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Brief : <BriefSummary brief={prd.brief} />
              </p>
            </div>
            {!isLimitReached && (
              <button onClick={handleReset} className="btn-secondary text-xs">
                Nouveau PRD
              </button>
            )}
          </div>
          <PrdContent prd={prd} />
        </div>
      )}

      {/* Empty state */}
      {!prd && state === "idle" && !isLimitReached && (
        <p className="text-xs text-gray-600 mt-2">
          Le PRD sera sauvegardé automatiquement après génération.
        </p>
      )}
    </div>
  );
}
