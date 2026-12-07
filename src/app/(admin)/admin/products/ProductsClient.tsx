"use client";

import { ProductTable, ProductForm } from "./_components";
import { useProductForm } from "./_hooks/useProductForm";
import { Button } from "@/components/ui/button";
import { Modal, ConfirmDialog } from "@/_components/ui";
import { Plus } from "lucide-react";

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

interface ProductsClientProps {
  products: Product[];
}

export default function ProductsClient({ products }: ProductsClientProps) {
  const {
    editingProduct,
    showForm,
    openCreate,
    openEdit,
    closeForm,
    createProduct,
    updateProduct,
    requestDelete,
    cancelDelete,
    confirmDelete,
    pendingDeleteId,
    deletingProductId,
    isRefreshing,
  } = useProductForm();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} producto{products.length !== 1 ? "s" : ""} registrado{products.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-1.5 size-4" />
          Nuevo producto
        </Button>
      </div>

      <ProductTable
        products={products}
        onEdit={openEdit}
        onDelete={requestDelete}
        deletingId={deletingProductId}
        isRefreshing={isRefreshing}
      />

      <ConfirmDialog
        open={!!pendingDeleteId}
        title="Eliminar producto"
        description="¿Seguro que deseas eliminar este producto? Esta acción no se puede deshacer."
        loading={!!deletingProductId}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      <Modal
        open={showForm}
        onClose={closeForm}
        title={editingProduct ? "Editar producto" : "Nuevo producto"}
        description={editingProduct ? "Modifica los datos del producto" : "Completa los datos para crear un nuevo producto"}
      >
        <ProductForm
          initialData={
            editingProduct
              ? {
                  id: editingProduct.id,
                  name: editingProduct.name,
                  description: editingProduct.description || "",
                  price: editingProduct.price,
                  stock: editingProduct.stock,
                  imageUrl: editingProduct.imageUrl || "",
                  active: editingProduct.active,
                }
              : undefined
          }
          onSubmit={editingProduct ? updateProduct : createProduct}
          onCancel={closeForm}
        />
      </Modal>
    </div>
  );
}
