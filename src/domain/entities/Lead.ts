export type LeadRole =
  | "dentista_autonomo"
  | "dono_clinica"
  | "faturista"
  | "recepcao_admin";

export type MonthlyVolume = "ate_20" | "20_a_80" | "80_a_250" | "250_mais";

export type CurrentWorkflow =
  | "manual_portal"
  | "sistema_tiss_antigo"
  | "faturista_terceirizado"
  | "erp_completo";

export type LeadPriority = "alta" | "media" | "baixa";

export interface Lead {
  id: string;
  name: string;
  whatsapp: string;
  role: LeadRole;
  monthlyVolume: MonthlyVolume;
  insurers: string;
  currentWorkflow: CurrentWorkflow;
  biggestPain: string;
  score: number;
  priority: LeadPriority;
  reasons: string[];
  createdAt: string;
}

export interface CreateLeadInput {
  name: string;
  whatsapp: string;
  role: LeadRole;
  monthlyVolume: MonthlyVolume;
  insurers: string;
  currentWorkflow: CurrentWorkflow;
  biggestPain?: string;
}

export const LEAD_ROLE_LABELS: Record<LeadRole, string> = {
  dentista_autonomo: "Dentista Autônomo",
  dono_clinica: "Dono(a) de Clínica",
  faturista: "Faturista / Assessoria",
  recepcao_admin: "Recepção / Admin",
};

export const MONTHLY_VOLUME_LABELS: Record<MonthlyVolume, string> = {
  ate_20: "Até 20/mês",
  "20_a_80": "20 a 80/mês",
  "80_a_250": "80 a 250/mês",
  "250_mais": "250+/mês",
};

export const CURRENT_WORKFLOW_LABELS: Record<CurrentWorkflow, string> = {
  manual_portal: "Digito manual no portal",
  sistema_tiss_antigo: "Sistema TISS antigo",
  faturista_terceirizado: "Faturista terceirizado",
  erp_completo: "ERP completo",
};
