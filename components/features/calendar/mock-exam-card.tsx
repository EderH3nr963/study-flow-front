"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock, FileText } from "lucide-react";
import { RegisterStudyModal } from "./register-study-modal";
import { StudyRatioRing } from "./study-ratio-ring";
import type { DayMockExamItem } from "@/types/calendar.types";

interface MockExamCardProps {
  item: DayMockExamItem;
  completed: boolean;
  onToggleCompleted: () => void;
  isCurrentDay: boolean;
}

export function MockExamCard({
  item,
  completed,
  onToggleCompleted,
  isCurrentDay,
}: MockExamCardProps) {
  const [registerOpen, setRegisterOpen] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);
  const registerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const horario =
    item.startTime || item.endTime
      ? [item.startTime, item.endTime].filter(Boolean).join(" — ")
      : null;

  useEffect(() => {
    return () => {
      if (registerTimeoutRef.current) clearTimeout(registerTimeoutRef.current);
    };
  }, []);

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
      aria-label={`Dia de simulado${completed ? " — concluído" : " — pendente"}`}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-mock" />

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
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-sm bg-mock"
                  />
                )}
                {completed ? "Concluído" : "Pendente"}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-input px-2 py-0.5 text-[10px] font-semibold text-text-warm">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-sm bg-mock"
                />
                Simulado semanal
              </span>
            </div>

            <h3 className="text-base font-semibold leading-snug tracking-tight text-text-strong">
              Simulado semanal
            </h3>
          </div>

          {(item.board || horario) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              {item.board && (
                <span className="font-medium text-text-warm">
                  {item.board}
                </span>
              )}
              {horario && (
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} aria-hidden="true" />
                  {horario}
                </span>
              )}
            </div>
          )}
        </header>

        <p className="mt-4 text-xs leading-relaxed text-text-muted">
          Reserve este dia para o simulado semanal. Registre ao final as
          questões feitas e seu desempenho.
        </p>

        <div className="mt-4 border-t border-border-subtle pt-3">
          {completed && item.summary ? (
            <StudyRatioRing
              correct={item.summary.correctAnswers ?? 0}
              total={item.summary.questionsResolved ?? 0}
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!isCurrentDay) return;
                setRegisterOpen(true);
              }}
              disabled={!isCurrentDay}
              title={
                !isCurrentDay
                  ? "Registrar simulado está disponível apenas no dia atual"
                  : undefined
              }
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/45 disabled:cursor-not-allowed disabled:opacity-40 ${
                completed
                  ? "border-accent-orange/50 bg-accent-orange/10 text-accent-orange"
                  : "border-border text-text-warm hover:border-accent-orange/50 hover:text-text-strong"
              }`}
            >
              {justRegistered ? <Check size={13} /> : <FileText size={13} />}
              {justRegistered ? "Simulado registrado" : "Registrar simulado"}
            </button>
          )}
        </div>
      </div>

      <RegisterStudyModal
        open={registerOpen && isCurrentDay}
        onClose={() => setRegisterOpen(false)}
        onSaved={handleRegistered}
      />
    </section>
  );
}