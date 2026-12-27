import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { docFromText, type NotesDoc } from "@/components/NotesEditor";
import {
  apiErrorMessage,
  useContent,
  useCreateItem,
  useUpdateItem,
} from "@/hooks/useContent";
import { useLinkDetails } from "@/hooks/useLinkDetails";
import type { Enrichment } from "@/lib/enrich-link";
import {
  detectItemType,
  getHostname,
  getLinkProblem,
  normalizeUrl,
  topTags,
} from "@/lib/item-meta";
import type { Item } from "@/types/content-type";
import { MAX_TAGS, cleanTag, combineTags, sameTag } from "./tags";

const LOOKUP_DELAY_MS = 800;

export type FormMode = "link" | "note";

export type FormProps = {
  item?: Item | null;
  defaultSpaceId?: string | null;
  initialText?: string;
  onOpenItem?: (item: Item) => void;
};

function initialNote(item?: Item | null, text = ""): NotesDoc {
  if (item?.type === "NOTE") {
    const hasDoc = !!item.content && Object.keys(item.content).length > 0;
    return {
      json: hasDoc ? item.content! : docFromText(item.text ?? ""),
      text: item.text ?? "",
    };
  }
  return { json: docFromText(text), text };
}

export function useItemForm({
  item,
  defaultSpaceId,
  initialText,
  onOpenItem,
  onClose,
}: FormProps & { onClose: () => void }) {
  const { data: items } = useContent();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const { status, data, error, read, reset } = useLinkDetails();

  const [mode, setMode] = useState<FormMode>(
    item?.type === "NOTE" || initialText ? "note" : "link",
  );
  const [url, setUrl] = useState(item?.url ?? "");
  const [editingLink, setEditingLink] = useState(!item);
  const [titleEdit, setTitleEdit] = useState<string | null>(null);
  const [summaryEdit, setSummaryEdit] = useState<string | null>(null);
  const [ownTags, setOwnTags] = useState(
    () => item?.tags.map((entry) => entry.tag.name) ?? [],
  );
  const [removedTags, setRemovedTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [tagsTouched, setTagsTouched] = useState(false);
  const [spaceIds, setSpaceIds] = useState(
    () =>
      item?.spaces.map((space) => space.spaceId) ??
      (defaultSpaceId ? [defaultSpaceId] : []),
  );
  const [spacesTouched, setSpacesTouched] = useState(false);
  const [note, setNote] = useState(() => initialNote(item, initialText));
  const [noteTouched, setNoteTouched] = useState(false);

  const [attempted, setAttempted] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [phase, setPhase] = useState<"idle" | "waiting" | "saving">("idle");
  const attempt = useRef(0);
  const saveButton = useRef<HTMLButtonElement>(null);
  const focusSave = useRef(false);

  const link = getLinkProblem(url) ? null : normalizeUrl(url);
  const type = item?.type ?? (link ? detectItemType(link) : "ARTICLE");
  const duplicate = useMemo(
    () =>
      item || !link
        ? undefined
        : items?.find((entry) => normalizeUrl(entry.url ?? "") === link),
    [item, items, link],
  );
  const knownTags = useMemo(() => topTags(items ?? [], Infinity), [items]);

  const titleFrom = (found: Enrichment) =>
    titleEdit ??
    item?.title ??
    (found.title || found.siteName || getHostname(link) || "").slice(0, 200);
  const summaryFrom = (found: Enrichment) =>
    summaryEdit ?? item?.summary ?? (found.summary ?? "").slice(0, 255);
  const tagsFrom = (found: Enrichment) =>
    combineTags(
      mode === "link"
        ? found.tags.filter((tag) => !removedTags.some((t) => sameTag(t, tag)))
        : [],
      ownTags,
    );

  const title = titleFrom(data);
  const tags = tagsFrom(data);

  const isLookupDue = !item && mode === "link" && editingLink && !duplicate;
  useEffect(() => {
    if (!isLookupDue || !link) return;
    const timer = setTimeout(() => read(link), LOOKUP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isLookupDue, link, read]);

  useEffect(() => {
    if (editingLink || !focusSave.current) return;
    focusSave.current = false;
    saveButton.current?.focus();
  }, [editingLink]);

  const changeUrl = (value: string) => {
    if (normalizeUrl(value) !== normalizeUrl(url)) {
      reset();
      setRemovedTags([]);
    }
    setUrl(value);
  };

  const commitUrl = (value: string, moveFocus: boolean) => {
    changeUrl(value.trim());
    const target = normalizeUrl(value);
    if (!target || getLinkProblem(value)) return;
    setEditingLink(false);
    if (!items?.some((entry) => normalizeUrl(entry.url ?? "") === target)) {
      read(target);
    }
    focusSave.current = moveFocus;
  };

  const saveTextAsNote = (text: string) => {
    const added = docFromText(text);
    const hasNote = !!note.text.trim();
    setNote({
      json: hasNote
        ? {
            ...note.json,
            content: [
              ...(note.json.content as unknown[]),
              ...(added.content as unknown[]),
            ],
          }
        : added,
      text: hasNote ? `${note.text}\n\n${text}` : text,
    });
    changeUrl("");
    setAttempted(false);
    setMode("note");
  };

  const addTag = (raw: string) => {
    setTagDraft("");
    const tag = cleanTag(raw);
    if (!tag || tags.length >= MAX_TAGS) return;
    if (tags.some((existing) => sameTag(existing, tag))) return;
    setOwnTags([...ownTags, tag]);
    setTagsTouched(true);
  };

  const removeTag = (tag: string) => {
    setOwnTags(ownTags.filter((existing) => !sameTag(existing, tag)));
    setRemovedTags([...removedTags, tag]);
    setTagsTouched(true);
  };

  const problem = (() => {
    if (mode === "note") {
      return note.text.trim() ? null : "Write something first";
    }
    if (item) return title.trim() ? null : "Add a title";
    if (!url.trim()) return "Paste a link first";
    if (!link) return "Check the link";
    if (duplicate) return "This link is already in your library";
    return title.trim() ? null : "Add a title";
  })();

  const save = async () => {
    if (phase !== "idle") return;
    setConfirming(false);
    setAttempted(true);
    if (problem) return;

    const current = ++attempt.current;
    let found = data;
    if (
      mode === "link" &&
      !item &&
      (status === "idle" || status === "reading")
    ) {
      setPhase("waiting");
      const result = await read(link!);
      if (attempt.current !== current) return;
      if (!result) {
        setPhase("idle");
        return;
      }
      found = result.data;
    }
    setPhase("saving");

    const draft = cleanTag(tagDraft);
    const allTags = tagsFrom(found);
    if (
      draft &&
      allTags.length < MAX_TAGS &&
      !allTags.some((tag) => sameTag(tag, draft))
    ) {
      allTags.push(draft);
    }
    const summary = summaryFrom(found).trim();
    const noteTitle =
      (titleEdit ?? item?.title ?? "").trim() ||
      note.text.trim().split("\n")[0].slice(0, 200).trim();
    const base = {
      title: mode === "note" ? noteTitle : titleFrom(found).trim(),
      tags: allTags,
      spaceIds,
    };

    try {
      if (item) {
        await updateItem.mutateAsync({
          id: item.id,
          ...base,
          ...(mode === "note"
            ? { content: note.json, text: note.text }
            : { summary: summary || null }),
        });
        toast.success("Changes saved");
      } else {
        const metadata = {
          ...(found.image ? { image: found.image } : {}),
          ...(found.siteName ? { siteName: found.siteName.slice(0, 100) } : {}),
        };
        const created = await createItem.mutateAsync(
          mode === "note"
            ? { ...base, type: "NOTE", content: note.json, text: note.text }
            : {
                ...base,
                type,
                url: link!,
                ...(summary ? { summary } : {}),
                ...(Object.keys(metadata).length > 0 ? { metadata } : {}),
              },
        );
        toast.success("Saved to your brain", {
          action: onOpenItem && {
            label: "View",
            onClick: () => onOpenItem(created),
          },
        });
      }
      onClose();
    } catch (cause) {
      setPhase("idle");
      toast.error(
        apiErrorMessage(
          cause,
          item ? "Failed to save changes" : "Failed to save item",
        ),
      );
    }
  };

  const hasEdits =
    (titleEdit !== null && titleEdit !== (item?.title ?? "")) ||
    (summaryEdit !== null && summaryEdit !== (item?.summary ?? "")) ||
    tagsTouched ||
    !!tagDraft.trim() ||
    (item
      ? noteTouched || spacesTouched
      : !!note.text.trim() || (!!url.trim() && !duplicate));

  const requestClose = () => {
    if (phase === "saving") return;
    if (phase === "waiting") {
      attempt.current++;
      setPhase("idle");
    }
    if (hasEdits) setConfirming(true);
    else onClose();
  };

  return {
    mode,
    switchMode: (next: FormMode) => {
      setMode(next);
      setAttempted(false);
    },

    url,
    link,
    type,
    duplicate,
    editingLink,
    editLink: () => setEditingLink(true),
    changeUrl,
    commitUrl,
    saveTextAsNote,

    status,
    lookupError: error,
    retryLookup: () => {
      if (link) read(link, true);
    },
    image: item ? (item.metadata?.image ?? null) : data.image,
    siteName: item ? (item.metadata?.siteName ?? null) : data.siteName,

    title,
    changeTitle: setTitleEdit,
    summary: summaryFrom(data),
    changeSummary: setSummaryEdit,

    noteTitle: titleEdit ?? item?.title ?? "",
    note,
    changeNote: (next: NotesDoc) => {
      setNote(next);
      setNoteTouched(true);
    },

    tags,
    tagDraft,
    changeTagDraft: setTagDraft,
    addTag,
    removeTag,
    knownTags,

    spaceIds,
    changeSpaces: (next: string[]) => {
      setSpaceIds(next);
      setSpacesTouched(true);
    },

    busy: phase !== "idle",
    problem: attempted ? problem : null,
    showFooter:
      !!item || mode === "note" || !!url.trim() || attempted || confirming,
    confirming,
    keepEditing: () => setConfirming(false),
    saveButton,
    save,
    requestClose,
  };
}
