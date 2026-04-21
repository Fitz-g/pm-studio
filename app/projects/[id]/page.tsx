import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Badge from "@/components/ui/Badge";
import ProjectActions from "@/components/projects/ProjectActions";
import type { ProjectStatus } from "@/types";

interface PageProps {
  params: { id: string };
}

async function getProject(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      _count: { select: { tasks: true, decisions: true, prds: true } },
    },
  });

  return project;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

interface ModuleLink {
  label: string;
  href: string;
  description: string;
  count: number;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const project = await getProject(params.id);

  if (!project) notFound();

  const moduleLinks: ModuleLink[] = [
    {
      label: "Kanban",
      href: `/projects/${project.id}/kanban`,
      description: "Gérer les tâches",
      count: project._count.tasks,
    },
    {
      label: "PRD Generator",
      href: `/projects/${project.id}/prd`,
      description: "Générer les spécifications",
      count: project._count.prds,
    },
    {
      label: "Journal des décisions",
      href: `/projects/${project.id}/decisions`,
      description: "Documenter les décisions",
      count: project._count.decisions,
    },
  ];

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <Link href="/projects" className="back-link mb-3 inline-block">
            ← Projets
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="page-title">{project.name}</h1>
            <Badge
              label={project.status === "active" ? "Actif" : "Archivé"}
              variant={project.status === "active" ? "active" : "archived"}
            />
          </div>
          {project.description && (
            <p className="mt-2 text-sm text-gray-400 max-w-xl">
              {project.description}
            </p>
          )}
        </div>

        <ProjectActions
          projectId={project.id}
          currentStatus={project.status as ProjectStatus}
        />
      </div>

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-4 mb-10 sm:grid-cols-4">
        <div className="card p-4">
          <p className="section-label mb-1">Créé le</p>
          <p className="text-sm text-white">{formatDate(project.createdAt)}</p>
        </div>

        {project.deadline && (
          <div className="card p-4">
            <p className="section-label mb-1">Échéance</p>
            <p
              className={`text-sm ${
                new Date(project.deadline) < new Date() &&
                project.status === "active"
                  ? "text-red-400"
                  : "text-white"
              }`}
            >
              {formatDate(project.deadline)}
            </p>
          </div>
        )}

        {project.stack && (
          <div className="card p-4 sm:col-span-2">
            <p className="section-label mb-1">Stack</p>
            <p className="text-sm text-white">{project.stack}</p>
          </div>
        )}
      </div>

      {/* Modules */}
      <div>
        <h2 className="section-label mb-4">Modules du projet</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {moduleLinks.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="card block p-5 hover:border-indigo-500/30 group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">
                  {mod.label}
                </span>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{mod.count}</span>
              </div>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{mod.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
