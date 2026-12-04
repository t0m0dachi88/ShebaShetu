import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({
  href = "/",
  compact = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 group rounded-lg",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="w-9 h-9 rounded-[10px] bg-[#087F78] text-white flex items-center justify-center group-hover:bg-[#066761] transition-colors shrink-0"
      >
        {/* Architectural Bridge + Healthcare Cross SVG */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 17.5C6.2 12.2 17.8 12.2 21 17.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M3 17.5H21"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          <path
            d="M12 4.5V10.5M9 7.5H15"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          translate="no"
          className="text-lg font-bold tracking-tight text-[var(--color-heading)]"
        >
          ShebaSetu
        </span>
        {!compact ? (
          <span
            translate="no"
            className="text-[11px] font-medium text-[var(--color-muted)] mt-0.5"
          >
            সেবাসেতু · Connected Healthcare
          </span>
        ) : null}
      </span>
    </Link>
  );
}
