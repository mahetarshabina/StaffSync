import {
  Users,
  UserCheck,
  UserX,
  Building2,
  UserPlus,
  Plus,
  ArrowUpRight,
} from "lucide-react";

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { io } from "next/cache";
export const instant = false;

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

export default async function DashboardPage() {
  await io();

  const [
    totalEmployees,
    activeEmployees,
    inactiveEmployees,
    totalDepartments,
    recentEmployees,
  ] = await Promise.all([
    prisma.employee.count(),
    prisma.employee.count({
      where: { status: "ACTIVE" },
    }),
    prisma.employee.count({
      where: { status: "INACTIVE" },
    }),
    prisma.department.count(),
    prisma.employee.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        employeeCode: true,
        fullName: true,
        designation: true,
        joiningDate: true,
        status: true,
        department: {
          select: { name: true },
        },
      },
    }),
  ]);

  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Active Employees",
      value: activeEmployees,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Inactive Employees",
      value: inactiveEmployees,
      icon: UserX,
      color: "bg-rose-50 text-rose-600",
    },
    {
      title: "Departments",
      value: totalDepartments,
      icon: Building2,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here's what's happening in your organization.
          </p>
        </div>

        <Link
          href="/employees/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <Plus size={18} />
          Add Employee
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={21} />
                </div>

                <ArrowUpRight size={18} className="text-slate-300" />
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Recent employees */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Recent Employees</h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest employees added to your organization.
            </p>
          </div>

          <Link
            href="/employees"
            className="inline-flex items-center gap-1 text-sm font-semibold text-violet-600 hover:text-violet-700"
          >
            View all
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {recentEmployees.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Users size={26} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No employees yet
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Start building your organization by adding your first employee.
            </p>

            <Link
              href="/employees/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <UserPlus size={17} />
              Add your first employee
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Employee</th>
                  <th className="px-5 py-4 font-semibold">Department</th>
                  <th className="px-5 py-4 font-semibold">Designation</th>
                  <th className="px-5 py-4 font-semibold">Joining Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentEmployees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">
                        {employee.fullName}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {employee.employeeCode}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {employee.department.name}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {employee.designation}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(employee.joiningDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          employee.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {employee.status === "ACTIVE" ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
