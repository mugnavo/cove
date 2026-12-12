import "@tanstack/react-start/server-only";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { mockGitHub, mockGoogle } from "@mockatoo/connect-better-auth";
import { APIError } from "better-auth/api";
import { betterAuth } from "better-auth/minimal";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { ENV } from "varlock/env";

import { db } from "#/lib/db/index.ts";
import * as schema from "#/lib/db/schema/index.ts";
import { useLogger } from "#/lib/logger.server.ts";

const github = {
  clientId: ENV.GITHUB_CLIENT_ID!,
  clientSecret: ENV.GITHUB_CLIENT_SECRET!,
};
const google = {
  clientId: ENV.GOOGLE_CLIENT_ID!,
  clientSecret: ENV.GOOGLE_CLIENT_SECRET!,
};
// Local development and E2E tests can sign in through a mock provider with the same provider ids.
const mockOAuth = ENV.MOCK_OAUTH;

export const auth = betterAuth({
  baseURL: ENV.VITE_BASE_URL,
  onAPIError: {
    // Better Auth turns thrown errors into responses, so record unexpected ones on the wide event.
    // Providing this hook replaces Better Auth's own error logging.
    onError: (error) => {
      if (error instanceof APIError && error.status !== "INTERNAL_SERVER_ERROR") return;
      useLogger().error(error instanceof Error ? error : String(error));
    },
  },
  telemetry: {
    enabled: false,
  },
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  // https://better-auth.com/docs/integrations/tanstack#usage-tips
  plugins: [...(mockOAuth ? [mockGitHub(github), mockGoogle(google)] : []), tanstackStartCookies()],

  // https://better-auth.com/docs/concepts/session-management#session-caching
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },

  // https://better-auth.com/docs/concepts/oauth
  socialProviders: mockOAuth ? {} : { github, google },

  // Local sign-ins all come from one address and would share one rate-limit bucket.
  ...(mockOAuth && { rateLimit: { enabled: false } }),

  // https://better-auth.com/docs/authentication/email-password
  emailAndPassword: {
    enabled: true,
  },

  advanced: {
    database: {
      // https://better-auth.com/docs/adapters/drizzle#joins
      joins: true,
    },
  },
});
