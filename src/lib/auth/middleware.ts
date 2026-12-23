import { createMiddleware } from "@tanstack/react-start";
import { createError } from "evlog";

import { _getUser } from "#/lib/auth/functions.ts";

// https://tanstack.com/start/latest/docs/framework/react/guide/middleware

/**
 * Requires auth on server requests (including server functions), and adds the user to the context.
 *
 * Follows the cookieCache option in the auth config (template default: 5 mins).
 * Recommended for most cases, like route-level data fetching, where slightly stale
 * session data is acceptable and fewer database calls are beneficial.
 *
 * @see https://better-auth.com/docs/concepts/session-management#cookie-cache
 */
export const authMiddleware = createMiddleware().server(async ({ next }) => {
  const user = await _getUser();

  if (!user) {
    throw createError({ message: "Unauthorized", status: 401 });
  }

  return next({ context: { user } });
});

/**
 * Same as authMiddleware, but skips the cookie cache and always fetches the session from the database.
 *
 * Recommended for sensitive/destructive operations, e.g. to prevent a user from
 * performing an action after their session has expired or been revoked.
 *
 * @see https://better-auth.com/docs/concepts/session-management#cookie-cache
 */
export const freshAuthMiddleware = createMiddleware().server(async ({ next }) => {
  const user = await _getUser({
    disableCookieCache: true,
  });

  if (!user) {
    throw createError({ message: "Unauthorized", status: 401 });
  }

  return next({ context: { user } });
});
