import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { hashPassword, signToken, setAuthCookie, createSession } from "@/_lib/auth";
import { registerSchema, handleApiError, AppError } from "@/_lib/utils";
import { rateLimit } from "@/_lib/security";

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimit(request, "register");
    if (limited) return limited;
    const body = await request.json();
    const { email, password, name } = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError("Email already registered", 409, "EMAIL_EXISTS");
    }

    // Assign default "user" role
    const userRole = await prisma.role.findUnique({ where: { name: "user" } });
    if (!userRole) {
      throw new AppError("Default role not configured", 500, "ROLE_MISSING");
    }

    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        roleId: userRole.id,
      },
      include: { role: true },
    });

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role.name,
    });

    if (!await createSession(user.id, token, hashedPassword)) {
      throw new AppError("Unable to create session", 409, "SESSION_REJECTED");
    }
    await setAuthCookie(token);

    return NextResponse.json(
      {
        user: { id: user.id, email: user.email, name: user.name, role: user.role.name },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
