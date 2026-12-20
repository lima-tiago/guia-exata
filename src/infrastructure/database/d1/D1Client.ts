export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  batch(statements: D1PreparedStatementLike[]): Promise<unknown[]>;
}

export async function getD1Database(): Promise<D1DatabaseLike | null> {
  if (process.env.VERCEL) return null;
  const cfSymbol = Symbol.for("__cloudflare-context__");
  const ctx = (
    globalThis as Record<symbol, { env?: { DB?: D1DatabaseLike } } | undefined>
  )[cfSymbol];
  return ctx?.env?.DB ?? null;
}
