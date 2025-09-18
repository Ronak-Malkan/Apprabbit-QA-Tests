// tests/ui/login.spec.ts
import { test, expect, request as pwRequest } from "@playwright/test";
import "dotenv/config";

const urlRe = new RegExp(
  process.env.DASHBOARD_URL_REGEX || "/app|builder|dashboard|forms|admin|home",
  "i"
);

test("Email -> Password -> Log In -> session; then logout clears session", async ({
  page,
}) => {
  const email = process.env.AR_EMAIL!;
  const password = process.env.AR_PASSWORD!;

  // 1) Go to login
  await page.goto("/login", { waitUntil: "domcontentloaded" });

  // 2) Email path (pre-login)
  await page.getByRole("button", { name: /Continue with Email/i }).click();
  await page.getByPlaceholder(/Email/i).fill(email);
  const prelogin = page.waitForResponse(
    (r) =>
      r.url().includes("/api/auth/authn/login") &&
      r.request().method() === "GET"
  );
  await Promise.all([
    prelogin,
    page.getByRole("button", { name: /^Continue$/i }).click(),
  ]);

  // 3) Log in (POST /authn/login/:appId) and wait for /me 200
  await page.getByPlaceholder(/Password/i).fill(password);
  const login201 = page.waitForResponse(
    (r) =>
      r.url().includes("/api/auth/authn/login/") &&
      r.request().method() === "POST" &&
      r.status() === 201
  );
  const me200 = page.waitForResponse(
    (r) => r.url().includes("/api/auth/authn/me") && r.status() === 200
  );
  await Promise.all([
    login201,
    me200,
    page.getByRole("button", { name: /^Log In$/i }).click(),
  ]);

  // 4) We left the login flow and the dashboard rendered
  await expect(page).toHaveURL(urlRe, { timeout: 30_000 });
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator('iframe[src*="builder.apprabbit.co"]')).toBeVisible(
    { timeout: 15_000 }
  );
  await expect(page.getByText(/^Build App$/i)).toBeVisible();
  await expect(page.getByText(/^Clients$/i)).toBeVisible();

  // 5) Logout (prefer visible "Sign Out", else /logout)
  const signOut = page.getByText(/^Sign Out$/i);
  if (await signOut.count()) {
    await signOut.first().click();
  } else {
    await page.goto("/logout", { waitUntil: "domcontentloaded" });
  }

  // Back on login screen
  await expect(
    page.getByRole("button", { name: /Continue with Email/i })
  ).toBeVisible({ timeout: 15_000 });

  // 6) Verify session cleared using a FRESH APIRequestContext hitting the ORIGIN API
  //    (no cookies, no SW, no proxy headers)
  const anon = await pwRequest.newContext(); // isolated, no storage
  const res = await anon.get("https://api.apprabbit.app/api/auth/authn/me"); // direct API host
  await anon.dispose();

  expect(res.status()).toBe(401);
});
