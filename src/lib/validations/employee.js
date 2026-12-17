
import { z } from "zod";

export const employeeSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "Full name must contain at least 2 characters")
        .max(100, "Full name cannot exceed 100 characters"),

    email: z
        .string()
        .trim()
        .email("Please enter a valid email address")
        .max(254, "Email is too long"),

    phone: z
        .string()
        .trim()
        .min(7, "Phone number must contain at least 7 characters")
        .max(20, "Phone number cannot exceed 20 characters"),

    gender: z
        .enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"])
        .nullable(),

    designation: z
        .string()
        .trim()
        .min(2, "Designation is required")
        .max(100),

    departmentId: z
        .string()
        .uuid("Please select a valid department"),

    joiningDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid joining date"),

    salary: z
        .number()
        .positive("Salary must be greater than zero")
        .max(9999999999.99, "Salary is too high"),

    status: z.enum(["ACTIVE", "INACTIVE"]),

    address: z
        .string()
        .max(500, "Address cannot exceed 500 characters")
        .nullable(),
});
