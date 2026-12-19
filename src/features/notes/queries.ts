import "server-only";

import { desc, eq } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { notesTable } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/queries";

export interface Note {
  id: string;
  content: string;
  createdAt: Date;
}

// The signed-in user's notes, newest first. Guests get an empty list.
export const getNotes = cache(async (): Promise<Note[]> => {
  const user = await getCurrentUser();
  if (!user) return [];

  return db
    .select({ id: notesTable.id, content: notesTable.content, createdAt: notesTable.createdAt })
    .from(notesTable)
    .where(eq(notesTable.userId, user.id))
    .orderBy(desc(notesTable.createdAt));
});
