"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ClipboardCheck, Clock, Copy, Gauge } from "lucide-react";
import { StudyRatioRing } from "./study-ratio-ring";
import { formatStudyTime } from "@/utils/timer/timer-utils";
import { getEventAccent } from "@/utils/calendar/calendar-utils";
import { useReviews } from "@/hooks/use-reviews";
import { ReviewTimer } from "./review-timer";
import type { DayReviewItem } from "@/types/calendar.types";

type ReviewPerformance = "VERY_EASY" | "EASY" | "MEDIUM" | "HARD" | "FORGOT";

function getPerformanceDisplay(
  performance?: string
): { label: string; className: string } | null {
  if (!performance) return null;

  const map: Record<ReviewPerformance, { label: string; className: string }> = {
    VERY_EASY: {
      label: "Muito fácil",
      className: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    },
    EASY: { label: "Fácil", className: "text-sky-400 border-sky-400/30 bg-sky-400/10" },
    MEDIUM: { label: "Médio", className: "text-amber-400 border-amber-400/30 bg-amber-400/10" },
    HARD: { label: "Difícil", className: "text-orange-400 border-orange-400/30 bg-orange-400/10" },
    FORGOT: { label: "Esquecido", className: "text-red-400 border-red-400/30 bg-red-400/10" },
  };

  return map[performance as ReviewPerformance] ?? {
    label: performance,
    className: "text-text-strong border-border bg-surface-input",
  };
}

interface ReviewCardProps {
  item: DayReviewItem;
  elapsedSeconds: number;
  onCommitElapsed: (seconds: number) => void;
  completed: boolean;
  onToggleCompleted: () => void;
  isCurrentDay: boolean;
  onUpdated?: () => void;
}

export function ReviewCard({
  item,
  elapsedSeconds,
  onCommitElapsed,
  completed,
  onToggleCompleted,
  isCurrentDay,
  onUpdated,
}: ReviewCardProps) {
  const { completeReview } = useReviews();
  const accent = getEventAccent(item);
  const isStudied = completed || item.status === "STUDIED";
  const nextTopicName = item.topic?.name;
  const studiedTopicName = item.studiedTopic?.name;
  const performance = getPerformanceDisplay(item.performance);

  const [copiedTopic, setCopiedTopic] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const registerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      if (registerTimeoutRef.current) clearTimeout(registerTimeoutRef.current);
    };
  }, []);

  async function handleCompleteReview() {
    if (!item.id) {
      handleRegistered();
      return;
    }

    try {
      await completeReview(item.id, { performance: "MEDIUM" });
      handleRegistered();
    } catch {
      // Falha ao concluir a revisão
    }
  }

  function handleRegistered() {
    setJustRegistered(true);
    if (!completed) onToggleCompleted();
    onUpdated?.();

    if (registerTimeoutRef.current) clearTimeout(registerTimeoutRef.current);
    registerTimeoutRef.current = setTimeout(
      () => setJustRegistered(false),
      2500,
    );
  }

  async function handleCopyTopic() {
    if (!nextTopicName) return;

    try {
      await navigator.clipboard.writeText(nextTopicName);
      setCopiedTopic(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopiedTopic(false), 1600);
    } catch {
      setCopiedTopic(false);
    }
  }

  return (
    <section
      className={`relative overflow-hidden rounded-lg border p-4 transition-colors sm:p-5 ${
        isStudied
          ? "border-accent-orange/30 bg-surface-hover"
          : "border-border bg-surface-card"
      }`}
      aria-label={`Revisão: ${item.subject.name}${isStudied ? " — concluída" : " — pendente"}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 ${accent.stripe}`}
        style={accent.stripeStyle}
      />

      <div className="pl-2">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  isStudied
                    ? "border-accent-orange/40 text-accent-orange"
                    : "border-border text-text-warm"
                }`}
              >
                {isStudied ? (
                  <Check size={11} />
                ) : (
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-sm ${accent.dot}`} style={accent.dotStyle} />
                )}
                {isStudied ? "Concluído" : "Pendente"}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-input px-2 py-0.5 text-[10px] font-semibold text-text-warm">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-sm ${accent.dot}`} style={accent.dotStyle} />
                Revisão N{item.reviewLevel}
              </span>
            </div>

            <h3 className="text-base font-semibold leading-snug tracking-tight text-text-strong">
              Revisão:{" "}
              <span
                className={
                  isStudied ? "text-text-muted line-through" : undefined
                }
              >
                {item.subject.name}
              </span>
            </h3>
          </div>

          {isStudied && item.summary ? (
            <StudyRatioRing
              correct={item.summary.correctAnswers ?? 0}
              total={item.summary.questionsResolved ?? 0}
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!isCurrentDay) return;
                handleCompleteReview();
              }}
              disabled={!isCurrentDay}
              title={
                !isCurrentDay
                  ? "Marcar revisão está disponível apenas no dia atual"
                  : undefined
              }
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-review/45 disabled:cursor-not-allowed disabled:opacity-40 ${
                completed
                  ? "border-review/50 bg-review/10 text-review-text"
                  : "border-border text-text-warm hover:border-review/50 hover:text-text-strong"
              }`}
            >
              {justRegistered ? (
                <Check size={13} />
              ) : (
                <ClipboardCheck size={13} />
              )}
              {justRegistered ? "Revisão concluída" : "Marcar como revisado"}
            </button>
          )}
        </header>

        <div className="mt-4 border-t border-border-subtle pt-3">
          {nextTopicName && !isStudied && (
            <button
              type="button"
              onClick={handleCopyTopic}
              title={`Copiar tópico: ${nextTopicName}`}
              aria-label={`Copiar tópico ${nextTopicName}`}
              className={`group inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-lg text-left text-sm font-semibold leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/45 ${
                copiedTopic
                  ? "text-review-text"
                  : "text-text-strong hover:text-accent-orange"
              }`}
            >
              <span className="min-w-0 truncate">{nextTopicName}</span>
              {copiedTopic ? (
                <Check size={13} className="shrink-0" />
              ) : (
                <Copy size={13} className="shrink-0 text-review" />
              )}
            </button>
          )}

          {isStudied && studiedTopicName && (
            <p className="text-sm font-semibold leading-snug text-text-strong">
              {studiedTopicName}
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-border-subtle pt-3">
          {isStudied ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-text-strong">
              <div className="flex items-center gap-2">
                <Clock
                  size={16}
                  strokeWidth={1.8}
                  className="text-accent-orange"
                  aria-hidden="true"
                />
                <span className="font-mono text-sm font-semibold tabular-nums">
                  {formatStudyTime(item.summary?.studyTime ?? elapsedSeconds)}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
                  tempo de revisão
                </span>
              </div>

              {performance && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${performance.className}`}
                  title={`Desempenho: ${performance.label}`}
                >
                  <Gauge size={12} strokeWidth={2} aria-hidden="true" />
                  Desempenho: {performance.label}
                </span>
              )}
            </div>
          ) : (
            <ReviewTimer
              elapsedSeconds={elapsedSeconds}
              onCommit={onCommitElapsed}
              disabled={!isCurrentDay}
              reviewId={item.id}
              materia={{
                id: item.subject.id,
                nome: item.subject.name || "Matéria",
                topico: nextTopicName,
              }}
              onSaved={() => {
                handleRegistered();
                onCommitElapsed(0);
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
}