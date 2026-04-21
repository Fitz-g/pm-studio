import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = ["todo", "in_progress", "done"] as const;
const VALID_PRIORITIES = ["low", "medium", "high"] as const;

interface RouteContext {
  params: { id: string };
}

function isPrismaNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: string }).code === "P2025"
  );
}

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const updateData: {
      title?: string;
      description?: string | null;
      status?: string;
      priority?: string;
      position?: number;
    } = {};

    if (typeof data.title === "string") {
      const trimmed = data.title.trim();
      if (!trimmed) {
        return NextResponse.json({ error: "title cannot be empty" }, { status: 400 });
      }
      updateData.title = trimmed;
    }

    if ("description" in data) {
      updateData.description =
        typeof data.description === "string"
          ? data.description.trim() || null
          : null;
    }

    if (typeof data.status === "string") {
      if (!(VALID_STATUSES as readonly string[]).includes(data.status)) {
        return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
      }
      updateData.status = data.status;
    }

    if (typeof data.priority === "string") {
      if (!(VALID_PRIORITIES as readonly string[]).includes(data.priority)) {
        return NextResponse.json({ error: "Invalid priority value" }, { status: 400 });
      }
      updateData.priority = data.priority;
    }

    if (typeof data.position === "number") {
      updateData.position = data.position;
    }

    const task = await prisma.task.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(task);
  } catch (error) {
    if (isPrismaNotFound(error)) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to update task" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await prisma.task.delete({ where: { id: params.id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (isPrismaNotFound(error)) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 }
    );
  }
}
