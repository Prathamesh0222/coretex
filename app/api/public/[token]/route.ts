import { NextResponse } from "next/server";
import { handleError } from "@/lib/api";
import { getSharedBrain } from "@/services/share.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const sharedBrain = await getSharedBrain(token);

    return NextResponse.json(sharedBrain);
  } catch (error) {
    return handleError(error);
  }
}
