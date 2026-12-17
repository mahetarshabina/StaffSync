"use client";

import Image from "next/image";
import Link from "next/link";

export default function BrandLogo({
  compact = false,
  href = "/dashboard",
  className = "",
}) {
  return (
    <Link
      href={href}
      aria-label="StaffSync home"
      className={`inline-flex items-center gap-3 ${className}`}
    >
      <Image
        src="/branding/logo.png"
        alt="StaffSync logo"
        width={48}
        height={48}
        priority
        className="h-11 w-11 shrink-0 object-contain"
      />

      {!compact && (
        <span className="flex flex-col">
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Staff<span className="text-[#4F46E5]">Sync</span>
          </span>

          <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
            Office Management
          </span>
        </span>
      )}
    </Link>
  );
}
