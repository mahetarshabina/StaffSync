
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, LockKeyhole, Mail, User } from "lucide-react";
import { toast } from "sonner";
import BrandLogo from "../branding/brand-logo";

export default function AuthForm({ mode = "login" }) {
    const router = useRouter();

    const isSignup = mode === "signup";

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            const response = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });
            const result = await response.json();
            if (!response.ok) {
                toast.error(result.message || "Authentication failed.");
                return;
            }
            toast.success(result.message);

            router.replace("/dashboard");
            router.refresh();
        } catch {
            toast.error("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md bg-blue-50 rounded-2xl px-10 py-5">
            <div className="mb-8">
                <div className="mb-5 flex items-center justify-center w-full">
                    <BrandLogo />
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                    {isSignup ? "Create your account" : "Welcome back"}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    {isSignup
                        ? "Get started with Office Management System."
                        : "Sign in to manage your office operations."}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {isSignup && (
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Full name
                        </label>

                        <div className="relative">
                            <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />

                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                required
                                minLength={2}
                                maxLength={80}
                                autoComplete="name"
                                className="w-full text-black rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>
                    </div>
                )}

                <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                        Email address
                    </label>

                    <div className="relative">
                        <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />

                        <input
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="name@example.com"
                            required
                            autoComplete="email"
                            className="w-full rounded-xl text-black border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                        Password
                    </label>

                    <div className="relative">
                        <LockKeyhole className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />

                        <input
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                            minLength={isSignup ? 8 : 1}
                            maxLength={72}
                            autoComplete={
                                isSignup ? "new-password" : "current-password"
                            }
                            className="w-full rounded-xl text-black border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    {isSignup && (
                        <p className="mt-2 text-xs text-slate-500">
                            Password must contain at least 8 characters.
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}

                    {loading
                        ? "Please wait..."
                        : isSignup
                            ? "Create account"
                            : "Sign in"}
                </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-500">
                {isSignup
                    ? "Already have an account?"
                    : "Don't have an account?"}{" "}

                <Link
                    href={isSignup ? "/login" : "/signup"}
                    className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                    {isSignup ? "Sign in" : "Create account"}
                </Link>
            </p>
        </div>
    );
}
