import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = ["todo", "in_progress", "done"] as const;
const VALID_PRIORITIES = ["low", "medium", "high"] as const;
const TASKS_PAGE_SIZE = 200;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");

  if (!projectId) {
    return NextResponse.json(
      { error: "projectId query param is required" },
      { status: 400 }
    );
  }

  const skip = Math.max(0, parseInt(searchParams.get("skip") ?? "0", 10) || 0);

  try {
    const tasks = await prisma.task.findMany({
      where: { projectId },
      orderBy: [{ status: "asc" }, { position: "asc" }, { createdAt: "asc" }],
      take: TASKS_PAGE_SIZE,
      skip,
    });

    return NextResponse.json(tasks);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const data = body as Record<string, unknown>;

    if (typeof data.title !== "string" || !data.title.trim()) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }

    if (typeof data.projectId !== "string" || !data.projectId.trim()) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    const status =
      typeof data.status === "string" &&
      (VALID_STATUSES as readonly string[]).includes(data.status)
        ? (data.status as (typeof VALID_STATUSES)[number])
        : "todo";

    const priority =
      typeof data.priority === "string" &&
      (VALID_PRIORITIES as readonly string[]).includes(data.priority)
        ? (data.priority as (typeof VALID_PRIORITIES)[number])
        : "medium";

    const projectId = data.projectId as string;
    const title = (data.title as string).trim();
    const description =
      typeof data.description === "string"
        ? data.description.trim() || null
        : null;

    // Transaction: count + create atomically to avoid position race condition
    const task = await prisma.$transaction(async (tx) => {
      const positionCount = await tx.task.count({
        where: { projectId, status },
      });

      return tx.task.create({
        data: { title, description, status, priority, position: positionCount, projectId },
      });
    });

    return NextResponse.json(task, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}
