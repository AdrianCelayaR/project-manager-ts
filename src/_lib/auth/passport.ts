import bcrypt from "bcrypt";
import { prisma } from "@/_lib/db";

const SALT_ROUNDS = 12;

export async function verifyCredentials(
  email: string,
  password: string
): Promise<{ id: string; email: string; name: string | null; roleId: string; roleName: string; passwordHash: string } | null> {
  const user = await prisma.user.findUnique({
    where: { email, active: true },
    include: { role: true },
  });

  if (!user) return null;

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roleId: user.roleId,
    roleName: user.role.name,
    passwordHash: user.password,
  };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}
