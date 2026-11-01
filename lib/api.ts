import { NextRequest } from "next/server";
import { z, ZodError } from "zod";
import { auth } from "@/lib/auth";
import {
  ApiError,
  ERROR_MESSAGES,
  HTTP_STATUS,
  sendErrorResponse,
} from "@/lib/errors";

export async function requireUser(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, ERROR_MESSAGES.UNAUTHORIZED);
  }
  return session.user;
}

export async function parseBody<T>(
  req: NextRequest,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
) {
  return schema.parse(await req.json());
}

export function parseQuery<T>(
  req: NextRequest,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
) {
  return schema.parse(Object.fromEntries(req.nextUrl.searchParams));
}

export function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return sendErrorResponse(error.status, error.message);
  }

  if (error instanceof ZodError) {
    return sendErrorResponse(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_MESSAGES.VALIDATION_FAILED,
      error.flatten(),
    );
  }

  // req.json() throws a SyntaxError on an empty or malformed body.
  if (error instanceof SyntaxError) {
    return sendErrorResponse(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_MESSAGES.INVALID_JSON,
    );
  }

  console.error("Unhandled API error", error);
  return sendErrorResponse(
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
  );
}
