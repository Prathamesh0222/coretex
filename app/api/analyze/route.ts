import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { createRateLimiter } from "@/lib/rate-limit";
import { analyzeContent } from "@/services/ai/analysis";
import { AnalyzeSchema } from "@/validators/item.validator";

const checkLimit = createRateLimiter(20);

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);
    checkLimit(user.id);

    const { url, type } = await parseBody(req, AnalyzeSchema);
    const suggestions = await analyzeContent(url, type);

    return NextResponse.json(suggestions);
  } catch (error) {
    return handleError(error);
  }
}
