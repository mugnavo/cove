import { expect, test } from "@playwright/test";

const MOCKATOO_ORIGIN = "https://app.mockatoo.globalunderdog.com";
const providers = [
  { id: "github", name: "GitHub" },
  { id: "google", name: "Google" },
];

const email = process.env.MOCKATOO_TEST_EMAIL;
const password = process.env.MOCKATOO_TEST_PASSWORD;

for (const provider of providers) {
  test(`${provider.name} sign-in redirects to the mock provider`, async ({ page, baseURL }) => {
    // Stay offline: abort the redirect and check where it was going.
    await page.context().route(`${MOCKATOO_ORIGIN}/**`, (route) => route.abort("blockedbyclient"));
    await page.goto("/login");

    const authorize = page.waitForRequest((request) => request.url().startsWith(MOCKATOO_ORIGIN));
    await page.getByRole("button", { name: `Continue with ${provider.name}` }).click();
    const url = new URL((await authorize).url());

    expect(url.pathname.startsWith(`/${provider.id}/`)).toBe(true);
    expect(url.searchParams.get("redirect_uri")).toBe(
      `${baseURL}/api/auth/callback/${provider.id}`,
    );
  });

  test(`a user can sign in with ${provider.name}`, async ({ page }) => {
    // Uses a free Mockatoo test account; skipped unless its credentials are set.
    test.skip(!email || !password, "Set MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to run.");

    await page.goto("/login");
    await page.getByRole("button", { name: `Continue with ${provider.name}` }).click();
    await page.waitForURL(`${MOCKATOO_ORIGIN}/**`);

    await page.locator("#email").fill(email!);
    await page.locator("#password").fill(password!);
    await page.getByRole("button", { name: "Log in with password" }).click();
    await page.getByRole("button", { name: "Authorize" }).click();

    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByText("Signed in as:")).toBeVisible();
  });
}
