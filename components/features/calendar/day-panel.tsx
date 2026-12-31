"use client";

import { useMemo } from "react";
import { Lock } from "lucide-react";
import { DayEventCard } from "./day-event-card";
import { useStudyProgress } from "@/hooks/use-study-progress";
import {
  MONTH_SHORT,
  formatDayTitle,
  getEventKey,
  isDayItemCompleted,
  isToday,
  sortDayItems,
  toDateKey,
} from "@/utils/calendar/calendar-utils";
import type { DayItem } from "@/types/calendar.types";

interface DayPanelProps {
  date: Date | null;
  events: DayItem[];
  onSessionUpdated?: () => void;
}

function isItemCompleted(item: DayItem, completedEvents: string[]): boolean {
  return (
    completedEvents.includes(getEventKey(item)) || isDayItemCompleted(item)
  );
}

export function DayPanel({
  date,
  events,
  onSessionUpdated,
}: DayPanelProps) {
  const { getDay, toggleEventCompleted, setElapsed } = useStudyProgress();

  const orderedEvents = useMemo(() => sortDayItems(events), [events]);

  if (!date) {
    return (
      <aside
        data-day-panel
        aria-label="Plano do dia"
        className="rounded-lg border border-border bg-surface-card p-4 sm:p-5"
      >
        <p className="text-sm text-text-muted">
          Selecione um dia no calendário para visualizar as atividades.
        </p>
      </aside>
    );
  }

  const dateKey = toDateKey(date);
  const day = getDay(dateKey);
  const today = isToday(date);

  const totalBlocks = orderedEvents.length;
  const completedBlocks = orderedEvents.filter((event) =>
    isItemCompleted(event, day.completedEvents),
  ).length;
  const percent =
    totalBlocks > 0 ? Math.round((completedBlocks / totalBlocks) * 100) : 0;

  const isPastDay = dateKey < toDateKey(new Date());

  return (
    <aside
      data-day-panel
      aria-label="Plano do dia"
      className="rounded-lg border border-border bg-surface-card p-4 sm:p-5"
    >
      <header
        data-day-header
        className="flex flex-wrap items-start justify-between gap-3"
      >
        <div className="flex items-start gap-3">
          <div className="flex w-12 shrink-0 flex-col items-center overflow-hidden rounded-lg border border-border bg-surface-input">
            <span className="w-full bg-accent-orange py-0.5 text-center text-[9px] font-bold uppercase tracking-wider text-on-accent">
              {MONTH_SHORT[date.getMonth()]}
            </span>
            <span className="py-2 font-serif text-lg leading-none text-text-strong">
              {date.getDate()}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                Plano do dia
              </span>
              {today && (
                <span className="rounded-md border border-accent-orange/40 bg-accent-orange/10 px-2 py-0.5 text-[10px] font-semibold text-accent-orange">
                  Hoje
                </span>
              )}
            </div>
            <h2 className="mt-0.5 font-serif text-xl leading-snug text-text-strong">
              {formatDayTitle(date)}
            </h2>
          </div>
        </div>

        {!today && totalBlocks > 0 && (
          <p className="mt-4 flex items-start gap-2 rounded-md border border-border-warm bg-surface-input/60 px-3 py-2.5 text-xs leading-relaxed text-text-muted">
            <Lock
              size={13}
              className="mt-0.5 shrink-0 text-accent-orange"
              aria-hidden="true"
            />
            Iniciar e registrar estudos está disponível apenas no dia atual.
          </p>
        )}

        <div className="mt-4 w-full">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted">
              {completedBlocks} de {totalBlocks} bloco
              {totalBlocks > 1 ? "s" : ""} concluído
              {totalBlocks > 1 ? "s" : ""}
            </span>
            <span className="font-semibold tabular-nums text-accent-orange">
              {percent}%
            </span>
          </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border-subtle">
              <div
                className="h-full rounded-full bg-accent-orange transition-[width] duration-500 ease-out"
                data-day-progress-bar
                style={{ width: `${percent}%` }}
              />
            </div>
        </div>
      </header>

      <div className="mt-4 space-y-3">
        {totalBlocks === 0 ? (
          <div className="rounded-lg border border-dashed border-border-warm p-5 text-center">
            <p className="text-sm text-text-warm">
              {isPastDay
                ? "Este dia já passou."
                : "Nenhuma matéria projetada para este dia."}
            </p>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-muted-soft">
              {isPastDay
                ? "A projeção de estudos considera o período a partir de hoje."
                : "Ajuste seus dias de estudo, matérias por dia e prioridades em Configurações → Plano de estudos."}
            </p>
          </div>
        ) : (
          orderedEvents.map((event, index) => {
            const eventKey = getEventKey(event);

            return (
              <div
                key={`${dateKey}-${eventKey}-${index}`}
                data-day-event
              >
                <DayEventCard
                  item={event}
                  elapsedSeconds={day.elapsedByEvent[eventKey] ?? 0}
                  onCommitElapsed={(seconds) =>
                    setElapsed(dateKey, eventKey, seconds)
                  }
                  completed={isItemCompleted(event, day.completedEvents)}
                  onToggleCompleted={() =>
                    toggleEventCompleted(dateKey, eventKey)
                  }
                  isCurrentDay={today}
                  onSessionUpdated={onSessionUpdated}
                />
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}