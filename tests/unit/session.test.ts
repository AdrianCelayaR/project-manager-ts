/**
 * @jest-environment node
 */

jest.mock("@/_lib/db", () => ({
  prisma: {
    $transaction: jest.fn(),
    $queryRaw: jest.fn(),
    session: {
      create: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

import { prisma } from "@/_lib/db";
import { createSession, invalidateSession, isSessionValid, cleanExpiredSessions } from "@/_lib/auth/session";

const session = prisma.session;

beforeEach(() => {
  jest.clearAllMocks();
  (prisma.$transaction as jest.Mock).mockImplementation((callback) => callback(prisma));
  (prisma.$queryRaw as jest.Mock).mockResolvedValue([{ password: "verified-hash", active: true }]);
});

it("creates a 15-minute session and invalidates it by token", async () => {
  const now = Date.now();
  expect(await createSession("user-id", "token", "verified-hash")).toBe(true);
  expect(session.create).toHaveBeenCalledWith({
    data: expect.objectContaining({
      userId: "user-id",
      token: "token",
      expiresAt: expect.any(Date),
    }),
  });
  const data = (session.create as jest.Mock).mock.calls[0][0].data;
  expect(data.expiresAt.getTime()).toBeGreaterThanOrEqual(now + 15 * 60_000);
  expect(data.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 15 * 60_000);

  await invalidateSession("token");
  expect(session.deleteMany).toHaveBeenCalledWith({ where: { token: "token" } });
});

it("does not create a session when credentials have changed or the user is inactive", async () => {
  (prisma.$queryRaw as jest.Mock)
    .mockResolvedValueOnce([{ password: "new-hash", active: true }])
    .mockResolvedValueOnce([{ password: "verified-hash", active: false }])
    .mockResolvedValueOnce([]);
  expect(await createSession("user-id", "token", "verified-hash")).toBe(false);
  expect(await createSession("user-id", "token", "verified-hash")).toBe(false);
  expect(await createSession("user-id", "token", "verified-hash")).toBe(false);
  expect(session.create).not.toHaveBeenCalled();
});

it("rejects missing and expired sessions, deleting the expired session", async () => {
  (session.findUnique as jest.Mock)
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ id: "expired", expiresAt: new Date(0) })
    .mockResolvedValueOnce({ id: "active", expiresAt: new Date(Date.now() + 60_000) });

  expect(await isSessionValid("missing")).toBe(false);
  expect(await isSessionValid("expired")).toBe(false);
  expect(session.delete).toHaveBeenCalledWith({ where: { id: "expired" } });
  expect(await isSessionValid("active")).toBe(true);
});

it("only removes sessions that have expired", async () => {
  await cleanExpiredSessions();
  expect(session.deleteMany).toHaveBeenCalledWith({
    where: { expiresAt: { lt: expect.any(Date) } },
  });
});
