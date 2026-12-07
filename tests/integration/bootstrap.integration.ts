import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { provisionFirstAdmin } from "@/_lib/auth/bootstrap";

const databaseUrl = process.env.TEST_DATABASE_URL;
const prefix = `bootstrap-${randomUUID()}`;
const password = "Bootstrap123!";
let prisma: PrismaClient;
const createdRoleIds: string[] = [];

beforeAll(async () => {
  if (!databaseUrl || new URL(databaseUrl).pathname !== "/project_catalog_test") {
    throw new Error("TEST_DATABASE_URL must point to a dedicated database named project_catalog_test");
  }
  prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  if (await prisma.user.count({ where: { role: { name: "admin" } } })) {
    throw new Error("Bootstrap integration test requires a database without administrators.");
  }
  const existingRoles = await prisma.role.findMany({ where: { name: { in: ["admin", "user"] } } });
  const existingIds = new Set(existingRoles.map((role) => role.id));

  const results = await Promise.allSettled([
    provisionFirstAdmin(prisma, { name: "First", email: `${prefix}-1@example.test`, password }),
    provisionFirstAdmin(prisma, { name: "Second", email: `${prefix}-2@example.test`, password }),
  ]);
  const roles = await prisma.role.findMany({ where: { name: { in: ["admin", "user"] } } });
  createdRoleIds.push(...roles.filter((role) => !existingIds.has(role.id)).map((role) => role.id));
  expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
  expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
});

afterAll(async () => {
  if (!prisma) return;
  await prisma.user.deleteMany({ where: { email: { startsWith: prefix } } });
  await prisma.role.deleteMany({ where: { id: { in: createdRoleIds } } });
  await prisma.$disconnect();
});

it("creates only one administrator under concurrency and never stores the plaintext password", async () => {
  const admins = await prisma.user.findMany({ where: { role: { name: "admin" } } });
  expect(admins).toHaveLength(1);
  expect(admins[0].email).toMatch(prefix);
  expect(admins[0].password).not.toBe(password);
  expect(await bcrypt.compare(password, admins[0].password)).toBe(true);
  expect(await prisma.role.findUnique({ where: { name: "user" } })).not.toBeNull();
  await prisma.user.update({ where: { id: admins[0].id }, data: { active: false } });
  await expect(provisionFirstAdmin(prisma, {
    name: "Third", email: `${prefix}-3@example.test`, password,
  })).rejects.toThrow("administrator already exists");
});

it("refuses to accept administrator credentials from non-interactive input", () => {
  const result = spawnSync(process.execPath, [
    require.resolve("ts-node/dist/bin.js"),
    "--compiler-options", '{"module":"CommonJS"}',
    "scripts/bootstrap-admin.ts",
  ], {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: databaseUrl },
    encoding: "utf8",
    input: "",
  });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("interactively in a terminal");
});
