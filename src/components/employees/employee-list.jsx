"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import DeleteEmployeeDialog from "@/components/employees/delete-employee-dialog";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import EmployeeStatusDialog from "@/components/employees/employee-status-dialog";

const fetchEmployees = async (filters) => {
  const params = new URLSearchParams({
    page: String(filters.page),
    limit: "10",
  });

  if (filters.search.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.departmentId) {
    params.set("departmentId", filters.departmentId);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  const response = await fetch(`/api/employees?${params}`);

  if (!response.ok) {
    throw new Error("Unable to fetch employees");
  }

  return response.json();
};

const fetchDepartments = async () => {
  const response = await fetch("/api/departments");

  if (!response.ok) {
    throw new Error("Unable to fetch departments");
  }

  return response.json();
};

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

const getInitials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const avatarColors = [
  "bg-violet-100 text-violet-700",
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
];

export default function EmployeeList() {
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [employeeToUpdate, setEmployeeToUpdate] = useState(null);
  const filters = useMemo(
    () => ({ search, departmentId, status, page }),
    [search, departmentId, status, page]
  );

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["employees", filters],
    queryFn: () => fetchEmployees(filters),
    placeholderData: (previousData) => previousData,
  });

  const { data: departmentData, isPending: departmentsLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
    staleTime: 5 * 60 * 1000,
  });

  const employees = data?.employees || [];
  const pagination = data?.pagination;

  const departments = Array.isArray(departmentData)
    ? departmentData
    : departmentData?.departments || [];

  const activeCount = employees.filter(
    (employee) => employee.status === "ACTIVE"
  ).length;

  const inactiveCount = employees.filter(
    (employee) => employee.status === "INACTIVE"
  ).length;

  const stats = [
    {
      label: "Total Employees",
      value: pagination?.total ?? 0,
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Active Employees",
      value: activeCount,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Inactive Employees",
      value: inactiveCount,
      icon: UserX,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };
  const deleteMutation = useMutation({
    mutationFn: async (employeeId) => {
      const response = await fetch(`/api/employees/${employeeId}`, {
        method: "DELETE",
      });

      const result = await response.json();
      console.log(result);
      if (!response.ok) {
        throw new Error(result.message || "Unable to delete employee");
      }

      return result;
    },

    onSuccess: (result) => {
      toast.success(`${result.employee.fullName} deleted successfully`);

      setEmployeeToDelete(null);

      if (employees.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }

      queryClient.invalidateQueries({
        queryKey: ["employees"],
      });

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      });
    },

    onError: (error) => {
      console.log(error);
      toast.error(error.message || "Unable to delete employee");
    },
  });
  const statusMutation = useMutation({
    mutationFn: async ({ employeeId, status }) => {
      const response = await fetch(`/api/employees/${employeeId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update employee status.");
      }

      return result;
    },

    onSuccess: (result) => {
      toast.success(result.message);

      setEmployeeToUpdate(null);

      queryClient.invalidateQueries({
        queryKey: ["employees"],
      });

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      });

      queryClient.invalidateQueries({
        queryKey: ["employee", result.employee.id],
      });
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });
  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Management</span>
            <span>/</span>
            <span className="text-slate-800">Employees</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">Employees</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your organization's employee records.
          </p>
        </div>

        <Link
          href="/employees/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <UserPlus size={18} />
          Add Employee
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-4 text-sm font-medium text-slate-500">
                {stat.label}
              </p>

              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Employee table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Filters */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Employee Directory</h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse and manage all employees.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative sm:min-w-64">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => changeFilter(setSearch, e.target.value)}
                placeholder="Search employees..."
                className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <select
              value={departmentId}
              onChange={(e) => changeFilter(setDepartmentId, e.target.value)}
              disabled={departmentsLoading}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-violet-500"
            >
              <option value="">All Departments</option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => changeFilter(setStatus, e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-violet-500"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {isPending && (
          <div className="flex min-h-72 items-center justify-center">
            <Loader2 className="animate-spin text-violet-600" size={28} />
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <p className="font-semibold text-slate-900">Something went wrong</p>

            <p className="mt-1 text-sm text-slate-500">{error.message}</p>

            <button
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        {!isPending && !isError && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Employee</th>
                    <th className="px-5 py-4 font-semibold">Department</th>
                    <th className="px-5 py-4 font-semibold">Designation</th>
                    <th className="px-5 py-4 font-semibold">Joining Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {employees.map((employee, index) => (
                    <tr
                      key={employee.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              avatarColors[index % avatarColors.length]
                            }`}
                          >
                            {getInitials(employee.fullName)}
                          </div>

                          <div>
                            <p className="font-semibold text-slate-900">
                              {employee.fullName}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {employee.employeeCode}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {employee.department?.name || "—"}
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

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/employees/${employee.id}`}
                            title="View employee"
                            className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <Eye size={17} />
                          </Link>

                          <Link
                            href={`/employees/${employee.id}/edit`}
                            title="Edit employee"
                            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            type="button"
                            title="Delete employee"
                            onClick={() => setEmployeeToDelete(employee)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 size={17} />
                          </button>
                          <button
                            type="button"
                            title={
                              employee.status === "ACTIVE"
                                ? "Deactivate employee"
                                : "Activate employee"
                            }
                            onClick={() => setEmployeeToUpdate(employee)}
                            className={`rounded-lg p-2 transition ${
                              employee.status === "ACTIVE"
                                ? "text-amber-600 hover:bg-amber-50"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            {employee.status === "ACTIVE" ? (
                              <UserX size={17} />
                            ) : (
                              <UserCheck size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty state */}
            {employees.length === 0 && (
              <div className="flex flex-col items-center px-5 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <Users size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                  No employees found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Try adjusting your search or filters.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setDepartmentId("");
                    setStatus("");
                    setPage(1);
                  }}
                  className="mt-4 text-sm font-semibold text-violet-600 hover:text-violet-700"
                >
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}

        {/* Pagination */}
        {!isPending && !isError && pagination?.total > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {(page - 1) * pagination.limit + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-800">
                {Math.min(page * pagination.limit, pagination.total)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800">
                {pagination.total}
              </span>{" "}
              employees
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((current) => current - 1)}
                className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="px-2 text-sm font-medium text-slate-700">
                {page} / {pagination.totalPages}
              </span>

              <button
                disabled={page >= pagination.totalPages || isFetching}
                onClick={() => setPage((current) => current + 1)}
                className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
      <DeleteEmployeeDialog
        employee={employeeToDelete}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setEmployeeToDelete(null);
          }
        }}
        onConfirm={() => {
          if (employeeToDelete && !deleteMutation.isPending) {
            deleteMutation.mutate(employeeToDelete.id);
          }
        }}
        isDeleting={deleteMutation.isPending}
      />
      <EmployeeStatusDialog
        employee={employeeToUpdate}
        onClose={() => {
          if (!statusMutation.isPending) {
            setEmployeeToUpdate(null);
          }
        }}
        onConfirm={() => {
          if (!employeeToUpdate || statusMutation.isPending) return;

          statusMutation.mutate({
            employeeId: employeeToUpdate.id,
            status:
              employeeToUpdate.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
          });
        }}
        isUpdating={statusMutation.isPending}
      />
    </div>
  );
}
