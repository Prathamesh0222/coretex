import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors";
import { listItems } from "./item.service";

export async function createShareLink(
  userId: string,
  data: { spaceId?: string; expiresAt?: Date },
) {
  if (data.spaceId) {
    const space = await prisma.space.findFirst({
      where: { id: data.spaceId, userId },
    });
    if (!space) {
      throw new ApiError(404, "Space not found");
    }
  }

  return prisma.shareLink.create({
    data: {
      userId,
      spaceId: data.spaceId,
      expiresAt: data.expiresAt,
      token: randomBytes(24).toString("base64url"),
    },
  });
}

export function listShareLinks(userId: string) {
  return prisma.shareLink.findMany({
    where: { userId, revokedAt: null },
    orderBy: { createdAt: "desc" },
    include: { space: { select: { id: true, name: true } } },
  });
}

export async function revokeShareLink(userId: string, id: string) {
  const { count } = await prisma.shareLink.updateMany({
    where: { id, userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (count === 0) {
    throw new ApiError(404, "Share link not found");
  }
}

export async function getSharedBrain(token: string) {
  const link = await prisma.shareLink.findFirst({
    where: {
      token,
      revokedAt: null,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    include: {
      user: { select: { name: true, image: true } },
      space: { select: { name: true, description: true } },
    },
  });
  if (!link) {
    throw new ApiError(404, "Share link not found");
  }

  const items = await listItems(link.userId, {
    spaceId: link.spaceId ?? undefined,
  });

  return {
    owner: link.user,
    space: link.space,
    items: items.map((item) => ({
      id: item.id,
      type: item.type,
      title: item.title,
      url: item.url,
      text: item.type === "NOTE" ? item.text : null,
      summary: item.summary,
      image:
        (item.metadata as { image?: string } | null)?.image ?? null,
      tags: item.tags.map((itemTag) => itemTag.tag.name),
      createdAt: item.createdAt,
    })),
  };
}
