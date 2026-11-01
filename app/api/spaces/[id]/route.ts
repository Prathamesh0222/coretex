import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { deleteSpace, updateSpace } from "@/services/space.service";
import { UpdateSpaceSchema } from "@/validators/space.validator";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;
    const input = await parseBody(req, UpdateSpaceSchema);
    const space = await updateSpace(user.id, id, input);

    return NextResponse.json(space);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    await deleteSpace(user.id, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error);
  }
}
