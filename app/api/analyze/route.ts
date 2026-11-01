import { NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, requireUser } from "@/lib/api";
import { analyzeContent } from "@/services/ai/analysis";
import { AnalyzeSchema } from "@/validators/item.validator";

export async function POST(req: NextRequest) {
  try {
    await requireUser(req);

    const { url, type } = await parseBody(req, AnalyzeSchema);
    const suggestions = await analyzeContent(url, type);

    return NextResponse.json(suggestions);
  } catch (error) {
    return handleError(error);
  }
}
