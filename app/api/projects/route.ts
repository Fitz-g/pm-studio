import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PROJECTS_PAGE_SIZE = 50;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const skip = Math.max(0, parseInt(searchParams.get("skip") ?? "0", 10) || 0);

  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      take: PROJECTS_PAGE_SIZE,
      skip,
      include: {
        _count: {
          select: { tasks: true, decisions: true, prds: true },
        },
      },
    });

    return NextResponse.json(projects);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("name" in body) ||
      typeof (body as Record<string, unknown>).name !== "string"
    ) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { name, description, stack, deadline } = body as {
      name: string;
      description?: string;
      stack?: string;
      deadline?: string;
    };

    const trimmedName = name.trim();
    if (!trimmedName) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const parsedDeadline =
      deadline && !isNaN(Date.parse(deadline)) ? new Date(deadline) : null;

    const project = await prisma.project.create({
      data: {
        name: trimmedName,
        description: description?.trim() || null,
        stack: stack?.trim() || null,
        deadline: parsedDeadline,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
