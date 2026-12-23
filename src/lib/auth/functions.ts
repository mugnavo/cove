import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { getRequest, appendResponseHeader } from "@tanstack/react-start/server";

import { auth } from "#/lib/auth/auth.ts";
import { useLogger } from "#/lib/logger.server.ts";

/**
 * Meant to be called via `authQueryOptions()` in queries.ts, which the _auth layout route
 * uses to protect all child routes under it (e.g. _auth/app/*).
 *
 * To secure server functions or API routes, use `authMiddleware` from middleware.ts instead.
 */
export const $getUser = createServerFn({ method: "GET" }).handler(async () => {
  const user = await _getUser();
  return user;
});

interface GetUserServerQuery {
  disableCookieCache?: boolean | undefined;
  disableRefresh?: boolean | undefined;
}

/**
 * Server-only util that shares session logic between `$getUser` and the auth middleware.
 *
 * For server app logic, use `authMiddleware` instead.
 */
export const _getUser = createServerOnlyFn(async (query?: GetUserServerQuery) => {
  const session = await auth.api.getSession({
    headers: getRequest().headers,
    query,
    returnHeaders: true,
  });

  // Forward any Set-Cookie headers to the client, e.g. for session/cache refresh
  const cookies = session.headers?.getSetCookie();
  if (cookies?.length) {
    appendResponseHeader("Set-Cookie", cookies);
  }

  const user = session.response?.user || null;
  if (user) {
    useLogger().set({ user: { id: user.id } });
  }

  return user;
});
