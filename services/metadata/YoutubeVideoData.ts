import axios from "axios";
import { ApiError } from "@/lib/errors";
import { logFailure } from "./log-failure";

const TIMEOUT_MS = 6_000;

async function fromDataApi(url: string) {
  const videoUrl = new URL(url);
  let videoId: string | null = null;

  if (videoUrl.hostname === "youtu.be") {
    videoId = videoUrl.pathname.slice(1);
  } else if (videoUrl.hostname.includes("youtube.com")) {
    videoId = videoUrl.searchParams.get("v");
  }

  if (!videoId) {
    throw new Error("Could not extract video ID from URL");
  }

  const response = await axios.get(
    "https://www.googleapis.com/youtube/v3/videos",
    {
      params: {
        id: videoId,
        key: process.env.YOUTUBE_API_KEY,
        part: "snippet",
      },
      timeout: TIMEOUT_MS,
    },
  );

  const videoData = response.data.items?.[0]?.snippet;
  if (!videoData) {
    throw new ApiError(404, "YouTube video not found");
  }
  return {
    title: videoData.title,
    description: videoData.description,
    tags: videoData.tags || [],
  };
}

async function fromOEmbed(url: string) {
  try {
    const { data } = await axios.get("https://www.youtube.com/oembed", {
      params: { url, format: "json" },
      timeout: TIMEOUT_MS,
    });
    return {
      title: data.title as string,
      description: `By ${data.author_name}`,
      tags: [] as string[],
    };
  } catch (error) {
    logFailure("YouTube oEmbed", error);
    throw new ApiError(422, "Couldn't read that YouTube link");
  }
}

export async function getYoutubeVideoData(url: string) {
  try {
    return await fromDataApi(url);
  } catch (error) {
    logFailure("YouTube Data API", error);
    return fromOEmbed(url);
  }
}
