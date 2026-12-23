import { createAuthClient } from "better-auth/react";
import { ENV } from "varlock/env";

/**
 * https://better-auth.com/docs/concepts/client
 *
 * Our Better Auth server instance lives in the TanStack Start server,
 * so authClient should only be used on the client (event handlers, effects, etc).
 *
 * For server/SSR operations, use `auth.api` instead, and wrap it in a server function if needed.
 */
export const authClient = createAuthClient({
  baseURL: ENV.VITE_BASE_URL,
});
