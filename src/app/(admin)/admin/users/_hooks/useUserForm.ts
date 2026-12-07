"use client";

import { useState, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/_components/ui";

interface User {
  id: string;
  email: string;
  name: string | null;
  active: boolean;
  role: { id: string; name: string };
}

export function useUserForm() {
  const router = useRouter();
  const toast = useToast();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [isRefreshing, startTransition] = useTransition();

  const refreshData = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  const openCreate = useCallback(() => {
    setEditingUser(null);
    setShowForm(true);
  }, []);

  const openEdit = useCallback((user: User) => {
    setEditingUser(user);
    setShowForm(true);
  }, []);

  const closeForm = useCallback(() => {
    setEditingUser(null);
    setShowForm(false);
  }, []);

  const createUser = useCallback(
    async (data: Record<string, unknown>) => {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al crear usuario");
      }
      closeForm();
      toast.success("Usuario creado", "El nuevo usuario se registró correctamente.");
      refreshData();
    },
    [closeForm, refreshData, toast]
  );

  const updateUser = useCallback(
    async (data: Record<string, unknown>) => {
      if (!editingUser) return;
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al actualizar usuario");
      }
      closeForm();
      toast.success("Usuario actualizado", "Los cambios se guardaron correctamente.");
      refreshData();
    },
    [editingUser, closeForm, refreshData, toast]
  );

  const deleteUser = useCallback(
    async (id: string) => {
      try {
        setDeletingUserId(id);
        setPendingDeleteId(null);
        const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Error al eliminar usuario");
        }
        toast.success("Usuario eliminado", "El usuario fue eliminado correctamente.");
        refreshData();
      } catch (error) {
        toast.error(
          "No se pudo eliminar",
          error instanceof Error ? error.message : "Intenta nuevamente."
        );
      } finally {
        setDeletingUserId(null);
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
    if (pendingDeleteId) deleteUser(pendingDeleteId);
  }, [pendingDeleteId, deleteUser]);

  return {
    editingUser,
    showForm,
    openCreate,
    openEdit,
    closeForm,
    createUser,
    updateUser,
    deleteUser,
    requestDelete,
    cancelDelete,
    confirmDelete,
    pendingDeleteId,
    deletingUserId,
    isRefreshing,
  };
}
