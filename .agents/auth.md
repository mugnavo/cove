# Auth Conventions

- Better Auth config lives in `src/lib/auth/auth.ts`, with shared utilities alongside it in `src/lib/auth/*`.
- In components, read auth data with `useAuth` or `useAuthSuspense` from `src/lib/auth/hooks.ts`. In loaders and `beforeLoad`, read `authQueryOptions` through `context.queryClient`, following `src/routes/_auth/route.tsx`.
- Put protected routes under `src/routes/_auth/` and guest-only routes (login, signup) under `src/routes/_guest/`.
- Route guards only protect navigation, and server functions are directly callable over HTTP. Every server function that requires auth must apply `authMiddleware` or `freshAuthMiddleware` from `src/lib/auth/middleware.ts`, even when called from a protected route.
- Default to `authMiddleware`, which accepts cached session state. Use `freshAuthMiddleware` for destructive or security-sensitive operations.
- Take the user from middleware context, never from client input.
