import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import {
  addItemsToSpace,
  removeItemsFromSpace,
} from "@/services/space.service";
import { SpaceItemsSchema } from "@/validators/space.validator";

type Context = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;
    const { itemIds } = await parseBody(req, SpaceItemsSchema);

    await addItemsToSpace(user.id, id, itemIds);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;
    const { itemIds } = await parseBody(req, SpaceItemsSchema);

    await removeItemsFromSpace(user.id, id, itemIds);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error);
  }
}
