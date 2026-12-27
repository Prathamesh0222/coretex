import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { deleteGroup, updateGroup } from "@/services/group.service";
import { UpdateGroupSchema } from "@/validators/group.validator";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;
    const input = await parseBody(req, UpdateGroupSchema);
    const group = await updateGroup(user.id, id, input);

    return NextResponse.json(group);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    await deleteGroup(user.id, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error);
  }
}
