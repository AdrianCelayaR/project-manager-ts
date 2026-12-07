/**
 * @jest-environment node
 */

jest.mock("@/_lib/db", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    authRateLimit: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
  },
}));

import { NextRequest } from "next/server";
import { prisma } from "@/_lib/db";
import { rateLimit } from "@/_lib/security/rate-limit";

const query = prisma.$queryRaw as jest.Mock;
const originalTrust = process.env.TRUST_PROXY_IP;

afterEach(() => {
  if (originalTrust === undefined) delete process.env.TRUST_PROXY_IP;
  else process.env.TRUST_PROXY_IP = originalTrust;
  jest.clearAllMocks();
});

it("returns 429 with Retry-After after the login limit", async () => {
  query.mockResolvedValueOnce([{ count: 10, retryAfter: 30 }]);
  query.mockResolvedValueOnce([{ count: 11, retryAfter: 29 }]);
  const request = new NextRequest("http://localhost/api/auth/login");
  expect(await rateLimit(request, "login")).toBeNull();
  const blocked = await rateLimit(request, "login");
  expect(blocked?.status).toBe(429);
  expect(blocked?.headers.get("retry-after")).toBe("29");
});

it("fails closed when the trusted proxy does not provide a valid client IP", async () => {
  process.env.TRUST_PROXY_IP = "true";
  const request = new NextRequest("http://localhost/api/auth/login", { headers: { "x-real-ip": "invalid" } });
  await expect(rateLimit(request, "login")).rejects.toMatchObject({ statusCode: 503 });
  expect(query).not.toHaveBeenCalled();
});
