"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";

import { db } from "@/db";
import { notesTable } from "@/db/schema";
import { requireUser } from "@/features/auth/queries";
import { createNoteSchema, noteIdSchema } from "@/features/notes/schemas";
import type { CreateNoteInput } from "@/features/notes/schemas";
import { runAction } from "@/lib/action";
import type { ActionResult } from "@/lib/action";
import { AppError } from "@/lib/errors";

// Every export here is a public endpoint: it authenticates and validates its
// own input, whatever the calling component already checked.

export async function createNoteAction(input: CreateNoteInput): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const { content } = createNoteSchema.parse(input);

    await db.insert(notesTable).values({ userId: user.id, content });
    refresh();
  });
}

export async function deleteNoteAction(noteId: string): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const id = noteIdSchema.parse(noteId);

    // Scoped to the owner, so someone else's id deletes nothing.
    const deleted = await db
      .delete(notesTable)
      .where(and(eq(notesTable.id, id), eq(notesTable.userId, user.id)))
      .returning({ id: notesTable.id });
    if (deleted.length === 0) throw new AppError("Note not found.");
    refresh();
  });
}
