import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");

  if (!projectId) {
    return NextResponse.json(
      { error: "projectId query param is required" },
      { status: 400 }
    );
  }

  try {
    const decisions = await prisma.decision.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(decisions);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch decisions" },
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

    if (typeof data.decision !== "string" || !data.decision.trim()) {
      return NextResponse.json({ error: "decision is required" }, { status: 400 });
    }

    if (typeof data.projectId !== "string" || !data.projectId.trim()) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    const optionalText = (value: unknown): string | null =>
      typeof value === "string" ? value.trim() || null : null;

    const record = await prisma.decision.create({
      data: {
        title: data.title.trim(),
        decision: data.decision.trim(),
        context: optionalText(data.context),
        alternatives: optionalText(data.alternatives),
        consequences: optionalText(data.consequences),
        projectId: data.projectId,
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create decision" },
      { status: 500 }
    );
  }
}
