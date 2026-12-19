import { APIError } from "better-auth/api";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";

import { AppError } from "@/lib/errors";

export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; error: string };

// Runs a server action's body and turns expected failures into a typed result.
// redirect() and notFound() work by throwing, so they are rethrown first;
// validation and AppError messages reach the user; anything else is logged and
// replaced with a generic message so internals never leak to the client.
export async function runAction<T>(body: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await body() };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof z.ZodError) {
      return { ok: false, error: error.issues[0]?.message ?? "Invalid input." };
    }
    if (error instanceof AppError || error instanceof APIError) {
      return { ok: false, error: error.message };
    }
    console.error(error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
