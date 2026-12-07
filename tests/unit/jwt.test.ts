/**
 * @jest-environment node
 */

// Mock next/headers
jest.mock("next/headers", () => ({
  cookies: jest.fn(() => ({
    get: mockGetCookie,
    set: jest.fn(),
    delete: jest.fn(),
  })),
}));

jest.mock("@/_lib/db", () => ({
  prisma: { session: { findUnique: jest.fn() } },
}));

import jwt from "jsonwebtoken";
import { prisma } from "@/_lib/db";
import { signToken, verifyToken, getCurrentUser, requireAdmin } from "@/_lib/auth/jwt";

const mockGetCookie = jest.fn();
const mockFindSession = prisma.session.findUnique as jest.Mock;

describe("JWT utils", () => {
  const payload = {
    sub: "user-123",
    email: "test@example.com",
    role: "admin",
  };

  it("signs and verifies a token", () => {
    const token = signToken(payload);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");

    const decoded = verifyToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded!.sub).toBe(payload.sub);
    expect(decoded!.email).toBe(payload.email);
    expect(decoded!.role).toBe(payload.role);
  });

  it("issues distinct tokens for concurrent sessions", () => {
    expect(signToken(payload)).not.toBe(signToken(payload));
  });

  it("returns null for invalid token", () => {
    const result = verifyToken("invalid.token.here");
    expect(result).toBeNull();
  });

  it("returns null for empty string", () => {
    const result = verifyToken("");
    expect(result).toBeNull();
  });

  it("rejects forged tokens and tokens without an expiration", () => {
    const forged = jwt.sign(payload, "wrong-secret", { expiresIn: 900 });
    const withoutExpiration = jwt.sign(payload, process.env.JWT_SECRET!);
    expect(verifyToken(forged)).toBeNull();
    expect(verifyToken(withoutExpiration)).toBeNull();
  });

  describe("session authorization", () => {
    const sessionUser = { id: payload.sub, email: payload.email, active: true, role: { name: "admin" } };
    beforeEach(() => {
      jest.clearAllMocks();
      mockGetCookie.mockReturnValue({ value: signToken(payload) });
      mockFindSession.mockResolvedValue({
        userId: payload.sub,
        expiresAt: new Date(Date.now() + 60_000),
        user: sessionUser,
      });
    });

    it("rejects revoked or expired sessions", async () => {
      mockFindSession.mockResolvedValueOnce(null);
      expect(await getCurrentUser()).toBeNull();
      mockFindSession.mockResolvedValueOnce({ userId: payload.sub, expiresAt: new Date(0), user: sessionUser });
      expect(await getCurrentUser()).toBeNull();
    });

    it("rejects disabled users and a session belonging to another user", async () => {
      mockFindSession.mockResolvedValueOnce({ userId: payload.sub, expiresAt: new Date(Date.now() + 60_000), user: { ...sessionUser, active: false } });
      expect(await getCurrentUser()).toBeNull();
      mockFindSession.mockResolvedValueOnce({ userId: "other", expiresAt: new Date(Date.now() + 60_000), user: sessionUser });
      expect(await getCurrentUser()).toBeNull();
    });

    it("uses the current database role instead of stale token claims", async () => {
      mockFindSession.mockResolvedValueOnce({
        userId: payload.sub,
        expiresAt: new Date(Date.now() + 60_000),
        user: { ...sessionUser, role: { name: "user" } },
      });
      await expect(requireAdmin()).rejects.toMatchObject({ statusCode: 403 });
    });

    it("authorizes a valid active administrator", async () => {
      await expect(requireAdmin()).resolves.toMatchObject({ sub: payload.sub, role: "admin" });
    });
  });
});
