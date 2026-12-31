import React from "react";
import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: boolean;
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
  ...rest
}: KpiCardProps & Record<string, unknown>) {
  return (
    <div
      {...rest}
      className={`group relative overflow-hidden rounded-lg border bg-surface-card p-5 transition-colors ${
        accent
          ? "border-accent-orange/30 hover:border-accent-orange/50"
          : "border-border hover:border-border-hover"
      }`}
    >
      {accent && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-orange/70 to-transparent" />
      )}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-text-muted">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-text-main sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-xs text-text-warm">{hint}</p>}
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
            accent
              ? "border-accent-orange/25 bg-accent-orange/10 text-accent-orange"
              : "border-border bg-surface-secondary text-text-warm"
          }`}
        >
          <Icon size={17} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
}