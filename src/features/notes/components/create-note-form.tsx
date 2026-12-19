"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createNoteAction } from "@/features/notes/actions";
import { createNoteSchema } from "@/features/notes/schemas";
import type { CreateNoteInput } from "@/features/notes/schemas";

export default function CreateNoteForm() {
  const form = useForm<CreateNoteInput>({
    resolver: zodResolver(createNoteSchema),
    defaultValues: { content: "" },
  });
  const [isPending, startTransition] = useTransition();

  function handleSubmit(values: CreateNoteInput) {
    startTransition(async () => {
      const result = await createNoteAction(values);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      form.reset();
    });
  }

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex items-start gap-2">
      <Controller
        name="content"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="flex-1">
            <FieldLabel htmlFor="note-content" className="sr-only">
              Note
            </FieldLabel>
            <Input
              {...field}
              id="note-content"
              placeholder="Write a note…"
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Button type="submit" disabled={isPending}>
        Add
      </Button>
    </form>
  );
}
