-- Semantic search stores one vector per item.
CREATE EXTENSION IF NOT EXISTS vector;

-- CreateTable
CREATE TABLE "itemEmbedding" (
    "itemId" TEXT NOT NULL,
    "embedding" vector(768) NOT NULL,
    "model" TEXT NOT NULL,
    "contentHash" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "itemEmbedding_pkey" PRIMARY KEY ("itemId")
);

-- AddForeignKey
ALTER TABLE "itemEmbedding" ADD CONSTRAINT "itemEmbedding_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
