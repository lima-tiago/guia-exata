import { Pool } from "pg";

/**
 * PostgreSQL execution contract (compatible with `pg` Pool, Neon, Supabase or Cloudflare Hyperdrive).
 * Swap D1 -> Postgres by setting DB_PROVIDER=postgres and providing DATABASE_URL (or POSTGRES_URL).
 */
export interface IPostgresExecutor {
  query<T = Record<string, unknown>>(
    sql: string,
    params?: readonly unknown[]
  ): Promise<{ rows: T[] }>;
  transaction?<R>(fn: (tx: IPostgresExecutor) => Promise<R>): Promise<R>;
}

export class UnconfiguredPostgresExecutor implements IPostgresExecutor {
  async query<T = Record<string, unknown>>(): Promise<{ rows: T[] }> {
    throw new Error(
      "PostgreSQL adapter selected (DB_PROVIDER=postgres), but DATABASE_URL/POSTGRES_URL is not configured."
    );
  }
}

export function getPostgresConnectionString(): string | null {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || null;
}

const g = globalThis as typeof globalThis & { __guiaExataPgPool?: Pool };

function getOrCreatePool(connectionString: string): Pool {
  if (!g.__guiaExataPgPool) {
    const isLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");
    g.__guiaExataPgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return g.__guiaExataPgPool;
}

export class PgPoolExecutor implements IPostgresExecutor {
  constructor(private readonly pool: Pool) {}

  async query<T = Record<string, unknown>>(
    sql: string,
    params?: readonly unknown[]
  ): Promise<{ rows: T[] }> {
    const res = await this.pool.query(sql, params ? [...params] : undefined);
    return { rows: res.rows as T[] };
  }

  async transaction<R>(fn: (tx: IPostgresExecutor) => Promise<R>): Promise<R> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const txExecutor: IPostgresExecutor = {
        async query<T = Record<string, unknown>>(
          sql: string,
          params?: readonly unknown[]
        ): Promise<{ rows: T[] }> {
          const res = await client.query(sql, params ? [...params] : undefined);
          return { rows: res.rows as T[] };
        },
      };
      const result = await fn(txExecutor);
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}

export function getPostgresExecutor(): IPostgresExecutor {
  const connectionString = getPostgresConnectionString();
  if (!connectionString) {
    return new UnconfiguredPostgresExecutor();
  }
  return new PgPoolExecutor(getOrCreatePool(connectionString));
}
