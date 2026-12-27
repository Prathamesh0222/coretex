import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { createGroup } from "@/services/group.service";
import { CreateGroupSchema } from "@/validators/group.validator";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const input = await parseBody(req, CreateGroupSchema);
    const group = await createGroup(user.id, input);

    return NextResponse.json(group, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
