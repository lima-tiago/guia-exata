import type {
  CreateLeadInput,
  CurrentWorkflow,
  Lead,
  LeadRole,
  MonthlyVolume,
} from "@/domain/entities/Lead";
import type { ILeadRepository } from "@/domain/repositories/ILeadRepository";
import { LeadScoringService } from "@/domain/services/LeadScoringService";

const VALID_ROLES = new Set<LeadRole>([
  "dentista_autonomo",
  "dono_clinica",
  "faturista",
  "recepcao_admin",
]);
const VALID_VOLUMES = new Set<MonthlyVolume>([
  "ate_20",
  "20_a_80",
  "80_a_250",
  "250_mais",
]);
const VALID_WORKFLOWS = new Set<CurrentWorkflow>([
  "manual_portal",
  "sistema_tiss_antigo",
  "faturista_terceirizado",
  "erp_completo",
]);

export class LeadController {
  private readonly scoring = new LeadScoringService();

  constructor(private readonly leadRepo: ILeadRepository) {}

  async submitLead(raw: Partial<CreateLeadInput>): Promise<
    | { ok: true; lead: Lead }
    | { ok: false; error: string }
  > {
    const name = String(raw.name ?? "").trim();
    const whatsapp = String(raw.whatsapp ?? "").trim();
    const insurers = String(raw.insurers ?? "").trim();
    const biggestPain = String(raw.biggestPain ?? "").trim().slice(0, 400);

    if (name.length < 3) {
      return { ok: false, error: "Informe seu nome completo." };
    }
    if (whatsapp.replace(/\D+/g, "").length < 10) {
      return { ok: false, error: "Informe um WhatsApp válido com DDD." };
    }
    if (!raw.role || !VALID_ROLES.has(raw.role)) {
      return { ok: false, error: "Selecione seu perfil na clínica." };
    }
    if (!raw.monthlyVolume || !VALID_VOLUMES.has(raw.monthlyVolume)) {
      return { ok: false, error: "Selecione o volume mensal de guias." };
    }
    if (!insurers) {
      return { ok: false, error: "Informe os principais convênios atendidos." };
    }
    if (!raw.currentWorkflow || !VALID_WORKFLOWS.has(raw.currentWorkflow)) {
      return { ok: false, error: "Selecione como fatura convênios hoje." };
    }

    const input: CreateLeadInput = {
      name,
      whatsapp,
      role: raw.role,
      monthlyVolume: raw.monthlyVolume,
      insurers,
      currentWorkflow: raw.currentWorkflow,
      biggestPain,
    };

    const { score, priority, reasons } = this.scoring.score(input);
    const lead: Lead = {
      id: crypto.randomUUID(),
      ...input,
      biggestPain,
      score,
      priority,
      reasons,
      createdAt: new Date().toISOString(),
    };

    const saved = await this.leadRepo.create(lead);
    return { ok: true, lead: saved };
  }

  async listLeads(): Promise<Lead[]> {
    return this.leadRepo.findAll();
  }
}
