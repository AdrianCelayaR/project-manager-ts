import { headers } from "next/headers";
import { requireAdminPage } from "@/_lib/auth/admin-page";
import { AdminSidebar, AdminHeader } from "./_components";
import AdminContentTransition from "./_components/AdminContentTransition";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminPage();

  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || headerList.get("x-invoke-path") || "/admin/dashboard";

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar - hidden on mobile */}
      <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">
        <AdminSidebar email={user.email} currentPath={pathname} />
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col">
        <AdminHeader email={user.email} currentPath={pathname} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <AdminContentTransition>{children}</AdminContentTransition>
        </main>
      </div>
    </div>
  );
}
