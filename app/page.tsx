import Link from "next/link";
import { prisma } from "@/lib/prisma";

interface ProjectWithCount {
  id: string;
  name: string;
  description: string | null;
  status: string;
  createdAt: Date;
  _count: { tasks: number; decisions: number; prds: number };
}

async function getDashboardData() {
  const [activeCount, openTasks, doneTasks, totalDecisions, projects] =
    await Promise.all([
      prisma.project.count({ where: { status: "active" } }),
      prisma.task.count({ where: { status: { not: "done" } } }),
      prisma.task.count({ where: { status: "done" } }),
      prisma.decision.count(),
      prisma.project.findMany({
        where: { status: "active" },
        orderBy: { updatedAt: "desc" },
        take: 5,
        include: {
          _count: { select: { tasks: true, decisions: true, prds: true } },
        },
      }),
    ]);

  return { activeCount, openTasks, doneTasks, totalDecisions, projects };
}

function StatCard({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
      <p className="text-3xl font-semibold text-white mt-2">{value}</p>
      {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
    </div>
  );
}

function ProjectRow({ project }: { project: ProjectWithCount }) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="card flex items-center justify-between p-4 hover:border-indigo-500/40 group"
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-white group-hover:text-indigo-300 transition-colors truncate">
          {project.name}
        </p>
        {project.description && (
          <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">
            {project.description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-4 text-xs text-gray-600 flex-shrink-0 ml-4">
        <span>{project._count.tasks} tâche{project._count.tasks !== 1 ? "s" : ""}</span>
        <span>{project._count.decisions} décision{project._count.decisions !== 1 ? "s" : ""}</span>
        <span className="text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
      </div>
    </Link>
  );
}

export default async function DashboardPage() {
  const { activeCount, openTasks, doneTasks, totalDecisions, projects } =
    await getDashboardData();

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="page-title">Tableau de bord</h1>
        <p className="page-subtitle">Vue d&apos;ensemble de vos projets actifs</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-10 sm:grid-cols-4">
        <StatCard label="Projets actifs" value={activeCount} />
        <StatCard
          label="Tâches ouvertes"
          value={openTasks}
          sub="non terminées"
        />
        <StatCard
          label="Tâches terminées"
          value={doneTasks}
        />
        <StatCard label="Décisions" value={totalDecisions} />
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="section-label">Projets récents</h2>
        <Link href="/projects" className="text-xs text-gray-500 hover:text-indigo-400 transition-colors">
          Voir tous →
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-xl">
          <p className="text-gray-500 text-sm">Aucun projet pour l&apos;instant.</p>
          <Link href="/projects/new" className="btn-primary mt-4 inline-block">
            Créer votre premier projet
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {projects.map((project) => (
            <ProjectRow key={project.id} project={project as ProjectWithCount} />
          ))}
        </div>
      )}
    </div>
  );
}
