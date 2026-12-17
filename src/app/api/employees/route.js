
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth";

const employeeSchema = z.object({
    fullName: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().min(7).max(20),
    gender: z.enum([
        "MALE",
        "FEMALE",
        "OTHER",
        "PREFER_NOT_TO_SAY",
    ]).nullable().optional(),
    designation: z.string().trim().min(2).max(100),
    departmentId: z.string().uuid(),
    joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    salary: z.coerce.number().positive().max(9999999999.99),
    status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
    address: z.string().trim().max(500).nullable().optional(),
});

export async function GET(request) {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const params = request.nextUrl.searchParams;

        const search = params.get("search")?.trim() || "";
        const departmentId = params.get("departmentId") || "";
        const status = params.get("status") || "";

        const page = Math.max(1, Number(params.get("page")) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(params.get("limit")) || 10)
        );

        const where = {
            ...(search && {
                OR: [
                    { fullName: { contains: search, mode: "insensitive" } },
                    { email: { contains: search, mode: "insensitive" } },
                    { employeeCode: { contains: search, mode: "insensitive" } },
                    { designation: { contains: search, mode: "insensitive" } },
                ],
            }),
            ...(departmentId && { departmentId }),
            ...(status && ["ACTIVE", "INACTIVE"].includes(status)
                ? { status }
                : {}),
        };

        const [employees, total] = await Promise.all([
            prisma.employee.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: "desc" },
                include: {
                    department: {
                        select: { id: true, name: true },
                    },
                },
            }),
            prisma.employee.count({ where }),
        ]);

        return NextResponse.json({
            employees,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("GET employees error:", error);

        return NextResponse.json(
            { message: "Unable to fetch employees" },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const user = await getApiUser();

        if (!user) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        let body;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { message: "Invalid request body" },
                { status: 400 }
            );
        }

        const parsed = employeeSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    message: "Please check the employee details",
                    errors: parsed.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const data = parsed.data;

        const department = await prisma.department.findUnique({
            where: { id: data.departmentId },
            select: { id: true },
        });

        if (!department) {
            return NextResponse.json(
                { message: "Selected department does not exist" },
                { status: 400 }
            );
        }

        const employee = await prisma.employee.create({
            data: {
                employeeCode: `EMP-${randomUUID().slice(0, 8).toUpperCase()}`,
                fullName: data.fullName,
                email: data.email.toLowerCase(),
                phone: data.phone,
                gender: data.gender ?? null,
                designation: data.designation,
                departmentId: data.departmentId,
                joiningDate: new Date(`${data.joiningDate}T00:00:00.000Z`),
                salary: data.salary,
                status: data.status,
                address: data.address || null,
            },
            include: {
                department: {
                    select: { id: true, name: true },
                },
            },
        });

        return NextResponse.json(
            {
                message: "Employee created successfully",
                employee,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST employee error:", error);

        if (error.code === "P2002") {
            return NextResponse.json(
                { message: "An employee with this email or employee code already exists" },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { message: "Unable to create employee" },
            { status: 500 }
        );
    }
}
