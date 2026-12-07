import { spawn, type ChildProcess } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createServer } from "node:net";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const databaseUrl = process.env.TEST_DATABASE_URL;
const origin = "https://integration.example.test";
const password = "Integration123!";
const runId = randomUUID();
const emailPrefix = `integration-${runId}`;
const productName = `integration-${runId}`;
const ipSuffix = randomBytes(2);
const clientIp = `198.18.${ipSuffix[0]}.${ipSuffix[1]}`;
const limitIp = `198.19.${ipSuffix[0]}.${ipSuffix[1]}`;
const rateKeys = ["login", "register"].flatMap((scope) =>
  [clientIp, limitIp].map((ip) => createHash("sha256").update(`${scope}:${ip}`).digest("hex")),
);

let prisma: PrismaClient;
let server: ChildProcess | undefined;
let serverOutput = "";
let baseUrl: string;
let adminId: string;
let userRoleId: string;
let adminCookie: string;
let userCookie: string;
const createdRoleIds: string[] = [];

async function unusedPort(): Promise<number> {
  const listener = createServer();
  await new Promise<void>((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const address = listener.address();
  if (!address || typeof address === "string") throw new Error("Cannot determine test port");
  await new Promise<void>((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return address.port;
}

async function request(
  path: string,
  options: { method?: string; body?: object; cookie?: string; origin?: string | null; ip?: string } = {},
) {
  const headers: Record<string, string> = { "x-real-ip": options.ip ?? clientIp };
  if (options.origin !== null) headers.origin = options.origin ?? origin;
  if (options.cookie) headers.cookie = options.cookie;
  if (options.body) headers["content-type"] = "application/json";
  return fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    redirect: "manual",
  });
}

async function login(email: string): Promise<string> {
  const response = await request("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  expect(response.status).toBe(200);
  const cookie = response.headers.get("set-cookie");
  expect(cookie).toContain("session_token=");
  expect(cookie).toContain("HttpOnly");
  expect(cookie).toContain("Secure");
  return cookie!.split(";")[0];
}

beforeAll(async () => {
  if (!databaseUrl || new URL(databaseUrl).pathname !== "/project_catalog_test") {
    throw new Error("TEST_DATABASE_URL must point to a dedicated database named project_catalog_test");
  }
  prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });

  async function role(name: string) {
    const existing = await prisma.role.findUnique({ where: { name } });
    if (existing) return existing;
    const created = await prisma.role.create({ data: { name } });
    createdRoleIds.push(created.id);
    return created;
  }
  const adminRole = await role("admin");
  const userRole = await role("user");
  userRoleId = userRole.id;
  const hashedPassword = await bcrypt.hash(password, 4);
  const admin = await prisma.user.create({
    data: { email: `${emailPrefix}-admin@example.test`, password: hashedPassword, roleId: adminRole.id },
  });
  adminId = admin.id;
  await prisma.user.create({
    data: { email: `${emailPrefix}-user@example.test`, password: hashedPassword, roleId: userRoleId },
  });

  const port = await unusedPort();
  baseUrl = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port)], {
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
      NODE_ENV: "production",
      APP_ORIGIN: origin,
      JWT_SECRET: "integration-test-secret-only-not-for-production-12345",
      TRUST_PROXY_IP: "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  server.stdout?.on("data", (chunk: Buffer) => { serverOutput += chunk.toString(); });
  server.stderr?.on("data", (chunk: Buffer) => { serverOutput += chunk.toString(); });

  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Test server exited:\n${serverOutput}`);
    try {
      const response = await fetch(baseUrl, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch (error) {
      if (typeof error !== "object" || error === null) throw error;
      const cause = "cause" in error ? error.cause : undefined;
      const refused = typeof cause === "object" && cause !== null && "code" in cause && cause.code === "ECONNREFUSED";
      const timeout = "name" in error && error.name === "TimeoutError";
      if (!refused && !timeout) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Test server did not start:\n${serverOutput}`);
});

afterAll(async () => {
  if (server && server.exitCode === null) {
    const child = server;
    const stopped = new Promise<void>((resolve) => child.once("exit", () => resolve()));
    child.kill("SIGTERM");
    const timeout = setTimeout(() => child.kill("SIGKILL"), 5000);
    await stopped;
    clearTimeout(timeout);
  }
  if (prisma) {
    await prisma.product.deleteMany({ where: { name: { startsWith: productName } } });
    await prisma.user.deleteMany({ where: { email: { startsWith: emailPrefix } } });
    await prisma.authRateLimit.deleteMany({ where: { key: { in: rateKeys } } });
    await prisma.role.deleteMany({ where: { id: { in: createdRoleIds } } });
    await prisma.$disconnect();
  }
});

it("enforces origin, authentication and current authorization", async () => {
  expect((await request("/api/auth/login", { method: "POST", origin: null })).status).toBe(403);
  expect((await request("/api/auth/login", { method: "POST", origin: "https://attacker.example" })).status).toBe(403);
  expect((await request("/api/users")).status).toBe(401);
  expect((await request("/api/users", { cookie: "session_token=forged" })).status).toBe(401);
  expect((await request("/admin/dashboard")).status).toBe(307);

  adminCookie = await login(`${emailPrefix}-admin@example.test`);
  userCookie = await login(`${emailPrefix}-user@example.test`);
  expect((await request("/api/users", { cookie: adminCookie })).status).toBe(200);
  expect((await request("/api/users", { cookie: userCookie })).status).toBe(403);
  expect((await request("/admin/dashboard", { cookie: userCookie })).status).toBe(307);

  await prisma.user.update({ where: { id: adminId }, data: { roleId: userRoleId } });
  try {
    expect((await request("/api/users", { cookie: adminCookie })).status).toBe(403);
  } finally {
    const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: "admin" } });
    await prisma.user.update({ where: { id: adminId }, data: { roleId: adminRole.id } });
  }
});

