"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, LogOut, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/_components/ui";
import { logoutAndRedirect } from "@/_lib/auth/logout-client";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import AdminSidebar from "./AdminSidebar";

interface AdminHeaderProps {
  email: string;
  currentPath: string;
  pageTitle?: string;
}

export default function AdminHeader({ email, currentPath, pageTitle }: AdminHeaderProps) {
  const router = useRouter();
  const toast = useToast();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const initials = email.slice(0, 2).toUpperCase();

  async function handleLogout() {
    try {
      await logoutAndRedirect();
    } catch {
      toast.error("No se pudo cerrar sesión", "Intenta nuevamente.");
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur-sm supports-backdrop-filter:bg-background/60 lg:px-6">
      {/* Mobile sidebar trigger */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetTrigger
          render={<Button variant="ghost" size="icon" className="lg:hidden" />}
        >
          <Menu className="size-5" />
          <span className="sr-only">Abrir menú</span>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0" showCloseButton={true}>
          <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
          <AdminSidebar
            email={email}
            currentPath={currentPath}
            onNavigate={() => setMobileNavOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Page title */}
      <div className="flex-1">
        {pageTitle && (
          <h1 className="text-lg font-semibold">{pageTitle}</h1>
        )}
      </div>

      {/* User dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" className="rounded-full" />
          }
        >
          <div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-bold">
            {initials}
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{email}</span>
                <span className="text-xs text-muted-foreground">Administrador</span>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push("/")}>
            <Home className="mr-2 size-4" />
            Ir al sitio
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleLogout}
            className="text-destructive focus:text-destructive"
          >
            <LogOut className="mr-2 size-4" />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
