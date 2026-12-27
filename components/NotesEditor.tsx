import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Quote,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NotesDoc = { json: Record<string, unknown>; text: string };

export const NotesEditor = ({
  onChange,
  initialContent,
  initialText,
}: {
  onChange: (doc: NotesDoc) => void;
  initialContent?: Record<string, unknown> | null;
  initialText?: string | null;
}) => {
  const hasDoc = !!initialContent && Object.keys(initialContent).length > 0;
  const editor = useEditor({
    extensions: [StarterKit],
    content: hasDoc ? initialContent : initialText || undefined,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": "Note content",
        "data-placeholder": "Write your note...",
      },
    },
    onUpdate: ({ editor }) => {
      onChange({
        json: editor.getJSON() as Record<string, unknown>,
        text: editor.getText(),
      });
    },
  });

  if (!editor) {
    return (
      <div className="h-52 rounded-lg border border-input bg-background" />
    );
  }

  const tools: {
    icon: LucideIcon;
    label: string;
    active: boolean;
    run: () => void;
  }[] = [
    {
      icon: Bold,
      label: "Bold",
      active: editor.isActive("bold"),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      icon: Italic,
      label: "Italic",
      active: editor.isActive("italic"),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      icon: Heading2,
      label: "Heading",
      active: editor.isActive("heading", { level: 2 }),
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      icon: List,
      label: "Bullet list",
      active: editor.isActive("bulletList"),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      icon: ListOrdered,
      label: "Numbered list",
      active: editor.isActive("orderedList"),
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      icon: Quote,
      label: "Quote",
      active: editor.isActive("blockquote"),
      run: () => editor.chain().focus().toggleBlockquote().run(),
    },
  ];

  return (
    <div className="note-editor overflow-hidden rounded-lg border border-input bg-background transition-colors focus-within:border-primary/60">
      <div className="flex items-center gap-0.5 border-b bg-muted/30 px-1.5 py-1">
        {tools.map(({ icon: Icon, label, active, run }) => (
          <button
            key={label}
            type="button"
            onClick={run}
            aria-label={label}
            aria-pressed={active}
            title={label}
            className={cn(
              "flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              active && "bg-muted text-foreground",
            )}
          >
            <Icon className="size-3.5" />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} className="max-h-64 overflow-y-auto" />
    </div>
  );
};
