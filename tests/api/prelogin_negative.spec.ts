import { test, expect, request as pwRequest } from "@playwright/test";
const API = process.env.API_BASE || "https://api.apprabbit.app";

test("GET /authn/login?email=unknown -> 200(empty) or 401/404", async () => {
  const api = await pwRequest.newContext({ baseURL: API });
  const bogus = `nope_${Date.now()}@example.invalid`;
  const res = await api.get("/api/auth/authn/login", {
    params: { email: bogus },
  });
  expect([200, 401, 404]).toContain(res.status());
  if (res.status() === 200) {
    const body = await res.json();
    expect(Array.isArray(body?.availableApps)).toBeTruthy();
    expect(body.availableApps.length).toBe(0);
  }
});
