import { after, NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { deleteItem, updateItem } from "@/services/item.service";
import { indexItemSafely } from "@/services/search.service";
import { UpdateItemSchema } from "@/validators/item.validator";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    const input = await parseBody(req, UpdateItemSchema);
    const item = await updateItem(user.id, id, input);
    after(() => indexItemSafely(item.id));

    return NextResponse.json(item);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    await deleteItem(user.id, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error);
  }
}
