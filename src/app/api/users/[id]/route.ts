import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { hashPassword, requireAdmin } from "@/_lib/auth";
import { updateUserSchema, handleApiError, AppError } from "@/_lib/utils";

type RouteParams = { params: Promise<{ id: string }> };

// GET /api/users/:id
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        active: true,
        role: { select: { id: true, name: true } },
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError("User not found", 404, "NOT_FOUND");
    }

    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}

// PUT /api/users/:id
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const data = updateUserSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("User not found", 404, "NOT_FOUND");
    }

    // If email is being changed, check uniqueness
    if (data.email && data.email !== existing.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email: data.email } });
      if (emailTaken) {
        throw new AppError("Email already in use", 409, "EMAIL_EXISTS");
      }
    }

    const updateData: Record<string, unknown> = {};
    if (data.email) updateData.email = data.email;
    if (data.name !== undefined) updateData.name = data.name;
    if (data.roleId) updateData.roleId = data.roleId;
    if (data.active !== undefined) updateData.active = data.active;
    if (data.password) updateData.password = await hashPassword(data.password);

    const user = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          email: true,
          name: true,
          active: true,
          role: { select: { id: true, name: true } },
          updatedAt: true,
        },
      });
      if (data.password) await tx.session.deleteMany({ where: { userId: id } });
      return updated;
    });

    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/users/:id
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("User not found", 404, "NOT_FOUND");
    }

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ message: "User deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
