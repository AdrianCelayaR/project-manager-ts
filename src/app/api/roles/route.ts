import { NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { handleApiError } from "@/_lib/utils";
import { requireAdmin } from "@/_lib/auth";

// GET /api/roles - List all roles (admin only)
export async function GET() {
  try {
    await requireAdmin();
    const roles = await prisma.role.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ roles });
  } catch (error) {
    return handleApiError(error);
  }
}
