import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/_lib/db";
import { createProductSchema, handleApiError } from "@/_lib/utils";
import { requireAdmin } from "@/_lib/auth";

// GET /api/products - List all products (admin only)
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));
    const search = searchParams.get("search") || undefined;

    const where = search
      ? { name: { contains: search, mode: "insensitive" as const } }
      : {};

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products: products.map((p) => ({
        ...p,
        price: Number(p.price),
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/products - Create product (admin only)
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = createProductSchema.parse(body);

    const product = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        stock: data.stock ?? 0,
        imageUrl: data.imageUrl,
        active: data.active ?? true,
      },
    });

    return NextResponse.json(
      { product: { ...product, price: Number(product.price) } },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
