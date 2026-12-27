import { NextRequest, NextResponse } from "next/server";
import { handleError, requireUser } from "@/lib/api";
import { revokeShareLink } from "@/services/share.service";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    await revokeShareLink(user.id, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error);
  }
}
