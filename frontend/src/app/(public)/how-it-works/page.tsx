import React from "react";
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  FileScan,
  QrCode,
  RefreshCw,
} from "lucide-react";
import {
  LinkButton,
  SectionHeading,
  StatusBadge,
} from "@/components/ui/primitives";

export const metadata = {
  title: "How It Works",
};

export default function HowItWorksPage() {
  return (
    <div>
      <section className="surface-hero-mesh border-b border-[var(--border-default)] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StatusBadge tone="teal">Operational Workflows</StatusBadge>
          <h1 className="font-display mt-4 text-3xl sm:text-5xl font-semibold text-[var(--color-heading)] tracking-tight max-w-3xl">
            How customers, pharmacies, and stock synchronization connect
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[var(--color-body)] max-w-3xl leading-relaxed">
            Every workflow in the prototype follows deterministic inventory and
            verification rules so online reservations and physical counter sales
            never drift out of sync.
          </p>
        </div>
      </section>

      {/* Two-Month Pharmacy Onboarding & Digitisation Path (Mirrors Mermaid Diagram 2 Top) */}
      <section className="py-16 bg-white border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="1 · Two-Month Pharmacy Digitisation Target"
            title="Moving neighbourhood pharmacies from paper ledgers to verified digital stock"
            description="Pharmacies can participate immediately via manual stock confirmation while digitising physical stock registers at a realistic pace."
          />

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                period: "Weeks 1–2",
                title: "Register & Manual Confirmation",
                text: "Verify pharmacy licence & responsible pharmacist. Non-digitized shops answer customer stock checks manually.",
              },
              {
                period: "Weeks 3–4",
                title: "Photograph Stock Registers",
                text: "Upload photos of handwritten ledgers or printed invoices. AI-assisted extraction prepares a draft; unclear lines are flagged.",
              },
              {
                period: "Weeks 5–6",
                title: "Verify Shelf & Activate Digital",
                text: "Pharmacist reviews draft rows, verifies current physical shelf stock, and activates automatic customer search.",
              },
              {
                period: "Weeks 7–8",
                title: "Counter Sync & Intelligence",
                text: "Staff log walk-in sales via barcode or QR-assisted screen, feeding accurate stock and Premium restocking insights.",
              },
            ].map((stage) => (
              <div
                key={stage.period}
                className="rounded-[14px] border border-[var(--border-default)] bg-[var(--neutral-50)] p-5"
              >
                <span className="text-xs font-bold text-[var(--color-primary)]">
                  {stage.period}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[var(--color-heading)]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                  {stage.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Automatic Inventory Synchronization Ledger (Exact Table from Pharma v1.1 §20) */}
      <section className="py-16 bg-[var(--surface-subtle)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="2 · Deterministic Stock Rules"
            title="Automatic inventory synchronization across every reservation outcome"
            description="Staff never have to manually subtract stock after each ShebaSetu order. Example starting with 100 physical packs and a 5-pack request:"
          />

          <div className="mt-8 bg-white rounded-[16px] border border-[var(--border-strong)] overflow-x-auto shadow-[var(--shadow-xs)]">
            <table className="w-full text-left border-collapse min-w-[580px]">
              <thead>
                <tr className="bg-[var(--surface-elevated)] text-[var(--color-heading)] text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-5 font-bold">Lifecycle Event</th>
                  <th className="py-3.5 px-5 font-bold text-right">
                    Available Stock
                  </th>
                  <th className="py-3.5 px-5 font-bold text-right">
                    Reserved Stock
                  </th>
                  <th className="py-3.5 px-5 font-bold text-right">
                    Physical Stock
                  </th>
                  <th className="py-3.5 px-5 font-bold">Rule Explanation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] text-sm">
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-[var(--color-heading)]">
                    Initial Verified Stock
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    100
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    0
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    100
                  </td>
                  <td className="py-3.5 px-5 text-[var(--color-body)]">
                    All shelf units open for search or counter sale
                  </td>
                </tr>
                <tr className="bg-[var(--neutral-50)]">
                  <td className="py-3.5 px-5 font-semibold text-[var(--color-heading)]">
                    Customer Submits Request (Pending)
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    100
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    0
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    100
                  </td>
                  <td className="py-3.5 px-5 text-[var(--color-body)]">
                    No stock movement until pharmacy accepts
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-[var(--color-heading)]">
                    Pharmacy Accepts Order for 5
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold text-[var(--color-primary)] tabular-nums">
                    95
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold text-[var(--status-warning-fg)] tabular-nums">
                    5
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    100
                  </td>
                  <td className="py-3.5 px-5 text-[var(--color-body)]">
                    5 units held for customer; protected from other buyers
                  </td>
                </tr>
                <tr className="bg-[var(--neutral-50)]">
                  <td className="py-3.5 px-5 font-semibold text-[var(--color-heading)]">
                    Customer Collects & Pays In Person
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    95
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    0
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold text-[var(--status-success-fg)] tabular-nums">
                    95
                  </td>
                  <td className="py-3.5 px-5 text-[var(--color-body)]">
                    Reserved stock finalized as sold; physical stock decreases
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-[var(--color-heading)]">
                    If Accepted Order Cancelled / Uncollected
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    100
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    0
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold tabular-nums">
                    100
                  </td>
                  <td className="py-3.5 px-5 text-[var(--color-body)]">
                    Reservation released once; physical stock unchanged
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Dual Counter Sales & Connected Demo Flow */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-[14px] border border-[var(--border-default)] p-6">
              <QrCode
                className="w-6 h-6 text-[var(--color-primary)] mb-3"
                aria-hidden="true"
              />
              <h3 className="text-lg font-bold text-[var(--color-heading)]">
                Offline Counter Synchronization
              </h3>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                Counter staff record walk-in sales via product barcode or a
                product-linked ShebaSetu QR-assisted screen:{" "}
                <strong>Scan → Enter quantity → Confirm → Stock updates</strong>.
              </p>
            </div>

            <div className="rounded-[14px] border border-[var(--border-default)] p-6">
              <FileScan
                className="w-6 h-6 text-[var(--color-primary)] mb-3"
                aria-hidden="true"
              />
              <h3 className="text-lg font-bold text-[var(--color-heading)]">
                Human-in-the-Loop Safeguards
              </h3>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                Unclear register handwriting is flagged for review rather than
                guessed, and pharmacists verify shelf stock before publishing
                extracted items.
              </p>
            </div>

            <div className="rounded-[14px] border border-[var(--border-default)] p-6">
              <RefreshCw
                className="w-6 h-6 text-[var(--color-primary)] mb-3"
                aria-hidden="true"
              />
              <h3 className="text-lg font-bold text-[var(--color-heading)]">
                Live Cross-Role Demo State
              </h3>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                Reserve a medicine in the Customer view, switch to the Pharmacy
                Portal via the top bar, confirm it, and watch available vs.
                reserved stock update immediately.
              </p>
            </div>
          </div>

          <div className="rounded-[16px] bg-[var(--surface-tinted)] border border-[#BFE0DA] p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[var(--color-heading)]">
                Ready to walk through the complete lifecycle?
              </h3>
              <p className="mt-1 text-sm text-[var(--color-body)]">
                Start as a Customer or jump directly into the Pharmacy
                Operations Portal.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/login" variant="primary">
                Launch Interactive Demo
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
