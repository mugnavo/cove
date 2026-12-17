import { expect, test } from "@playwright/test";

for (const path of ["/login", "/signup"]) {
  test(`${path} waits for hydration before accepting credentials`, async ({ page }) => {
    let releaseScripts = () => {};
    const scriptsReady = new Promise<void>((resolve) => {
      releaseScripts = resolve;
    });
    await page.route("**/*", async (route) => {
      if (route.request().resourceType() === "script") await scriptsReady;
      await route.fallback();
    });

    const form = page.locator("form");
    const email = form.getByLabel("Email", { exact: true });
    const password = form.locator('input[name="password"]');
    const submit = form.locator('button[type="submit"]');
    try {
      await page.goto(path, { waitUntil: "commit" });
      await expect(email).toBeDisabled();
      await expect(password).toBeDisabled();
      await expect(submit).toBeDisabled();
      await expect(form).toHaveAttribute("method", "post");
    } finally {
      releaseScripts();
    }

    await expect(email).toBeEditable();
    await expect(password).toBeEditable();
    await expect(submit).toBeEnabled();
  });
}
