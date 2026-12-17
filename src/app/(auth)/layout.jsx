import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
export const instant = false;
export default async function AuthLayout({ children }) {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return children;
}
