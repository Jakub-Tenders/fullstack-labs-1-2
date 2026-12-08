import "server-only";

import { NextResponse } from "next/server";

// Every error response has this shape:
// { "error": { "code": "...", "message": "...", "fields"?: { "title": "..." } } }
export type ApiErrorBody = {
  error: { code: string; message: string; fields?: Record<string, string> };
};

export function apiError(status: number, code: string, message: string, fields?: Record<string, string>) {
  const body: ApiErrorBody = { error: { code, message, ...(fields && { fields }) } };
  return NextResponse.json(body, { status });
}

// The real error goes to the server logs only: the client never sees a stack trace or a file path
export function internalError(error: unknown) {
  console.error(error);
  return apiError(500, "INTERNAL_ERROR", "Something went wrong. Please try again later.");
}
