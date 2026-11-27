import "server-only";
import { NextResponse } from "next/server";

export type ErrorCode =
  | "KEY_NOT_SET"
  | "INVALID_INPUT"
  | "RATE_LIMITED"
  | "UNAUTHORIZED"
  | "UPSTREAM_FAILED"
  | "INTERNAL";

const STATUS: Record<ErrorCode, number> = {
  KEY_NOT_SET: 501,
  INVALID_INPUT: 400,
  RATE_LIMITED: 429,
  UNAUTHORIZED: 401,
  UPSTREAM_FAILED: 502,
  INTERNAL: 500,
};

/** An expected failure with a safe, user-showable message. */
export class AppError extends Error {
  readonly code: ErrorCode;
  constructor(code: ErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = "AppError";
  }
  get status(): number {
    return STATUS[this.code];
  }
}

/** One error shape for every route. Never leaks upstream errors or stack traces. */
export function toErrorResponse(
  err: unknown,
  requestId: string,
  headers: Record<string, string> = {},
): NextResponse {
  const appError = err instanceof AppError ? err : new AppError("INTERNAL", "Something went wrong.");
  return NextResponse.json(
    { error: { code: appError.code, message: appError.message, requestId } },
    { status: appError.status, headers },
  );
}
