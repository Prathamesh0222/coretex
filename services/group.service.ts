import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors";
import type {
  CreateGroupInput,
  UpdateGroupInput,
} from "@/validators/group.validator";

type Tx = Prisma.TransactionClient;

async function assertOwnsItems(tx: Tx, userId: string, ids: string[]) {
  const unique = [...new Set(ids)];
  const owned = await tx.item.count({ where: { id: { in: unique }, userId } });
  if (owned !== unique.length) {
    throw new ApiError(404, "Item not found");
  }
  return unique;
}

async function pruneSmallGroups(tx: Tx, userId: string) {
  const groups = await tx.group.findMany({
    where: { userId },
    select: { id: true, _count: { select: { items: true } } },
  });
  const small = groups.filter((g) => g._count.items < 2).map((g) => g.id);
  if (small.length > 0) {
    await tx.group.deleteMany({ where: { id: { in: small } } });
  }
}

export function createGroup(userId: string, input: CreateGroupInput) {
  return prisma.$transaction(async (tx) => {
    const ids = await assertOwnsItems(tx, userId, input.itemIds);
    if (ids.length < 2) {
      throw new ApiError(400, "A folder needs at least two cards");
    }

    const group = await tx.group.create({
      data: { userId, name: input.name },
    });
    await tx.item.updateMany({
      where: { id: { in: ids }, userId },
      data: { groupId: group.id },
    });
    await pruneSmallGroups(tx, userId);

    return group;
  });
}

export function updateGroup(
  userId: string,
  id: string,
  input: UpdateGroupInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.group.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new ApiError(404, "Folder not found");
    }

    if (input.name) {
      await tx.group.update({ where: { id }, data: { name: input.name } });
    }
    if (input.addItemIds) {
      const ids = await assertOwnsItems(tx, userId, input.addItemIds);
      await tx.item.updateMany({
        where: { id: { in: ids }, userId },
        data: { groupId: id },
      });
    }
    if (input.removeItemIds) {
      await tx.item.updateMany({
        where: { id: { in: input.removeItemIds }, userId, groupId: id },
        data: { groupId: null },
      });
    }
    await pruneSmallGroups(tx, userId);

    return { id, name: input.name ?? existing.name };
  });
}

export async function deleteGroup(userId: string, id: string) {
  const { count } = await prisma.group.deleteMany({ where: { id, userId } });
  if (count === 0) {
    throw new ApiError(404, "Folder not found");
  }
}
