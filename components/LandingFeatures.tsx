import { BrainCircuit, Layers, Sparkles, Tag } from "lucide-react";
import {
  BentoCard,
  OrganizeVisual,
  SearchVisual,
  SpacesVisual,
  SummaryVisual,
} from "./FeatureBento";

export const LandingFeatures = () => {
  return (
    <div className="border-b border-border/50 relative">
      <div className="border-x border-border/50 max-w-6xl mx-auto relative">
        <div className="absolute -top-1 -left-[1px] -translate-x-1/2 w-2 h-2 dark:bg-white bg-black rounded-full border border-neutral-800 z-20" />
        <div className="absolute -top-1 -right-[1px] translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />

        <div className="text-center space-y-3 md:space-y-4 py-8 md:py-12 lg:py-16 px-4 md:px-6 border-b border-border/50 relative">
          <div className="absolute -bottom-5 -left-[1px] -translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
          <div className="absolute -bottom-5 -right-[1px] translate-x-1/2 w-2 h-2 dark:bg-white bg-neutral-950 rounded-full border border-neutral-800 z-20" />
          <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider">
            Features
          </p>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Save anything. Find everything.
            <br />
            Share instantly.
          </h2>
          <p className="text-xs text-muted-foreground max-w-2xl mx-auto">
            Capture content from anywhere, organize it with AI, and search it
            instantly. The ultimate workspace for your knowledge.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 md:p-6 lg:grid-cols-3">
          <BentoCard
            icon={<BrainCircuit size={15} />}
            title="AI Vector Search"
            description='Don&apos;t remember the exact title? Search by meaning. Ask "motivational songs" and find your saved Spotify tracks instantly with semantic search.'
            className="lg:col-start-1 lg:row-span-2"
          >
            <SearchVisual />
          </BentoCard>

          <BentoCard
            icon={<Tag size={15} />}
            title="Smart Organization"
            description="Organize content with smart tags and filters. Quickly switch between YouTube, Twitter, Spotify, and notes."
            className="lg:col-start-2"
            delay={100}
          >
            <OrganizeVisual />
          </BentoCard>

          <BentoCard
            icon={<Layers size={15} />}
            title="Organized Spaces"
            description="Create dedicated spaces for work, personal projects, or ideas. Name them anything you want."
            className="lg:col-start-2"
            delay={150}
          >
            <SpacesVisual />
          </BentoCard>

          <BentoCard
            icon={<Sparkles size={15} />}
            title="Smart Summaries & Tags"
            description="AI-generated summaries save you time. Tag your content for quick filtering and never lose track of important information again."
            className="lg:col-start-3 lg:row-span-2 lg:row-start-1"
            delay={200}
          >
            <SummaryVisual />
          </BentoCard>
        </div>
      </div>
    </div>
  );
};
