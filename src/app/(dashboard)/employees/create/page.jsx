import EmployeeForm from "@/components/employees/employee-form";

export const metadata = {
  title: "Add Employee | Office Management System",
};

export default function CreateEmployeePage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Management</span>
          <span>/</span>
          <span>Employees</span>
          <span>/</span>
          <span className="text-slate-800">Add Employee</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Add New Employee
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Enter employee information to add them to your organization.
        </p>
      </div>

      <EmployeeForm />
    </div>
  );
}
