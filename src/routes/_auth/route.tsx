import { noop } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { authQueryOptions } from "#/lib/auth/queries.ts";

/**
 * This is the _auth layout, which enables 'protected routes'
 * for all child routes under _auth (e.g. _auth/app/*)
 */
export const Route = createFileRoute("/_auth")({
  component: Outlet,
  beforeLoad: async ({ context }) => {
    /**
     * beforeLoad runs on every navigation and prefetch, so we cache the user with
     * TanStack Query to speed up navigation and reduce client-to-server calls.
     * Better Auth's cookieCache (see `/lib/auth/auth.ts`) further reduces
     * server-to-database calls.
     *
     * This is NOT a server-side security guarantee. API routes and server functions
     * that require auth must use authMiddleware, see `/lib/auth/middleware.ts`
     */
    const user = await context.queryClient.query({
      ...authQueryOptions(),
      staleTime: "static",
    });
    void context.queryClient.query(authQueryOptions()).catch(noop);

    if (!user) {
      throw redirect({ to: "/login" });
    }

    /**
     * If you need auth data in other loaders/beforeLoad, use `authQueryOptions`
     * with `context.queryClient`, like we do here.
     *
     * Prefer this over passing the user through router/loader context,
     * so revalidation stays centralized in TanStack Query.
     */
  },
});
