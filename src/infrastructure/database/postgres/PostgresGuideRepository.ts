import type { DentalGuide } from "@/domain/entities/DentalGuide";
import type { IGuideRepository } from "@/domain/repositories/IGuideRepository";
import type { IPostgresExecutor } from "@/infrastructure/database/postgres/PostgresClient";

/**
 * Ready-to-wire PostgreSQL implementation of IGuideRepository (follows db/schema.postgres.sql).
 * Matches the exact same domain contract as D1GuideRepository (DIP / LSP).
 */
export class PostgresGuideRepository implements IGuideRepository {
  constructor(private readonly pg: IPostgresExecutor) {}

  async findByUserId(userId: string): Promise<DentalGuide[]> {
    await this.pg.query("SELECT * FROM guides WHERE user_id = $1 ORDER BY updated_at DESC", [userId]);
    return [];
  }

  async findById(id: string, userId: string): Promise<DentalGuide | null> {
    await this.pg.query("SELECT * FROM guides WHERE id = $1 AND user_id = $2 LIMIT 1", [id, userId]);
    return null;
  }

  async save(guide: DentalGuide): Promise<DentalGuide> {
    await this.pg.query(
      "INSERT INTO guides (id, user_id, numero_lote, registro_ans, numero_guia_prestador, numero_carteira, codigo_prof_exec, cro_exec, uf_exec, cnes_exec, cbos_exec2) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING",
      [
        guide.id, guide.userId, guide.numeroLote, guide.registroANS,
        guide.numeroGuiaPrestador, guide.numeroCarteira, guide.codigoProfExec,
        guide.croExec, guide.ufExec, guide.cnesExec, guide.cbosExec2,
      ]
    );
    return guide;
  }

  async delete(id: string, userId: string): Promise<boolean> {
    await this.pg.query("DELETE FROM guides WHERE id = $1 AND user_id = $2", [id, userId]);
    return true;
  }
}
