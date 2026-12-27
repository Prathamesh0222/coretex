import { ITEM_META, getHostname } from "@/lib/item-meta";
import { cn } from "@/lib/utils";
import type { ItemType } from "@/types/content-type";

const COVERS = [
  "bg-sky-100/60 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  "bg-indigo-100/60 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200",
  "bg-teal-100/60 text-teal-900 dark:bg-teal-950 dark:text-teal-200",
  "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-200",
  "bg-violet-100/60 text-violet-900 dark:bg-violet-950 dark:text-violet-200",
];

export const LinkCover = ({
  type,
  url,
  siteName,
  className,
}: {
  type: ItemType;
  url: string | null;
  siteName?: string | null;
  className?: string;
}) => {
  const { icon: Icon, label } = ITEM_META[type];
  const host = getHostname(url);
  const seed = [...(host ?? label)].reduce(
    (hash, char) => (hash * 33 + char.charCodeAt(0)) >>> 0,
    0,
  );

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden p-3.5",
        className,
        COVERS[seed % COVERS.length],
      )}
    >
      <Icon
        aria-hidden
        className="absolute -bottom-4 -right-3 size-24 opacity-10"
      />
      <p className="text-[10px] font-medium tracking-wider uppercase opacity-60">
        {label}
      </p>
      <p className="line-clamp-2 break-words pr-10 text-[17px] font-medium leading-tight">
        {siteName ?? host ?? label}
      </p>
    </div>
  );
};
