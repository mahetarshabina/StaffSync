import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import DashboardShell from "@/components/layout/dashboard-shell";

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-slate-500">Loading dashboard...</p>
        </div>
      }
    >
      <AuthenticatedDashboardLayout>{children}</AuthenticatedDashboardLayout>
    </Suspense>
  );
}

async function AuthenticatedDashboardLayout({ children }) {
  const user = await requireUser();

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
