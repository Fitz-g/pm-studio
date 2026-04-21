import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import KanbanBoard from "@/components/kanban/KanbanBoard";
import type { Task } from "@/types";

interface PageProps {
  params: { id: string };
}

async function getProjectWithTasks(id: string) {
  const [project, tasks] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      select: { id: true, name: true, status: true },
    }),
    prisma.task.findMany({
      where: { projectId: id },
      orderBy: [{ status: "asc" }, { position: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return { project, tasks };
}

export default async function KanbanPage({ params }: PageProps) {
  const { project, tasks } = await getProjectWithTasks(params.id);

  if (!project) notFound();

  return (
    <div className="p-8">
      <div className="mb-6">
        <Link href={`/projects/${project.id}`} className="back-link mb-3 inline-block">
          ← {project.name}
        </Link>
        <h1 className="page-title">Kanban</h1>
        <p className="page-subtitle">
          {tasks.length} tâche{tasks.length !== 1 ? "s" : ""} · cliquez sur{" "}
          <span style={{ color: "var(--text-primary)" }}>+</span> dans une colonne pour en ajouter une
        </p>
      </div>

      <KanbanBoard
        initialTasks={tasks as unknown as Task[]}
        projectId={project.id}
      />
    </div>
  );
}
