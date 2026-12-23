import { queryOptions } from "@tanstack/react-query";

import { $getUser } from "./functions";

/**
 * Mainly used in _auth/route.tsx, the layout that protects
 * all child routes under it (e.g. _auth/app/*).
 */
export const authQueryOptions = () =>
  queryOptions({
    queryKey: ["auth"],
    queryFn: ({ signal }) => $getUser({ signal }),
  });
