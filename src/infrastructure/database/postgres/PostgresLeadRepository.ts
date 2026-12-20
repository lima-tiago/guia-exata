import type { Lead } from "@/domain/entities/Lead";
import type { ILeadRepository } from "@/domain/repositories/ILeadRepository";
import type { IPostgresExecutor } from "@/infrastructure/database/postgres/PostgresClient";

interface PgLeadRow {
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
  reasons_json: string[] | string;
  created_at: Date | string;
}

export class PostgresLeadRepository implements ILeadRepository {
  constructor(private readonly pg: IPostgresExecutor) {}

  async create(lead: Lead): Promise<Lead> {
    await this.pg.query(
      `INSERT INTO leads (
        id, name, whatsapp, role, monthly_volume, insurers, current_workflow,
        biggest_pain, score, priority, reasons_json, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12)`,
      [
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
        lead.createdAt,
      ]
    );
    return lead;
  }

  async findAll(): Promise<Lead[]> {
    const { rows } = await this.pg.query<PgLeadRow>(
      `SELECT * FROM leads ORDER BY score DESC, created_at DESC LIMIT 200`
    );
    return rows.map((row) => ({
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
      reasons: Array.isArray(row.reasons_json)
        ? row.reasons_json
        : JSON.parse(row.reasons_json || "[]"),
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
    }));
  }
}
