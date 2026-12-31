"use client";

import { useCallback, useEffect, useState } from "react";
import { calendarioService } from "@/services/calendario";
import { groupProjectionByDate, toDateKey } from "@/utils/calendar/calendar-utils";
import type { CalendarProjectionMap, DayItem } from "@/types/calendar.types";

export interface UseCalendarResult {
  visibleMonth: Date | null;
  selectedDate: Date | null;
  projection: CalendarProjectionMap;
  loading: boolean;
  hasLoaded: boolean;
  error: string | null;
  selectedEvents: DayItem[];
  selectedDayKey: string | null;
  goToMonth: (delta: number) => void;
  selectDate: (date: Date) => void;
  goToToday: () => void;
  reload: () => void;
}

export function useCalendar(): UseCalendarResult {
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);
  const [projection, setProjection] = useState<CalendarProjectionMap>({});
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  // Initialize dates after mount so the prerender stays stable.
  useEffect(() => {
    async function initializeDates() {
      const now = new Date();
      setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1));
      setSelectedDate(now);
    }
    void initializeDates();
  }, []);

  useEffect(() => {
    if (!visibleMonth) return;

    let cancelled = false;
    const month = visibleMonth.getMonth() + 1;
    const year = visibleMonth.getFullYear();

    async function loadProjection() {
      setLoading(true);
      setError(null);

      try {
        const dto = await calendarioService.obterProjecao(month, year);
        if (!cancelled) setProjection(groupProjectionByDate(dto));
      } catch {
        if (!cancelled) {
          setProjection({});
          setError("Não foi possível carregar a projeção de estudos. Tente novamente.");
        }
      } finally {
        if (!cancelled) {
          setHasLoaded(true);
          setLoading(false);
        }
      }
    }

    void loadProjection();

    return () => {
      cancelled = true;
    };
  }, [visibleMonth, reloadToken]);

  const goToMonth = useCallback(
    (delta: number) => {
      if (!visibleMonth) return;
      const nextMonth = new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() + delta,
        1,
      );
      setVisibleMonth(nextMonth);
      setSelectedDate((current) => {
        const now = new Date();
        const viewingCurrentMonth =
          nextMonth.getFullYear() === now.getFullYear() &&
          nextMonth.getMonth() === now.getMonth();
        if (viewingCurrentMonth) return now;
        if (
          current &&
          current.getFullYear() === nextMonth.getFullYear() &&
          current.getMonth() === nextMonth.getMonth()
        ) {
          return current;
        }
        return null;
      });
    },
    [visibleMonth],
  );

  const goToToday = useCallback(() => {
    const now = new Date();
    setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(now);
  }, []);

  const selectDate = useCallback((date: Date) => {
    setSelectedDate(date);
    setVisibleMonth((current) => {
      if (
        current &&
        (date.getFullYear() !== current.getFullYear() ||
          date.getMonth() !== current.getMonth())
      ) {
        return new Date(date.getFullYear(), date.getMonth(), 1);
      }
      return current;
    });
  }, []);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  const selectedDayKey = selectedDate ? toDateKey(selectedDate) : null;
  const selectedEvents = selectedDayKey ? projection[selectedDayKey] ?? [] : [];

  return {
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
  };
}