import { prisma } from "@/_lib/db";
import { requireAdminPage } from "@/_lib/auth/admin-page";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Package,
  Tag,
  Layers,
  Link2,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  await requireAdminPage();
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) notFound();

  const formatter = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Volver a productos
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted">
            <Package className="size-6 text-muted-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
            <p className="text-sm text-muted-foreground">
              {product.description || "Sin descripción"}
            </p>
          </div>
        </div>
        <Badge variant={product.active ? "default" : "destructive"} className="mt-1 shrink-0">
          {product.active ? "Activo" : "Inactivo"}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Precio</p>
          <p className="mt-1 text-2xl font-bold">{formatter.format(Number(product.price))}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Stock</p>
          <p className="mt-1 text-2xl font-bold">{product.stock}</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        <div className="px-6 py-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Detalles del producto
          </h2>
        </div>
        <Separator />
        <dl className="divide-y">
          <div className="flex items-center gap-4 px-6 py-4">
            <Tag className="size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Nombre</dt>
            <dd className="text-sm font-medium">{product.name}</dd>
          </div>
          <div className="flex items-start gap-4 px-6 py-4">
            <Layers className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Descripción</dt>
            <dd className="text-sm font-medium">{product.description || "—"}</dd>
          </div>
          {product.imageUrl && (
            <div className="flex items-center gap-4 px-6 py-4">
              <Link2 className="size-4 shrink-0 text-muted-foreground" />
              <dt className="w-28 shrink-0 text-sm text-muted-foreground">URL imagen</dt>
              <dd className="min-w-0 flex-1">
                <a
                  href={product.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-sm text-sky-600 underline-offset-4 hover:underline dark:text-sky-400"
                >
                  {product.imageUrl}
                </a>
              </dd>
            </div>
          )}
          <div className="flex items-center gap-4 px-6 py-4">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Creado</dt>
            <dd className="text-sm font-medium">
              {product.createdAt.toLocaleDateString("es-MX", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </dd>
          </div>
          <div className="flex items-center gap-4 px-6 py-4">
            <RefreshCw className="size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Actualizado</dt>
            <dd className="text-sm font-medium">
              {product.updatedAt.toLocaleDateString("es-MX", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

