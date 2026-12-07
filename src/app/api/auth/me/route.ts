import { NextResponse } from "next/server";
import { getCurrentUser } from "@/_lib/auth";
import { prisma } from "@/_lib/db";
import { handleApiError } from "@/_lib/utils";

export async function GET() {
  try {
    const payload = await getCurrentUser();
    if (!payload) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: { select: { name: true } } },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role.name },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
