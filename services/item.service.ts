import { prisma } from "@/lib/prisma";
import { ApiError, isUniqueViolation } from "@/lib/errors";
import type { CreateItemInput, ListItemsInput } from "@/validators/item.validator";

const itemRelations = {
  tags: { include: { tag: true } },
  spaces: true,
};

export function listItems(userId: string, filters: ListItemsInput) {
  const { type, spaceId, search } = filters;

  return prisma.item.findMany({
    where: {
      userId,
      type,
      spaces: spaceId ? { some: { spaceId } } : undefined,
      OR: search
        ? [
            { title: { contains: search, mode: "insensitive" } },
            { summary: { contains: search, mode: "insensitive" } },
            { text: { contains: search, mode: "insensitive" } },
          ]
        : undefined,
    },
    include: itemRelations,
    orderBy: { createdAt: "desc" },
  });
}

export async function createItem(userId: string, input: CreateItemInput) {
  const tagNames = [...new Set(input.tags.map((name) => name.toLowerCase()))];
  const spaceIds = [...new Set(input.spaceIds)];

  const ownedSpaces = await prisma.space.count({
    where: { id: { in: spaceIds }, userId },
  });
  if (ownedSpaces !== spaceIds.length) {
    throw new ApiError(404, "Space not found");
  }

  const tags = await Promise.all(
    tagNames.map((name) =>
      prisma.tag.upsert({
        where: { userId_name: { userId, name } },
        update: {},
        create: { userId, name },
      })
    )
  );

  try {
    return await prisma.item.create({
      data: {
        userId,
        type: input.type,
        title: input.title,
        url: input.url,
        summary: input.summary,
        content: input.content,
        text: input.text,
        tags: { create: tags.map((tag) => ({ tagId: tag.id })) },
        spaces: { create: spaceIds.map((spaceId) => ({ spaceId })) },
      },
      include: itemRelations,
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiError(409, "You have already saved this link");
    }
    throw error;
  }
}

export async function deleteItem(userId: string, id: string) {
  const { count } = await prisma.item.deleteMany({ where: { id, userId } });
  if (count === 0) {
    throw new ApiError(404, "Item not found");
  }
}
