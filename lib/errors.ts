import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
} as const;

export const ERROR_MESSAGES = {
  INTERNAL_SERVER_ERROR: "Internal server error",
  VALIDATION_FAILED: "Validation failed",
  INVALID_JSON: "Request body must be valid JSON",
  UNAUTHORIZED: "Unauthorized",
  RATE_LIMITED: "Too many requests. Please wait a moment.",
  ITEM_NOT_FOUND: "Item not found",
  SPACE_NOT_FOUND: "Space not found",
  SHARE_LINK_NOT_FOUND: "Share link not found",
  LINK_ALREADY_SAVED: "You have already saved this link",
  SPACE_NAME_TAKEN: "You already have a space with this name",
  AI_EMPTY_RESPONSE: "The AI service returned an empty response",
  AI_INVALID_RESPONSE: "The AI service returned an unexpected response",
} as const;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const sendErrorResponse = (
  status: number,
  message: string,
  details?: unknown,
) =>
  NextResponse.json(
    { error: message, ...(details !== undefined && { details }) },
    { status },
  );

export function isUniqueViolation(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
