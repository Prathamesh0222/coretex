-- Retype any Google Workspace items to generic ARTICLE links.
UPDATE "item" SET "type" = 'ARTICLE' WHERE "type" IN ('GSHEET', 'GDOC', 'GSLIDE', 'GDRIVE');

-- Postgres cannot DROP enum values; rebuild ItemType without the Google variants.
CREATE TYPE "ItemType_new" AS ENUM ('NOTE', 'YOUTUBE', 'TWITTER', 'SPOTIFY', 'ARTICLE', 'GITHUB', 'OTHER');

ALTER TABLE "item" ALTER COLUMN "type" TYPE "ItemType_new" USING ("type"::text::"ItemType_new");

DROP TYPE "ItemType";

ALTER TYPE "ItemType_new" RENAME TO "ItemType";
