import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { createShareLink, listShareLinks } from "@/services/share.service";
import { CreateShareSchema } from "@/validators/share.validator";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const links = await listShareLinks(user.id);

    return NextResponse.json(links);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const input = await parseBody(req, CreateShareSchema);
    const link = await createShareLink(user.id, input);

    return NextResponse.json(link, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
