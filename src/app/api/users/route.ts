import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { hashPassword, requireAdmin } from "@/_lib/auth";
import { createUserSchema, handleApiError, AppError } from "@/_lib/utils";

// GET /api/users - List all users (admin only)
export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        active: true,
        role: { select: { id: true, name: true } },
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/users - Create user (admin only)
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = createUserSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError("Email already in use", 409, "EMAIL_EXISTS");
    }

    const hashedPassword = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        roleId: data.roleId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        active: true,
        role: { select: { id: true, name: true } },
        createdAt: true,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
