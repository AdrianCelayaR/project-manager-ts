import { Prisma, type PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { registerSchema, type RegisterInput } from "../utils/validators";

export async function provisionFirstAdmin(prisma: PrismaClient, input: RegisterInput): Promise<void> {
  const { email, name, password } = registerSchema.parse(input);
  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.$transaction(async (transaction) => {
    const existingAdmin = await transaction.user.findFirst({ where: { role: { name: "admin" } } });
    if (existingAdmin) throw new Error("An administrator already exists; bootstrap is not allowed.");
    if (await transaction.user.findUnique({ where: { email } })) {
      throw new Error("That email already belongs to a user.");
    }

    const adminRole = await transaction.role.upsert({
      where: { name: "admin" }, update: {}, create: { name: "admin" },
    });
    await transaction.role.upsert({
      where: { name: "user" }, update: {}, create: { name: "user" },
    });
    await transaction.user.create({
      data: { email, name, password: hashedPassword, roleId: adminRole.id },
    });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
