"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

export const SearchBox = ({
  query,
  onQueryChange,
  suggestions,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  suggestions: string[];
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showSuggestions = open && !query && suggestions.length > 0;

  return (
    <div
      className="relative mx-auto w-full max-w-md"
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search by words or meaning"
        aria-label="Search items by words or meaning"
        className="h-9 w-full rounded-lg border border-border bg-card pl-8 pr-14 text-xs shadow-xs outline-none transition-all placeholder:text-muted-foreground hover:border-foreground/25 focus:border-primary/60 focus:ring-2 focus:ring-primary/15"
      />
      {query ? (
        <button
          onClick={() => {
            onQueryChange("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border bg-muted px-1 py-px font-sans text-[10px] text-muted-foreground sm:block">
          Ctrl K
        </kbd>
      )}

      {showSuggestions && (
        <div
          role="group"
          aria-label="Suggested searches"
          className="absolute inset-x-0 top-full mt-1.5 flex flex-wrap items-center gap-1.5 rounded-lg border bg-popover p-2.5 text-[11px] text-muted-foreground shadow-lg"
        >
          Try
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                onQueryChange(suggestion);
                inputRef.current?.focus();
              }}
              className="max-w-40 truncate rounded-md border px-2 py-0.5 text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
