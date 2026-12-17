
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    Building2,
    LogOut,
} from "lucide-react";
import { toast } from "sonner";
import BrandLogo from "../branding/brand-logo";

export default function DashboardShell({ user, children }) {
    const router = useRouter();

    const navigation = [
        {
            label: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
        },
        {
            label: "Employees",
            href: "/employees",
            icon: Users,
        },
        {
            label: "Departments",
            href: "/departments",
            icon: Building2,
        },
    ];

    const handleLogout = async () => {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
            });

            if (!response.ok) {
                toast.error("Unable to logout.");
                return;
            }

            toast.success("Logged out successfully.");

            router.replace("/login");
            router.refresh();
        } catch {
            toast.error("Something went wrong.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 md:flex">
            <aside className="flex w-full flex-col border-r border-slate-200 bg-white md:fixed md:inset-y-0 md:w-64">
                <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
                    <BrandLogo />
                </div>

                <nav className="flex gap-2 overflow-x-auto p-4 md:flex-1 md:flex-col">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                                <Icon size={19} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden border-t border-slate-100 p-4 md:block">
                    <div className="mb-4">
                        <p className="font-semibold text-slate-800">
                            {user.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            {user.email}
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 p-4 md:hidden">
                    <span className="truncate text-sm font-medium">
                        {user.name}
                    </span>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm font-medium text-red-600"
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="min-w-0 flex-1 p-5 md:ml-64 md:p-8">
                {children}
            </main>
        </div>
    );
}
