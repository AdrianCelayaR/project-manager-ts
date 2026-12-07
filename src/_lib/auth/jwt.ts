import jwt, { type SignOptions } from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "@/_lib/db";
import { AppError } from "@/_lib/utils/errors";
import { randomUUID } from "crypto";

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

const JWT_EXPIRATION_SECONDS = 15 * 60; // 15 minutes
const COOKIE_NAME = "session_token";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required");
  if (process.env.NODE_ENV === "production" && (
    Buffer.byteLength(secret, "utf8") < 32 ||
    secret === "change-this-to-a-secure-random-string-min-32-chars" ||
    secret === "dev-secret-change-in-production-min-32-chars!"
  )) {
    throw new Error("JWT_SECRET must be a unique secret of at least 32 bytes");
  }
  return secret;
}

export function signToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  const options: SignOptions = { expiresIn: JWT_EXPIRATION_SECONDS, jwtid: randomUUID() };
  return jwt.sign(payload, getJwtSecret(), options);
}

export function verifyToken(token: string): JwtPayload | null {
  const secret = getJwtSecret();
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.exp !== "number"
    ) return null;
    return { sub: payload.sub, email: payload.email, role: payload.role, iat: payload.iat, exp: payload.exp };
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 15, // 15 minutes
    path: "/",
  });
}

export async function getAuthCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<JwtPayload | null> {
  const token = await getAuthCookie();
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: { include: { role: true } } },
  });
  if (!session || session.userId !== payload.sub || session.expiresAt <= new Date() || !session.user.active) {
    return null;
  }
  return { ...payload, email: session.user.email, role: session.user.role.name };
}

export async function requireAdmin(): Promise<JwtPayload> {
  const user = await getCurrentUser();
  if (!user) throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
  if (user.role !== "admin") throw new AppError("Forbidden", 403, "FORBIDDEN");
  return user;
}
