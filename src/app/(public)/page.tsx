import Link from "next/link";
import { getCurrentUser } from "@/_lib/auth";
import { routes } from "@/_lib/routes";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-7xl px-6 py-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Project Catalog
        </h1>
        <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Plantilla base reusable para aplicaciones de catálogo y e-commerce.
          Construida con Next.js, TypeScript, Prisma y seguridad OWASP.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link href={routes.catalog} className="text-sm font-semibold hover:underline">
            Ver catálogo
          </Link>
          {!user && (
            <Link
              href="/login"
              className="rounded-md bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Iniciar sesión
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              href="/admin/dashboard"
              className="rounded-md bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Ir al Panel Admin
            </Link>
          )}
        </div>
      </div>

    </div>
  );
}
