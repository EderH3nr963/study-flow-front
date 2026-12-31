"use client";

import { useState } from "react";
import { Check, Clock, Pencil } from "lucide-react";
import { StudyRatioRing } from "./study-ratio-ring";
import { EditStudySessionModal } from "./edit-study-session-modal";
import { formatSessionHour } from "@/utils/calendar/calendar-utils";
import { formatStudyTime } from "@/utils/timer/timer-utils";
import type { DayStudySessionItem } from "@/types/calendar.types";

interface StudySessionCardProps {
  item: DayStudySessionItem;
  onSessionUpdated?: () => void;
}

export function StudySessionCard({
  item,
  onSessionUpdated,
}: StudySessionCardProps) {
  const inicio = formatSessionHour(item.startedAt);
  const fim = formatSessionHour(item.finishedAt);
  const [editOpen, setEditOpen] = useState(false);

  return (
    <section
      className="relative overflow-hidden rounded-lg border border-accent-orange/35 bg-surface-hover p-4 sm:p-5"
      aria-label={`Sessão de estudo: ${item.subject.name}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-accent-orange"
      />

      <div className="pl-2">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-accent-orange/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-orange">
                <Check size={11} />
                Estudado
              </span>

              <span className="rounded-md border border-border-warm px-2 py-0.5 text-[10px] font-semibold text-text-warm">
                Sessão de estudo
              </span>
            </div>

            <h3 className="text-base font-semibold leading-snug tracking-tight text-text-muted line-through">
              {item.subject.name}
            </h3>

            {item.topic?.name && (
              <p className="text-sm font-semibold leading-snug text-text-strong">
                {item.topic.name}
              </p>
            )}
          </div>

          <StudyRatioRing
            correct={item.summary.correctAnswers ?? 0}
            total={item.summary.questionsResolved ?? 0}
          />
        </header>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-border-subtle pt-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-text-strong">
            <div className="flex items-center gap-2">
              <Clock
                size={16}
                strokeWidth={1.8}
                className="text-accent-orange"
                aria-hidden="true"
              />
              <span className="font-mono text-sm font-semibold tabular-nums">
                {formatStudyTime(item.summary.studyTime)}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
                tempo estudado
              </span>
            </div>

            {(inicio || fim) && (
              <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                {inicio}
                {inicio && fim && <span aria-hidden="true">—</span>}
                {fim}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            aria-label={`Editar sessão de estudo de ${item.subject.name}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface-input px-2.5 py-1.5 text-xs font-semibold text-text-warm transition-colors hover:border-accent-orange/50 hover:text-accent-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/50"
          >
            <Pencil size={13} strokeWidth={1.8} aria-hidden="true" />
            Editar
          </button>
        </div>
      </div>

      <EditStudySessionModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          setEditOpen(false);
          onSessionUpdated?.();
        }}
        sessionId={item.id}
        initialItem={item}
      />
    </section>
  );
}
