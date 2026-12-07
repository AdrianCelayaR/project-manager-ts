import { prisma } from "@/_lib/db";
import { requireAdminPage } from "@/_lib/auth/admin-page";
import UsersClient from "./UsersClient";

export default async function UsersPage() {
  await requireAdminPage();
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        active: true,
        role: { select: { id: true, name: true } },
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  // Serialize dates for client component
  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return <UsersClient users={serializedUsers} roles={roles} />;
}
