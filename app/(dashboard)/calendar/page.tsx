"use client";

import { useRef } from "react";
import { AlertTriangle, CalendarDays, Loader2, RefreshCw } from "lucide-react";
import { useCalendar } from "@/hooks/use-calendar";
import { useCalendarAnimations } from "@/hooks/use-calendar-animations";
import { CalendarSkeleton } from "@/components/features/calendar/calendar-skeleton";
import { DayPanel } from "@/components/features/calendar/day-panel";
import { MonthlyCalendar } from "@/components/features/calendar/monthly-calendar";

export default function CalendarPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const {
    visibleMonth,
    selectedDate,
    selectedEvents,
    selectedDayKey,
    projection,
    loading,
    hasLoaded,
    error,
    goToMonth,
    selectDate,
    goToToday,
    reload,
  } = useCalendar();

  const visibleMonthKey = visibleMonth
    ? `${visibleMonth.getFullYear()}-${String(visibleMonth.getMonth() + 1).padStart(2, "0")}`
    : null;
  const showSkeleton = !visibleMonth || (!hasLoaded && loading);

  useCalendarAnimations(rootRef, {
    ready: visibleMonth !== null && hasLoaded && !error,
    loading,
    visibleMonthKey,
    selectedDayKey,
  });

  return (
    <div ref={rootRef} className="space-y-7" data-cal-root>
      <header
        data-cal-header
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-card text-accent-orange">
            <CalendarDays size={19} strokeWidth={1.8} />
          </span>
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-orange">
              Planejamento
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-text-strong sm:text-3xl">
              Calendário
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-text-muted">
              Acompanhe as matérias projetadas para cada dia. Selecione um dia
              para visualizar as projeções, revisões, simulados e sessões do
              dia.
            </p>
          </div>
        </div>
      </header>

      {showSkeleton ? (
        <CalendarSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-500/25 bg-red-500/[0.04] p-6 sm:p-8"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-300">
              <AlertTriangle size={17} strokeWidth={1.8} />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-red-200">
                Não foi possível carregar o calendário
              </p>
              <p className="text-sm leading-relaxed text-red-300/80">
                {error}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={reload}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-red-400/40 px-4 py-2 text-sm font-semibold text-red-200 transition-colors hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
          >
            <RefreshCw size={15} strokeWidth={1.8} />
            Tentar novamente
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-8">
            <MonthlyCalendar
              currentDate={visibleMonth}
              onNavigateMonth={goToMonth}
              onToday={goToToday}
              projection={projection}
              selectedDate={selectedDate}
              onSelectDate={selectDate}
            />
            {loading && (
              <p
                role="status"
                className="flex items-center gap-2 px-1 text-xs text-text-muted"
              >
                <Loader2 size={13} className="animate-spin text-accent-orange" />
                Atualizando projeção do mês...
              </p>
            )}
          </div>

          <div className="lg:col-span-4">
            {loading ? (
              <div
                role="status"
                className="rounded-lg border border-border bg-surface-card p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-secondary text-accent-orange">
                    <Loader2 size={17} className="animate-spin" />
                  </span>
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                      Plano do dia
                    </p>
                    <p className="text-sm text-text-warm">
                      Carregando atividades...
                    </p>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  {Array.from({ length: 3 }, (_, index) => (
                    <div
                      key={index}
                      className="h-24 animate-pulse rounded-lg border border-border-subtle/60 bg-surface-input/50"
                    />
                  ))}
                </div>
              </div>
            ) : (
              <DayPanel
                date={selectedDate}
                events={selectedEvents}
                onSessionUpdated={reload}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}