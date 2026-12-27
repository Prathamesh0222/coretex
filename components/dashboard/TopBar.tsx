"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { LogOut, Moon, Search, Sun, X } from "lucide-react";
import { CoretexLogo } from "@/components/CortexLogo";
import { CreateContent } from "@/components/CreateContent";
import { ShareButton } from "@/components/ShareButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import { useMounted } from "@/hooks/useMounted";

interface TopBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  spaceId: string | null;
}

export const TopBar = ({ query, onQueryChange, spaceId }: TopBarProps) => {
  const router = useRouter();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const { data: session } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);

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

  const isDark = (resolvedTheme ?? theme) === "dark";
  const name = session?.user?.name ?? "";
  const initial = (name || session?.user?.email || "?").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <CoretexLogo
          size={30}
          className="shrink-0 gap-2.5 [&>svg]:shadow-none [&>svg]:group-hover:shadow-none [&>svg]:group-hover:scale-100"
        />

        <div className="relative mx-auto w-full max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search"
            aria-label="Search items"
            className="h-9 w-full rounded-lg border border-border bg-card pl-8 pr-14 text-xs shadow-xs outline-none transition-all placeholder:text-muted-foreground hover:border-foreground/25 focus:border-primary/60 focus:ring-2 focus:ring-primary/15"
          />
          {query ? (
            <button
              onClick={() => onQueryChange("")}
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
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <ShareButton spaceId={spaceId} />
          <CreateContent defaultSpaceId={spaceId} />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label="Account menu"
                className="ml-1 flex size-8 items-center justify-center rounded-full border bg-muted text-[11px] font-medium outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                {mounted ? initial : ""}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-xs font-medium">{name}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {session?.user?.email}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className="cursor-pointer text-xs"
              >
                {mounted && isDark ? <Sun /> : <Moon />}
                {mounted && isDark ? "Light mode" : "Dark mode"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  signOut({
                    fetchOptions: { onSuccess: () => router.push("/signin") },
                  })
                }
                className="cursor-pointer text-xs"
              >
                <LogOut />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
