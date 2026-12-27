"use client";

import { Component, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { EmbeddedTweet, Tweet, useTweet } from "react-tweet";

function extractTweetId(link: string): string | null {
  const match = link.match(/\/status\/(\d+)/);
  if (match) return match[1];
  const last = link.split("/").pop()?.split("?")[0];
  return last && /^\d+$/.test(last) ? last : null;
}

class TweetErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export const TwitterEmbed = ({
  link,
  flat = false,
}: {
  link: string;
  flat?: boolean;
}) => {
  const tweetId = extractTweetId(link);

  if (!tweetId) {
    return (
      <div className="text-sm text-muted-foreground">Invalid Twitter link</div>
    );
  }

  return (
    <div className={flat ? "tweet-flat" : "mx-2"}>
      <TweetErrorBoundary
        fallback={
          <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-xs">
            <span className="text-muted-foreground">
              This tweet couldn&rsquo;t be displayed.
            </span>
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center gap-1 font-medium hover:underline"
            >
              Open on X
              <ArrowUpRight className="size-3" />
            </a>
          </div>
        }
      >
        <Tweet id={tweetId} />
      </TweetErrorBoundary>
    </div>
  );
};

const CompactTweet = ({
  id,
  fallback,
}: {
  id: string;
  fallback: ReactNode;
}) => {
  const { data, error, isLoading } = useTweet(id);

  if (isLoading || error || !data) return <>{fallback}</>;

  return (
    <div className="tweet-compact pointer-events-none absolute inset-0 overflow-hidden bg-card">
      <EmbeddedTweet tweet={data} />
      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-card to-transparent" />
    </div>
  );
};

export const TweetCardPreview = ({
  link,
  fallback,
}: {
  link: string;
  fallback: ReactNode;
}) => {
  const id = extractTweetId(link);
  if (!id) return <>{fallback}</>;

  return (
    <TweetErrorBoundary fallback={fallback}>
      <CompactTweet id={id} fallback={fallback} />
    </TweetErrorBoundary>
  );
};
