import { test, expect, request as pwRequest } from "@playwright/test";
import "dotenv/config";

const API = process.env.API_BASE || "https://api.apprabbit.app";

test("API auth: prelogin -> login -> refresh -> me", async () => {
  const email = process.env.AR_EMAIL!;
  const password = process.env.AR_PASSWORD!;
  const api = await pwRequest.newContext({ baseURL: API });

  // 1) pre-login: get appId (or use AR_APP_ID)
  let appId = process.env.AR_APP_ID || "";
  if (!appId) {
    const pre = await api.get("/api/auth/authn/login", { params: { email } });
    expect(
      pre.ok(),
      `prelogin failed: ${pre.status()} ${await pre.text()}`
    ).toBeTruthy();
    appId = (await pre.json())?.availableApps?.[0]?.appId;
    expect(appId, "no appId from prelogin").toBeTruthy();
  }

  // 2) login
  const login = await api.post(`/api/auth/authn/login/${appId}`, {
    headers: { "content-type": "application/json" },
    data: { email, password },
  });
  expect(login.status()).toBe(201);
  const { accessToken, refreshToken } = await login.json();
  expect(accessToken).toBeTruthy();
  expect(refreshToken).toBeTruthy();

  // 3) refresh
  const refresh = await api.post("/api/auth/authn/refresh", {
    headers: { "content-type": "application/json" },
    data: { refreshToken },
  });
  expect(refresh.status()).toBe(201);
  const tokens2 = await refresh.json();
  expect(tokens2.accessToken).toBeTruthy();

  // 4) me
  const me = await api.get("/api/auth/authn/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  expect(me.status()).toBe(200);
  const body = await me.json();
  expect(body?.authn?.appId).toMatch(/[0-9a-f-]{36}/i);
  expect(Array.isArray(body?.policies)).toBe(true);
});
