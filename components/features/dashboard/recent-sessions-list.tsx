"use client";

import React from "react";
import { History } from "lucide-react";
import { SectionCard } from "./section-card";
import { formatDuration, formatSessionDate } from "@/lib/format";
import type { StudySessionResponse, SessionType } from "@/services/types/api";

interface RecentSessionsListProps {
  sessions: StudySessionResponse[];
}

const SESSION_TYPE_CONFIG: Record<
  SessionType,
  { label: string; className: string }
> = {
  STUDY: {
    label: "Estudo",
    className: "border-accent-orange/25 bg-accent-orange/10 text-accent-orange",
  },
  REVIEW: {
    label: "Revisão",
    className: "border-review/25 bg-review/10 text-review",
  },
  MOCK_EXAM: {
    label: "Simulado",
    className: "border-mock/25 bg-mock/10 text-mock-text",
  },
};

export function RecentSessionsList({ sessions }: RecentSessionsListProps) {
  const recent = [...sessions]
    .sort((a, b) => {
      const aTime = a.startedAt ? new Date(a.startedAt).getTime() : 0;
      const bTime = b.startedAt ? new Date(b.startedAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 5);

  return (
    <SectionCard
      title="Sessões Recentes"
      subtitle="Últimos registros de estudo"
      className="h-full"
    >
      {recent.length === 0 ? (
        <div
          data-dash-empty
          className="flex h-56 flex-col items-center justify-center rounded-md border border-dashed border-border px-4 text-center"
        >
          <History size={22} className="mb-3 text-text-muted" strokeWidth={1.6} />
          <p className="text-sm font-medium text-text-warm">
            Nenhuma sessão registrada
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-muted">
            Quando você concluir uma sessão de estudo, ela aparecerá aqui com
            duração e desempenho.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {recent.map((session, index) => {
            const sessionType = SESSION_TYPE_CONFIG[session.sessionType ?? "STUDY"];
            const totalQuestions = session.totalQuestions ?? 0;
            const correctQuestions = session.correctQuestions ?? 0;
            const accuracy = totalQuestions > 0 ? (correctQuestions / totalQuestions) * 100 : null;

            return (
              <li
                key={session.id ?? `${session.startedAt ?? "session"}-${index}`}
                data-dash-session
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-sm"
                    style={{
                      backgroundColor: session.subjectColor || "var(--color-accent-orange)",
                    }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-text-main">
                        {session.subjectName || session.topicName || "Sessão de estudo"}
                      </p>
                      <span
                        className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${sessionType.className}`}
                      >
                        {sessionType.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-text-muted">
                      {[formatSessionDate(session.startedAt), session.topicName]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-medium text-text-warm">
                    {formatDuration(session.actualDuration ?? 0)}
                  </p>
                  {accuracy !== null && (
                    <p className="mt-0.5 text-[11px] text-text-muted">
                      {correctQuestions}/{totalQuestions} · {accuracy.toFixed(0)}%
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}