import React from "react";

interface SectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function Section({ title, description, children }: SectionProps) {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold tracking-wide text-text-strong">
          {title}
        </h3>
        {description && (
          <p className="text-sm leading-relaxed text-text-muted">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}


