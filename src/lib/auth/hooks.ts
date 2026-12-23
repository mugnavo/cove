import { useQuery, useSuspenseQuery } from "@tanstack/react-query";

import { authQueryOptions } from "./queries";

/**
 * Use these hooks to read auth data in components.
 * They share the same deduped query as beforeLoad in the _auth layout,
 * so they don't cause unnecessary duplicate calls.
 *
 * In loaders/beforeLoad, use `authQueryOptions` from queries.ts with `context.queryClient` instead.
 */

export function useAuth() {
  const { data: user, isPending } = useQuery(authQueryOptions());
  return { user, isPending };
}

export function useAuthSuspense() {
  const { data: user } = useSuspenseQuery(authQueryOptions());
  return { user };
}
