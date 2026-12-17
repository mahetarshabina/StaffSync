
import { z } from "zod";

export const departmentSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Department name must contain at least 2 characters")
        .max(80, "Department name cannot exceed 80 characters"),

    description: z
        .string()
        .trim()
        .max(300, "Description cannot exceed 300 characters")
        .optional()
        .or(z.literal("")),
});
