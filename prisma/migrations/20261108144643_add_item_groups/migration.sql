-- AlterTable
ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT pg_catalog.gen_random_uuid();

-- AlterTable
ALTER TABLE "item" ADD COLUMN     "groupId" TEXT;

-- AlterTable
ALTER TABLE "rateLimit" ALTER COLUMN "id" SET DEFAULT pg_catalog.gen_random_uuid();

-- AlterTable
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT pg_catalog.gen_random_uuid();

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT pg_catalog.gen_random_uuid();

-- AlterTable
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT pg_catalog.gen_random_uuid();

-- CreateTable
CREATE TABLE "itemGroup" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "itemGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "itemGroup_userId_idx" ON "itemGroup"("userId");

-- CreateIndex
CREATE INDEX "item_groupId_idx" ON "item"("groupId");

-- AddForeignKey
ALTER TABLE "item" ADD CONSTRAINT "item_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "itemGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itemGroup" ADD CONSTRAINT "itemGroup_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
