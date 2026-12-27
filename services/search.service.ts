import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { ApiError, HTTP_STATUS } from "@/lib/errors";
import type { SearchInput } from "@/validators/search.validator";
import { EMBEDDING_MODEL, embedDocument, embedQuery } from "./ai/embedding";

const MAX_RESULTS = 10;

const MIN_SIMILARITY = 0.61;

const MIN_ITEM_SIMILARITY = 0.77;
const MAX_RELATED = 3;

export type SearchMatch = { id: string; similarity: number };

const toVector = (values: number[]) => `[${values.join(",")}]`;

async function loadDocument(itemId: string) {
  const item = await prisma.item.findUnique({
    where: { id: itemId },
    select: {
      title: true,
      summary: true,
      text: true,
      tags: { select: { tag: { select: { name: true } } } },
    },
  });
  if (!item) return null;

  const tags = item.tags.map(({ tag }) => tag.name).sort();
  const text = [item.title, item.summary, tags.join(", "), item.text]
    .filter(Boolean)
    .join("\n");
  const hash = createHash("sha256")
    .update(JSON.stringify([EMBEDDING_MODEL, text]))
    .digest("hex");

  return { text, hash };
}

export async function indexItem(
  itemId: string,
): Promise<"indexed" | "skipped"> {
  const document = await loadDocument(itemId);
  if (!document) return "skipped";

  const existing = await prisma.itemEmbedding.findUnique({
    where: { itemId },
    select: { contentHash: true },
  });
  if (existing?.contentHash === document.hash) return "skipped";

  const vector = toVector(await embedDocument(document.text));

  const latest = await loadDocument(itemId);
  if (latest?.hash !== document.hash) return "skipped";

  await prisma.$executeRaw`
    INSERT INTO "itemEmbedding" ("itemId", "embedding", "model", "contentHash")
    VALUES (${itemId}, ${vector}::vector, ${EMBEDDING_MODEL}, ${document.hash})
    ON CONFLICT ("itemId") DO UPDATE SET
      "embedding" = EXCLUDED."embedding",
      "model" = EXCLUDED."model",
      "contentHash" = EXCLUDED."contentHash",
      "updatedAt" = CURRENT_TIMESTAMP
  `;
  return "indexed";
}

export async function indexItemSafely(itemId: string) {
  try {
    await indexItem(itemId);
  } catch (error) {
    console.error(`Couldn't index item ${itemId} for search`, error);
  }
}

export async function searchItems(
  userId: string,
  { query, types, spaceId }: SearchInput,
): Promise<SearchMatch[]> {
  let vector: string;
  try {
    vector = toVector(await embedQuery(query));
  } catch (error) {
    console.error("Couldn't embed search query", error);
    throw new ApiError(
      HTTP_STATUS.BAD_GATEWAY,
      "Search by meaning is unavailable right now",
    );
  }

  const matches = await prisma.$queryRaw<SearchMatch[]>`
    SELECT i."id", 1 - (e."embedding" <=> ${vector}::vector) AS similarity
    FROM "item" i
    JOIN "itemEmbedding" e ON e."itemId" = i."id"
    WHERE i."userId" = ${userId}::uuid
      AND e."model" = ${EMBEDDING_MODEL}
      AND (${types ?? null}::text[] IS NULL OR i."type"::text = ANY(${types ?? null}::text[]))
      AND (${spaceId ?? null}::text IS NULL OR EXISTS (
        SELECT 1 FROM "spaceItem" s
        WHERE s."itemId" = i."id" AND s."spaceId" = ${spaceId ?? null}::text
      ))
    ORDER BY e."embedding" <=> ${vector}::vector
    LIMIT ${MAX_RESULTS}
  `;

  return matches.filter((match) => match.similarity >= MIN_SIMILARITY);
}

export async function relatedItems(
  userId: string,
  itemId: string,
): Promise<SearchMatch[]> {
  const matches = await prisma.$queryRaw<SearchMatch[]>`
    SELECT i."id", 1 - (e."embedding" <=> source."embedding") AS similarity
    FROM "itemEmbedding" source
    JOIN "item" own ON own."id" = source."itemId"
    JOIN "itemEmbedding" e
      ON e."itemId" <> source."itemId" AND e."model" = source."model"
    JOIN "item" i ON i."id" = e."itemId" AND i."userId" = own."userId"
    WHERE source."itemId" = ${itemId} AND own."userId" = ${userId}::uuid
    ORDER BY e."embedding" <=> source."embedding"
    LIMIT ${MAX_RELATED}
  `;

  return matches.filter((match) => match.similarity >= MIN_ITEM_SIMILARITY);
}
