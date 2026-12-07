"use client";

import { Button } from "@/components/ui/button";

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

interface ProductShowProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

export default function ProductShow({ product, onEdit, onDelete }: ProductShowProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{product.name}</h2>
        <div className="space-x-2">
          <Button variant="outline" size="sm" onClick={() => onEdit(product)}>
            Editar
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete(product.id)}>
            Eliminar
          </Button>
        </div>
      </div>
      {product.description && <p>{product.description}</p>}
      <p>Precio: {new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        }).format(product.price)}</p>
        <p>Stock: {product.stock}</p>
        <p>Estado: {product.active ? "Activo" : "Inactivo"}</p>
    </div>
  );
}