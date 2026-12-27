import { ai } from "@/lib/gemini";

/**
 * Ranked our sample searches better than the newer gemini-embedding-2. Google
 * retires it in May 2028. It reads about 2,000 tokens, so the end of a very
 * long note isn't covered.
 *
 * Vectors from different models can't be compared. After changing this, every
 * item must be indexed again (indexItem in search.service.ts), and
 * MIN_SIMILARITY there needs re-checking.
 */
export const EMBEDDING_MODEL = "gemini-embedding-001";

const DIMENSIONS = 768;

const DOCUMENT_TIMEOUT_MS = 20_000;
const QUERY_TIMEOUT_MS = 8_000;

async function embed(
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
  timeoutMs: number,
): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: text,
    config: {
      taskType,
      outputDimensionality: DIMENSIONS,
      abortSignal: AbortSignal.timeout(timeoutMs),
    },
  });

  const values = response.embeddings?.[0]?.values;
  if (values?.length !== DIMENSIONS) {
    throw new Error(
      `Expected ${DIMENSIONS} embedding values, got ${values?.length ?? 0}`,
    );
  }
  return values;
}

export const embedDocument = (text: string) =>
  embed(text, "RETRIEVAL_DOCUMENT", DOCUMENT_TIMEOUT_MS);

export const embedQuery = (query: string) =>
  embed(query, "RETRIEVAL_QUERY", QUERY_TIMEOUT_MS);
