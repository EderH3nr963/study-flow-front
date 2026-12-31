"use client";

import React, { useMemo, useRef } from "react";
import { useDashboardAnimations } from "@/hooks/use-dashboard-animations";
import { BookOpen, CheckCircle2, Clock, Zap } from "lucide-react";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { KpiCard } from "@/components/features/dashboard/kpi-card";
import { PerformanceChart } from "@/components/features/dashboard/performance-chart";
import { StudyTimeChart } from "@/components/features/dashboard/study-time-chart";
import { SubjectProgressList } from "@/components/features/dashboard/subject-progress-list";
import type { SubjectProgressItem } from "@/components/features/dashboard/subject-progress-list";
import { RecentSessionsList } from "@/components/features/dashboard/recent-sessions-list";
import { formatDuration } from "@/lib/format";

export default function DashboardPage() {
  const {
    sessions,
    topicProgress,
    performanceData,
    studyTimePerSubject,
    dailyStudyData,
    loading,
    error,
  } = useDashboardData();

  const rootRef = useRef<HTMLDivElement>(null);
  useDashboardAnimations(rootRef);

  const totalStudyMinutes = useMemo(
    () => sessions.reduce((sum, s) => sum + (s.actualDuration || 0), 0),
    [sessions],
  );
  const totalQuestions = useMemo(
    () => sessions.reduce((sum, s) => sum + (s.totalQuestions || 0), 0),
    [sessions],
  );
  const totalCorrect = useMemo(
    () => sessions.reduce((sum, s) => sum + (s.correctQuestions || 0), 0),
    [sessions],
  );
  const accuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0;

  const performanceChartItems = useMemo(
    () =>
      performanceData
        .filter((p) => (p.totalQuestoes ?? 0) > 0)
        .map((p) => ({
          name: p.materiaNome || "Matéria",
          acerto: p.acertoPercentual,
          totalQuestoes: p.totalQuestoes,
          cor: p.cor,
        })),
    [performanceData],
  );

  const subjectProgressItems = useMemo<SubjectProgressItem[]>(() => {
    const minutesById = new Map<string, number>();
    studyTimePerSubject.forEach((st) => {
      if (st.materiaId) minutesById.set(st.materiaId, st.totalMinutos);
    });
    return topicProgress.map((tp) => ({
      materiaId: tp.materiaId,
      materiaNome: tp.materiaNome,
      cor: tp.cor,
      topicosConcluidos: tp.topicosConcluidos,
      totalTopicos: tp.totalTopicos,
      totalMinutos: tp.materiaId ? (minutesById.get(tp.materiaId) ?? 0) : 0,
    }));
  }, [topicProgress, studyTimePerSubject]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-16 w-full max-w-xl animate-pulse rounded-lg bg-surface-card" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-lg bg-surface-card"
            />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-5">
          <div className="h-80 animate-pulse rounded-lg bg-surface-card xl:col-span-3" />
          <div className="h-80 animate-pulse rounded-lg bg-surface-card xl:col-span-2" />
        </div>
        <div className="grid gap-5 xl:grid-cols-5">
          <div className="h-72 animate-pulse rounded-lg bg-surface-card xl:col-span-3" />
          <div className="h-72 animate-pulse rounded-lg bg-surface-card xl:col-span-2" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-950/10 p-6">
        <p className="text-sm font-medium text-red-300">{error}</p>
        <p className="mt-1 text-xs text-red-200/70">
          Verifique sua conexão e recarregue a página para tentar novamente.
        </p>
      </div>
    );
  }

  return (
    <div ref={rootRef} data-dash-head className="space-y-6">
      {/* Cabeçalho da página */}
      <div>
        <p
          data-dash-badge
          className="text-xs font-medium uppercase tracking-[0.16em] text-accent-orange"
        >
          Visão geral
        </p>
        <h1
          data-dash-title
          className="mt-2 text-2xl font-semibold tracking-tight text-text-main sm:text-3xl"
        >
          Dashboard
        </h1>
        <p
          data-dash-desc
          className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted"
        >
          Acompanhe seu progresso, desempenho e ritmo de estudos em um só lugar.
        </p>
      </div>

      {/* Cards de resumo */}
      <div
        data-dash-kpis
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          data-dash-kpi
          label="Tempo estudado"
          value={formatDuration(totalStudyMinutes)}
          hint={`${sessions.length} sessão${sessions.length === 1 ? "" : "s"} registrada${sessions.length === 1 ? "" : "s"}`}
          icon={Clock}
          accent
        />
        <KpiCard
          data-dash-kpi
          label="Questões respondidas"
          value={String(totalQuestions)}
          hint={`${totalCorrect} corretas · ${accuracy.toFixed(0)}% de acerto`}
          icon={CheckCircle2}
        />
        <KpiCard
          data-dash-kpi
          label="Tópicos concluídos"
          value={`${topicProgress.reduce((sum, tp) => sum + tp.topicosConcluidos, 0)}/${topicProgress.reduce((sum, tp) => sum + tp.totalTopicos, 0)}`}
          hint="Em todas as matérias"
          icon={BookOpen}
        />
        <KpiCard
          data-dash-kpi
          label="Matérias ativas"
          value={String(topicProgress.length)}
          hint="Com tópicos cadastrados"
          icon={Zap}
        />
      </div>

      {/* Desempenho e progresso */}
      <div className="grid gap-5 xl:grid-cols-5">
        <div data-dash-section className="xl:col-span-3">
          <PerformanceChart data={performanceChartItems} />
        </div>
        <div data-dash-section className="xl:col-span-2">
          <SubjectProgressList items={subjectProgressItems} />
        </div>
      </div>

      {/* Ritmo de estudos e sessões recentes */}
      <div className="grid gap-5 xl:grid-cols-5">
        <div data-dash-section className="xl:col-span-3">
          <StudyTimeChart
            data={dailyStudyData}
            totalMinutes={totalStudyMinutes}
          />
        </div>
        <div data-dash-section className="xl:col-span-2">
          <RecentSessionsList sessions={sessions} />
        </div>
      </div>
    </div>
  );
}