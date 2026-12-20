import { NextResponse } from "next/server";
import { LeadController } from "@/controllers/LeadController";
import type { CreateLeadInput } from "@/domain/entities/Lead";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateLeadInput>;
    const repos = await getRepositories();
    const controller = new LeadController(repos.leads);
    const result = await controller.submitLead(body);

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        lead: result.lead,
        driver: repos.driver,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao salvar solicitação." },
      { status: 500 }
    );
  }
}

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const repos = await getRepositories();
  const controller = new LeadController(repos.leads);
  const leads = await controller.listLeads();
  return NextResponse.json({ leads, driver: repos.driver });
}
