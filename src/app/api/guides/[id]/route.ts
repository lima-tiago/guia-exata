import { NextResponse } from "next/server";
import { GuideController } from "@/controllers/GuideController";
import type { DentalGuide } from "@/domain/entities/DentalGuide";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { id } = await context.params;
  const repos = await getRepositories();
  const controller = new GuideController(repos.guides);
  const guide = await controller.getGuide(id, session.userId);
  if (!guide) {
    return NextResponse.json({ error: "Guia não encontrada." }, { status: 404 });
  }
  return NextResponse.json({ guide });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await request.json()) as DentalGuide;
  const repos = await getRepositories();
  const controller = new GuideController(repos.guides);
  const guide = await controller.saveGuide(session.userId, { ...body, id });
  return NextResponse.json({ guide });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { id } = await context.params;
  const repos = await getRepositories();
  const controller = new GuideController(repos.guides);
  const ok = await controller.deleteGuide(id, session.userId);
  return NextResponse.json({ ok });
}
