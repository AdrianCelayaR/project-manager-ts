"use client";

import { useState, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { apiRoutes } from "@/_lib/routes";
import { useToast } from "@/_components/ui";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  active: boolean;
}

export function useProductForm() {
  const router = useRouter();
  const toast = useToast();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [isRefreshing, startTransition] = useTransition();

  const refreshData = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  const openCreate = useCallback(() => {
    setEditingProduct(null);
    setShowForm(true);
  }, []);

  const openEdit = useCallback((product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  }, []);

  const closeForm = useCallback(() => {
    setEditingProduct(null);
    setShowForm(false);
  }, []);

  const createProduct = useCallback(
    async (data: Record<string, unknown>) => {
      const res = await fetch(apiRoutes.products.list, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al crear producto");
      }
      closeForm();
      toast.success("Producto creado", "El producto se registró correctamente.");
      refreshData();
    },
    [closeForm, refreshData, toast]
  );

  const updateProduct = useCallback(
    async (data: Record<string, unknown>) => {
      if (!editingProduct) return;
      const res = await fetch(apiRoutes.products.detail(editingProduct.id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al actualizar producto");
      }
      closeForm();
      toast.success("Producto actualizado", "Los cambios se guardaron correctamente.");
      refreshData();
    },
    [editingProduct, closeForm, refreshData, toast]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      try {
        setDeletingProductId(id);
        setPendingDeleteId(null);
        const res = await fetch(apiRoutes.products.detail(id), { method: "DELETE" });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Error al eliminar producto");
        }
        toast.success("Producto eliminado", "El producto fue eliminado correctamente.");
        refreshData();
      } catch (error) {
        toast.error(
          "No se pudo eliminar",
          error instanceof Error ? error.message : "Intenta nuevamente."
        );
      } finally {
        setDeletingProductId(null);
      }
    },
    [refreshData, toast]
  );

  const requestDelete = useCallback((id: string) => {
    setPendingDeleteId(id);
  }, []);

  const cancelDelete = useCallback(() => {
    setPendingDeleteId(null);
  }, []);

  const confirmDelete = useCallback(() => {
    if (pendingDeleteId) deleteProduct(pendingDeleteId);
  }, [pendingDeleteId, deleteProduct]);

  return {
    editingProduct,
    showForm,
    openCreate,
    openEdit,
    closeForm,
    createProduct,
    updateProduct,
    deleteProduct,
    requestDelete,
    cancelDelete,
    confirmDelete,
    pendingDeleteId,
    deletingProductId,
    isRefreshing,
  };
}
