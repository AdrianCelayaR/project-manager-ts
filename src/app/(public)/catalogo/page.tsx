import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/_lib/db";
import { routes } from "@/_lib/routes";

export const dynamic = "force-dynamic";
const pageSize = 12;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page: value } = await searchParams;
  if (Array.isArray(value) || (value !== undefined && !/^[1-9]\d{0,3}$/.test(value))) notFound();
  const page = value ? Number(value) : 1;
  const products = await prisma.product.findMany({
    where: { active: true },
    select: { id: true, name: true, description: true, price: true, stock: true, imageUrl: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize + 1,
  });
  const formatter = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold">Catálogo</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">Explora nuestros productos.</p>
      {products.length === 0 ? (
        <p className="mt-8">No hay productos disponibles en esta página.</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, pageSize).map((product) => (
            <li key={product.id} className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
              {product.imageUrl && (
                // External product images are supplied by administrators.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-48 w-full object-cover" />
              )}
              <div className="space-y-2 p-5">
                <h2 className="text-lg font-semibold">{product.name}</h2>
                {product.description && <p className="text-sm text-zinc-600 dark:text-zinc-400">{product.description}</p>}
                <p className="font-semibold">{formatter.format(Number(product.price))}</p>
                <p className="text-sm">{product.stock > 0 ? "Disponible" : "Agotado"}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <nav aria-label="Paginación del catálogo" className="mt-8 flex gap-6">
        {page > 1 && <Link href={`${routes.catalog}?page=${page - 1}`}>Anterior</Link>}
        {products.length > pageSize && page < 9999 && <Link href={`${routes.catalog}?page=${page + 1}`}>Siguiente</Link>}
      </nav>
    </div>
  );
}
