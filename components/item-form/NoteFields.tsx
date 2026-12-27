"use client";

import { NotesEditor, type NotesDoc } from "@/components/NotesEditor";
import { CharCount } from "./CharCount";

export const NoteFields = ({
  title,
  onTitleChange,
  note,
  onNoteChange,
}: {
  title: string;
  onTitleChange: (value: string) => void;
  note: NotesDoc;
  onNoteChange: (note: NotesDoc) => void;
}) => (
  <div className="overflow-hidden rounded-xl border border-input bg-background transition-colors focus-within:border-primary/60">
    <input
      value={title}
      onChange={(event) => onTitleChange(event.target.value)}
      maxLength={200}
      placeholder="Title (optional)"
      aria-label="Title"
      className="w-full bg-transparent px-3 pt-3 text-[13px] font-medium outline-none placeholder:text-muted-foreground"
    />
    <CharCount length={title.length} max={200} />
    <NotesEditor content={note.json} onChange={onNoteChange} />
  </div>
);
