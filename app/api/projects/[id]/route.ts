import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        _count: { select: { tasks: true, decisions: true, prds: true } },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const data = body as Record<string, unknown>;

    const updateData: {
      name?: string;
      description?: string | null;
      stack?: string | null;
      deadline?: Date | null;
      status?: string;
    } = {};

    if (typeof data.name === "string") {
      const trimmed = data.name.trim();
      if (!trimmed) {
        return NextResponse.json({ error: "Name cannot be empty" }, { status: 400 });
      }
      updateData.name = trimmed;
    }

    if ("description" in data) {
      updateData.description =
        typeof data.description === "string" ? data.description.trim() || null : null;
    }

    if ("stack" in data) {
      updateData.stack =
        typeof data.stack === "string" ? data.stack.trim() || null : null;
    }

    if ("deadline" in data) {
      if (data.deadline === null || data.deadline === "") {
        updateData.deadline = null;
      } else if (typeof data.deadline === "string" && !isNaN(Date.parse(data.deadline))) {
        updateData.deadline = new Date(data.deadline);
      }
    }

    if (typeof data.status === "string") {
      if (data.status !== "active" && data.status !== "archived") {
        return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
      }
      updateData.status = data.status;
    }

    const project = await prisma.project.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(project);
  } catch (error) {
    const isNotFound =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2025";

    if (isNotFound) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await prisma.project.delete({ where: { id: params.id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const isNotFound =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2025";

    if (isNotFound) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
