import { APIError } from "better-auth/api";
import { createError } from "evlog";
import { describe, expect, it } from "vite-plus/test";

import { serverFnErrorStatus } from "./server-fn-error-status";

describe("serverFnErrorStatus", () => {
  it("preserves an error status set by the handler", () => {
    expect(serverFnErrorStatus(new Error(), 429)).toBe(429);
  });

  it("uses the HTTP code behind a Better Auth status name", () => {
    expect(serverFnErrorStatus(new APIError("UNAUTHORIZED"), 200)).toBe(401);
  });

  it("keeps structured evlog errors intact", () => {
    const error = createError({ message: "Conflict", status: 409 });
    expect(serverFnErrorStatus(error, 200)).toBe(409);
  });

  it("defaults to 500 for unexpected errors and invalid statuses", () => {
    expect(serverFnErrorStatus(new Error(), 200)).toBe(500);
    expect(serverFnErrorStatus(Object.assign(new Error(), { statusCode: 700 }), 200)).toBe(500);
  });
});
