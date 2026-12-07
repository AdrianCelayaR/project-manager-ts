import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { updateProductSchema, handleApiError, AppError } from "@/_lib/utils";
import { requireAdmin } from "@/_lib/auth";

type RouteParams = { params: Promise<{ id: string }> };

// GET /api/products/:id
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      throw new AppError("Product not found", 404, "NOT_FOUND");
    }

    return NextResponse.json({ product: { ...product, price: Number(product.price) } });
  } catch (error) {
    return handleApiError(error);
  }
}

// PUT /api/products/:id
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const data = updateProductSchema.parse(body);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Product not found", 404, "NOT_FOUND");
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({ product: { ...product, price: Number(product.price) } });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/products/:id
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Product not found", 404, "NOT_FOUND");
    }

    await prisma.product.delete({ where: { id } });

    return NextResponse.json({ message: "Product deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
