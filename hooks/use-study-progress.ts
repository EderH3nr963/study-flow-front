"use client";

import { useCallback, useEffect, useState } from "react";
import { EMPTY_DAY_PROGRESS } from "@/types/calendar.types";
import type { CalendarProgressMap, DayProgress } from "@/types/calendar.types";

const STORAGE_KEY = "studyflow:calendar-progress:v1";

function readStorage(): CalendarProgressMap {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as CalendarProgressMap;
  } catch {
    return {};
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<CalendarProgressMap>(() =>
    readStorage(),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage unavailable (private mode / quota). Keep in-memory state.
    }
  }, [progress]);

  const updateDay = useCallback(
    (dateKey: string, updater: (day: DayProgress) => DayProgress) => {
      setProgress((current) => {
        const currentDay = current[dateKey] ?? EMPTY_DAY_PROGRESS;
        return {
          ...current,
          [dateKey]: updater(currentDay),
        };
      });
    },
    [],
  );

  const getDay = useCallback(
    (dateKey: string): DayProgress => progress[dateKey] ?? EMPTY_DAY_PROGRESS,
    [progress],
  );

  const toggleTopic = useCallback(
    (dateKey: string, eventKey: string, topicId: string) => {
      updateDay(dateKey, (day) => {
        const alreadyStudied = day.studiedTopicIds.includes(topicId);
        const studiedTopicIds = alreadyStudied
          ? day.studiedTopicIds.filter((id) => id !== topicId)
          : [...day.studiedTopicIds, topicId];
        const completedEvents =
          !alreadyStudied && !day.completedEvents.includes(eventKey)
            ? [...day.completedEvents, eventKey]
            : day.completedEvents;

        return { ...day, studiedTopicIds, completedEvents };
      });
    },
    [updateDay],
  );

  const toggleEventCompleted = useCallback(
    (dateKey: string, eventKey: string) => {
      updateDay(dateKey, (day) => {
        const isCompleted = day.completedEvents.includes(eventKey);
        return {
          ...day,
          completedEvents: isCompleted
            ? day.completedEvents.filter((key) => key !== eventKey)
            : [...day.completedEvents, eventKey],
          dayCompleted: isCompleted ? false : day.dayCompleted,
        };
      });
    },
    [updateDay],
  );

  const setElapsed = useCallback(
    (dateKey: string, eventKey: string, seconds: number) => {
      updateDay(dateKey, (day) => ({
        ...day,
        elapsedByEvent: {
          ...day.elapsedByEvent,
          [eventKey]: Math.max(0, Math.floor(seconds)),
        },
      }));
    },
    [updateDay],
  );

  const setDayCompleted = useCallback(
    (dateKey: string, completed: boolean, eventKeys: string[] = []) => {
      updateDay(dateKey, (day) => ({
        ...day,
        dayCompleted: completed,
        completedEvents: completed
          ? Array.from(new Set([...day.completedEvents, ...eventKeys]))
          : day.completedEvents,
      }));
    },
    [updateDay],
  );

  return {
    getDay,
    toggleTopic,
    toggleEventCompleted,
    setElapsed,
    setDayCompleted,
  };
}