
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth";
import { departmentSchema } from "@/lib/validations/department";

export const GET = async () => {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const departments = await prisma.department.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: { employees: true },
                },
            },
        });

        return NextResponse.json({ departments });
    } catch (error) {
        console.error("GET DEPARTMENTS:", error);

        return NextResponse.json(
            { message: "Failed to fetch departments" },
            { status: 500 }
        );
    }
};

export const POST = async (request) => {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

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

        const existingDepartment = await prisma.department.findUnique({
            where: { name },
        });

        if (existingDepartment) {
            return NextResponse.json(
                { message: "Department already exists" },
                { status: 409 }
            );
        }

        const department = await prisma.department.create({
            data: {
                name,
                description: description || null,
            },
        });

        return NextResponse.json(
            {
                message: "Department created successfully",
                department,
            },
            { status: 201 }
        );
    } catch (error) {
        if (error.code === "P2002") {
            return NextResponse.json(
                { message: "Department already exists" },
                { status: 409 }
            );
        }

        console.error("CREATE DEPARTMENT:", error);

        return NextResponse.json(
            { message: "Failed to create department" },
            { status: 500 }
        );
    }
};
