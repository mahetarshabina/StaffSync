"use client";

import { AlertTriangle, UserCheck, UserX, X } from "lucide-react";

export default function EmployeeStatusDialog({
  employee,
  onClose,
  onConfirm,
  isUpdating = false,
}) {
  if (!employee) return null;

  const isCurrentlyActive = employee.status === "ACTIVE";
  const nextStatus = isCurrentlyActive ? "INACTIVE" : "ACTIVE";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isUpdating) {
          onClose();
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="status-dialog-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${
              isCurrentlyActive
                ? "bg-amber-50 text-amber-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            {isCurrentlyActive ? <UserX size={23} /> : <UserCheck size={23} />}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <h2
          id="status-dialog-title"
          className="mt-5 text-lg font-semibold text-slate-900"
        >
          {isCurrentlyActive ? "Deactivate employee?" : "Activate employee?"}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Are you sure you want to mark{" "}
          <span className="font-semibold text-slate-800">
            {employee.fullName}
          </span>{" "}
          as {nextStatus.toLowerCase()}?
        </p>

        <div className="mt-4 flex items-start gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p>
            This action only changes the employee's status. Their employee
            information will remain unchanged.
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isUpdating}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
              isCurrentlyActive
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {isUpdating ? "Updating..." : `Confirm ${nextStatus.toLowerCase()}`}
          </button>
        </div>
      </div>
    </div>
  );
}
