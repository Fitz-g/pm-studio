import Link from "next/link";
import Badge from "@/components/ui/Badge";
import type { Project } from "@/types";

interface ProjectCardProps {
  project: Project;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const isOverdue =
    project.deadline !== null &&
    new Date(project.deadline) < new Date() &&
    project.status === "active";

  return (
    <Link
      href={`/projects/${project.id}`}
      className="card block p-5 hover:border-indigo-500/30 group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-medium text-white truncate group-hover:text-indigo-300 transition-colors">
              {project.name}
            </h3>
            <Badge
              label={project.status === "active" ? "Actif" : "Archivé"}
              variant={project.status === "active" ? "active" : "archived"}
            />
          </div>

          {project.description && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-2">
              {project.description}
            </p>
          )}

          <div className="mt-3 flex items-center gap-4 flex-wrap">
            {project.stack && (
              <span className="text-xs text-gray-500">
                <span className="text-gray-600">Stack — </span>
                {project.stack}
              </span>
            )}
            {project.deadline && (
              <span
                className={`text-xs ${isOverdue ? "text-red-400" : "text-gray-500"}`}
              >
                <span className="text-gray-600">Échéance — </span>
                {formatDate(project.deadline)}
                {isOverdue && " · en retard"}
              </span>
            )}
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          {project._count && (
            <div className="flex gap-3 text-xs text-gray-600">
              <span>{project._count.tasks} tâche{project._count.tasks !== 1 ? "s" : ""}</span>
              <span>{project._count.decisions} décision{project._count.decisions !== 1 ? "s" : ""}</span>
            </div>
          )}
          <p className="mt-1 text-xs text-gray-700">
            {formatDate(project.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}
