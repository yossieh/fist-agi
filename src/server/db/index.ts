import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env, requireEnv } from "@/server/env";
import * as schema from "./schema";

let database: ReturnType<typeof drizzle<typeof schema>> | undefined;

export function getDb() {
  if (!database) {
    const { DATABASE_URL } = requireEnv("DATABASE_URL");
    const client = postgres(DATABASE_URL, { max: env.NODE_ENV === "production" ? 10 : 1, prepare: false });
    database = drizzle(client, { schema });
  }
  return database;
}

export function isDatabaseConfigured() { return Boolean(env.DATABASE_URL); }
