"use client";

import { useEffect, useState } from "react";
import { configuracaoEstudoService } from "@/services/configuracao-estudo";
import { materiaService } from "@/services/materia";
import type { DayOfWeek, SubjectSummary } from "@/services/types/api";

import { STUDY_DAYS } from "@/components/features/settings/settings.constants";

export function useStudySettings() {
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
  ]);
  const [subjectsPerDay, setSubjectsPerDay] = useState(3);
  const [reviewsPerDay, setReviewsPerDay] = useState(1);
  const [weeklyMockEnabled, setWeeklyMockEnabled] = useState(true);
  const [weeklyMockDay, setWeeklyMockDay] = useState<DayOfWeek | null>(null);
  const [subjects, setSubjects] = useState<SubjectSummary[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadConfig() {
      setLoading(true);
      setLoadError(null);

      try {
        const config = await configuracaoEstudoService.obter();
        if (cancelled) return;

        if (config.availableWeekDays) {
          setSelectedDays(config.availableWeekDays);
        }

        if (config.subjectsPerDay != null) {
          setSubjectsPerDay(config.subjectsPerDay);
        }

        if (config.reviewsPerDay != null) {
          setReviewsPerDay(config.reviewsPerDay);
        }

        setWeeklyMockEnabled(config.weeklyMockEnabled ?? false);
        setWeeklyMockDay(config.weeklySimulationDay ?? "SATURDAY");

        const subjectList = await materiaService.listar();
        setSubjects(
          subjectList.map((subject): SubjectSummary => ({
            id: subject.id,
            name: subject.name,
            priority: subject.priority ?? 2,
            color: subject.color,
            topics: subject.topics || [],
          })),
        );
      } catch {
        if (!cancelled) {
          setLoadError(
            "Não foi possível carregar as configurações de estudo.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadConfig();

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  function markDirty() {
    setSaved(false);
    setSaveError(null);
  }

  function toggleDay(day: DayOfWeek) {
    setSelectedDays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day],
    );
    markDirty();
  }

  function updateSubjectPriority(subjectId: string, priority: number) {
    setSubjects((current) =>
      current.map((subject) =>
        subject.id === subjectId ? { ...subject, priority } : subject,
      ),
    );
    markDirty();
  }

  async function saveSettings() {
    setSaving(true);
    setSaveError(null);

    try {
      await configuracaoEstudoService.atualizar({
        subjectsPerDay,
        reviewsPerDay,
        availableWeekDays: selectedDays,
        weeklyMockEnabled,
        weeklySimulationDay: weeklyMockDay ?? undefined,
        subjectPriorities: subjects.flatMap((subject) =>
          subject.id
            ? [{ id: subject.id, priority: subject.priority ?? 2 }]
            : [],
        ),
      });

      setSaved(true);
    } catch {
      setSaveError(
        "Não foi possível salvar as configurações. Tente novamente.",
      );
    } finally {
      setSaving(false);
    }
  }

  const weeklyMockDayLabel =
    STUDY_DAYS.find((day) => day.value === weeklyMockDay)?.fullLabel ||
    "—";

  return {
    // State
    selectedDays,
    subjectsPerDay,
    reviewsPerDay,
    weeklyMockEnabled,
    weeklyMockDay,
    subjects,
    loading,
    loadError,
    saving,
    saved,
    saveError,

    // Actions
    toggleDay,
    updateSubjectPriority,
    saveSettings,
    setSubjectsPerDay: (value: number) => {
      setSubjectsPerDay(value);
      markDirty();
    },
    setReviewsPerDay: (value: number) => {
      setReviewsPerDay(value);
      markDirty();
    },
    setWeeklyMockEnabled: (value: boolean) => {
      setWeeklyMockEnabled(value);
      markDirty();
    },
    setWeeklyMockDay: (value: DayOfWeek) => {
      setWeeklyMockDay(value);
      markDirty();
    },
    reload: () => setReloadToken((t) => t + 1),

    // Derived
    weeklyMockDayLabel,
  };
}