import React from "react";

interface SectionCardProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = "",
  ...rest
}: SectionCardProps & Record<string, unknown>) {
  return (
    <section
      {...rest}
      className={`flex flex-col rounded-lg border border-border bg-surface-card p-5 ${className}`}
    >
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-text-main">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              {subtitle}
            </p>
          )}
        </div>
        {action}
      </header>
      <div className="flex-1">{children}</div>
    </section>
  );
}