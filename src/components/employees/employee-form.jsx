"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Loader2,
  Save,
  User,
  BriefcaseBusiness,
  Wallet,
  MapPin,
} from "lucide-react";

import { employeeSchema } from "@/lib/validations/employee";

const defaultValues = {
  fullName: "",
  email: "",
  phone: "",
  gender: null,
  designation: "",
  departmentId: "",
  joiningDate: "",
  salary: "",
  status: "ACTIVE",
  address: "",
};

async function fetchDepartments() {
  const response = await fetch("/api/departments");

  if (!response.ok) {
    throw new Error("Unable to load departments");
  }

  const result = await response.json();

  return Array.isArray(result) ? result : result.departments || [];
}

async function submitEmployee({ values, mode, employeeId }) {
  const isEdit = mode === "edit";

  const response = await fetch(
    isEdit ? `/api/employees/${employeeId}` : "/api/employees",
    {
      method: isEdit ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...values,
        email: values.email.trim().toLowerCase(),
        salary: Number(values.salary),
        gender: values.gender || null,
        address: values.address?.trim() || null,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(
      result.message || `Unable to ${isEdit ? "update" : "create"} employee`
    );

    error.fieldErrors = result.errors || {};
    error.status = response.status;

    throw error;
  }

  return result;
}

function FormField({ label, error, required, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>

      {children}

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-50";

const selectClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-50";

export default function EmployeeForm({
  mode = "create",
  employeeId,
  initialData,
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const isEdit = mode === "edit";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      ...defaultValues,
      ...(initialData || {}),
      salary: initialData?.salary ? Number(initialData.salary) : "",
    },
  });

  const {
    data: departments = [],
    isPending: departmentsLoading,
    isError: departmentsError,
  } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
    staleTime: 5 * 60 * 1000,
  });

  const employeeMutation = useMutation({
    mutationFn: (values) =>
      submitEmployee({
        values,
        mode,
        employeeId,
      }),

    onSuccess: (result) => {
      toast.success(
        isEdit
          ? "Employee updated successfully"
          : `Employee ${result.employee.employeeCode} created successfully`
      );

      queryClient.invalidateQueries({
        queryKey: ["employees"],
      });

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      });

      if (isEdit) {
        queryClient.invalidateQueries({
          queryKey: ["employee", employeeId],
        });
      }

      router.push(isEdit ? `/employees/${employeeId}` : "/employees");

      router.refresh();
    },

    onError: (error) => {
      Object.entries(error.fieldErrors || {}).forEach(([field, messages]) => {
        if (messages?.length) {
          setError(field, {
            type: "server",
            message: messages[0],
          });
        }
      });

      toast.error(error.message || "Something went wrong");
    },
  });

  const onSubmit = (values) => {
    employeeMutation.mutate(values);
  };

  const departmentOptions = useMemo(
    () =>
      departments?.map((department) => ({
        id: department.id,
        name: department.name,
      })),
    [departments]
  );

  const isSubmitting = employeeMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Personal information */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <User size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Personal Information
            </h2>
            <p className="text-xs text-slate-500">
              Basic employee contact details.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <FormField
            label="Full Name"
            required
            error={errors.fullName?.message}
          >
            <input
              {...register("fullName")}
              placeholder="Enter full name"
              className={inputClass}
            />
          </FormField>

          <FormField
            label="Email Address"
            required
            error={errors.email?.message}
          >
            <input
              type="email"
              {...register("email")}
              placeholder="employee@example.com"
              className={inputClass}
            />
          </FormField>

          <FormField
            label="Phone Number"
            required
            error={errors.phone?.message}
          >
            <input
              type="tel"
              {...register("phone")}
              placeholder="Enter phone number"
              className={inputClass}
            />
          </FormField>

          <FormField label="Gender" error={errors.gender?.message}>
            <select
              {...register("gender", {
                setValueAs: (value) => value || null,
              })}
              className={selectClass}
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </FormField>
        </div>
      </section>

      {/* Employment information */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BriefcaseBusiness size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Employment Information
            </h2>
            <p className="text-xs text-slate-500">
              Role, department and joining details.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <FormField
            label="Designation"
            required
            error={errors.designation?.message}
          >
            <input
              {...register("designation")}
              placeholder="e.g. Software Engineer"
              className={inputClass}
            />
          </FormField>

          <FormField
            label="Department"
            required
            error={
              errors.departmentId?.message ||
              (departmentsError ? "Unable to load departments" : "")
            }
          >
            <select
              {...register("departmentId")}
              disabled={departmentsLoading || departments.length === 0}
              className={selectClass}
            >
              <option value="">
                {departmentsLoading
                  ? "Loading departments..."
                  : departments.length === 0
                  ? "No departments available"
                  : "Select department"}
              </option>

              {departmentOptions.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Joining Date"
            required
            error={errors.joiningDate?.message}
          >
            <input
              type="date"
              {...register("joiningDate")}
              className={inputClass}
            />
          </FormField>

          <FormField
            label="Employment Status"
            required
            error={errors.status?.message}
          >
            <select {...register("status")} className={selectClass}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </FormField>
        </div>
      </section>

      {/* Compensation */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Wallet size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">Compensation</h2>
            <p className="text-xs text-slate-500">
              Employee salary information.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="max-w-md">
            <FormField
              label="Monthly Salary (₹)"
              required
              error={errors.salary?.message}
            >
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                  ₹
                </span>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  {...register("salary", {
                    valueAsNumber: true,
                  })}
                  placeholder="45000"
                  className={`${inputClass} pl-8`}
                />
              </div>
            </FormField>
          </div>
        </div>
      </section>

      {/* Address */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <MapPin size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Additional Information
            </h2>
            <p className="text-xs text-slate-500">Optional employee address.</p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <FormField label="Address" error={errors.address?.message}>
            <textarea
              {...register("address", {
                setValueAs: (value) => value || null,
              })}
              rows={3}
              placeholder="Enter employee address..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </FormField>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={
            isEdit && employeeId ? `/employees/${employeeId}` : "/employees"
          }
          className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={
            isSubmitting || departmentsLoading || departments.length === 0
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              {isEdit ? "Updating Employee..." : "Creating Employee..."}
            </>
          ) : (
            <>
              <Save size={17} />
              {isEdit ? "Update Employee" : "Create Employee"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
