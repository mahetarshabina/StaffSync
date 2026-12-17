
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth";
import { departmentSchema } from "@/lib/validations/department";

export const PATCH = async (request, { params }) => {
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

        const validation = departmentSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Validation failed",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { name, description } = validation.data;

        const existing = await prisma.department.findUnique({
            where: { id },
        });

        if (!existing) {
            return NextResponse.json(
                { message: "Department not found" },
                { status: 404 }
            );
        }

        const duplicate = await prisma.department.findFirst({
            where: {
                name,
                NOT: { id },
            },
        });

        if (duplicate) {
            return NextResponse.json(
                { message: "Another department already uses this name" },
                { status: 409 }
            );
        }

        const department = await prisma.department.update({
            where: { id },
            data: {
                name,
                description: description || null,
            },
        });

        return NextResponse.json({
            message: "Department updated successfully",
            department,
        });
    } catch (error) {
        console.error("UPDATE DEPARTMENT:", error);

        return NextResponse.json(
            { message: "Failed to update department" },
            { status: 500 }
        );
    }
};

export const DELETE = async (request, { params }) => {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        const department = await prisma.department.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { employees: true },
                },
            },
        });

        if (!department) {
            return NextResponse.json(
                { message: "Department not found" },
                { status: 404 }
            );
        }

        if (department._count.employees > 0) {
            return NextResponse.json(
                {
                    message: "Cannot delete a department with assigned employees",
                },
                { status: 409 }
            );
        }

        await prisma.department.delete({
            where: { id },
        });

        return NextResponse.json({
            message: "Department deleted successfully",
        });
    } catch (error) {
        if (error.code === "P2003") {
            return NextResponse.json(
                {
                    message: "Cannot delete a department with assigned employees",
                },
                { status: 409 }
            );
        }

        console.error("DELETE DEPARTMENT:", error);

        return NextResponse.json(
            { message: "Failed to delete department" },
            { status: 500 }
        );
    }
};
