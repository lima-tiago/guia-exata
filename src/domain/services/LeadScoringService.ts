import type { CreateLeadInput, LeadPriority } from "@/domain/entities/Lead";

export interface LeadScoreResult {
  score: number;
  priority: LeadPriority;
  reasons: string[];
}

export class LeadScoringService {
  score(input: CreateLeadInput): LeadScoreResult {
    let score = 0;
    const reasons: string[] = [];

    // Role weight
    switch (input.role) {
      case "faturista":
        score += 35;
        reasons.push("Perfil Faturista / Assessoria (potencial B2B2C multi-CPF)");
        break;
      case "dono_clinica":
        score += 30;
        reasons.push("Decisor direto (Dono(a) de Clínica)");
        break;
      case "dentista_autonomo":
        score += 20;
        reasons.push("Dentista autônomo");
        break;
      case "recepcao_admin":
        score += 10;
        reasons.push("Perfil operacional (recepção/admin)");
        break;
    }

    // Monthly volume weight
    switch (input.monthlyVolume) {
      case "250_mais":
        score += 35;
        reasons.push("Volume alto (250+ guias/mês)");
        break;
      case "80_a_250":
        score += 28;
        reasons.push("Volume recorrente (80–250 guias/mês)");
        break;
      case "20_a_80":
        score += 18;
        reasons.push("Volume intermediário (20–80 guias/mês)");
        break;
      case "ate_20":
        score += 8;
        reasons.push("Volume baixo (até 20 guias/mês)");
        break;
    }

    // Current workflow pain weight
    switch (input.currentWorkflow) {
      case "manual_portal":
        score += 25;
        reasons.push("Dor máxima: digitação manual no portal");
        break;
      case "sistema_tiss_antigo":
        score += 22;
        reasons.push("Usa sistema TISS antigo (alta propensão de migração)");
        break;
      case "faturista_terceirizado":
        score += 12;
        reasons.push("Terceiriza faturamento hoje");
        break;
      case "erp_completo":
        score += 10;
        reasons.push("Já usa ERP completo");
        break;
    }

    // Bonus: mentions Saúde CAIXA (MVP focus)
    if (/caixa/i.test(input.insurers)) {
      score += 10;
      reasons.push("Atende Saúde CAIXA (operadora foco do MVP)");
    }

    const capped = Math.min(100, score);
    const priority: LeadPriority =
      capped >= 70 ? "alta" : capped >= 45 ? "media" : "baixa";

    return { score: capped, priority, reasons };
  }
}
