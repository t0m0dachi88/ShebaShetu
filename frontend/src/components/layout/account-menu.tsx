"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ChevronDown,
  LogOut,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { SEEDED_DEMO_ACCOUNTS } from "@/data/demo-accounts";
import { cn } from "@/lib/utils";

export function AccountMenu() {
  const router = useRouter();
  const { user, loginAsAccount, logout } = useAuth();
  const { resetDemo } = useDemo();

  const [open, setOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <>
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="inline-flex items-center gap-2.5 h-9 pl-1.5 pr-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-elevated)] transition-colors"
        >
          <span className="w-6 h-6 rounded-full bg-[var(--color-primary)] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
            {initials || <UserRound className="w-3.5 h-3.5" aria-hidden="true" />}
          </span>
          <span className="hidden sm:inline text-xs font-semibold text-[var(--color-heading)] max-w-28 truncate">
            {user.name}
          </span>
          <ChevronDown
            className="w-3.5 h-3.5 text-[var(--color-muted)]"
            aria-hidden="true"
          />
        </button>

        {open ? (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-72 rounded-[14px] bg-[var(--surface-card)] border border-[var(--border-strong)] shadow-[var(--shadow-md)] overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-[var(--border-default)]">
              <p className="text-sm font-bold text-[var(--color-heading)] truncate">
                {user.name}
              </p>
              <p className="text-xs text-[var(--color-primary)] font-semibold">
                {user.roleLabel}
              </p>
              <p className="text-[11px] text-[var(--color-muted)] truncate mt-0.5">
                {user.email}
              </p>
            </div>

            <div className="px-2 py-2 border-b border-[var(--border-default)]">
              <p className="px-2 pb-1.5 text-[11px] font-semibold text-[var(--color-muted)] flex items-center gap-1.5">
                <ArrowLeftRight className="w-3 h-3" aria-hidden="true" />
                Switch demo account (Judges)
              </p>
              <div className="space-y-0.5">
                {SEEDED_DEMO_ACCOUNTS.map((acc) => {
                  const isCurrent = acc.id === user.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      role="menuitem"
                      disabled={isCurrent}
                      onClick={() => {
                        setOpen(false);
                        const res = loginAsAccount(acc.id);
                        if (res.ok) {
                          try {
                            window.sessionStorage.setItem(
                              "shebasetu_role_redirect",
                              res.redirectTo
                            );
                          } catch {
                            // Ignore storage errors
                          }
                          window.scrollTo(0, 0);
                          router.push(res.redirectTo);
                        }
                      }}
                      className={cn(
                        "w-full text-left px-2.5 py-2 rounded-[9px] text-xs transition-colors",
                        isCurrent
                          ? "bg-[var(--surface-tinted)] text-[var(--color-primary)] font-semibold"
                          : "text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
                      )}
                    >
                      <span className="block font-semibold truncate">
                        {acc.name} {isCurrent ? "(Current)" : ""}
                      </span>
                      <span className="block text-[11px] text-[var(--color-muted)] truncate">
                        {acc.roleLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-2 space-y-0.5">
              {user.role === "patient" ? (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      router.push("/app/profile");
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
                  >
                    <UserRound className="w-3.5 h-3.5 text-[var(--color-muted)]" aria-hidden="true" />
                    Profile & saved area
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      router.push("/app/future-plans");
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--color-muted)]" aria-hidden="true" />
                    Planned roadmap
                  </button>
                </>
              ) : null}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  setResetOpen(true);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[var(--color-muted)]" aria-hidden="true" />
                Reset demo data
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  logout();
                  router.push("/login");
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[9px] text-xs font-semibold text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all demo data?"
        description="Restores sample pharmacies, inventory counts, reservations, counter sales, blood requests, and donor registrations back to their initial state."
        confirmLabel="Reset demo data"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={resetDemo}
        onClose={() => setResetOpen(false)}
      />
    </>
  );
}
