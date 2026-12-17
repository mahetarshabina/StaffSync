
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth";

const employeeSchema = z.object({
    fullName: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().min(7).max(20),
    gender: z
        .enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"])
        .nullable(),
    designation: z.string().trim().min(2).max(100),
    departmentId: z.string().uuid(),
    joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    salary: z.number().positive().max(9999999999.99),
    status: z.enum(["ACTIVE", "INACTIVE"]),
    address: z.string().max(500).nullable(),
});

export async function PUT(request, { params }) {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();

        const validation = employeeSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Please check the submitted information.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        const existingEmployee = await prisma.employee.findUnique({
            where: { id },
            select: { id: true },
        });

        if (!existingEmployee) {
            return NextResponse.json(
                { message: "Employee not found." },
                { status: 404 }
            );
        }

        const department = await prisma.department.findUnique({
            where: { id: data.departmentId },
            select: { id: true },
        });

        if (!department) {
            return NextResponse.json(
                { message: "Selected department does not exist." },
                { status: 400 }
            );
        }

        const duplicateEmail = await prisma.employee.findFirst({
            where: {
                email: data.email.toLowerCase(),
                NOT: { id },
            },
            select: { id: true },
        });

        if (duplicateEmail) {
            return NextResponse.json(
                {
                    message: "An employee with this email already exists.",
                    errors: {
                        email: ["This email is already in use."],
                    },
                },
                { status: 409 }
            );
        }

        const employee = await prisma.employee.update({
            where: { id },
            data: {
                fullName: data.fullName,
                email: data.email.toLowerCase(),
                phone: data.phone,
                gender: data.gender,
                designation: data.designation,
                departmentId: data.departmentId,
                joiningDate: new Date(`${data.joiningDate}T00:00:00.000Z`),
                salary: data.salary,
                status: data.status,
                address: data.address || null,
            },
            include: {
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        return NextResponse.json({
            message: "Employee updated successfully.",
            employee: {
                ...employee,
                salary: employee.salary.toString(),
                joiningDate: employee.joiningDate.toISOString().slice(0, 10),
            },
        });
    } catch (error) {
        console.error("UPDATE_EMPLOYEE_ERROR:", error);

        if (error.code === "P2002") {
            return NextResponse.json(
                { message: "An employee with this email already exists." },
                { status: 409 }
            );
        }

        if (error.code === "P2025") {
            return NextResponse.json(
                { message: "Employee not found." },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Something went wrong while updating the employee." },
            { status: 500 }
        );
    }
}


export async function DELETE(request, { params }) {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        // Check whether the employee exists.
        const existingEmployee = await prisma.employee.findUnique({
            where: { id },
            select: {
                id: true,
                fullName: true,
                employeeCode: true,
            },
        });

        if (!existingEmployee) {
            return NextResponse.json(
                { message: "Employee not found." },
                { status: 404 }
            );
        }

        // Delete the employee.
        await prisma.employee.delete({
            where: { id },
        });

        return NextResponse.json({
            message: "Employee deleted successfully.",
            employee: existingEmployee,
        });
    } catch (error) {
        console.error("DELETE_EMPLOYEE_ERROR:", error);

        if (error.code === "P2025") {
            return NextResponse.json(
                { message: "Employee not found." },
                { status: 404 }
            );
        }

        if (error.code === "P2003") {
            return NextResponse.json(
                {
                    message:
                        "This employee cannot be deleted because other records depend on it.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { message: "Something went wrong while deleting the employee." },
            { status: 500 }
        );
    }
}

export async function PATCH(request, { params }) {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();

        const statusSchema = z.object({
            status: z.enum(["ACTIVE", "INACTIVE"]),
        });

        const validation = statusSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { message: "Invalid employee status." },
                { status: 400 }
            );
        }

        const existingEmployee = await prisma.employee.findUnique({
            where: { id },
            select: {
                id: true,
                fullName: true,
                employeeCode: true,
                status: true,
            },
        });

        if (!existingEmployee) {
            return NextResponse.json(
                { message: "Employee not found." },
                { status: 404 }
            );
        }

        if (existingEmployee.status === validation.data.status) {
            return NextResponse.json({
                message: "Employee status is already up to date.",
                employee: existingEmployee,
            });
        }

        const employee = await prisma.employee.update({
            where: { id },
            data: {
                status: validation.data.status,
            },
            select: {
                id: true,
                fullName: true,
                employeeCode: true,
                status: true,
            },
        });

        return NextResponse.json({
            message: `Employee marked as ${employee.status === "ACTIVE" ? "active" : "inactive"
                } successfully.`,
            employee,
        });
    } catch (error) {
        console.error("UPDATE_EMPLOYEE_STATUS_ERROR:", error);

        if (error.code === "P2025") {
            return NextResponse.json(
                { message: "Employee not found." },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Unable to update employee status." },
            { status: 500 }
        );
    }
}