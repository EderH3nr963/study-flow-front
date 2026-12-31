"use client";

import { ChevronLeft, ChevronRight, Home } from "lucide-react";
import {
  MONTH_NAMES,
  WEEKDAY_SHORT,
  getEventAccent,
  getEventLabel,
  getEventKey,
  isDayItemCompleted,
  getMonthGrid,
  isSameDay,
  isToday,
  toDateKey,
} from "@/utils/calendar/calendar-utils";
import type { CalendarProjectionMap, DayItem } from "@/types/calendar.types";

interface MonthlyCalendarProps {
  currentDate: Date;
  onNavigateMonth: (delta: number) => void;
  onToday: () => void;
  projection: CalendarProjectionMap;
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
}

const MAX_VISIBLE_EVENTS = 3;

export function MonthlyCalendar({
  currentDate,
  onNavigateMonth,
  onToday,
  projection,
  selectedDate,
  onSelectDate,
}: MonthlyCalendarProps) {
  const year = currentDate.getFullYear();
  const monthIndex = currentDate.getMonth();
  const grid = getMonthGrid(year, monthIndex);

  return (
    <section
      data-cal-panel
      aria-label="Calendário mensal"
      className="rounded-lg border border-border bg-surface-card p-4 sm:p-5"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div data-cal-month-label className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-text-muted">
            {year}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-text-strong sm:text-2xl">
            {MONTH_NAMES[monthIndex]}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToday}
            title="Ir para o mês atual"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface-input px-2.5 text-xs font-semibold text-text-warm transition-colors hover:border-accent-orange/50 hover:text-accent-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
          >
            <Home size={13} strokeWidth={1.8} />
            Hoje
          </button>

          <button
            type="button"
            onClick={() => onNavigateMonth(-1)}
            aria-label="Mês anterior"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-input text-text-warm transition-colors hover:border-accent-orange/60 hover:text-accent-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => onNavigateMonth(1)}
            aria-label="Próximo mês"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-input text-text-warm transition-colors hover:border-accent-orange/60 hover:text-accent-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </header>

      <div className="mb-1.5 grid grid-cols-7 gap-1.5" aria-hidden="true">
        {WEEKDAY_SHORT.map((label) => (
          <span
            key={label}
            className="px-1 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-soft"
          >
            {label}
          </span>
        ))}
      </div>

      <div
        role="grid"
        aria-label={`Dias de ${MONTH_NAMES[monthIndex]} de ${year}`}
        className="grid grid-cols-7 gap-1.5"
      >
        {grid.map((date) => {
          const key = toDateKey(date);
          const inMonth = date.getMonth() === monthIndex;
          const selected = selectedDate ? isSameDay(date, selectedDate) : false;
          const today = isToday(date);
          const events = projection[key] ?? [];
          const visibleEvents = events.slice(0, MAX_VISIBLE_EVENTS);
          const extraCount = events.length - visibleEvents.length;

          return (
            <button
              key={key}
              type="button"
              data-cal-cell
              onClick={() => onSelectDate(date)}
              aria-pressed={selected}
              aria-current={today ? "date" : undefined}
              aria-label={`${date.getDate()} de ${MONTH_NAMES[date.getMonth()]}${
                today ? ", hoje" : ""
              }${events.length > 0 ? `, ${events.length} atividade(s)` : ""}`}
              className={`flex min-h-[84px] flex-col rounded-lg border p-2 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/50 sm:min-h-[112px] ${
                selected
                  ? "border-accent-orange/60 bg-accent-orange/[0.07]"
                  : inMonth
                    ? "border-border-subtle/70 bg-surface-input/70 hover:border-border-hover hover:bg-surface-hover"
                    : "border-transparent bg-transparent hover:border-border-subtle/40 hover:bg-surface-hover/60"
              }`}
            >
              <span className="flex items-center justify-between gap-1">
                <span
                  className={`flex h-6 min-w-6 items-center justify-center rounded-md px-1 text-xs font-semibold transition-colors ${
                    today
                      ? "bg-accent-orange text-on-accent"
                      : inMonth
                        ? "text-text-strong"
                        : "text-muted-ghost"
                  }`}
                >
                  {date.getDate()}
                </span>
                {today && (
                  <span className="hidden text-[9px] font-semibold uppercase tracking-wider text-accent-orange sm:inline">
                    Hoje
                  </span>
                )}
              </span>

              <span className="mt-1 flex flex-1 flex-col gap-1 overflow-hidden">
                {visibleEvents.map((event: DayItem, index) => {
                  const accent = getEventAccent(event);
                  const isCompleted = isDayItemCompleted(event);

                  return (
                    <span
                      key={`${key}-${getEventKey(event)}-${index}`}
                      data-cal-chip
                      className={`flex min-w-0 items-center gap-1.5 rounded-md border border-border-subtle/70 bg-surface-secondary/70 px-1.5 py-0.5 ${
                        isCompleted ? "opacity-60" : ""
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-sm ${accent.dot}`}
                        style={accent.dotStyle}
                      />
                      <span
                        className={`truncate text-[10px] font-medium leading-tight ${
                          isCompleted
                            ? "text-text-muted line-through"
                            : "text-text-warm"
                        }`}
                      >
                        {getEventLabel(event)}
                      </span>
                    </span>
                  );
                })}

                {extraCount > 0 && (
                  <span className="px-1 text-[10px] text-muted-soft">
                    +{extraCount}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}