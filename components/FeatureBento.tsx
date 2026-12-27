"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import {
  BrainCircuit,
  Check,
  Hash,
  Layers,
  Music,
  Notebook,
  Play,
  Search,
  Twitter,
  Youtube,
} from "lucide-react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { AnimatedList } from "@/components/ui/animated-list";
import { BorderBeam } from "@/components/ui/border-beam";
import { Marquee } from "@/components/ui/marquee";
import { TypingAnimation } from "@/components/ui/typing-animation";

const useInView = <T extends Element>() => {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, inView };
};

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */

export const BentoCard = ({
  icon,
  title,
  description,
  className = "",
  delay = 0,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  className?: string;
  delay?: number;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`flex flex-col rounded-2xl border border-border bg-muted/30 p-6 transition-all duration-700 ease-out dark:bg-white/[0.03] ${
        shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
            {icon}
          </span>
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        </div>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex flex-1 flex-col pt-6">{children}</div>
    </div>
  );
};

const Node = ({
  className = "",
  children,
  ref,
}: {
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}) => (
  <div
    ref={ref}
    className={`z-10 flex items-center justify-center rounded-full border border-border bg-background ${className}`}
  >
    {children}
  </div>
);

const QUERIES = [
  "songs to get me hyped for a workout",
  "that video on why I procrastinate",
  "that tweet on saying no to meetings",
  "my notes on pricing page ideas",
];

export const SearchVisual = () => {
  const container = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const brain = useRef<HTMLDivElement>(null);
  const yt = useRef<HTMLDivElement>(null);
  const tw = useRef<HTMLDivElement>(null);
  const sp = useRef<HTMLDivElement>(null);
  const nt = useRef<HTMLDivElement>(null);

  const beam = (
    from: RefObject<HTMLDivElement | null>,
    to: RefObject<HTMLDivElement | null>,
    delay: number,
    curvature = 0,
  ) => (
    <AnimatedBeam
      containerRef={container}
      fromRef={from}
      toRef={to}
      className="text-muted-foreground"
      pathColor="currentColor"
      pathOpacity={0.25}
      gradientStartColor="#3b82f6"
      gradientStopColor="#3b82f6"
      curvature={curvature}
      delay={delay}
      duration={3}
    />
  );

  return (
    <div
      ref={container}
      className="relative flex min-h-[340px] flex-1 flex-col items-center justify-between"
    >
      <div
        ref={pill}
        className="z-10 flex h-11 w-full items-center gap-2.5 rounded-full border border-border bg-background px-4"
      >
        <Search size={14} className="shrink-0 text-muted-foreground" />
        <TypingAnimation
          words={QUERIES}
          loop
          typeSpeed={55}
          deleteSpeed={25}
          pauseDelay={1600}
          className="text-xs font-normal leading-none tracking-normal"
        />
      </div>

      <Node ref={brain} className="size-16 border-blue-500/40 text-blue-500">
        <BrainCircuit size={26} />
      </Node>

      <div className="flex w-full justify-between">
        <Node ref={yt} className="size-12">
          <Youtube size={18} className="text-red-500" />
        </Node>
        <Node ref={tw} className="size-12">
          <Twitter size={18} className="text-sky-500" />
        </Node>
        <Node ref={sp} className="size-12">
          <Music size={18} className="text-green-500" />
        </Node>
        <Node ref={nt} className="size-12">
          <Notebook size={18} className="text-amber-500" />
        </Node>
      </div>

      {beam(yt, brain, 0, -20)}
      {beam(tw, brain, 0.5, -20)}
      {beam(sp, brain, 1, 20)}
      {beam(nt, brain, 1.5, 20)}
      {beam(brain, pill, 1.5)}
    </div>
  );
};

const chip =
  "inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium whitespace-nowrap";

const SOURCE_CHIPS = [
  { name: "YouTube", icon: <Youtube size={13} className="text-red-500" /> },
  { name: "Twitter", icon: <Twitter size={13} className="text-sky-500" /> },
  { name: "Spotify", icon: <Music size={13} className="text-green-500" /> },
  { name: "Notes", icon: <Notebook size={13} className="text-amber-500" /> },
];

const TAG_CHIPS = [
  "design",
  "ai",
  "learning",
  "productivity",
  "music",
  "research",
  "career",
];

const FILTER_CHIPS = [
  "This week",
  "Favorites",
  "Unread",
  "Shared",
  "Has summary",
  "Pinned",
];

export const OrganizeVisual = () => (
  <div className="flex flex-1 flex-col justify-center gap-2 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
    <Marquee className="p-0 [--duration:24s] [--gap:0.5rem]">
      {SOURCE_CHIPS.map((s) => (
        <span key={s.name} className={chip}>
          {s.icon}
          {s.name}
        </span>
      ))}
    </Marquee>
    <Marquee reverse className="p-0 [--duration:28s] [--gap:0.5rem]">
      {TAG_CHIPS.map((t) => (
        <span key={t} className={`${chip} text-muted-foreground`}>
          <Hash size={11} />
          {t}
        </span>
      ))}
    </Marquee>
    <Marquee className="p-0 [--duration:32s] [--gap:0.5rem]">
      {FILTER_CHIPS.map((f) => (
        <span key={f} className={`${chip} text-muted-foreground`}>
          {f}
        </span>
      ))}
    </Marquee>
  </div>
);

const SPACES = [
  {
    name: "Work Projects",
    count: 12,
    chip: "bg-blue-500/10 text-blue-500",
    apps: [Youtube, Notebook, Twitter],
  },
  {
    name: "Inspiration",
    count: 15,
    chip: "bg-green-500/10 text-green-500",
    apps: [Twitter, Music, Youtube],
  },
  {
    name: "Ideas",
    count: 6,
    chip: "bg-orange-500/10 text-orange-500",
    apps: [Notebook, Twitter],
  },
  {
    name: "Reading List",
    count: 9,
    chip: "bg-purple-500/10 text-purple-500",
    apps: [Twitter, Notebook],
  },
];

const APP_COLOR = new Map<unknown, string>([
  [Youtube, "text-red-500"],
  [Twitter, "text-sky-500"],
  [Music, "text-green-500"],
  [Notebook, "text-amber-500"],
]);

const SpaceItem = ({ space }: { space: (typeof SPACES)[number] }) => (
  <div className="flex w-full items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
    <span
      className={`flex size-8 items-center justify-center rounded-lg ${space.chip}`}
    >
      <Layers size={14} />
    </span>
    <div className="min-w-0 flex-1">
      <p className="truncate text-xs font-semibold">{space.name}</p>
      <p className="text-[11px] text-muted-foreground">{space.count} items</p>
    </div>
    <div className="flex gap-1.5">
      {space.apps.map((Icon, i) => (
        <Icon key={i} size={12} className={APP_COLOR.get(Icon)} />
      ))}
    </div>
  </div>
);

export const SpacesVisual = () => {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setCycle((c) => c + 1), 8000);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div
      ref={ref}
      className="relative h-[210px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_65%,transparent)]"
    >
      {inView && (
        <AnimatedList key={cycle} delay={1100} className="gap-2">
          {SPACES.map((s) => (
            <SpaceItem key={s.name} space={s} />
          ))}
        </AnimatedList>
      )}
    </div>
  );
};

const SUMMARY =
  "Science-backed techniques to boost productivity. Covers time management, deep-focus strategies and habit formation for maximum efficiency.";

const SUMMARY_TAGS = ["PRODUCTIVITY", "SCIENCE", "LEARNING"];

const TAKEAWAYS = [
  "Time-block your deep work",
  "Single-task, skip context switching",
  "Anchor new habits to existing cues",
];

export const SummaryVisual = () => (
  <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-background">
    <div className="flex items-center gap-2.5 border-b border-border px-3 py-2.5">
      <Youtube size={14} className="text-red-500" />
      <p className="min-w-0 flex-1 truncate text-xs font-semibold">
        The Science of Productivity
      </p>
      <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-500">
        YOUTUBE
      </span>
    </div>

    <div className="flex flex-1 flex-col gap-3 p-3">
      <div className="relative flex aspect-video items-center justify-center rounded-lg bg-muted">
        <span className="flex size-10 items-center justify-center rounded-full bg-red-500 text-white">
          <Play size={15} className="ml-0.5 fill-current" />
        </span>
        <div className="absolute inset-x-2.5 bottom-2.5 h-1 rounded-full bg-foreground/15">
          <div className="h-full w-[38%] rounded-full bg-red-500" />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-red-500/20 bg-red-500/5 p-3">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          AI Summary
        </p>
        <div className="min-h-[84px] text-xs leading-relaxed text-foreground/80">
          <TypingAnimation
            words={[SUMMARY]}
            loop
            typeSpeed={22}
            deleteSpeed={6}
            pauseDelay={5000}
            className="block text-xs font-normal leading-relaxed tracking-normal"
          />
        </div>
        <BorderBeam
          size={90}
          duration={8}
          colorFrom="#ef4444"
          colorTo="#ef4444"
        />
      </div>

      <ul className="space-y-1.5">
        {TAKEAWAYS.map((t) => (
          <li
            key={t}
            className="flex items-center gap-2 text-xs text-foreground/80"
          >
            <Check size={12} strokeWidth={3} className="text-red-500" />
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap gap-1.5">
        {SUMMARY_TAGS.map((t) => (
          <span
            key={t}
            className="rounded-md border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-500"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  </div>
);
