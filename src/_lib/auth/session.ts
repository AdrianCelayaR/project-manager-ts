import { prisma } from "@/_lib/db";
import { randomUUID } from "crypto";

export async function createSession(userId: string, token: string, passwordHash: string): Promise<boolean> {
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  return prisma.$transaction(async (tx) => {
    // Serialize session creation with password changes on the same user.
    const users = await tx.$queryRaw<{ password: string; active: boolean }[]>`
      SELECT "password", "active" FROM "users" WHERE "id" = ${userId} FOR UPDATE
    `;
    if (!users[0]?.active || users[0].password !== passwordHash) return false;
    await tx.session.create({
      data: { id: randomUUID(), userId, token, expiresAt },
    });
    return true;
  });
}

export async function invalidateSession(token: string): Promise<void> {
  await prisma.session.deleteMany({ where: { token } });
}

export async function isSessionValid(token: string): Promise<boolean> {
  const session = await prisma.session.findUnique({ where: { token } });
  if (!session) return false;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } });
    return false;
  }
  return true;
}

export async function cleanExpiredSessions(): Promise<void> {
  await prisma.session.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });
}
