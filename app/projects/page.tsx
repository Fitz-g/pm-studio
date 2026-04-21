import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProjectCard from "@/components/projects/ProjectCard";
import type { Project } from "@/types";

async function getProjects(): Promise<Project[]> {
  const rows = await prisma.project.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { tasks: true, decisions: true, prds: true } },
    },
  });

  return rows as unknown as Project[];
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  const active = projects.filter((p) => p.status === "active");
  const archived = projects.filter((p) => p.status === "archived");

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title">Projets</h1>
          <p className="page-subtitle">
            {active.length} actif{active.length !== 1 ? "s" : ""} · {archived.length} archivé{archived.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/projects/new" className="btn-primary">
          + Nouveau projet
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20 border border-dashed rounded-xl" style={{ borderColor: "var(--border)" }}>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Aucun projet pour l&apos;instant.</p>
          <Link href="/projects/new" className="btn-primary mt-4 inline-flex">
            Créer votre premier projet
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <section>
              <h2 className="section-label mb-3">
                Actifs
              </h2>
              <div className="space-y-2">
                {active.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </section>
          )}

          {archived.length > 0 && (
            <section>
              <h2 className="section-label mb-3">
                Archivés
              </h2>
              <div className="space-y-2">
                {archived.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
