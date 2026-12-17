import EmployeeList from "@/components/employees/employee-list";

export const instant = false;

export const metadata = {
  title: "Employees | Office Management System",
};

export default function EmployeesPage() {
  return <EmployeeList />;
}
