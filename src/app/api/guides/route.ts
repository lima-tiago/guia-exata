import { NextResponse } from "next/server";
import { GuideController } from "@/controllers/GuideController";
import type { DentalGuide } from "@/domain/entities/DentalGuide";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const repos = await getRepositories();
  const controller = new GuideController(repos.guides);
  const summary = await controller.getDashboardSummary(session.userId);
  return NextResponse.json({ ...summary, driver: repos.driver });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as DentalGuide;
    const repos = await getRepositories();
    const controller = new GuideController(repos.guides);
    const saved = await controller.saveGuide(session.userId, body);
    return NextResponse.json({ guide: saved, driver: repos.driver }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao salvar guia." },
      { status: 500 }
    );
  }
}
