import "server-only";
import { connection } from "next/server";
import { Pool, types, type PoolClient, type QueryResultRow } from "pg";

// Return dates/timestamps as strings (like the rest of the app expects),
// and bigint counts as numbers.
types.setTypeParser(1082, (v) => v); // date → "YYYY-MM-DD"
types.setTypeParser(1114, (v) => new Date(`${v}Z`).toISOString()); // timestamp
types.setTypeParser(1184, (v) => new Date(v).toISOString()); // timestamptz
types.setTypeParser(20, (v) => Number.parseInt(v, 10)); // int8 / count(*)
types.setTypeParser(1700, (v) => Number.parseFloat(v)); // numeric (e.g. review ratings)

export const isDbConfigured = Boolean(process.env.DATABASE_URL);

/**
 * True when a database is configured. Always resolves at request time, so pages that
 * skip queries when there is no database are still never prerendered at build time.
 */
export async function dbReady() {
  await connection();
  return isDbConfigured;
}

const globalForDb = globalThis as unknown as { pgPool?: Pool };

function pool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }
  // Reuse one pool across hot reloads in development.
  globalForDb.pgPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: Number(process.env.DATABASE_POOL_SIZE) || 10,
  });
  return globalForDb.pgPool;
}

/** Run a parameterised query and return all rows. */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  // Database data is always read at request time, never baked in at build time.
  await connection();
  const result = await pool().query<T>(text, params);
  return result.rows;
}

/** Run a query and return the first row, or null. */
export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

/** Run several queries in one transaction. */
export async function transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  await connection();
  const client = await pool().connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
}

/** Postgres error code, e.g. "23505" for unique violations. */
export function pgErrorCode(err: unknown): string | undefined {
  return typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : undefined;
}
