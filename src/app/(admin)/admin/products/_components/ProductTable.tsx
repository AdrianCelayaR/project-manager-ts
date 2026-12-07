"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  active: boolean;
  createdAt: string;
}

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  deletingId?: string | null;
  isRefreshing?: boolean;
}

export default function ProductTable({
  products,
  onEdit,
  onDelete,
  deletingId = null,
  isRefreshing = false,
}: ProductTableProps) {
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);

  return (
    <div className="relative rounded-xl border bg-card">
      {isRefreshing && (
        <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden rounded-t-xl bg-border">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-primary/70" />
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Producto</TableHead>
            <TableHead>Precio</TableHead>
            <TableHead className="hidden sm:table-cell">Stock</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="min-w-0">
                  <p className="truncate font-medium">{product.name}</p>
                  {product.description && (
                    <p className="max-w-xs truncate text-xs text-muted-foreground">
                      {product.description}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell className="font-medium tabular-nums">
                {formatPrice(product.price)}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <span
                  className={
                    product.stock === 0
                      ? "font-medium text-destructive"
                      : product.stock < 10
                        ? "font-medium text-yellow-600 dark:text-yellow-400"
                        : "tabular-nums"
                  }
                >
                  {product.stock}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant={product.active ? "default" : "destructive"}>
                  {product.active ? "Activo" : "Inactivo"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(product)}
                    disabled={isRefreshing || deletingId === product.id}
                  >
                    <Pencil className="size-3.5" />
                    <span className="sr-only">Editar</span>
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon-sm"
                    onClick={() => onDelete(product.id)}
                    disabled={isRefreshing || deletingId === product.id}
                  >
                    <Trash2 className="size-3.5" />
                    <span className="sr-only">Eliminar</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {isRefreshing && products.length === 0 && (
            <>
              {Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={`products-skeleton-${index}`}>
                  <TableCell>
                    <div className="h-4 w-40 animate-pulse rounded bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-20 animate-pulse rounded bg-muted" />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="h-4 w-12 animate-pulse rounded bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="ml-auto h-4 w-16 animate-pulse rounded bg-muted" />
                  </TableCell>
                </TableRow>
              ))}
            </>
          )}
          {products.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                {isRefreshing ? "Cargando productos..." : "No hay productos registrados"}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
