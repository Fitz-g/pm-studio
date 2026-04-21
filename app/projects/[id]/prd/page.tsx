import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PrdGenerator from "@/components/prd/PrdGenerator";
import type { Prd } from "@/types";

const PRD_LIMIT = 10;

interface PageProps {
  params: { id: string };
}

async function getProjectWithLastPrd(id: string) {
  const [project, lastPrd] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      select: { id: true, name: true, prdCount: true },
    }),
    prisma.prd.findFirst({
      where: { projectId: id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { project, lastPrd };
}

export default async function PrdPage({ params }: PageProps) {
  const { project, lastPrd } = await getProjectWithLastPrd(params.id);

  if (!project) notFound();

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6">
        <Link
          href={`/projects/${project.id}`}
          className="back-link mb-3 inline-block"
        >
          ← {project.name}
        </Link>
        <h1 className="page-title">PRD Generator</h1>
        <p className="page-subtitle">
          Décrivez votre projet en quelques phrases, Claude génère un PRD structuré complet.
        </p>
      </div>

      <PrdGenerator
        projectId={project.id}
        lastPrd={lastPrd as unknown as Prd | null}
        prdCount={project.prdCount}
        prdLimit={PRD_LIMIT}
      />
    </div>
  );
}
