import { createHash } from "crypto";
import { isIP } from "net";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { AppError } from "@/_lib/utils/errors";

const limits = {
  login: { requests: 10, windowMs: 15 * 60_000 },
  register: { requests: 5, windowMs: 60 * 60_000 },
} as const;

let lastCleanup = 0;

export async function rateLimit(
  request: NextRequest,
  scope: keyof typeof limits,
): Promise<NextResponse | null> {
  let source = "shared";
  if (process.env.TRUST_PROXY_IP === "true") {
    const ip = request.headers.get("x-real-ip")?.trim();
    if (!ip || !isIP(ip)) {
      throw new AppError("Trusted client IP is unavailable", 503, "CLIENT_IP_UNAVAILABLE");
    }
    source = ip;
  }

  const key = createHash("sha256").update(`${scope}:${source}`).digest("hex");
  const { requests, windowMs } = limits[scope];
  const rows = await prisma.$queryRaw<{ count: number; retryAfter: number }[]>`
    INSERT INTO "auth_rate_limits" ("key", "count", "expires_at")
    VALUES (${key}, 1, CURRENT_TIMESTAMP + (${windowMs} * INTERVAL '1 millisecond'))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "auth_rate_limits"."expires_at" <= CURRENT_TIMESTAMP
        THEN 1 ELSE "auth_rate_limits"."count" + 1 END,
      "expires_at" = CASE WHEN "auth_rate_limits"."expires_at" <= CURRENT_TIMESTAMP
        THEN CURRENT_TIMESTAMP + (${windowMs} * INTERVAL '1 millisecond')
        ELSE "auth_rate_limits"."expires_at" END
    RETURNING "count", GREATEST(1, CEIL(EXTRACT(EPOCH FROM ("expires_at" - CURRENT_TIMESTAMP))))::int AS "retryAfter"
  `;

  if (Date.now() - lastCleanup >= 60_000) {
    await prisma.authRateLimit.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    lastCleanup = Date.now();
  }

  if (rows[0].count <= requests) return null;
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    { status: 429, headers: { "Retry-After": String(rows[0].retryAfter), "Cache-Control": "no-store" } },
  );
}
