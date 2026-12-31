"use client";

import { useState, useEffect } from "react";
import { dashboardService } from "@/services/dashborad";
import type { DashboardData } from "@/types/dashboard.types";

export interface DashboardSummary {
  subjects: any[];
  sessions: any[];
  calendarProjection: any;
}


export function useDashboardData(): DashboardData {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [topicProgress, setTopicProgress] = useState<any[]>([]);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [studyTimePerSubject, setStudyTimePerSubject] = useState<any[]>([]);
  const [dailyStudyData, setDailyStudyData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch all dashboard data in a single request (backend for frontend pattern)
        const dashboard = await dashboardService.obterResumo();
        setSubjects(dashboard.subjects);
        setSessions(dashboard.sessions);

        const progressPromises = (dashboard.subjects || []).map(
          async (subject: any) => {
            const topicSessions = (dashboard.sessions || [])
              .filter((s: any) => s.subjectId === subject.id && s.topics)
              .map((s: any) => ({
                id: s.topicId,
                name: s.topicName,
                active: s.active !== false,
              }));

            const total = subject.topics?.length;
            const completed = topicSessions.filter(
              (t: any) => !t.active,
            ).length;

            return {
              materiaId: subject.id,
              materiaNome: subject.name,
              cor: subject.color || "#FF7518",
              totalTopicos: total,
              topicosConcluidos: completed,
            };
          },
        );

        const progressResults = await Promise.all(progressPromises);
        setTopicProgress(progressResults);

        const buckets: { key: string; day: string; minutes: number }[] = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
          const d = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() - i,
          );
          buckets.push({
            key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
            day: `${String(d.getDate()).padStart(2, "0")}/${String(
              d.getMonth() + 1,
            ).padStart(2, "0")}`,
            minutes: 0,
          });
        }

        const byKey = new Map(buckets.map((b) => [b.key, b]));
        dashboard.sessions?.forEach((s: any) => {
          if (!s.startedAt || !s.actualDuration) return;
          const dt = new Date(s.startedAt);
          if (Number.isNaN(dt.getTime())) return;
          const bucket = byKey.get(
            `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`,
          );
          if (bucket) bucket.minutes += s.actualDuration;
        });

        setDailyStudyData(buckets.map(({ day, minutes }) => ({ day, minutes })));

        // Calculate performance data per subject from study sessions
        const performancePromises = (dashboard.subjects || []).map(
          (subject: any) => {
            const subjectSessions = (dashboard.sessions || []).filter(
              (s: any) => s.subjectId === subject.id,
            ) || [];
            const totalQuestions = subjectSessions.reduce(
              (sum: number, s: any) => sum + (s.totalQuestions || 0),
              0,
            );
            const correctQuestions = subjectSessions.reduce(
              (sum: number, s: any) => sum + (s.correctQuestions || 0),
              0,
            );
            const incorrectQuestions = totalQuestions - correctQuestions;
            const accuracyPercentage = totalQuestions > 0
              ? (correctQuestions / totalQuestions) * 100
              : 0;
            return {
              materiaId: subject.id,
              materiaNome: subject.name,
              cor: subject.color || "#FF7518",
              totalQuestoes: totalQuestions,
              questoesCorretas: correctQuestions,
              questoesIncortetas: incorrectQuestions,
              acertoPercentual: accuracyPercentage,
            };
          },
        );

        setPerformanceData(await Promise.all(performancePromises));

        // Calculate study time per subject
        const studyTimePromises = (dashboard.subjects || []).map(
          (subject: any) => {
            const subjectSessions = (dashboard.sessions || []).filter(
              (s: any) => s.subjectId === subject.id,
            ) || [];
            const totalMinutes = subjectSessions.reduce(
              (sum: number, s: any) => sum + (s.actualDuration || 0),
              0,
            );
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            return {
              materiaId: subject.id,
              materiaNome: subject.name,
              cor: subject.color || "#FF7518",
              totalMinutos: totalMinutes,
              horas: hours,
              minutos: minutes,
            };
          },
        );

        setStudyTimePerSubject(await Promise.all(studyTimePromises));
        setLoading(false);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
        setError("Erro ao carregar dados do dashboard");
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return {
    subjects,
    sessions,
    topicProgress,
    performanceData,
    studyTimePerSubject,
    dailyStudyData,
    loading,
    error,
  };
}