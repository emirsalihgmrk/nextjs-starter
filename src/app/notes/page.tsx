import { Suspense } from "react";

import CreateNoteForm from "@/features/notes/components/create-note-form";
import NoteList, { NoteListFallback } from "@/features/notes/components/note-list";

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Notes</h1>
      <CreateNoteForm />
      <Suspense fallback={<NoteListFallback />}>
        <NoteList />
      </Suspense>
    </main>
  );
}
