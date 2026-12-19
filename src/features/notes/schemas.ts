import { z } from "zod";

export const NOTE_MAX_LENGTH = 500;

export const createNoteSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Write something first.")
    .max(NOTE_MAX_LENGTH, `Keep it under ${NOTE_MAX_LENGTH} characters.`),
});

export const noteIdSchema = z.uuid("Note not found.");

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