it("shows only active products in the public catalog", async () => {
  await prisma.product.createMany({
    data: [
      { name: productName, price: 12.5, stock: 1, active: true },
      { name: `${productName}-inactive`, price: 5, stock: 1, active: false },
    ],
  });
  const response = await request("/catalogo");
  expect(response.status).toBe(200);
  const html = await response.text();
  expect(html).toContain(productName);
  expect(html).not.toContain(`${productName}-inactive`);
  expect((await request("/catalogo?page=-1")).status).toBe(404);
  await prisma.product.deleteMany({ where: { name: { startsWith: productName } } });
});

it("revokes all sessions when a password changes but preserves them for other edits", async () => {
  const secondCookie = await login(`${emailPrefix}-user@example.test`);
  const user = await prisma.user.findUniqueOrThrow({ where: { email: `${emailPrefix}-user@example.test` } });
  const path = `/api/users/${user.id}`;

  expect((await request(path, { method: "PUT", cookie: adminCookie, body: { name: "Updated" } })).status).toBe(200);
  expect((await request("/api/auth/me", { cookie: userCookie })).status).toBe(200);
  expect((await request(path, { method: "PUT", cookie: adminCookie, body: { password: "Changed123!" } })).status).toBe(200);
  expect((await request("/api/auth/me", { cookie: userCookie })).status).toBe(401);
  expect((await request("/api/auth/me", { cookie: secondCookie })).status).toBe(401);
  expect((await request("/api/auth/login", {
    method: "POST", body: { email: user.email, password },
  })).status).toBe(401);
  expect((await request("/api/auth/login", {
    method: "POST", body: { email: user.email, password: "Changed123!" },
  })).status).toBe(200);
});

it("creates, updates and deletes a product and a user through the admin API", async () => {
  const createdProduct = await request("/api/products", {
    method: "POST", cookie: adminCookie,
    body: { name: productName, description: "Test", price: 12.5, stock: 3 },
  });
  expect(createdProduct.status).toBe(201);
  const { product } = await createdProduct.json();
  const productPath = `/api/products/${product.id}`;
  const updatedProduct = await request(productPath, {
    method: "PUT", cookie: adminCookie, body: { price: 15, description: null },
  });
  expect(updatedProduct.status).toBe(200);
  expect((await updatedProduct.json()).product).toMatchObject({ price: 15, description: null });
  expect((await request(productPath, { method: "DELETE", cookie: adminCookie })).status).toBe(200);
  expect((await request(productPath, { cookie: adminCookie })).status).toBe(404);

  const createdUser = await request("/api/users", {
    method: "POST", cookie: adminCookie,
    body: { email: `${emailPrefix}-created@example.test`, name: "Integration", password, roleId: userRoleId },
  });
  expect(createdUser.status).toBe(201);
  const { user } = await createdUser.json();
  const userPath = `/api/users/${user.id}`;
  const updatedUser = await request(userPath, { method: "PUT", cookie: adminCookie, body: { name: "Updated" } });
  expect(updatedUser.status).toBe(200);
  expect((await updatedUser.json()).user.name).toBe("Updated");
  expect((await request(userPath, { method: "DELETE", cookie: adminCookie })).status).toBe(200);
  expect((await request(userPath, { cookie: adminCookie })).status).toBe(404);
});

it("registers only a non-admin user and revokes sessions on logout", async () => {
  const registered = await request("/api/auth/register", {
    method: "POST",
    body: { email: `${emailPrefix}-registered@example.test`, name: "Registered", password },
  });
  expect(registered.status).toBe(201);
  expect((await registered.json()).user.role).toBe("user");
  expect((await request("/api/auth/logout", { method: "POST", cookie: adminCookie })).status).toBe(200);
  expect((await request("/api/users", { cookie: adminCookie })).status).toBe(401);
});

it("enforces the exact login limit concurrently and rejects missing trusted IPs", async () => {
  const responses = await Promise.all(Array.from({ length: 11 }, () =>
    request("/api/auth/login", { method: "POST", body: {}, ip: limitIp }),
  ));
  expect(responses.filter((response) => response.status === 400)).toHaveLength(10);
  const blocked = responses.filter((response) => response.status === 429);
  expect(blocked).toHaveLength(1);
  expect(Number(blocked[0].headers.get("retry-after"))).toBeGreaterThan(0);
  expect((await request("/api/auth/login", { method: "POST", body: {}, ip: clientIp })).status).toBe(400);

  const key = createHash("sha256").update(`login:${limitIp}`).digest("hex");
  await prisma.authRateLimit.update({ where: { key }, data: { expiresAt: new Date(0) } });
  expect((await request("/api/auth/login", { method: "POST", body: {}, ip: limitIp })).status).toBe(400);

  for (let attempt = 0; attempt < 5; attempt++) {
    expect((await request("/api/auth/register", { method: "POST", body: {}, ip: limitIp })).status).toBe(400);
  }
  expect((await request("/api/auth/register", { method: "POST", body: {}, ip: limitIp })).status).toBe(429);
  const noIp = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST", headers: { origin, "content-type": "application/json" }, body: "{}",
  });
  expect(noIp.status).toBe(503);
});
