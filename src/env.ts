import "server-only";

import { z } from "zod";

// The only reader of process.env in src/. Validated once at startup, so a missing
// or malformed variable fails fast instead of deep inside a request.
const envSchema = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", z.treeifyError(parsed.error));
  throw new Error("Invalid environment variables, check your .env file.");
}

export const env = parsed.data;
