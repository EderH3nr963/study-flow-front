"use client";

import { Check, Clock } from "lucide-react";
import { StudyRatioRing } from "./study-ratio-ring";
import { formatStudyTime } from "@/utils/timer/timer-utils";
import type { DayCompletedMockExamItem } from "@/types/calendar.types";

interface CompletedMockExamCardProps {
  item: DayCompletedMockExamItem;
}

export function CompletedMockExamCard({ item }: CompletedMockExamCardProps) {
  const horario =
    item.startTime || item.endTime
      ? [item.startTime, item.endTime].filter(Boolean).join(" — ")
      : null;

  return (
    <section className="relative overflow-hidden rounded-lg border p-4 sm:p-5 bg-surface-card">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-mock" />

      <div className="pl-2">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border-accent-orange/40 bg-accent-orange/10 text-accent-orange">
                <Check size={11} />
                Concluído
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-input px-2 py-0.5 text-[10px] font-semibold text-text-warm">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-sm bg-mock`} />
                Simulado semanal
              </span>
            </div>

            <h3 className="text-base font-semibold leading-snug tracking-tight text-text-strong">
              Simulado concluído
            </h3>

            {(item.board || horario) && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
                {item.board && (
                  <span className="font-medium text-text-warm">
                    {item.board}
                  </span>
                )}
                {horario && (
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} aria-hidden="true" />
                    {horario}
                  </span>
                )}
              </div>
            )}
          </div>

          <StudyRatioRing
            correct={item.summary?.correctAnswers ?? 0}
            total={item.summary?.questionsResolved ?? 0}
          />
        </header>

        <div className="mt-4 border-t border-border-subtle pt-3">
          <div className="flex items-center gap-2 text-text-strong">
            <Clock
              size={16}
              strokeWidth={1.8}
              className="text-accent-orange"
              aria-hidden="true"
            />
            <span className="font-mono text-sm font-semibold tabular-nums">
              {formatStudyTime(item.summary?.studyTime)}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
              tempo estudado
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}