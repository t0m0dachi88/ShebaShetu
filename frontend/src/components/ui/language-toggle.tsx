"use client";

import React from "react";
import { Languages } from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { useDemo } from "@/context/demo-context";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, toggleLanguage } = useLanguage();
  const { pushToast } = useDemo();

  const handleToggle = () => {
    const next = toggleLanguage();
    pushToast(
      next === "bn"
        ? "বাংলা মোড চালু হয়েছে (Bangla interface enabled)"
        : "Switched interface language to English",
      "info"
    );
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={
        lang === "en" ? "Switch language to Bangla" : "Switch language to English"
      }
      title={lang === "en" ? "বাংলায় দেখুন" : "View in English"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] transition-colors",
        className
      )}
    >
      <Languages
        className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0"
        aria-hidden="true"
      />
      <span translate="no">
        {lang === "en" ? "EN / বাং" : "বাং / EN"}
      </span>
    </button>
  );
}
