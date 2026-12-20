import type { User } from "@/domain/entities/User";
import type { IUserRepository } from "@/domain/repositories/IUserRepository";
import type { D1DatabaseLike } from "@/infrastructure/database/d1/D1Client";

interface UserRow {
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
  created_at: string;
}

function mapUser(row: UserRow): User {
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
    createdAt: row.created_at,
  };
}

export class D1UserRepository implements IUserRepository {
  constructor(private readonly db: D1DatabaseLike) {}

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.db
      .prepare("SELECT * FROM users WHERE lower(email) = lower(?) LIMIT 1")
      .bind(email.trim())
      .first<UserRow>();
    return row ? mapUser(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.db
      .prepare("SELECT * FROM users WHERE id = ? LIMIT 1")
      .bind(id)
      .first<UserRow>();
    return row ? mapUser(row) : null;
  }
}
