import { io } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EmployeeForm from "@/components/employees/employee-form";

export const instant = false;

export const metadata = {
  title: "Edit Employee | Office Management System",
};

export default async function EditEmployeePage({ params }) {
  await io();

  const { id } = await params;
  console.log(id);
  const employee = await prisma.employee.findUnique({
    where: { id },
    select: {
      id: true,
      employeeCode: true,
      fullName: true,
      email: true,
      phone: true,
      gender: true,
      designation: true,
      departmentId: true,
      joiningDate: true,
      salary: true,
      status: true,
      address: true,
    },
  });
  console.log(employee);
  if (!employee) {
    notFound();
  }

  const initialData = {
    ...employee,
    salary: employee.salary.toString(),
    joiningDate: employee.joiningDate.toISOString().slice(0, 10),
    address: employee.address || "",
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Employees / Edit Employee</p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Edit Employee
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Update the employee information below.
        </p>
      </div>

      <EmployeeForm
        mode="edit"
        employeeId={employee.id}
        initialData={initialData}
      />
    </div>
  );
}
