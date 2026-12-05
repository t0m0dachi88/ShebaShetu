import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";

export function SiteFooter() {
  return (
    <footer className="bg-[var(--surface-canvas)] text-[var(--color-body)] border-t border-[var(--border-default)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-block bg-[var(--surface-card)] border border-[var(--border-default)] px-3 py-2 rounded-[12px]">
              <BrandMark compact />
            </div>
            <p className="text-sm text-[var(--color-body)] leading-relaxed max-w-md">
              <span translate="no" className="font-semibold text-[var(--color-heading)]">
                এক সেতুতে, সব স্বাস্থ্যসেবা
              </span>{" "}
              — One Bridge. Connected Healthcare. A Bangladesh-focused healthcare
              resource discovery and coordination platform connecting customers,
              neighbourhood pharmacies, and voluntary blood donation networks.
            </p>
            <p className="text-xs text-[var(--color-muted)]">
              Aligned with UN SDG 3 (Target 3.8 — Universal Health Coverage) and
              SDG 17 (Target 17.17 — Multi-stakeholder Community Partnerships).
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-bold text-[var(--color-heading)] tracking-wide">
              Platform Pages
            </h2>
            <ul className="space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <Link href="/" className="hover:text-[var(--color-heading)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--color-heading)] transition-colors">
                  About & Mission
                </Link>
              </li>
              <li>
                <Link
                  href="/solutions"
                  className="hover:text-[var(--color-heading)] transition-colors"
                >
                  Service Modules
                </Link>
              </li>
              <li>
                <Link
                  href="/how-it-works"
                  className="hover:text-[var(--color-heading)] transition-colors"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[var(--color-heading)] transition-colors"
                >
                  Pilot & Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-bold text-[var(--color-heading)] tracking-wide">
              Role Workspaces
            </h2>
            <ul className="space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <Link href="/login" className="hover:text-[var(--color-heading)] transition-colors">
                  Sign In &amp; Demo Accounts
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-[var(--color-heading)] transition-colors">
                  Create Patient / Pharmacy Account
                </Link>
              </li>
              <li>
                <Link href="/app" className="hover:text-[var(--color-heading)] transition-colors">
                  Patient App (Medicines &amp; Blood)
                </Link>
              </li>
              <li>
                <Link href="/pharmacy" className="hover:text-[var(--color-heading)] transition-colors">
                  Pharmacy Management Portal
                </Link>
              </li>
              <li>
                <Link href="/hospital" className="hover:text-[var(--color-heading)] transition-colors">
                  Hospital Verification Desk
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[var(--color-heading)] transition-colors">
                  Platform Administration
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-bold text-[var(--color-heading)] tracking-wide">
              Module Roadmap
            </h2>
            <ul className="space-y-2 text-xs text-[var(--color-body)]">
              <li>
                <span className="font-semibold text-[var(--status-success-fg)]">Pharma:</span>{" "}
                Core Flagship Demo
              </li>
              <li>
                <span className="font-semibold text-[var(--status-danger-fg)]">Blood:</span>{" "}
                Free Community Service
              </li>
              <li>
                <span className="font-semibold text-[var(--status-warning-fg)]">Rescue:</span>{" "}
                Planned Next Module
              </li>
              <li>
                <span className="font-semibold text-[var(--color-muted)]">Care:</span>{" "}
                Future Expansion Only
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-default)]">
          <div className="rounded-[12px] bg-[var(--surface-elevated)] border border-[var(--border-default)] p-4 flex items-start gap-3">
            <ShieldAlert
              className="w-5 h-5 text-[var(--color-body)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
              <strong className="text-[var(--color-heading)]">Prototype Disclaimer:</strong>{" "}
              ShebaSetu interactive prototype. All pharmacies, stock levels,
              prices, reservations, donor profiles, transactions and AI outputs
              shown here are illustrative demo data. No real medicine order,
              online payment, delivery, medical advice or clinical verification
              is processed. Not an emergency medical service.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
