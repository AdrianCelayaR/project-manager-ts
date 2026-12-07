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

interface User {
  id: string;
  email: string;
  name: string | null;
  active: boolean;
  role: { id: string; name: string };
  createdAt: string;
}

interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  deletingId?: string | null;
  isRefreshing?: boolean;
}

export default function UserTable({
  users,
  onEdit,
  onDelete,
  deletingId = null,
  isRefreshing = false,
}: UserTableProps) {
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
            <TableHead>Nombre</TableHead>
            <TableHead className="hidden sm:table-cell">Email</TableHead>
            <TableHead>Rol</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                    {(user.name || user.email).slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{user.name || "—"}</p>
                    <p className="truncate text-xs text-muted-foreground sm:hidden">
                      {user.email}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <span className="text-muted-foreground">{user.email}</span>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{user.role.name}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={user.active ? "default" : "destructive"}>
                  {user.active ? "Activo" : "Inactivo"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(user)}
                    disabled={isRefreshing || deletingId === user.id}
                  >
                    <Pencil className="size-3.5" />
                    <span className="sr-only">Editar</span>
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon-sm"
                    onClick={() => onDelete(user.id)}
                    disabled={isRefreshing || deletingId === user.id}
                  >
                    <Trash2 className="size-3.5" />
                    <span className="sr-only">Eliminar</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {isRefreshing && users.length === 0 && (
            <>
              {Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={`users-skeleton-${index}`}>
                  <TableCell>
                    <div className="h-4 w-40 animate-pulse rounded bg-muted" />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="h-4 w-48 animate-pulse rounded bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-16 animate-pulse rounded bg-muted" />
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
          {users.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                {isRefreshing ? "Cargando usuarios..." : "No hay usuarios registrados"}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
