"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export const NoteViewer = ({
  content,
  fallbackText,
}: {
  content: Record<string, unknown> | null;
  fallbackText?: string | null;
}) => {
  const hasDoc = !!content && Object.keys(content).length > 0;

  const editor = useEditor({
    extensions: [StarterKit],
    content: hasDoc ? content : undefined,
    editable: false,
    immediatelyRender: false,
  });

  if (!hasDoc) {
    return (
      <p className="whitespace-pre-line text-xs leading-relaxed">
        {fallbackText}
      </p>
    );
  }

  return (
    <div className="note-editor note-viewer">
      <EditorContent editor={editor} />
    </div>
  );
};
