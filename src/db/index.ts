import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "@/db/schema";
import { env } from "@/env";

export const db = drizzle(env.DATABASE_URL, { schema, casing: "snake_case" });

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
