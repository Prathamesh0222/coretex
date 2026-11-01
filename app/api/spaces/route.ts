import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { createSpace, listSpaces } from "@/services/space.service";
import { CreateSpaceSchema } from "@/validators/space.validator";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const spaces = await listSpaces(user.id);

    return NextResponse.json(spaces);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const input = await parseBody(req, CreateSpaceSchema);
    const space = await createSpace(user.id, input);

    return NextResponse.json(space, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
