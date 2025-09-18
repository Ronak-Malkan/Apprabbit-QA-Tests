import { test, expect, request as pwRequest } from "@playwright/test";
const API = process.env.API_BASE || "https://api.apprabbit.app";

test("GET /authn/me -> 401 when Authorization missing", async () => {
  const api = await pwRequest.newContext({ baseURL: API });
  const res = await api.get("/api/auth/authn/me");
  expect(res.status()).toBe(401);
  const body = await res.json();
  expect(body.code).toBe("GUARD.NO_AUTH_HEADER");
  expect(body.loc).toBe("/api/auth/authn/me");
});

test("GET /authn/me -> 401 invalid token (well-formed)", async () => {
  const api = await pwRequest.newContext({ baseURL: API });
  const bad =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJpbnZhbGlkIiwiaWF0IjoxNjAwMDAwMDAwfQ.invalid";
  const res = await api.get("/api/auth/authn/me", {
    headers: { Authorization: `Bearer ${bad}` },
  });
  expect(res.status()).toBe(401);
  const body = await res.json();
  expect(body.code).toBe("GUARD.NO_TOKEN_AUTHN");
});

test("GET /authn/me -> 401 invalid token (garbage)", async () => {
  const api = await pwRequest.newContext({ baseURL: API });
  const res = await api.get("/api/auth/authn/me", {
    headers: { Authorization: "Bearer not-a-valid-jwt" },
  });
  expect(res.status()).toBe(401);
  const body = await res.json();
  expect(body.code).toBe("GUARD.NO_TOKEN_AUTHN");
});

test("POST /authn/refresh -> 400 bad refresh token (well-formed)", async () => {
  const api = await pwRequest.newContext({ baseURL: API });
  const res = await api.post("/api/auth/authn/refresh", {
    headers: { "content-type": "application/json" },
    data: {
      refreshToken:
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJiYWQifQ.invalid",
    },
  });
  expect(res.status()).toBe(400);
  const body = await res.json();
  expect(body.msg).toBe("Refresh Token invalid!");
  expect(body.loc).toBe("/api/auth/authn/refresh");
});
