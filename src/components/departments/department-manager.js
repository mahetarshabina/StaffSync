
"use client";

import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    Building2,
    Pencil,
    Trash2,
    Users,
    X,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";

const initialForm = {
    name: "",
    description: "",
};

export default function DepartmentManager() {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(initialForm);

    const fetchDepartments = async () => {
        try {
            setLoading(true);

            const response = await fetch("/api/departments");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch departments");
            }

            setDepartments(data.departments);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    const filteredDepartments = departments.filter((department) =>
        `${department.name} ${department.description || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const openCreateForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setShowForm(true);
    };

    const openEditForm = (department) => {
        setEditingId(department.id);

        setForm({
            name: department.name,
            description: department.description || "",
        });

        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);

            const isEditing = Boolean(editingId);

            const response = await fetch(
                isEditing
                    ? `/api/departments/${editingId}`
                    : "/api/departments",
                {
                    method: isEditing ? "PATCH" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(form),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Something went wrong");
            }

            toast.success(data.message);
            closeForm();
            await fetchDepartments();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (department) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${department.name}"?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `/api/departments/${department.id}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete department");
            }

            toast.success(data.message);
            await fetchDepartments();
        } catch (error) {
            toast.error(error.message);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Departments
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage your organization's departments.
                    </p>
                </div>

                <button
                    onClick={openCreateForm}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                    <Plus size={18} />
                    Add Department
                </button>
            </div>

            {/* Summary */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                            <Building2 size={21} />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Total Departments
                            </p>
                            <p className="text-2xl font-bold text-slate-900">
                                {departments.length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <Users size={21} />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Assigned Employees
                            </p>
                            <p className="text-2xl font-bold text-slate-900">
                                {departments.reduce(
                                    (total, department) =>
                                        total + department._count.employees,
                                    0
                                )}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Department listing */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5">
                    <div className="relative max-w-md">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            placeholder="Search departments..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 text-black"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16">
                        <Loader2 className="animate-spin text-violet-600" size={28} />
                    </div>
                ) : filteredDepartments.length === 0 ? (
                    <div className="flex flex-col items-center px-5 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                            <Building2 size={26} />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-900">
                            {search ? "No matching departments" : "No departments yet"}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {search
                                ? "Try a different search term."
                                : "Create your first department to get started."}
                        </p>

                        {!search && (
                            <button
                                onClick={openCreateForm}
                                className="mt-5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
                            >
                                Add Department
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Department
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Description
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Employees
                                    </th>
                                    <th className="px-5 py-4 text-right font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredDepartments.map((department) => (
                                    <tr
                                        key={department.id}
                                        className="transition hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                                    <Building2 size={19} />
                                                </div>

                                                <span className="font-semibold text-slate-900">
                                                    {department.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="max-w-xs px-5 py-4 text-slate-500">
                                            <span className="line-clamp-2">
                                                {department.description || "No description"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                                <Users size={13} />
                                                {department._count.employees}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEditForm(department)}
                                                    title="Edit department"
                                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-violet-50 hover:text-violet-600"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(department)}
                                                    title="Delete department"
                                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create / Edit modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 p-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingId ? "Edit Department" : "Add Department"}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Enter the department information below.
                                </p>
                            </div>

                            <button
                                onClick={closeForm}
                                disabled={saving}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-5">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Department Name <span className="text-rose-500">*</span>
                                </label>

                                <input
                                    required
                                    minLength={2}
                                    maxLength={80}
                                    value={form.name}
                                    onChange={(event) =>
                                        setForm({ ...form, name: event.target.value })
                                    }
                                    placeholder="e.g. Human Resources"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 text-black"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description
                                </label>

                                <textarea
                                    rows={4}
                                    maxLength={300}
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            description: event.target.value,
                                        })
                                    }
                                    placeholder="Briefly describe this department..."
                                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 text-black"
                                />

                                <p className="mt-1 text-right text-xs text-slate-400">
                                    {form.description.length}/300
                                </p>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving && (
                                        <Loader2 size={16} className="animate-spin" />
                                    )}

                                    {editingId ? "Save Changes" : "Create Department"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
