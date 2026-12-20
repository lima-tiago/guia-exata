import type { User } from "@/domain/entities/User";
import type { IUserRepository } from "@/domain/repositories/IUserRepository";
import type { IPostgresExecutor } from "@/infrastructure/database/postgres/PostgresClient";

interface PgUserRow {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  cro: string;
  uf_ibge: string;
  cbos: string;
  clinic_name: string;
  clinic_code: string;
  clinic_cro: string;
  clinic_cnes: string;
  role: "dentist" | "admin";
  created_at: Date | string;
}

function mapPgUser(row: PgUserRow): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    name: row.name,
    cro: row.cro,
    ufIbge: row.uf_ibge,
    cbos: row.cbos,
    clinicName: row.clinic_name,
    clinicCode: row.clinic_code,
    clinicCro: row.clinic_cro,
    clinicCnes: row.clinic_cnes,
    role: row.role,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export class PostgresUserRepository implements IUserRepository {
  constructor(private readonly pg: IPostgresExecutor) {}

  async findByEmail(email: string): Promise<User | null> {
    const { rows } = await this.pg.query<PgUserRow>(
      "SELECT * FROM users WHERE lower(email) = lower($1) LIMIT 1",
      [email.trim()]
    );
    return rows[0] ? mapPgUser(rows[0]) : null;
  }

  async findById(id: string): Promise<User | null> {
    const { rows } = await this.pg.query<PgUserRow>(
      "SELECT * FROM users WHERE id = $1 LIMIT 1",
      [id]
    );
    return rows[0] ? mapPgUser(rows[0]) : null;
  }
}
