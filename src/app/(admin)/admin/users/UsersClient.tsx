"use client";

import { UserTable, UserForm } from "./_components";
import { useUserForm } from "./_hooks/useUserForm";
import { Button } from "@/components/ui/button";
import { Modal, ConfirmDialog } from "@/_components/ui";
import { Plus } from "lucide-react";

interface User {
  id: string;
  email: string;
  name: string | null;
  active: boolean;
  role: { id: string; name: string };
  createdAt: string;
}

interface Role {
  id: string;
  name: string;
}

interface UsersClientProps {
  users: User[];
  roles: Role[];
}

export default function UsersClient({ users, roles }: UsersClientProps) {
  const {
    editingUser,
    showForm,
    openCreate,
    openEdit,
    closeForm,
    createUser,
    updateUser,
    requestDelete,
    cancelDelete,
    confirmDelete,
    pendingDeleteId,
    deletingUserId,
    isRefreshing,
  } = useUserForm();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Usuarios</h1>
          <p className="text-sm text-muted-foreground">
            {users.length} usuario{users.length !== 1 ? "s" : ""} registrado{users.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-1.5 size-4" />
          Nuevo usuario
        </Button>
      </div>

      <UserTable
        users={users}
        onEdit={openEdit}
        onDelete={requestDelete}
        deletingId={deletingUserId}
        isRefreshing={isRefreshing}
      />

      <ConfirmDialog
        open={!!pendingDeleteId}
        title="Eliminar usuario"
        description="¿Seguro que deseas eliminar este usuario? Esta acción no se puede deshacer."
        loading={!!deletingUserId}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      <Modal
        open={showForm}
        onClose={closeForm}
        title={editingUser ? "Editar usuario" : "Nuevo usuario"}
        description={editingUser ? "Modifica los datos del usuario" : "Completa los datos para crear un nuevo usuario"}
      >
        <UserForm
          roles={roles}
          initialData={
            editingUser
              ? {
                  id: editingUser.id,
                  email: editingUser.email,
                  name: editingUser.name || "",
                  roleId: editingUser.role.id,
                  active: editingUser.active,
                }
              : undefined
          }
          onSubmit={editingUser ? updateUser : createUser}
          onCancel={closeForm}
        />
      </Modal>
    </div>
  );
}
