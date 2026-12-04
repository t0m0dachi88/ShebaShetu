import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";

export function SiteFooter() {
  return (
    <footer className="bg-[#080808] text-white border-t border-[#222222]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-block bg-[#141414] border border-[#2A2A2A] px-3 py-2 rounded-[12px]">
              <BrandMark compact />
            </div>
            <p className="text-sm text-[#A3A3A3] leading-relaxed max-w-md">
              <span translate="no" className="font-semibold text-white">
                এক সেতুতে, সব স্বাস্থ্যসেবা
              </span>{" "}
              — One Bridge. Connected Healthcare. A Bangladesh-focused healthcare
              resource discovery and coordination platform connecting customers,
              neighbourhood pharmacies, and voluntary blood donation networks.
            </p>
            <p className="text-xs text-[#7A7A7A]">
              Aligned with UN SDG 3 (Target 3.8 — Universal Health Coverage) and
              SDG 17 (Target 17.17 — Multi-stakeholder Community Partnerships).
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-bold text-white tracking-wide">
              Platform Pages
            </h2>
            <ul className="space-y-2 text-sm text-[#A3A3A3]">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About & Mission
                </Link>
              </li>
              <li>
                <Link
                  href="/solutions"
                  className="hover:text-white transition-colors"
                >
                  Service Modules
                </Link>
              </li>
              <li>
                <Link
                  href="/how-it-works"
                  className="hover:text-white transition-colors"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Pilot & Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-bold text-white tracking-wide">
              Interactive Environments
            </h2>
            <ul className="space-y-2 text-sm text-[#A3A3A3]">
              <li>
                <Link href="/demo" className="hover:text-white transition-colors">
                  Role Selection Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/demo/customer"
                  className="hover:text-white transition-colors"
                >
                  Pharma Customer Experience
                </Link>
              </li>
              <li>
                <Link
                  href="/demo/pharmacy"
                  className="hover:text-white transition-colors"
                >
                  Pharmacy Operations Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/demo/blood"
                  className="hover:text-white transition-colors"
                >
                  ShebaSetu Blood (Community Preview)
                </Link>
              </li>
              <li>
                <Link
                  href="/demo/admin"
                  className="hover:text-white transition-colors"
                >
                  Platform Ecosystem Overview
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-bold text-white tracking-wide">
              Module Roadmap
            </h2>
            <ul className="space-y-2 text-xs text-[#A3A3A3]">
              <li>
                <span className="font-semibold text-[#6EE7B7]">Pharma:</span>{" "}
                Core Flagship Demo
              </li>
              <li>
                <span className="font-semibold text-[#FDA4AF]">Blood:</span>{" "}
                Free Community Service
              </li>
              <li>
                <span className="font-semibold text-[#FCD34D]">Rescue:</span>{" "}
                Planned Next Module
              </li>
              <li>
                <span className="font-semibold text-[#7A7A7A]">Care:</span>{" "}
                Future Expansion Only
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1F1F1F]">
          <div className="rounded-[12px] bg-[#111111] border border-[#242424] p-4 flex items-start gap-3">
            <ShieldAlert
              className="w-5 h-5 text-[#A3A3A3] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
              <strong className="text-white">Prototype Disclaimer:</strong>{" "}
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
