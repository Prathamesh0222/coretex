import { prisma } from "@/lib/prisma";
import { ApiError, isUniqueViolation } from "@/lib/errors";

async function assertOwnsSpace(userId: string, spaceId: string) {
  const space = await prisma.space.findFirst({ where: { id: spaceId, userId } });
  if (!space) {
    throw new ApiError(404, "Space not found");
  }
}

export function listSpaces(userId: string) {
  return prisma.space.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });
}

export async function createSpace(
  userId: string,
  data: { name: string; description?: string }
) {
  try {
    return await prisma.space.create({ data: { userId, ...data } });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiError(409, "You already have a space with this name");
    }
    throw error;
  }
}

export async function updateSpace(
  userId: string,
  spaceId: string,
  data: { name?: string; description?: string }
) {
  await assertOwnsSpace(userId, spaceId);

  try {
    return await prisma.space.update({ where: { id: spaceId }, data });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiError(409, "You already have a space with this name");
    }
    throw error;
  }
}

export async function deleteSpace(userId: string, spaceId: string) {
  await assertOwnsSpace(userId, spaceId);
  await prisma.space.delete({ where: { id: spaceId } });
}

export async function addItemsToSpace(
  userId: string,
  spaceId: string,
  itemIds: string[]
) {
  await assertOwnsSpace(userId, spaceId);

  const uniqueIds = [...new Set(itemIds)];
  const ownedItems = await prisma.item.count({
    where: { id: { in: uniqueIds }, userId },
  });
  if (ownedItems !== uniqueIds.length) {
    throw new ApiError(404, "Item not found");
  }

  await prisma.spaceItem.createMany({
    data: uniqueIds.map((itemId) => ({ spaceId, itemId })),
    skipDuplicates: true,
  });
}

export async function removeItemsFromSpace(
  userId: string,
  spaceId: string,
  itemIds: string[]
) {
  await assertOwnsSpace(userId, spaceId);
  await prisma.spaceItem.deleteMany({
    where: { spaceId, itemId: { in: itemIds } },
  });
}
