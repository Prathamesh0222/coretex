import { NextRequest, NextResponse } from "next/server";
import { handleError, requireUser } from "@/lib/api";
import { relatedItems } from "@/services/search.service";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Context) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    return NextResponse.json(await relatedItems(user.id, id));
  } catch (error) {
    return handleError(error);
  }
}
