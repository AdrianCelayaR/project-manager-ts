import { redirect } from "next/navigation";
import { getCurrentUser } from "@/_lib/auth";
import LoginForm from "@/_components/auth/LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin/dashboard" : "/");
  }

  return <LoginForm />;
}
