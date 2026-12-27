import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { createRateLimiter } from "@/lib/rate-limit";
import { searchItems } from "@/services/search.service";
import { SearchSchema } from "@/validators/search.validator";

const checkLimit = createRateLimiter(30);

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const input = await parseBody(req, SearchSchema);
    checkLimit(user.id);

    return NextResponse.json(await searchItems(user.id, input));
  } catch (error) {
    return handleError(error);
  }
}
