
import { SignJWT, jwtVerify } from "jose";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { io } from "next/cache";

const COOKIE_NAME = "oms_session";

const secret = process.env.JWT_SECRET;

if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
}

const JWT_SECRET = new TextEncoder().encode(secret);

const TOKEN_EXPIRY = "7d";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

// Generate JWT
export const generateToken = async (user) => {
    return await new SignJWT({
        email: user.email,
        role: user.role,
    })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(user.id)
        .setIssuedAt()
        .setExpirationTime(TOKEN_EXPIRY)
        .sign(JWT_SECRET);
};

// Verify JWT
export const verifyToken = async (token) => {
    try {
        await io();
        const { payload } = await jwtVerify(token, JWT_SECRET, {
            algorithms: ["HS256"],
        });

        return payload;
    } catch {
        return null;
    }
};

// Set authentication cookie
export const setAuthCookie = async (token) => {
    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: COOKIE_MAX_AGE,
    });
};

// Remove authentication cookie
export const removeAuthCookie = async () => {
    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
};

// Get currently authenticated user
export const getCurrentUser = async () => {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(COOKIE_NAME)?.value;

        if (!token) return null;

        const payload = await verifyToken(token);

        if (!payload?.sub || typeof payload.sub !== "string") {
            return null;
        }

        const user = await prisma.user.findUnique({
            where: {
                id: payload.sub,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        return user;
    } catch {
        return null;
    }
};

// Protect server-rendered pages
export const requireUser = async () => {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    return user;
};

// Protect API endpoints
export const getApiUser = getCurrentUser;

export { COOKIE_NAME };
