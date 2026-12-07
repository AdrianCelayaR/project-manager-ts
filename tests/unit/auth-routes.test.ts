/**
 * @jest-environment node
 */

jest.mock("@/_lib/auth", () => ({
  verifyCredentials: jest.fn(),
  hashPassword: jest.fn(),
  signToken: jest.fn(),
  setAuthCookie: jest.fn(),
  createSession: jest.fn(),
}));
jest.mock("@/_lib/security", () => ({ rateLimit: jest.fn() }));
jest.mock("@/_lib/db", () => ({
  prisma: {
    user: { findUnique: jest.fn(), create: jest.fn() },
    role: { findUnique: jest.fn() },
  },
}));

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { createSession, hashPassword, setAuthCookie, signToken, verifyCredentials } from "@/_lib/auth";
import { rateLimit } from "@/_lib/security";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as register } from "@/app/api/auth/register/route";

const email = "test@example.com";
const password = "Password123!";

function request(path: string, body: object) {
  return new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  (rateLimit as jest.Mock).mockResolvedValue(null);
  (signToken as jest.Mock).mockReturnValue("signed-token");
  (createSession as jest.Mock).mockResolvedValue(true);
  (setAuthCookie as jest.Mock).mockResolvedValue(undefined);
  (hashPassword as jest.Mock).mockResolvedValue("hashed-password");
});

it("stops login before processing credentials when rate limited", async () => {
  (rateLimit as jest.Mock).mockResolvedValue(NextResponse.json({ error: "limited" }, { status: 429 }));
  expect((await login(request("/api/auth/login", { email, password }))).status).toBe(429);
  expect(verifyCredentials).not.toHaveBeenCalled();
});

it("rejects malformed or invalid credentials without creating a session", async () => {
  expect((await login(request("/api/auth/login", { email: "invalid", password }))).status).toBe(400);
  (verifyCredentials as jest.Mock).mockResolvedValue(null);
  expect((await login(request("/api/auth/login", { email, password }))).status).toBe(401);
  expect(createSession).not.toHaveBeenCalled();
  expect(setAuthCookie).not.toHaveBeenCalled();
});

it("creates a session before issuing the login cookie", async () => {
  (verifyCredentials as jest.Mock).mockResolvedValue({
    id: "user-1", email, name: "Test", roleName: "admin", passwordHash: "verified-hash",
  });
  const response = await login(request("/api/auth/login", { email, password }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ user: { id: "user-1", email, name: "Test", role: "admin" } });
  expect(createSession).toHaveBeenCalledWith("user-1", "signed-token", "verified-hash");
  expect(setAuthCookie).toHaveBeenCalledWith("signed-token");
  expect((createSession as jest.Mock).mock.invocationCallOrder[0])
    .toBeLessThan((setAuthCookie as jest.Mock).mock.invocationCallOrder[0]);
});

it("rejects login when the password changes before session creation", async () => {
  (verifyCredentials as jest.Mock).mockResolvedValue({
    id: "user-1", email, name: "Test", roleName: "admin", passwordHash: "old-hash",
  });
  (createSession as jest.Mock).mockResolvedValue(false);
  expect((await login(request("/api/auth/login", { email, password }))).status).toBe(401);
  expect(setAuthCookie).not.toHaveBeenCalled();
});

it("rejects duplicate registrations and missing default roles", async () => {
  const body = { email, password, name: "Test" };
  (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({ id: "existing" }).mockResolvedValueOnce(null);
  expect((await register(request("/api/auth/register", body))).status).toBe(409);
  (prisma.role.findUnique as jest.Mock).mockResolvedValue(null);
  expect((await register(request("/api/auth/register", body))).status).toBe(500);
  expect(prisma.user.create).not.toHaveBeenCalled();
});

it("ignores an attacker-supplied role and registers with the default user role", async () => {
  (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
  (prisma.role.findUnique as jest.Mock).mockResolvedValue({ id: "user-role", name: "user" });
  (prisma.user.create as jest.Mock).mockResolvedValue({
    id: "new-user", email, name: "Test", role: { name: "user" },
  });
  const response = await register(request("/api/auth/register", {
    email, password, name: "Test", roleId: "admin-role",
  }));
  expect(response.status).toBe(201);
  expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({
    data: { email, name: "Test", password: "hashed-password", roleId: "user-role" },
  }));
  expect((await response.json()).user.role).toBe("user");
  expect(createSession).toHaveBeenCalledWith("new-user", "signed-token", "hashed-password");
});
