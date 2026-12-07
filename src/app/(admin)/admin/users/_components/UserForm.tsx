"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Role {
  id: string;
  name: string;
}

interface UserFormProps {
  roles: Role[];
  initialData?: {
    id?: string;
    email: string;
    name: string;
    roleId: string;
    active?: boolean;
  };
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
}

export default function UserForm({ roles, initialData, onSubmit, onCancel }: UserFormProps) {
  const isEditing = !!initialData?.id;
  const [email, setEmail] = useState(initialData?.email || "");
  const [name, setName] = useState(initialData?.name || "");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState(initialData?.roleId || roles.find((role) => role.name === "user")?.id || "");
  const [active, setActive] = useState(initialData?.active ?? true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data: Record<string, unknown> = { email, name, roleId };
      if (password) data.password = password;
      if (isEditing) data.active = active;
      await onSubmit(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
          placeholder="Nombre completo"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="form-email">Email</Label>
        <Input
          id="form-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="correo@ejemplo.com"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="form-password">
          Contraseña {isEditing && "(dejar vacío para no cambiar)"}
        </Label>
        <Input
          id="form-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required={!isEditing}
          autoComplete="new-password"
          placeholder={isEditing ? "••••••••" : "Mínimo 8 caracteres"}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="form-role">Rol</Label>
        <select
          id="form-role"
          value={roleId}
          onChange={(e) => setRoleId(e.target.value)}
          required
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        >
          <option value="" disabled>Selecciona un rol</option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </div>

      {isEditing && (
        <div className="flex items-center gap-2">
          <input
            id="form-active"
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="size-4 rounded border-input"
          />
          <Label htmlFor="form-active">Activo</Label>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
        </Button>
      </div>
    </form>
  );
}
