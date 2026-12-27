"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormFooter } from "./FormFooter";
import { FormHeader } from "./FormHeader";
import {
  LinkCard,
  LinkInput,
  LinkLine,
  LinkSkeleton,
  Notice,
} from "./LinkFields";
import { NoteFields } from "./NoteFields";
import { TagInput } from "./TagInput";
import { useItemForm, type FormProps } from "./useItemForm";

type FormHandle = { requestClose: () => void; save: () => void };

const ItemForm = ({
  ref,
  ...props
}: FormProps & { onClose: () => void; ref: Ref<FormHandle> }) => {
  const { item, onOpenItem, onClose } = props;
  const { saveButton, ...form } = useItemForm(props);
  const { duplicate, requestClose, save } = form;

  useImperativeHandle(ref, () => ({ requestClose, save }));

  const showDetails =
    !!item || form.status === "ready" || form.status === "failed";
  const showTags = form.mode === "note" || (showDetails && !duplicate);

  return (
    <>
      <DialogTitle className="sr-only">
        {item ? "Edit item" : "Add to your brain"}
      </DialogTitle>
      <DialogDescription className="sr-only">
        {item ? "Update this item." : "Save a link or write a note."}
      </DialogDescription>

      <FormHeader
        editingType={item?.type}
        mode={form.mode}
        onModeChange={form.switchMode}
        disabled={form.busy}
      />

      <div
        inert={form.busy}
        onPointerDown={form.keepEditing}
        onInput={form.keepEditing}
        className="space-y-3 overflow-y-auto px-5 py-4"
      >
        {form.mode === "note" ? (
          <NoteFields
            title={form.noteTitle}
            onTitleChange={form.changeTitle}
            note={form.note}
            onNoteChange={form.changeNote}
          />
        ) : (
          <>
            {form.editingLink ? (
              <LinkInput
                value={form.url}
                onChange={form.changeUrl}
                onCommit={form.commitUrl}
                onUseAsNote={form.saveTextAsNote}
              />
            ) : (
              <LinkLine
                url={form.url}
                type={form.type}
                onChangeLink={item ? undefined : form.editLink}
              />
            )}

            {duplicate && (
              <Notice
                action="Open it"
                onAction={() => {
                  onClose();
                  onOpenItem?.(duplicate);
                }}
              >
                You already saved this: {duplicate.title}
              </Notice>
            )}
            {form.status === "failed" && !duplicate && form.link && (
              <Notice action="Try again" onAction={form.retryLookup}>
                {form.lookupError?.replace(/\.$/, "")}. You can still save it.
              </Notice>
            )}
            {form.status === "reading" && <LinkSkeleton />}
            {showDetails && !duplicate && (
              <LinkCard
                url={item?.url ?? form.link ?? form.url}
                type={form.type}
                image={form.image}
                siteName={form.siteName}
                title={form.title}
                onTitleChange={form.changeTitle}
                summary={form.summary}
                onSummaryChange={form.changeSummary}
              />
            )}
          </>
        )}

        {showTags && (
          <TagInput
            tags={form.tags}
            draft={form.tagDraft}
            onDraftChange={form.changeTagDraft}
            onAdd={form.addTag}
            onRemove={form.removeTag}
            knownTags={form.knownTags}
          />
        )}
      </div>

      <FormFooter
        isEdit={!!item}
        hidden={!form.showFooter}
        busy={form.busy}
        problem={form.problem}
        confirming={form.confirming}
        onKeepEditing={form.keepEditing}
        onDiscard={onClose}
        spaceIds={form.spaceIds}
        onSpacesChange={form.changeSpaces}
        saveButton={saveButton}
        onCancel={requestClose}
        onSave={save}
      />
    </>
  );
};

export const ItemDialog = ({
  open,
  onOpenChange,
  ...formProps
}: FormProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const form = useRef<FormHandle>(null);

  return (
    <Dialog open={open} onOpenChange={() => form.current?.requestClose()}>
      <DialogContent
        onKeyDownCapture={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
            form.current?.save();
          }
        }}
        className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-2xl bg-card p-0 sm:max-w-lg"
      >
        <ItemForm
          key={formProps.item?.id ?? "new"}
          ref={form}
          {...formProps}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
