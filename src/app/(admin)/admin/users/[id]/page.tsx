import { prisma } from "@/_lib/db";
import { requireAdminPage } from "@/_lib/auth/admin-page";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Mail, Shield, User, CalendarDays, RefreshCw } from "lucide-react";

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  await requireAdminPage();
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      active: true,
      role: { select: { id: true, name: true } },
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Volver a usuarios
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-bold">
            {(user.name || user.email).slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {user.name || "Sin nombre"}
            </h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <Badge variant={user.active ? "default" : "destructive"} className="mt-1 shrink-0">
          {user.active ? "Activo" : "Inactivo"}
        </Badge>
      </div>

      <div className="rounded-xl border bg-card">
        <div className="px-6 py-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Información del usuario
          </h2>
        </div>
        <Separator />
        <dl className="divide-y">
          <div className="flex items-center gap-4 px-6 py-4">
            <User className="size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Nombre</dt>
            <dd className="text-sm font-medium">{user.name || "—"}</dd>
          </div>
          <div className="flex items-center gap-4 px-6 py-4">
            <Mail className="size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Email</dt>
            <dd className="text-sm font-medium">{user.email}</dd>
          </div>
          <div className="flex items-center gap-4 px-6 py-4">
            <Shield className="size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Rol</dt>
            <dd>
              <Badge variant="secondary">{user.role.name}</Badge>
            </dd>
          </div>
          <div className="flex items-center gap-4 px-6 py-4">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
            <dt className="w-28 shrink-0 text-sm text-muted-foreground">Creado</dt>
            <dd className="text-sm font-medium">
              {user.createdAt.toLocaleDateString("es-MX", {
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
              {user.updatedAt.toLocaleDateString("es-MX", {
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
