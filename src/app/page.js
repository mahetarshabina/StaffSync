import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { io } from "next/cache";

export const instant = false;
export default async function HomePage() {
    await io();

    const user = await getCurrentUser();
    if (user) {
        redirect("/dashboard");
    }

    redirect("/login");
}