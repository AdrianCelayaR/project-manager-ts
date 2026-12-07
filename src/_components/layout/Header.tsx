import Link from "next/link";
import { getCurrentUser } from "@/_lib/auth";
import UserMenu from "./UserMenu";
import { routes } from "@/_lib/routes";

export default async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold">
          Project Catalog
        </Link>
        <div className="flex items-center gap-4">
          <Link href={routes.catalog} className="text-sm font-medium hover:underline">
            Catálogo
          </Link>
          {user ? (
            <UserMenu email={user.email} role={user.role} />
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
