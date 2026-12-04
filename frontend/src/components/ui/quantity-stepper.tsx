"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";

export function QuantityStepper({
  id,
  label,
  value,
  onChange,
  min = 1,
  max,
  hint,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  hint?: string;
}) {
  const clamp = (n: number) => {
    let next = Number.isFinite(n) ? Math.round(n) : min;
    if (next < min) next = min;
    if (max !== undefined && next > max) next = max;
    return next;
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[var(--color-heading)] mb-2"
      >
        {label}
      </label>
      <div className="inline-flex items-center rounded-[12px] border border-[var(--border-strong)] bg-white overflow-hidden">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={value <= min}
          onClick={() => onChange(clamp(value - 1))}
          className="w-12 h-12 flex items-center justify-center text-[var(--color-heading)] hover:bg-[var(--surface-tinted)] disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <input
          id={id}
          data-autofocus
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number.parseInt(e.target.value, 10)))}
          className="w-16 h-12 text-center text-lg font-bold text-[var(--color-heading)] tabular-nums border-x border-[var(--border-default)] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={max !== undefined && value >= max}
          onClick={() => onChange(clamp(value + 1))}
          className="w-12 h-12 flex items-center justify-center text-[var(--color-heading)] hover:bg-[var(--surface-tinted)] disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      {hint ? (
        <p className="mt-2 text-xs text-[var(--color-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
