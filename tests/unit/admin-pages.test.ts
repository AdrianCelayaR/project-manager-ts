/**
 * @jest-environment node
 */

jest.mock("@/_lib/auth/admin-page", () => ({ requireAdminPage: jest.fn() }));
jest.mock("@/_lib/db", () => ({ prisma: {} }));

import { requireAdminPage } from "@/_lib/auth/admin-page";
import DashboardPage from "@/app/(admin)/admin/dashboard/page";
import ProductsPage from "@/app/(admin)/admin/products/page";
import ProductDetailPage from "@/app/(admin)/admin/products/[id]/page";
import UsersPage from "@/app/(admin)/admin/users/page";
import UserDetailPage from "@/app/(admin)/admin/users/[id]/page";

it("checks authorization before querying administrative pages", async () => {
  (requireAdminPage as jest.Mock).mockRejectedValue(new Error("redirect"));
  const params = { params: Promise.resolve({ id: "test" }) };
  for (const render of [
    () => DashboardPage(),
    () => ProductsPage(),
    () => ProductDetailPage(params),
    () => UsersPage(),
    () => UserDetailPage(params),
  ]) {
    await expect(render()).rejects.toThrow("redirect");
  }
});
