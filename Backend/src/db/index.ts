import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

import { env } from "../config/env.js";
import * as schema from "./schema.js";

const client = postgres(env.DATABASE_URL, {
  max: 10,
});

export const db = drizzle(client, { schema });

export async function verifyDbConnection() {
  await client`select 1`;
  console.log("Database connection successful");
}
