export type ItemType =
  | "NOTE"
  | "YOUTUBE"
  | "TWITTER"
  | "SPOTIFY"
  | "ARTICLE"
  | "GITHUB"
  | "OTHER";

export interface ItemTag {
  itemId: string;
  tagId: string;
  tag: { id: string; name: string };
}

export interface ItemSpace {
  spaceId: string;
  itemId: string;
}

export interface ItemMetadata {
  image?: string;
  siteName?: string;
}

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  url: string | null;
  content: Record<string, unknown> | null;
  text: string | null;
  summary: string | null;
  metadata: ItemMetadata | null;
  createdAt: string;
  groupId: string | null;
  group: { id: string; name: string } | null;
  tags: ItemTag[];
  spaces: ItemSpace[];
}

export interface UpdateItemPayload {
  title?: string;
  summary?: string | null;
  tags?: string[];
  spaceIds?: string[];
  content?: Record<string, unknown>;
  text?: string;
}

export interface CreateItemPayload {
  type: ItemType;
  title: string;
  tags: string[];
  spaceIds?: string[];
  url?: string;
  summary?: string;
  content?: Record<string, unknown>;
  text?: string;
  metadata?: ItemMetadata;
}
