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

export function docFromText(text: string): NotesDoc["json"] {
  return {
    type: "doc",
    content: text
      .trim()
      .split(/(?:\r?\n){1,2}/)
      .map((line) => ({
        type: "paragraph",
        ...(line ? { content: [{ type: "text", text: line }] } : {}),
      })),
  };
}

export const NotesEditor = ({
  content,
  onChange,
}: {
  content: NotesDoc["json"];
  onChange: (doc: NotesDoc) => void;
}) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    autofocus: "end",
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
    return <div className="h-52" />;
  }

  const { doc } = editor.state;
  const isBlank =
    doc.childCount === 1 &&
    doc.firstChild?.type.name === "paragraph" &&
    doc.firstChild.content.size === 0;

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
    <div className="note-editor" data-blank={isBlank}>
      <EditorContent editor={editor} className="max-h-64 overflow-y-auto" />
      <div className="flex items-center gap-0.5 px-1.5 pb-1.5">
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
    </div>
  );
};
