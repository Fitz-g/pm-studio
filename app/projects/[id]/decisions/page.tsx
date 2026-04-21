import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import DecisionManager from "@/components/decisions/DecisionManager";
import type { Decision } from "@/types";

interface PageProps {
  params: { id: string };
}

async function getProjectWithDecisions(id: string) {
  const [project, decisions] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      select: { id: true, name: true },
    }),
    prisma.decision.findMany({
      where: { projectId: id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { project, decisions };
}

export default async function DecisionsPage({ params }: PageProps) {
  const { project, decisions } = await getProjectWithDecisions(params.id);

  if (!project) notFound();

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <Link href={`/projects/${project.id}`} className="back-link mb-3 inline-block">
          ← {project.name}
        </Link>
        <div className="flex items-baseline gap-3">
          <h1 className="page-title">Journal des décisions</h1>
          {decisions.length > 0 && (
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {decisions.length} décision{decisions.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <p className="page-subtitle">
          Documentez chaque choix d&apos;architecture et sa justification.
        </p>
      </div>

      <DecisionManager
        initialDecisions={decisions as unknown as Decision[]}
        projectId={project.id}
      />
    </div>
  );
}
