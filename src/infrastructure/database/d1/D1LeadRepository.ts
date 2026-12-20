import type { Lead } from "@/domain/entities/Lead";
import type { ILeadRepository } from "@/domain/repositories/ILeadRepository";
import type { D1DatabaseLike } from "@/infrastructure/database/d1/D1Client";

interface LeadRow {
  id: string;
  name: string;
  whatsapp: string;
  role: Lead["role"];
  monthly_volume: Lead["monthlyVolume"];
  insurers: string;
  current_workflow: Lead["currentWorkflow"];
  biggest_pain: string;
  score: number;
  priority: Lead["priority"];
  reasons_json: string;
  created_at: string;
}

export class D1LeadRepository implements ILeadRepository {
  constructor(private readonly db: D1DatabaseLike) {}

  async create(lead: Lead): Promise<Lead> {
    await this.db
      .prepare(
        `INSERT INTO leads (
          id, name, whatsapp, role, monthly_volume, insurers, current_workflow,
          biggest_pain, score, priority, reasons_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        lead.id,
        lead.name,
        lead.whatsapp,
        lead.role,
        lead.monthlyVolume,
        lead.insurers,
        lead.currentWorkflow,
        lead.biggestPain,
        lead.score,
        lead.priority,
        JSON.stringify(lead.reasons),
        lead.createdAt
      )
      .run();

    return lead;
  }

  async findAll(): Promise<Lead[]> {
    const { results } = await this.db
      .prepare(
        `SELECT * FROM leads ORDER BY score DESC, created_at DESC LIMIT 200`
      )
      .all<LeadRow>();

    return results.map((row) => ({
      id: row.id,
      name: row.name,
      whatsapp: row.whatsapp,
      role: row.role,
      monthlyVolume: row.monthly_volume,
      insurers: row.insurers,
      currentWorkflow: row.current_workflow,
      biggestPain: row.biggest_pain,
      score: row.score,
      priority: row.priority,
      reasons: safeJsonArray(row.reasons_json),
      createdAt: row.created_at,
    }));
  }
}

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
