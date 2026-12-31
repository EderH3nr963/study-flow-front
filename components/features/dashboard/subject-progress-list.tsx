"use client";

import React from "react";
import { BookOpen } from "lucide-react";
import { SectionCard } from "./section-card";
import { formatDuration } from "@/lib/format";

export interface SubjectProgressItem {
  materiaId?: string;
  materiaNome?: string;
  cor: string;
  topicosConcluidos: number;
  totalTopicos: number;
  totalMinutos: number;
}

interface SubjectProgressListProps {
  items: SubjectProgressItem[];
}

export function SubjectProgressList({ items }: SubjectProgressListProps) {
  return (
    <SectionCard
      title="Progresso por Matéria"
      subtitle="Tópicos concluídos e tempo dedicado"
      className="h-full"
    >
      {items.length === 0 ? (
        <div
          data-dash-empty
          className="flex h-48 flex-col items-center justify-center rounded-md border border-dashed border-border px-4 text-center"
        >
          <BookOpen size={22} className="mb-3 text-text-muted" strokeWidth={1.6} />
          <p className="text-sm font-medium text-text-warm">
            Nenhuma matéria cadastrada
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-muted">
            Cadastre suas matérias e tópicos para acompanhar o progresso dos
            estudos.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => {
            const percent =
              item.totalTopicos > 0
                ? (item.topicosConcluidos / item.totalTopicos) * 100
                : 0;

            return (
              <li
                key={item.materiaId ?? item.materiaNome}
                data-dash-subject
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-sm"
                      style={{ backgroundColor: item.cor }}
                    />
                    <span className="truncate text-sm font-medium text-text-main">
                      {item.materiaNome}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-text-muted">
                    {item.topicosConcluidos}/{item.totalTopicos} tópicos
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-strong">
                    <div
                      data-dash-bar
                      data-dash-bar-target={`${Math.min(percent, 100)}%`}
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(percent, 100)}%`,
                        backgroundColor: item.cor,
                      }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right text-xs font-medium text-text-warm">
                    {percent.toFixed(0)}%
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-text-muted">
                  {item.totalMinutos > 0
                    ? `${formatDuration(item.totalMinutos)} estudados`
                    : "Sem tempo registrado"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}