import axios from "axios";
import { ApiError } from "@/lib/errors";
import { fetchLinkMetadata } from "@/lib/link-metadata";
import { logFailure } from "./log-failure";

const TIMEOUT_MS = 6_000;

async function getSpotifyUserToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await axios.post(
    "https://accounts.spotify.com/api/token",
    new URLSearchParams({ grant_type: "client_credentials" }).toString(),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${auth}`,
      },
      timeout: TIMEOUT_MS,
    }
  );

  return response.data.access_token;
}

async function fromApi(type: string, id: string) {
  const token = await getSpotifyUserToken();
  const response = await axios.get(
    `https://api.spotify.com/v1/${type}s/${id}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      timeout: TIMEOUT_MS,
    }
  );

  return {
    title: response.data.name,
    description:
      type === "track"
        ? `By ${response.data.artists[0].name}`
        : `Playlist by ${response.data.owner?.display_name || "Unknown"}`,
    tags: [
      response.data.type,
      response.data.artists?.[0]?.name || "Various Artists",
      ...(response.data.genres || []),
    ],
  };
}

async function fromPage(url: string) {
  const page = await fetchLinkMetadata(url);
  if (!page.title) {
    throw new ApiError(422, "Couldn't read that Spotify link");
  }
  return {
    title: page.title,
    description: page.description,
    tags: [] as string[],
  };
}

export async function getSpotifyData(url: string) {
  const id = url.split("/").pop()?.split("?")[0];
  const type = url.includes("/track/")
    ? "track"
    : url.includes("/album/")
    ? "album"
    : "playlist";

  if (!id || !/^[A-Za-z0-9]+$/.test(id)) {
    throw new ApiError(400, "Invalid Spotify URL");
  }

  try {
    return await fromApi(type, id);
  } catch (error) {
    logFailure("Spotify API", error);
    return fromPage(url);
  }
}
