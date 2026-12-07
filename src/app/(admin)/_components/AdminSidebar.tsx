import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Package,
  ChevronDown,
  LogOut,
  Shield,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface AdminSidebarProps {
  email: string;
  currentPath: string;
  onNavigate?: () => void;
}

export default function AdminSidebar({
  email,
  currentPath,
  onNavigate,
}: AdminSidebarProps) {
  const initials = email.slice(0, 2).toUpperCase();

  function isActive(path: string) {
    return currentPath === path || currentPath.startsWith(path + "/");
  }

  return (
    <div className="flex h-full flex-col">
      {/* Logo / Brand */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Shield className="size-4" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold leading-none">Admin Panel</span>
          <span className="mt-1 text-xs text-muted-foreground">Project Catalog</span>
        </div>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {/* Dashboard - simple link */}
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            isActive("/admin/dashboard")
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          }`}
        >
          <LayoutDashboard className="size-4" />
          Dashboard
        </Link>

        {/* Catalog section with dropdown - CSS only via <details> */}
        <details
          open={isActive("/admin/products")}
          className="group"
        >
          <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground [&::-webkit-details-marker]:hidden">
            <Package className="size-4" />
            <span className="flex-1">Catálogo</span>
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-1 space-y-1 pl-7">
            <Link
              href="/admin/products"
              onClick={onNavigate}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                isActive("/admin/products")
                  ? "font-medium text-accent-foreground"
                  : "text-muted-foreground hover:text-accent-foreground"
              }`}
            >
              Productos
            </Link>
          </div>
        </details>

        {/* System section with dropdown */}
        <details
          open={isActive("/admin/users")}
          className="group"
        >
          <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground [&::-webkit-details-marker]:hidden">
            <Users className="size-4" />
            <span className="flex-1">Sistema</span>
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-1 space-y-1 pl-7">
            <Link
              href="/admin/users"
              onClick={onNavigate}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                isActive("/admin/users")
                  ? "font-medium text-accent-foreground"
                  : "text-muted-foreground hover:text-accent-foreground"
              }`}
            >
              Usuarios
            </Link>
          </div>
        </details>
      </nav>

      <Separator />

      {/* User section + Logout */}
      <div className="p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
            {initials}
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{email}</span>
            <span className="text-xs text-muted-foreground">Administrador</span>
          </div>
        </div>
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  );
}
