"use client";

import React, { forwardRef, useRef } from "react";
import {
  Link as LinkIcon,
  Search,
  Share2,
  BrainCircuit,
  FileText,
  Music2,
  PlayCircle,
  Tag,
  Twitter,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { LogoMark } from "./CortexLogo";

type ColorKey = "blue" | "purple" | "green" | "orange";

interface Step {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: ColorKey;
}

const steps: Step[] = [
  {
    number: "01",
    title: "Capture",
    description:
      "Paste links from YouTube, Twitter, or Spotify. We centralize everything instantly.",
    icon: LinkIcon,
    color: "blue",
  },
  {
    number: "02",
    title: "Process",
    description:
      "Our AI analyzes content, generating auto-summaries and extracting key metadata.",
    icon: BrainCircuit,
    color: "purple",
  },
  {
    number: "03",
    title: "Organize",
    description:
      "Content is semantically indexed. Find ideas by meaning, not just exact keywords.",
    icon: Search,
    color: "green",
  },
  {
    number: "04",
    title: "Collaborate",
    description:
      "Curate collections and share knowledge with your team via a single secure link.",
    icon: Share2,
    color: "orange",
  },
];

const accent: Record<ColorKey, { text: string; bg: string; hex: string }> = {
  blue: { text: "text-blue-500", bg: "bg-blue-500/10", hex: "#3b82f6" },
  purple: { text: "text-purple-500", bg: "bg-purple-500/10", hex: "#a855f7" },
  green: { text: "text-green-500", bg: "bg-green-500/10", hex: "#22c55e" },
  orange: { text: "text-orange-500", bg: "bg-orange-500/10", hex: "#f97316" },
};

const Pill = forwardRef<
  HTMLDivElement,
  { icon: LucideIcon; label: string; iconClass: string; delay?: number }
>(({ icon: Icon, label, iconClass, delay = 0 }, ref) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.85 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay, type: "spring", stiffness: 260, damping: 20 }}
  >
    <div
      ref={ref}
      className="relative z-10 flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-2 text-xs font-medium"
    >
      <Icon className={cn("size-3.5", iconClass)} />
      {label}
    </div>
  </motion.div>
));
Pill.displayName = "Pill";

const Hub = forwardRef<HTMLDivElement>((_, ref) => (
  <div className="relative flex items-center justify-center">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        aria-hidden
        className="absolute size-20 rounded-full border border-purple-500/30"
        animate={{ scale: [1, 2.4], opacity: [0.5, 0] }}
        transition={{
          duration: 3,
          delay: i * 1,
          repeat: Infinity,
          ease: "easeOut",
        }}
      />
    ))}
    <div
      ref={ref}
      className="relative z-10 flex size-20 items-center justify-center rounded-full border border-border bg-background"
    >
      <LogoMark size={44} />
    </div>
  </div>
));
Hub.displayName = "Hub";

const Diagram = () => {
  const container = useRef<HTMLDivElement>(null);
  const s1 = useRef<HTMLDivElement>(null);
  const s2 = useRef<HTMLDivElement>(null);
  const s3 = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  const o1 = useRef<HTMLDivElement>(null);
  const o2 = useRef<HTMLDivElement>(null);
  const o3 = useRef<HTMLDivElement>(null);
  const share = useRef<HTMLDivElement>(null);

  const beam = (
    from: React.RefObject<HTMLDivElement | null>,
    to: React.RefObject<HTMLDivElement | null>,
    a: ColorKey,
    b: ColorKey,
    delay: number,
  ) => (
    <AnimatedBeam
      containerRef={container}
      fromRef={from}
      toRef={to}
      gradientStartColor={accent[a].hex}
      gradientStopColor={accent[b].hex}
      pathOpacity={0.12}
      pathColor="currentColor"
      duration={3}
      delay={delay}
      repeatDelay={0.5}
    />
  );

  return (
    <div
      ref={container}
      className="relative hidden grid-cols-4 items-center px-6 py-14 lg:grid"
    >
      <div className="flex flex-col items-center gap-8">
        <Pill
          ref={s1}
          icon={PlayCircle}
          label="YouTube"
          iconClass="text-red-500"
        />
        <Pill
          ref={s2}
          icon={Twitter}
          label="Twitter / X"
          iconClass="text-sky-500"
          delay={0.1}
        />
        <Pill
          ref={s3}
          icon={Music2}
          label="Spotify"
          iconClass="text-green-500"
          delay={0.2}
        />
      </div>

      <div className="flex justify-center">
        <Hub ref={hub} />
      </div>

      <div className="flex flex-col items-center gap-8">
        <Pill
          ref={o1}
          icon={FileText}
          label="Summary"
          iconClass="text-purple-500"
        />
        <Pill
          ref={o2}
          icon={Tag}
          label="Smart tags"
          iconClass="text-green-500"
          delay={0.1}
        />
        <Pill
          ref={o3}
          icon={Search}
          label="Semantic index"
          iconClass="text-green-500"
          delay={0.2}
        />
      </div>

      <div className="flex justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <div
            ref={share}
            className="relative z-10 flex items-center gap-2 rounded-2xl border border-orange-500/40 bg-background px-4 py-3 text-xs font-semibold"
          >
            <Share2 className="size-4 text-orange-500" />
            Share link
          </div>
        </motion.div>
      </div>

      {beam(s1, hub, "blue", "purple", 0)}
      {beam(s2, hub, "blue", "purple", 0.4)}
      {beam(s3, hub, "blue", "purple", 0.8)}
      {beam(hub, o1, "purple", "green", 1.4)}
      {beam(hub, o2, "purple", "green", 1.8)}
      {beam(hub, o3, "purple", "green", 2.2)}
      {beam(o1, share, "green", "orange", 2.8)}
      {beam(o2, share, "green", "orange", 3.2)}
      {beam(o3, share, "green", "orange", 3.6)}
    </div>
  );
};

const StepCaption = ({ step, index }: { step: Step; index: number }) => {
  const Icon = step.icon;
  const a = accent[step.color];
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="relative p-6 md:p-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-lg",
            a.bg,
            a.text,
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="font-mono text-xs text-muted-foreground/50">
          {step.number}
        </span>
      </div>
      <h3 className="mb-2 text-base font-semibold tracking-tight">
        {step.title}
      </h3>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {step.description}
      </p>
    </motion.div>
  );
};

export const HowItWorksSection = () => {
  return (
    <section className="border-b border-border/50">
      <div className="max-w-6xl mx-auto border-x border-border/50 relative">
        <div className="absolute -top-1 -left-[1px] -translate-x-1/2 w-2 h-2 dark:bg-white bg-black rounded-full border border-neutral-800 z-20" />
        <div className="absolute -top-1 -right-[1px] translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
        <div className="border-b border-border/50 p-8 md:p-16 text-center space-y-4 relative">
          <div className="absolute -bottom-5 -left-[1px] -translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
          <div className="absolute -bottom-5 -right-[1px] translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />

          <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider">
            Workflow
          </p>
          <h2 className="text-3xl font-bold tracking-tight">
            Knowledge management, <br className="hidden md:block" /> reimagined.
          </h2>
          <p className="text-muted-foreground text-xs md:text-sm max-w-2xl mx-auto leading-relaxed">
            Transform chaos into clarity. We handle the heavy lifting of tagging
            and organizing,
            <br /> so you can focus on creating.
          </p>
        </div>

        <Diagram />

        <div className="grid grid-cols-1 border-t border-border/50 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border/50">
          {steps.map((step, i) => (
            <StepCaption key={step.number} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};
