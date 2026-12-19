import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteNoteButton from "@/features/notes/components/delete-note-button";
import { getNotes } from "@/features/notes/queries";

const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export default async function NoteList() {
  const notes = await getNotes();

  if (notes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No notes yet. Write your first one above.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {notes.map((note) => (
        <li key={note.id}>
          <Card size="sm">
            <CardHeader>
              <CardTitle className="font-normal">{note.content}</CardTitle>
              <CardDescription>
                <time dateTime={note.createdAt.toISOString()}>
                  {DATE_FORMAT.format(note.createdAt)}
                </time>
              </CardDescription>
              <CardAction>
                <DeleteNoteButton noteId={note.id} />
              </CardAction>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export function NoteListFallback() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
    </div>
  );
}
