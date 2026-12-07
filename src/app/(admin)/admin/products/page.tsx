import { prisma } from "@/_lib/db";
import { requireAdminPage } from "@/_lib/auth/admin-page";
import ProductsClient from "./ProductsClient";

export default async function ProductsPage() {
  await requireAdminPage();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  const serializedProducts = products.map((p) => ({
    ...p,
    price: Number(p.price),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return <ProductsClient products={serializedProducts} />;
}
