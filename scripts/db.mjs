#!/usr/bin/env node
// Usage:
//   node scripts/db.mjs migrate   → applies db/migrations/*.sql that have not run yet
//   node scripts/db.mjs seed      → runs db/seed.sql
//   node scripts/db.mjs mock      → runs db/mock.sql (fake courses for development)
//   node scripts/db.mjs mock-reviews → runs db/mock-reviews.sql (sample reviews for every course)
//
// Reads DATABASE_URL from the environment, or from .env.local / .env.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

for (const file of [".env.local", ".env"]) {
  const path = join(root, file);
  if (existsSync(path)) process.loadEnvFile(path);
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Add it to .env.local.");
  process.exit(1);
}

const command = process.argv[2];
const client = new pg.Client({ connectionString });
await client.connect();

try {
  if (command === "migrate") {
    await client.query(`
      create table if not exists schema_migrations (
        name text primary key,
        applied_at timestamptz not null default now()
      )`);
    const { rows } = await client.query("select name from schema_migrations");
    const applied = new Set(rows.map((r) => r.name));
    const dir = join(root, "db", "migrations");
    const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
    let count = 0;
    for (const file of files) {
      if (applied.has(file)) continue;
      console.log(`Applying ${file}…`);
      await client.query("begin");
      try {
        await client.query(readFileSync(join(dir, file), "utf8"));
        await client.query("insert into schema_migrations (name) values ($1)", [file]);
        await client.query("commit");
        count++;
      } catch (err) {
        await client.query("rollback");
        throw err;
      }
    }
    console.log(count ? `Applied ${count} migration(s).` : "Database is up to date.");
  } else if (command === "seed") {
    await client.query(readFileSync(join(root, "db", "seed.sql"), "utf8"));
    console.log("Seed data inserted.");
  } else if (command === "mock" || command === "mock-reviews") {
    const file = command === "mock" ? "mock.sql" : "mock-reviews.sql";
    await client.query("begin");
    try {
      await client.query(readFileSync(join(root, "db", file), "utf8"));
      await client.query("commit");
    } catch (err) {
      await client.query("rollback");
      throw err;
    }
    console.log(command === "mock" ? "Mock data inserted." : "Sample reviews inserted.");
  } else {
    console.error("Usage: node scripts/db.mjs <migrate|seed|mock|mock-reviews>");
    process.exitCode = 1;
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
