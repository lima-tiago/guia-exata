/**
 * PostgreSQL execution contract (compatible with `pg` Pool, Neon, Supabase or Cloudflare Hyperdrive).
 * Swap D1 -> Postgres by setting DB_PROVIDER=postgres and wiring your executor in DatabaseFactory.
 */
export interface IPostgresExecutor {
  query<T = Record<string, unknown>>(
    sql: string,
    params?: readonly unknown[]
  ): Promise<{ rows: T[] }>;
}

export class UnconfiguredPostgresExecutor implements IPostgresExecutor {
  async query<T = Record<string, unknown>>(): Promise<{ rows: T[] }> {
    throw new Error(
      "PostgreSQL adapter selected (DB_PROVIDER=postgres), but no driver executor is wired yet. Configure Cloudflare Hyperdrive or install `pg` and inject it into DatabaseFactory."
    );
  }
}
