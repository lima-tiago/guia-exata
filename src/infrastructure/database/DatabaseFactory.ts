import type { IGuideRepository } from "@/domain/repositories/IGuideRepository";
import type { ILeadRepository } from "@/domain/repositories/ILeadRepository";
import type { IUserRepository } from "@/domain/repositories/IUserRepository";
import { getD1Database } from "@/infrastructure/database/d1/D1Client";
import { D1GuideRepository } from "@/infrastructure/database/d1/D1GuideRepository";
import { D1LeadRepository } from "@/infrastructure/database/d1/D1LeadRepository";
import { D1UserRepository } from "@/infrastructure/database/d1/D1UserRepository";
import {
  MemoryGuideRepository,
  MemoryLeadRepository,
  MemoryUserRepository,
} from "@/infrastructure/database/memory/MemoryRepositories";
import {
  getPostgresConnectionString,
  getPostgresExecutor,
} from "@/infrastructure/database/postgres/PostgresClient";
import { PostgresGuideRepository } from "@/infrastructure/database/postgres/PostgresGuideRepository";
import { PostgresLeadRepository } from "@/infrastructure/database/postgres/PostgresLeadRepository";
import { PostgresUserRepository } from "@/infrastructure/database/postgres/PostgresUserRepository";

export interface DatabaseRepositories {
  driver: "d1" | "postgres" | "memory";
  leads: ILeadRepository;
  users: IUserRepository;
  guides: IGuideRepository;
}

/**
 * Dependency Inversion factory:
 * - DB_PROVIDER=postgres: uses PostgreSQL repositories via pg Pool (Vercel / Neon / Hyperdrive)
 * - Default on Cloudflare Workers: Cloudflare D1 when DB binding is available
 * - Auto-fallback on Vercel / Node.js when DATABASE_URL/POSTGRES_URL is set (unless DB_PROVIDER=memory)
 * - Local fallback: in-memory repositories seeded with demo data
 */
export async function getRepositories(): Promise<DatabaseRepositories> {
  const provider = (process.env.DB_PROVIDER ?? "d1").toLowerCase();

  if (provider === "memory") {
    return {
      driver: "memory",
      leads: new MemoryLeadRepository(),
      users: new MemoryUserRepository(),
      guides: new MemoryGuideRepository(),
    };
  }

  if (provider === "postgres") {
    const pg = getPostgresExecutor();
    return {
      driver: "postgres",
      leads: new PostgresLeadRepository(pg),
      users: new PostgresUserRepository(pg),
      guides: new PostgresGuideRepository(pg),
    };
  }

  const d1 = await getD1Database();
  if (d1) {
    return {
      driver: "d1",
      leads: new D1LeadRepository(d1),
      users: new D1UserRepository(d1),
      guides: new D1GuideRepository(d1),
    };
  }

  if (getPostgresConnectionString()) {
    const pg = getPostgresExecutor();
    return {
      driver: "postgres",
      leads: new PostgresLeadRepository(pg),
      users: new PostgresUserRepository(pg),
      guides: new PostgresGuideRepository(pg),
    };
  }

  return {
    driver: "memory",
    leads: new MemoryLeadRepository(),
    users: new MemoryUserRepository(),
    guides: new MemoryGuideRepository(),
  };
}
