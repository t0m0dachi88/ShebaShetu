"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Store, UserRound } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { FormField, PrimaryButton } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";

export default function SignUpPage() {
  const router = useRouter();
  const { registerAccount } = useAuth();

  const [role, setRole] = useState<"patient" | "pharmacy">("patient");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [area, setArea] = useState("Dhanmondi, Dhaka");
  const [pharmacyName, setPharmacyName] = useState("");
  const [licenseCode, setLicenseCode] = useState("DGDA-DEMO-7821");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerAccount({
      role,
      name,
      email,
      password,
      area,
      pharmacyName: role === "pharmacy" ? pharmacyName : undefined,
      licenseCode: role === "pharmacy" ? licenseCode : undefined,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError("");
    router.push(res.redirectTo);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)]">
      <header className="border-b border-[var(--border-default)] bg-[var(--surface-card)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandMark href="/" compact />
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--color-body)] hover:text-[var(--color-heading)]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Sign in instead
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-[var(--surface-card)] rounded-[18px] border border-[var(--border-strong)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
              Create a ShebaSetu account
            </h1>
            <p className="text-sm text-[var(--color-body)]">
              Choose your role below. Demo accounts are saved locally in your
              browser only.
            </p>
          </div>

          {/* Role Toggle */}
          <div
            role="group"
            aria-label="Choose account role"
            className="grid grid-cols-2 gap-2.5"
          >
            <button
              type="button"
              aria-pressed={role === "patient"}
              onClick={() => setRole("patient")}
              className={cn(
                "flex flex-col items-start gap-1 p-3.5 rounded-[12px] border text-left transition-colors",
                role === "patient"
                  ? "border-[var(--color-primary)] bg-[var(--surface-tinted)]"
                  : "border-[var(--border-default)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]"
              )}
            >
              <UserRound
                className="w-5 h-5 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-[var(--color-heading)]">
                Patient / Customer
              </span>
              <span className="text-[11px] text-[var(--color-muted)]">
                Find medicines &amp; Blood network
              </span>
            </button>

            <button
              type="button"
              aria-pressed={role === "pharmacy"}
              onClick={() => setRole("pharmacy")}
              className={cn(
                "flex flex-col items-start gap-1 p-3.5 rounded-[12px] border text-left transition-colors",
                role === "pharmacy"
                  ? "border-[var(--color-primary)] bg-[var(--surface-tinted)]"
                  : "border-[var(--border-default)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]"
              )}
            >
              <Store
                className="w-5 h-5 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-[var(--color-heading)]">
                Pharmacy Owner
              </span>
              <span className="text-[11px] text-[var(--color-muted)]">
                Inventory, reservations &amp; sales
              </span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              id="signup-name"
              label={
                role === "pharmacy"
                  ? "Owner / Responsible Pharmacist Name"
                  : "Full Name"
              }
            >
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  role === "pharmacy"
                    ? "e.g., Md. Mahmudul Hasan…"
                    : "e.g., Farhan Sadik…"
                }
                className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
              />
            </FormField>

            {role === "pharmacy" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField id="signup-pharma-name" label="Pharmacy Name">
                  <input
                    id="signup-pharma-name"
                    type="text"
                    required
                    value={pharmacyName}
                    onChange={(e) => setPharmacyName(e.target.value)}
                    placeholder="e.g., Uttara Care Pharmacy…"
                    className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
                  />
                </FormField>

                <FormField
                  id="signup-license"
                  label="DGDA Licence (Demo)"
                  hint="Illustrative only"
                >
                  <input
                    id="signup-license"
                    type="text"
                    value={licenseCode}
                    onChange={(e) => setLicenseCode(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm font-mono"
                  />
                </FormField>
              </div>
            ) : null}

            <FormField id="signup-area" label="Neighbourhood / Area">
              <input
                id="signup-area"
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Dhanmondi, Dhaka…"
                className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
              />
            </FormField>

            <FormField id="signup-email" label="Email address">
              <input
                id="signup-email"
                type="email"
                required
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com…"
                className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
              />
            </FormField>

            <FormField
              id="signup-password"
              label="Password"
              hint="Minimum 4 characters (stored locally for this demo session only)"
              error={error}
            >
              <input
                id="signup-password"
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a demo password…"
                className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
              />
            </FormField>

            <PrimaryButton type="submit" size="lg" className="w-full">
              {role === "pharmacy"
                ? "Create Pharmacy Account"
                : "Create Patient Account"}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </PrimaryButton>
          </form>

          <p className="text-center text-xs text-[var(--color-muted)]">
            Already have a demo account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[var(--color-primary)] hover:underline"
            >
              Sign in with 1-click judge access
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
