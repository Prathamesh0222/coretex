import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { ApiError } from "@/lib/errors";
import { fetchLinkMetadata } from "@/lib/link-metadata";
import { createRateLimiter } from "@/lib/rate-limit";
import { MetadataSchema } from "@/validators/item.validator";

const checkLimit = createRateLimiter(20);

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);
    checkLimit(user.id);

    const { url } = await parseBody(req, MetadataSchema);

    try {
      return NextResponse.json(await fetchLinkMetadata(url));
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(422, "Couldn't load that page");
    }
  } catch (error) {
    return handleError(error);
  }
}
