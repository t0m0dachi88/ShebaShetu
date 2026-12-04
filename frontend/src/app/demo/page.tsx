"use client";

import React from "react";
import Link from "next/link";
import {
  Ambulance,
  ArrowRight,
  HeartHandshake,
  RotateCcw,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import {
  LinkButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";

export default function DemoHubPage() {
  const { state, setActivePharmacy, resetDemo } = useDemo();

  const pendingReservations = state.reservations.filter(
    (r) => r.status === "pending"
  ).length;
  const confirmedReservations = state.reservations.filter(
    (r) => r.status === "confirmed"
  ).length;

  return (
    <div className="surface-hero-mesh min-h-[calc(100vh-12rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        {/* Clean Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-semibold text-[var(--color-primary)]">
              Interactive prototype · Shared browser session
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)] tracking-tight">
              Choose a role to explore ShebaSetu
            </h1>
            <p className="text-base text-[var(--color-body)]">
              Reserve a medicine as a customer, then switch to the pharmacy
              portal to confirm it and watch stock synchronize live.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-white rounded-[12px] border border-[var(--border-default)] px-4 py-2.5 shadow-[var(--shadow-xs)] text-xs flex items-center gap-4">
              <div>
                <span className="font-extrabold text-base text-[var(--color-primary)] tabular-nums">
                  {pendingReservations}
                </span>
                <span className="ml-1.5 text-[var(--color-muted)]">pending</span>
              </div>
              <span className="w-px h-5 bg-[var(--border-default)]" aria-hidden="true" />
              <div>
                <span className="font-extrabold text-base text-[var(--color-heading)] tabular-nums">
                  {confirmedReservations}
                </span>
                <span className="ml-1.5 text-[var(--color-muted)]">reserved</span>
              </div>
            </div>
            <SecondaryButton size="sm" onClick={resetDemo}>
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </SecondaryButton>
          </div>
        </div>

        {/* Two Primary Flagship Roles */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer */}
          <div className="bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-sm)] overflow-hidden flex flex-col justify-between">
            <div className="p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="w-11 h-11 rounded-[12px] bg-[var(--surface-tinted)] text-[var(--color-primary)] flex items-center justify-center">
                  <UserRound className="w-5 h-5" aria-hidden="true" />
                </div>
                <StatusBadge tone="success">Customer App</StatusBadge>
              </div>

              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--color-heading)]">
                  Customer Experience
                </h2>
                <p className="mt-1.5 text-sm text-[var(--color-body)] leading-relaxed">
                  Search medicines, compare nearby digital and manual-check
                  pharmacies, choose how many packs you need, and reserve for
                  in-person pickup.
                </p>
              </div>
            </div>

            <div className="px-6 sm:px-7 py-4 bg-[var(--neutral-50)] border-t border-[var(--border-default)] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--color-muted)]">
                Zero platform fees · Pay at counter
              </span>
              <LinkButton href="/demo/customer" variant="primary">
                Open Customer App
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>

          {/* Pharmacy */}
          <div className="bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-sm)] overflow-hidden flex flex-col justify-between">
            <div className="p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="w-11 h-11 rounded-[12px] bg-[#E8EFF1] text-[#10323B] flex items-center justify-center">
                  <Store className="w-5 h-5" aria-hidden="true" />
                </div>
                <StatusBadge tone="teal">Provider Portal</StatusBadge>
              </div>

              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--color-heading)]">
                  Pharmacy Portal
                </h2>
                <p className="mt-1.5 text-sm text-[var(--color-body)] leading-relaxed">
                  Confirm reservations, digitize paper stock registers, log
                  barcode or QR counter sales, and explore Premium AI
                  restocking suggestions.
                </p>
              </div>

              <div>
                <label
                  htmlFor="hub-pharmacy-select"
                  className="block text-xs font-semibold text-[var(--color-muted)] mb-1.5"
                >
                  Active demo pharmacy
                </label>
                <select
                  id="hub-pharmacy-select"
                  value={state.activePharmacyId}
                  onChange={(e) => setActivePharmacy(e.target.value)}
                  className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm font-semibold"
                >
                  {state.pharmacies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (
                      {p.inventoryMode === "digital"
                        ? `${p.subscriptionTier.toUpperCase()} · Digital`
                        : "Paper Transition"}
                      )
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="px-6 sm:px-7 py-4 bg-[var(--neutral-50)] border-t border-[var(--border-default)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs font-semibold text-[var(--color-primary)]">
                <Link href="/demo/pharmacy/inventory" className="hover:underline">
                  Inventory
                </Link>
                <Link
                  href="/demo/pharmacy/reservations"
                  className="hover:underline"
                >
                  Queue
                </Link>
                <Link href="/demo/pharmacy/sales" className="hover:underline">
                  Sales
                </Link>
              </div>
              <LinkButton href="/demo/pharmacy" variant="primary">
                Open Pharmacy Portal
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </div>

        {/* Secondary Ecosystem Modules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Blood */}
          <Link
            href="/demo/blood"
            className="group bg-white rounded-[16px] border border-[var(--border-default)] hover:border-[#FDA4AF] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 overflow-hidden p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-[12px] bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3]">
                  Free Community
                </span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-[var(--color-heading)] group-hover:text-[#BE123C] transition-colors">
                  ShebaSetu Blood
                </h2>
                <p className="mt-1 text-sm text-[var(--color-body)]">
                  Dual-source donors & blood banks, hospital verification,
                  Private Connect chat, and 3-month cooldown.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BE123C]">
              Explore Blood preview
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          {/* Rescue */}
          <Link
            href="/demo/rescue"
            className="group bg-white rounded-[16px] border border-[var(--border-default)] hover:border-[#FCD34D] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 overflow-hidden p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-[12px] bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                  <Ambulance className="w-5 h-5" aria-hidden="true" />
                </span>
                <StatusBadge tone="warning">Planned Next</StatusBadge>
              </div>
              <div>
                <h2 className="text-lg font-bold text-[var(--color-heading)] group-hover:text-[#B45309] transition-colors">
                  ShebaSetu Rescue
                </h2>
                <p className="mt-1 text-sm text-[var(--color-body)]">
                  Step-by-step concept preview for ambulance capability discovery
                  and provider dispatch confirmation.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309]">
              View planned workflow
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          {/* Admin */}
          <Link
            href="/demo/admin"
            className="group bg-white rounded-[16px] border border-[var(--border-default)] hover:border-[#8DC8C0] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 overflow-hidden p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-[12px] bg-[#E2EFF2] text-[#123B45] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <StatusBadge tone="info">Oversight</StatusBadge>
              </div>
              <div>
                <h2 className="text-lg font-bold text-[var(--color-heading)] group-hover:text-[var(--color-primary)] transition-colors">
                  Admin Overview
                </h2>
                <p className="mt-1 text-sm text-[var(--color-body)]">
                  Ecosystem metrics across pharmacy verification, digitisation
                  progress, subscriptions, and SDG 3.8 indicators.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)]">
              Open ecosystem view
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
