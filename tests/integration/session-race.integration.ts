import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

it("rejects stale credentials when session creation races with a password update", async () => {
  const databaseUrl = process.env.TEST_DATABASE_URL;
  if (!databaseUrl || new URL(databaseUrl).pathname !== "/project_catalog_test") {
    throw new Error("TEST_DATABASE_URL must point to a dedicated database named project_catalog_test");
  }
  const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  jest.doMock("@/_lib/db", () => ({ prisma }));
  const { createSession } = await import("@/_lib/auth/session");
  const id = randomUUID();
  const roleId = randomUUID();
  let releaseUpdate: (() => void) | undefined;
  const updateMayCommit = new Promise<void>((resolve) => { releaseUpdate = resolve; });
  let updateLocked: (() => void) | undefined;
  const updateHasLock = new Promise<void>((resolve) => { updateLocked = resolve; });

  try {
    await prisma.role.create({ data: { id: roleId, name: `race-${id}` } });
    await prisma.user.create({
      data: { id, email: `race-${id}@example.test`, password: "old-hash", roleId },
    });
    const update = prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id }, data: { password: "new-hash" } });
      updateLocked?.();
      await updateMayCommit;
      await tx.session.deleteMany({ where: { userId: id } });
    }, { timeout: 15_000 });
    await updateHasLock;
    const session = createSession(id, `race-token-${id}`, "old-hash");
    const early = await Promise.race([
      session.then(() => "finished"),
      new Promise<"waiting">((resolve) => setTimeout(() => resolve("waiting"), 200)),
    ]);
    releaseUpdate?.();
    await update;
    expect(early).toBe("waiting");
    expect(await session).toBe(false);
    expect(await prisma.session.count({ where: { userId: id } })).toBe(0);
  } finally {
    releaseUpdate?.();
    await prisma.user.deleteMany({ where: { id } });
    await prisma.role.deleteMany({ where: { id: roleId } });
    await prisma.$disconnect();
    jest.dontMock("@/_lib/db");
  }
});
