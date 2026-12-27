import { useRef } from "react";

export function focusFirstField(event: Event) {
  event.preventDefault();
  const dialog = event.currentTarget as HTMLElement;
  (dialog.querySelector<HTMLElement>("input, textarea") ?? dialog).focus();
}

export function useMenuDialog() {
  const pending = useRef<(() => void) | null>(null);

  return {
    contentProps: {
      onCloseAutoFocus: (event: Event) => {
        const open = pending.current;
        if (!open) return;
        pending.current = null;
        event.preventDefault();
        open();
      },
    },

    openDialog: (open: () => void) => {
      pending.current = open;
    },
  };
}
