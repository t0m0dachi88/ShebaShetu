"use client";

import React from "react";
import { HeartHandshake, MapPin, ShieldCheck, UserRound } from "lucide-react";
import { LinkButton, StatusBadge } from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";

export default function PatientProfilePage() {
  const { user } = useAuth();
  const { state } = useDemo();

  if (!user) return null;

  const myDonor = state.bloodDonors.find((d) => d.userId === user.id);
  const myReservationsCount = state.reservations.filter((r) =>
    r.customerName.startsWith(user.name)
  ).length;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
          Account &amp; preferences
        </h1>
        <p className="mt-1 text-sm text-[var(--color-body)]">
          Manage your patient session profile and voluntary blood donor status.
        </p>
      </div>

      <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-6 space-y-4">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center shrink-0">
            <UserRound className="w-6 h-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[var(--color-heading)]">
              {user.name}
            </h2>
            <p className="text-xs text-[var(--color-muted)]">{user.email}</p>
          </div>
        </div>

        <dl className="pt-4 border-t border-[var(--border-default)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-[var(--color-muted)] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              Default collection area
            </dt>
            <dd className="mt-1 font-semibold text-[var(--color-heading)]">
              {user.area || "Dhanmondi, Dhaka"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--color-muted)] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Session reservations
            </dt>
            <dd className="mt-1 font-semibold text-[var(--color-heading)] tabular-nums">
              {myReservationsCount} total
            </dd>
          </div>
        </dl>
      </section>

      <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-[#FB7185]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[var(--color-heading)]">
              Voluntary Blood Donor Status
            </h2>
          </div>
          {myDonor ? (
            <p className="text-xs sm:text-sm text-[var(--color-body)]">
              Registered as Group <strong>{myDonor.bloodGroup}</strong> ·{" "}
              <StatusBadge tone="success">{myDonor.availabilityStatus}</StatusBadge>
            </p>
          ) : (
            <p className="text-xs sm:text-sm text-[var(--color-body)]">
              Not registered as a donor yet. Opt in voluntarily anytime — free
              and privacy-protected.
            </p>
          )}
        </div>

        <LinkButton href="/app/blood" variant="secondary" size="sm">
          {myDonor ? "Manage donor profile" : "Become a donor"}
        </LinkButton>
      </section>
    </div>
  );
}
