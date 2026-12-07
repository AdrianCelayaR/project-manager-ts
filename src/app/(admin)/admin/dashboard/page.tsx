import { prisma } from "@/_lib/db";
import { requireAdminPage } from "@/_lib/auth/admin-page";
import { Users, ShieldCheck, Package, ShoppingCart } from "lucide-react";

export default async function DashboardPage() {
  await requireAdminPage();
  const [userCount, roleCount, productCount] = await Promise.all([
    prisma.user.count(),
    prisma.role.count(),
    prisma.product.count(),
  ]);

  const stats = [
    {
      label: "Usuarios",
      value: userCount,
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "Roles",
      value: roleCount,
      icon: ShieldCheck,
    },
    {
      label: "Productos",
      value: productCount,
      icon: Package,
      href: "/admin/products",
    },
    {
      label: "Pedidos",
      value: null,
      icon: ShoppingCart,
      placeholder: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Resumen general del sistema
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`rounded-xl border p-5 transition-colors ${
                stat.placeholder
                  ? "border-dashed"
                  : "bg-card hover:bg-accent/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </span>
                <Icon
                  className={`size-4 ${
                    stat.placeholder
                      ? "text-muted-foreground/40"
                      : "text-muted-foreground"
                  }`}
                />
              </div>
              <p
                className={`mt-3 text-3xl font-bold tracking-tight ${
                  stat.placeholder ? "text-muted-foreground/30" : ""
                }`}
              >
                {stat.value ?? "—"}
              </p>
              {stat.href && (
                <a
                  href={stat.href}
                  className="mt-2 inline-block text-xs text-muted-foreground underline-offset-4 hover:underline"
                >
                  Ver todos →
                </a>
              )}
              {stat.placeholder && (
                <p className="mt-2 text-xs text-muted-foreground/50">
                  Próximamente
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
