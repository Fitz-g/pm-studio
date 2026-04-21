import { NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";

const PRD_GENERATION_LIMIT = 10;

const PRD_SYSTEM_PROMPT = `Tu es un expert Product Manager senior.
Tu génères des PRDs (Product Requirements Documents) structurés, clairs et actionnables en français.
Sois précis, concis et orienté résultats. Utilise des listes à puces pour la lisibilité.`;

function buildPrdPrompt(brief: string): string {
  return `Génère un PRD complet et structuré en français à partir du brief suivant.

<brief>
${brief}
</brief>

Structure obligatoire du PRD (respecte exactement ces sections avec ces titres) :

## 1. Contexte & Problème
Décris le contexte métier et le problème que ce projet résout. Pourquoi maintenant ?

## 2. Objectifs & KPIs
Liste les objectifs mesurables avec leurs indicateurs de succès (KPIs chiffrés si possible).

## 3. User Stories
Format strict : **En tant que** [persona], **je veux** [action] **afin de** [bénéfice].
Liste au minimum 5 user stories couvrant les cas d'usage principaux.

## 4. Fonctionnalités MVP
### ✅ In Scope
Liste les fonctionnalités incluses dans le MVP.
### ❌ Out of Scope
Liste explicitement ce qui est exclu du MVP (pour les prochaines versions).

## 5. Critères d'acceptation
Pour chaque fonctionnalité clé, liste les critères qui définissent "done".

## 6. Risques identifiés
Pour chaque risque : **Risque** — Impact (Faible/Moyen/Élevé) — Mitigation proposée.`;
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;

    if (typeof data.brief !== "string" || !data.brief.trim()) {
      return NextResponse.json({ error: "Le brief est requis." }, { status: 400 });
    }

    if (typeof data.projectId !== "string" || !data.projectId.trim()) {
      return NextResponse.json({ error: "projectId est requis." }, { status: 400 });
    }

    const brief = data.brief.trim().slice(0, 3000);
    const projectId = data.projectId;

    // Verify project exists and check rate limit in one query
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, prdCount: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Projet introuvable." }, { status: 404 });
    }

    if (project.prdCount >= PRD_GENERATION_LIMIT) {
      return NextResponse.json(
        {
          error: `Limite atteinte : ${PRD_GENERATION_LIMIT} PRDs maximum par projet.`,
          limit: PRD_GENERATION_LIMIT,
          current: project.prdCount,
        },
        { status: 429 }
      );
    }

    const anthropic = getAnthropicClient();

    const message = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 4096,
      system: PRD_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildPrdPrompt(brief),
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Réponse inattendue de l'API Anthropic.");
    }

    const prdContent = content.text;

    // Save PRD and increment counter atomically
    const [prd] = await prisma.$transaction([
      prisma.prd.create({
        data: { brief, content: prdContent, projectId },
      }),
      prisma.project.update({
        where: { id: projectId },
        data: { prdCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ prd }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("ANTHROPIC_API_KEY")) {
      return NextResponse.json(
        { error: "Clé API Anthropic manquante. Vérifiez votre .env.local." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "La génération a échoué. Réessayez." },
      { status: 500 }
    );
  }
}
