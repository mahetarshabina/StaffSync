import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Wallet,
  MapPin,
  User,
  Hash,
} from "lucide-react";

import { prisma } from "@/lib/prisma";

export const instant = false;

const genderLabels = {
  MALE: "Male",
  FEMALE: "Female",
  OTHER: "Other",
  PREFER_NOT_TO_SAY: "Prefer not to say",
};

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);

const formatSalary = (salary) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(salary));

const getInitials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function SectionCard({ title, description, icon: Icon, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">{children}</div>
    </section>
  );
}

export default async function EmployeeDetailsPage({ params }) {
  const { id } = await params;

  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      department: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
    },
  });

  if (!employee) {
    notFound();
  }

  const isActive = employee.status === "ACTIVE";

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/employees" className="transition hover:text-violet-600">
          Employees
        </Link>
        <span>/</span>
        <span className="text-slate-800">Employee Details</span>
      </div>

      {/* Profile Header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-violet-600 via-indigo-500 to-blue-500" />

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-violet-100 text-2xl font-bold text-violet-700 shadow-sm">
                {getInitials(employee.fullName)}
              </div>

              <div className="pb-1">
                <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  {employee.fullName}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  {employee.designation}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {employee.employeeCode}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                href="/employees"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <ArrowLeft size={16} />
                Back
              </Link>

              <Link
                href={`/employees/${employee.id}/edit`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                <Pencil size={16} />
                Edit Employee
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Information */}
      <SectionCard
        title="Personal Information"
        description="Employee contact and personal details"
        icon={User}
      >
        <InfoItem icon={Mail} label="Email Address" value={employee.email} />

        <InfoItem icon={Phone} label="Phone Number" value={employee.phone} />

        <InfoItem
          icon={User}
          label="Gender"
          value={genderLabels[employee.gender] || "Not provided"}
        />

        <InfoItem icon={MapPin} label="Address" value={employee.address} />
      </SectionCard>

      {/* Employment Information */}
      <SectionCard
        title="Employment Information"
        description="Department and employment details"
        icon={BriefcaseBusiness}
      >
        <InfoItem
          icon={Hash}
          label="Employee Code"
          value={employee.employeeCode}
        />

        <InfoItem
          icon={Building2}
          label="Department"
          value={employee.department.name}
        />

        <InfoItem
          icon={BriefcaseBusiness}
          label="Designation"
          value={employee.designation}
        />

        <InfoItem
          icon={CalendarDays}
          label="Joining Date"
          value={formatDate(employee.joiningDate)}
        />

        <InfoItem
          icon={User}
          label="Employment Status"
          value={isActive ? "Active" : "Inactive"}
        />
      </SectionCard>

      {/* Compensation */}
      <SectionCard
        title="Compensation Details"
        description="Employee salary information"
        icon={Wallet}
      >
        <InfoItem
          icon={Wallet}
          label="Monthly Salary"
          value={formatSalary(employee.salary)}
        />
      </SectionCard>

      {/* Record timestamps */}
      <div className="flex flex-wrap justify-between gap-2 px-1 text-xs text-slate-400">
        <span>Created: {formatDate(employee.createdAt)}</span>
        <span>Last updated: {formatDate(employee.updatedAt)}</span>
      </div>
    </div>
  );
}
