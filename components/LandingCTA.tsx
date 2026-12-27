"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { Ripple } from "./ui/ripple";

export const LandingCTA = () => {
  return (
    <div className="border-b border-border/50">
      <div className="max-w-6xl mx-auto border-x border-border/50 py-24 md:py-32 px-6 text-center relative">
        <div className="absolute -top-1 -left-[1px] -translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
        <div className="absolute -top-1 -right-[1px] translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
        <div className="absolute -bottom-1 -left-[1px] -translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
        <div className="absolute -bottom-1 -right-[1px] translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
        <div aria-hidden className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(color-mix(in_oklab,var(--foreground)_25%,transparent)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_70%_80%_at_50%_50%,black,transparent)]" />
          <Ripple
            mainCircleSize={250}
            mainCircleOpacity={0.14}
            numCircles={6}
            className="mask-[radial-gradient(ellipse_at_center,white_35%,transparent_80%)]"
          />
        </div>
        <h2 className="relative z-10 text-3xl font-bold tracking-tight mb-6">
          Build your second brain. <br className="hidden md:block" />
          Simple. Powerful. Free.
        </h2>
        <p className="relative z-10 text-sm mb-6 max-w-2xl mx-auto leading-relaxed">
          Join thousands of users who are organizing <br />
          their digital life smarter and creating faster. <br />
          No credit card required.
        </p>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-4">
          <Button
            asChild
            className="h-9 cursor-pointer rounded-full font-semibold"
          >
            <Link href="/signup">
              Start Building <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};
