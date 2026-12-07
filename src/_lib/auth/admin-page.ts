import { redirect } from "next/navigation";
import { getCurrentUser } from "./jwt";

export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");
  return user;
}
