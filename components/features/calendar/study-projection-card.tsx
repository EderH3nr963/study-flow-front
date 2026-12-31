"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ClipboardCheck, Clock, Copy } from "lucide-react";
import { StudyTimer } from "./study-timer";
import { RegisterStudyModal } from "./register-study-modal";
import { getEventAccent } from "@/utils/calendar/calendar-utils";
import { formatStudyTime } from "@/utils/timer/timer-utils";
import type { DayStudyProjectionItem } from "@/types/calendar.types";

interface StudyProjectionCardProps {
  item: DayStudyProjectionItem;
  elapsedSeconds: number;
  onCommitElapsed: (seconds: number) => void;
  completed: boolean;
  onToggleCompleted: () => void;
  isCurrentDay: boolean;
}

export function StudyProjectionCard({
  item,
  elapsedSeconds,
  onCommitElapsed,
  completed,
  onToggleCompleted,
  isCurrentDay,
}: StudyProjectionCardProps) {
  const accent = getEventAccent(item);
  const nextTopicName = item.nextTopic?.name;
  const topicoId = item.nextTopic?.id;
  const isStudied = completed;

  const [copiedTopic, setCopiedTopic] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const registerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      if (registerTimeoutRef.current) clearTimeout(registerTimeoutRef.current);
    };
  }, []);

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

  function handleRegistered() {
    setRegisterOpen(false);
    setJustRegistered(true);
    if (!completed) onToggleCompleted();

    if (registerTimeoutRef.current) clearTimeout(registerTimeoutRef.current);
    registerTimeoutRef.current = setTimeout(
      () => setJustRegistered(false),
      2500,
    );
  }

  return (
    <section
      className={`relative overflow-hidden rounded-lg border p-4 transition-colors sm:p-5 ${
        completed
          ? "border-accent-orange/30 bg-surface-hover"
          : "border-border bg-surface-card"
      }`}
      aria-label={`${item.subject.name}${completed ? " — concluído" : " — pendente"}`}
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
                  completed
                    ? "border-accent-orange/40 text-accent-orange"
                    : "border-border text-text-warm"
                }`}
              >
                {completed ? (
                  <Check size={11} />
                ) : (
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-sm ${accent.dot}`} style={accent.dotStyle} />
                )}
                {completed ? "Concluído" : "Pendente"}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-input px-2 py-0.5 text-[10px] font-semibold text-text-warm">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-sm ${accent.dot}`} style={accent.dotStyle} />
                {accent.priorityLabel}
              </span>
            </div>

            <h3
              className={`text-base font-semibold leading-snug tracking-tight ${
                completed
                  ? "text-text-muted line-through"
                  : "text-text-strong"
              }`}
            >
              {item.subject.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!isCurrentDay) return;
              setRegisterOpen(true);
            }}
            disabled={!isCurrentDay}
            title={
              !isCurrentDay
                ? "Registrar estudo está disponível apenas no dia atual"
                : undefined
            }
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/45 disabled:cursor-not-allowed disabled:opacity-40 ${
              completed
                ? "border-accent-orange/50 bg-accent-orange/10 text-accent-orange"
                : "border-border text-text-warm hover:border-accent-orange/50 hover:text-text-strong"
            }`}
          >
            {justRegistered ? (
              <Check size={13} />
            ) : (
              <ClipboardCheck size={13} />
            )}
            {justRegistered ? "Estudo registrado" : "Registrar estudo"}
          </button>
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
                  ? "text-priority-normal-text"
                  : "text-text-strong hover:text-accent-orange"
              }`}
            >
              <span className="min-w-0 truncate">{nextTopicName}</span>
              {copiedTopic ? (
                <Check size={13} className="shrink-0" />
              ) : (
                <Copy size={13} className="shrink-0 text-accent-orange" />
              )}
            </button>
          )}

          {isStudied && item.nextTopic?.name && (
            <p className="text-sm font-semibold leading-snug text-text-strong">
              {item.nextTopic.name}
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-border-subtle pt-3">
          {isStudied ? (
            <div className="flex items-center gap-2 text-text-strong">
              <Clock
                size={16}
                strokeWidth={1.8}
                className="text-accent-orange"
                aria-hidden="true"
              />
              <span className="font-mono text-sm font-semibold tabular-nums">
                {formatStudyTime(elapsedSeconds)}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
                tempo estudado
              </span>
            </div>
          ) : (
            <StudyTimer
              elapsedSeconds={elapsedSeconds}
              onCommit={onCommitElapsed}
              disabled={!isCurrentDay}
              materia={{
                id: item.subject.id,
                nome: item.subject.name || "Matéria",
                topico: nextTopicName,
                topicoId,
              }}
              podeTrocarMateria={true}
              onSaved={() => {
                handleRegistered();
                onCommitElapsed(0);
              }}
            />
          )}
        </div>
      </div>

      <RegisterStudyModal
        open={registerOpen && isCurrentDay}
        onClose={() => setRegisterOpen(false)}
        materiaId={item.subject.id}
        topicoId={topicoId}
        materiaNome={item.subject.name}
        topicoNome={nextTopicName}
        onSaved={handleRegistered}
      />
    </section>
  );
}