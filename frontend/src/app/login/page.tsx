"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  FlaskConical,
  HeartPulse,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { FormField, PrimaryButton } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/auth-context";
import { SEEDED_DEMO_ACCOUNTS } from "@/data/demo-accounts";
import type { UserRole } from "@/types/shebasetu";

function RoleIcon({ role }: { role: UserRole }) {
  switch (role) {
    case "patient":
      return <UserRound className="w-4 h-4" aria-hidden="true" />;
    case "pharmacy":
      return <Store className="w-4 h-4" aria-hidden="true" />;
    case "hospital":
      return <HeartPulse className="w-4 h-4" aria-hidden="true" />;
    case "admin":
      return <ShieldCheck className="w-4 h-4" aria-hidden="true" />;
  }
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithCredentials, loginAsAccount } = useAuth();

  const [email, setEmail] = useState("tanvir@demo.shebasetu.bd");
  const [password, setPassword] = useState("demo1234");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const nextPath = searchParams.get("next");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithCredentials(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError("");
    const safeNext =
      nextPath && nextPath.startsWith(res.redirectTo) ? nextPath : res.redirectTo;
    router.push(safeNext);
  };

  const handleOneClickDemo = (accountId: string) => {
    const res = loginAsAccount(accountId);
    if (res.ok) {
      router.push(res.redirectTo);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)]">
      {/* Minimal App Auth Header */}
      <header className="border-b border-[var(--border-default)] bg-[var(--surface-card)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandMark href="/" compact />
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--color-body)] hover:text-[var(--color-heading)]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Real Sign-In Form */}
          <div className="lg:col-span-5 bg-[var(--surface-card)] rounded-[18px] border border-[var(--border-strong)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
                Sign in to ShebaSetu
              </h1>
              <p className="text-sm text-[var(--color-body)]">
                Sign in with your account to open your Patient, Pharmacy,
                Hospital, or Admin workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField id="login-email" label="Email address">
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="name@demo.shebasetu.bd…"
                  className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
                />
              </FormField>

              <FormField id="login-password" label="Password" error={error}>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Enter password…"
                    className="w-full h-11 pl-3.5 pr-11 rounded-[11px] border border-[var(--border-strong)] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--color-muted)] hover:text-[var(--color-heading)]"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FormField>

              <PrimaryButton type="submit" size="lg" className="w-full">
                Sign In
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>
            </form>

            <div className="pt-4 border-t border-[var(--border-default)] text-center text-sm text-[var(--color-body)]">
              New to ShebaSetu?{" "}
              <Link
                href="/signup"
                className="font-bold text-[var(--color-primary)] hover:underline"
              >
                Create a Patient or Pharmacy account
              </Link>
            </div>
          </div>

          {/* Right: Judge Quick-Access Demo Accounts */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[var(--color-primary)] inline-flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                  Dummy Auth · Connected Local Session
                </p>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                  One-click Judge Demo Accounts
                </h2>
              </div>
              <span className="text-xs text-[var(--color-muted)]">
                Password for all demo accounts:{" "}
                <code className="px-1.5 py-0.5 rounded bg-[var(--surface-elevated)] border border-[var(--border-default)] font-mono text-[var(--color-heading)]">
                  demo1234
                </code>
              </span>
            </div>

            <p className="text-sm text-[var(--color-body)]">
              Each role opens its own real workspace — Patient actions (like
              scanning a prescription and reserving medicine) synchronize live
              with the Pharmacy and Hospital accounts in the same browser.
            </p>

            <div className="space-y-2.5">
              {SEEDED_DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.id}
                  className="bg-[var(--surface-card)] rounded-[14px] border border-[var(--border-default)] hover:border-[var(--border-strong)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-[10px] bg-[var(--surface-tinted)] text-[var(--color-primary)] flex items-center justify-center shrink-0 mt-0.5">
                      <RoleIcon role={acc.role} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-[var(--color-heading)]">
                          {acc.name}
                        </span>
                        <span className="text-xs font-semibold text-[var(--color-primary)]">
                          · {acc.roleLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-body)] mt-0.5">
                        {acc.subtitle}
                      </p>
                      <p className="text-[11px] font-mono text-[var(--color-muted)] mt-1">
                        {acc.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOneClickDemo(acc.id)}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-[10px] text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--color-primary)] hover:text-white hover:border-[var(--color-primary)] text-[var(--color-heading)] transition-colors shrink-0"
                  >
                    Sign in
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="rounded-[12px] bg-[var(--surface-elevated)] border border-[var(--border-default)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--color-muted)]">
              <Building2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Interactive frontend prototype — no real passwords, personal
                records, payments, or backend accounts are transmitted.
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas)] text-sm text-[var(--color-muted)]">
          Loading sign in…
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
