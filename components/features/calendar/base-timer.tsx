"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Pause, Play, Square, ChevronLeft, FileText } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import StudyNotesPanel from "./study-notes-panel";
import {
  DIGIT_LABELS,
  digitsToMinutes,
  formatDuration,
  formatMinutesToHHMM,
} from "@/utils/timer/timer-utils";
import type { ReviewPerformance } from "@/services/types/api";

export interface MateriaInfo {
  id: string;
  nome: string;
  topico?: string;
  topicoId?: string;
}

export interface TimerPerformanceOption {
  value: ReviewPerformance;
  label: string;
}

export interface TimerConfig {
  disabledTitle: string;
  startError: string;
  emptyTimeError: string;
  closeError: string;
  headerBadge: string;
  durationLabel: string;
  defaultTitle: string;
  buttonLabelRunning: string;
  buttonLabelIdle: string;
  dialogAriaLabel: string;
  modalTitle: string;
  modalDescription: string;
  saveButtonLabel: string;
  saveError: string;
  saveErrorLog: string;
  idleMessage: string;
  performanceLabel?: string;
  performanceOptions?: TimerPerformanceOption[];
}

export interface TimerSaveParams {
  elapsedSeconds: number;
  questionsTotais: number;
  questionsCorretas: number;
  questionsIncorretas: number;
  notesContent: string;
  plannedSeconds: number;
  materia?: MateriaInfo;
  reviewId?: string;
  performance?: ReviewPerformance;
}

export interface BaseTimerProps {
  elapsedSeconds: number;
  onCommit: (seconds: number) => void;
  onSaved?: () => void;
  materia?: MateriaInfo;
  disabled?: boolean;
  reviewId?: string;
  config: TimerConfig;
  onSave: (params: TimerSaveParams) => Promise<void>;
}

type TimerState = "idle" | "running" | "paused" | "finalizing";



export function BaseTimer({
  elapsedSeconds,
  onCommit,
  onSaved,
  materia,
  disabled = false,
  reviewId,
  config,
  onSave,
}: BaseTimerProps) {
  const [showTimer, setShowTimer] = useState(false);
  const [state, setState] = useState<TimerState>("idle");
  const [timeDigits, setTimeDigits] = useState<string[]>(["0", "0", "2", "5"]);
  const durationMinutes = digitsToMinutes(timeDigits);
  const [questionsTotais, setQuestionsTotais] = useState(0);
  const [questionsCorretas, setQuestionsCorretas] = useState(0);
  const [notesContent, setNotesContent] = useState("");
  const [notesOpen, setNotesOpen] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [performance, setPerformance] = useState<ReviewPerformance | undefined>(
    () => {
      if (!config.performanceOptions?.length) return undefined;
      return config.performanceOptions.find((o) => o.value === "MEDIUM")?.value
        ?? config.performanceOptions[0].value;
    }
  );
  const elapsedRef = useRef(elapsedSeconds);
  const onCommitRef = useRef(onCommit);
  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);

  const plannedSeconds = Math.max(0, durationMinutes * 60);
  const progress =
    plannedSeconds > 0
      ? Math.min(100, (elapsedSeconds / plannedSeconds) * 100)
      : 0;

  // Mantém os refs sincronizados com as props/estado.
  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);

  // Atualiza o título da aba enquanto a sessão está em andamento.
  useEffect(() => {
    if (!showTimer || state !== "running") return;

    const previousTitle = document.title;
    document.title = `${formatDuration(elapsedSeconds)} • StudyFlow`;

    return () => {
      document.title = previousTitle;
    };
  }, [elapsedSeconds, showTimer, state]);

  // Conta o tempo a cada segundo enquanto a sessão está em andamento.
  useEffect(() => {
    if (!showTimer || state !== "running") return;

    const id = window.setInterval(() => {
      elapsedRef.current += 1;
      onCommitRef.current(elapsedRef.current);
    }, 1000);

    return () => window.clearInterval(id);
  }, [showTimer, state]);

  const handleStart = () => {
    if (disabled) {
      setErro(config.startError);
      return;
    }

    if (durationMinutes <= 0) {
      setErro(config.emptyTimeError);
      return;
    }

    setErro(null);
    setState("running");
  };

  const handlePause = () => {
    if (state === "running") {
      setState("paused");
      onCommit(elapsedSeconds);
    } else if (state === "paused") {
      setState("running");
    }
  };

  const handleFinalize = () => {
    setState("finalizing");
    onCommit(elapsedSeconds);
  };

  const handleClose = () => {
    if (state === "running") {
      setErro(config.closeError);
      return;
    }

    setShowTimer(false);
    setErro(null);
    setNotesOpen(false);

    if (state === "idle") {
      setState("idle");
    }
  };

  const handleSave = async () => {
    if (questionsCorretas > questionsTotais) {
      setErro("O número de questões corretas não pode ser maior que o total.");
      return;
    }

    setSaving(true);
    setErro(null);

    try {
      await onSave({
        elapsedSeconds,
        questionsTotais,
        questionsCorretas,
        questionsIncorretas: Math.max(0, questionsTotais - questionsCorretas),
        notesContent,
        plannedSeconds,
        materia,
        reviewId,
        performance,
      });
      setState("idle");
      setShowTimer(false);
      setQuestionsTotais(0);
      setQuestionsCorretas(0);
      setNotesContent("");
      setNotesOpen(false);
      setPerformance(
        config.performanceOptions?.find((o) => o.value === "MEDIUM")?.value
          ?? config.performanceOptions?.[0]?.value
      );
      onSaved?.();
    } catch (error) {
      console.error(config.saveErrorLog, error);
      setErro(config.saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleDigitChange = (index: number, raw: string) => {
    const incoming = raw.replace(/\D/g, "").slice(0, 4 - index);
    if (!incoming) {
      setTimeDigits((prev) => prev.map((digit, i) => (i === index ? "" : digit)));
      return;
    }

    setTimeDigits((prev) => {
      const next = [...prev];
      incoming.split("").forEach((char, offset) => {
        const targetIndex = index + offset;
        next[targetIndex] =
          targetIndex === 2 && Number(char) > 5 ? "5" : char;
      });
      return next;
    });

    const nextIndex = index + incoming.length;
    if (nextIndex < 4) {
      digitRefs.current[nextIndex]?.focus();
      digitRefs.current[nextIndex]?.select();
    }
  };

  const handleDigitKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleStart();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      digitRefs.current[index - 1]?.focus();
      digitRefs.current[index - 1]?.select();
      return;
    }

    if (event.key === "ArrowRight" && index < 3) {
      event.preventDefault();
      digitRefs.current[index + 1]?.focus();
      digitRefs.current[index + 1]?.select();
      return;
    }

    if (event.key === "Backspace" && !timeDigits[index] && index > 0) {
      event.preventDefault();
      setTimeDigits((prev) =>
        prev.map((digit, i) => (i === index - 1 ? "" : digit)),
      );
      digitRefs.current[index - 1]?.focus();
      digitRefs.current[index - 1]?.select();
    }
  };

  const handleDigitPaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>,
  ) => {
    const pasted = event.clipboardData.getData("text");
    if (!/\d/.test(pasted)) return;
    event.preventDefault();
    handleDigitChange(index, pasted);
  };

  return (
    <>
      {/* Botão acionado no card associado ao calendário */}
      <button
        type="button"
        onClick={() => {
          if (disabled) return;
          setShowTimer(true);
          setErro(null);
        }}
        disabled={disabled}
        title={disabled ? config.disabledTitle : undefined}
        className="inline-flex items-center gap-2 rounded-lg bg-accent-orange px-5 py-2.5 text-sm font-bold text-on-accent transition-all hover:bg-accent-light active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent-orange disabled:active:scale-100"
      >
        <Play size={16} fill="currentColor" />
        {state === "running" ? config.buttonLabelRunning : config.buttonLabelIdle}
      </button>

      {/* Tela de foco: renderizada em portal para cobrir toda a viewport,
          mesmo dentro de ancestrais animados com transform pelo GSAP. */}
      {showTimer &&
        state !== "finalizing" &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={config.dialogAriaLabel}
            className="fixed inset-0 z-[100] flex h-dvh w-screen flex-col overflow-y-auto bg-background text-text-main"
          >
          {/* Topbar */}
          <header className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-secondary px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-accent-orange hover:text-background"
            >
              <ChevronLeft size={16} />
              Voltar
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNotesOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={notesOpen}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-secondary px-4 py-2 text-sm text-text-secondary transition-colors hover:border-accent-orange/40 hover:text-text-main"
              >
                <FileText size={16} strokeWidth={1.8} />
                <span className="hidden sm:inline">Anotações</span>
              </button>
              <span className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary">
                {config.headerBadge}
              </span>
              <span className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary">
                {formatMinutesToHHMM(durationMinutes)}
              </span>
            </div>
          </header>

          <StudyNotesPanel
            open={notesOpen}
            value={notesContent}
            onChange={setNotesContent}
            onClose={() => setNotesOpen(false)}
          />

          {/* Conteúdo central */}
          <main className="flex flex-1 flex-col items-center justify-center px-5 pb-10 pt-4">
            <div className="mb-8 max-w-2xl text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-orange">
                {state === "running"
                  ? "Em andamento"
                  : state === "paused"
                    ? "Em pausa"
                    : "Pronto para começar"}
              </p>

              <h1 className="font-serif text-2xl italic text-text-main sm:text-3xl">
                {materia?.nome || config.defaultTitle}
              </h1>

              {materia?.topico && (
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-text-secondary">
                  {materia.topico}
                </p>
              )}
            </div>

            {/* Timer circular */}
            <div className="relative mb-8 h-[min(62vw,360px)] w-[min(62vw,360px)] min-h-[240px] min-w-[240px] max-h-[360px] max-w-[360px]">
              <svg
                viewBox="0 0 140 140"
                className="h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <circle
                  cx="70"
                  cy="70"
                  r="55"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="1.6"
                />

                <circle
                  cx="70"
                  cy="70"
                  r="55"
                  fill="none"
                  stroke="var(--color-accent-orange)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 55}
                  strokeDashoffset={
                    (2 * Math.PI * 55) * (1 - progress / 100)
                  }
                  transform="rotate(-90 70 70)"
                  className="transition-[stroke-dashoffset] duration-500 ease-linear"
                />

                {state !== "idle" && (
                  <circle
                    cx={70 + 55 * Math.cos((progress / 100) * 2 * Math.PI - Math.PI / 2)}
                    cy={70 + 55 * Math.sin((progress / 100) * 2 * Math.PI - Math.PI / 2)}
                    r="3.3"
                    fill="var(--color-accent-orange)"
                    stroke="var(--color-accent-orange)"
                    strokeWidth="1"
                    className="transition-all duration-500 ease-linear"
                  />
                )}
              </svg>

              {/* Campo de duração dentro do círculo antes de iniciar */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {state === "idle" ? (
                  <>
                    <span
                      id="study-duration-label"
                      className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-text-secondary"
                    >
                      {config.durationLabel}
                    </span>

                    <div
                      role="group"
                      aria-labelledby="study-duration-label"
                      className="flex items-center gap-1.5 sm:gap-2"
                    >
                      {[0, 1, 2, 3].map((index) => (
                        <Fragment key={index}>
                          {index === 2 && (
                            <span
                              aria-hidden="true"
                              className="px-0.5 font-mono text-xl font-semibold text-text-secondary sm:text-2xl"
                            >
                              :
                            </span>
                          )}
                          <input
                            ref={(element) => {
                              digitRefs.current[index] = element;
                            }}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            maxLength={1}
                            aria-label={DIGIT_LABELS[index]}
                            value={timeDigits[index]}
                            onChange={(event) =>
                              handleDigitChange(index, event.target.value)
                            }
                            onKeyDown={(event) =>
                              handleDigitKeyDown(index, event)
                            }
                            onPaste={(event) => handleDigitPaste(index, event)}
                            onFocus={(event) => event.currentTarget.select()}
                            onClick={(event) => event.currentTarget.select()}
                            className="h-11 w-8 rounded-lg border border-border bg-surface-secondary/60 p-0 text-center font-mono text-lg font-semibold text-text-main outline-none transition-colors focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/20 sm:h-14 sm:w-11 sm:text-2xl"
                          />
                        </Fragment>
                      ))}
                    </div>

                    <span className="mt-3 text-xs uppercase tracking-[0.16em] text-text-secondary">
                      horas e minutos
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      role="timer"
                      className="font-mono text-5xl font-semibold tracking-tight text-text-main tabular-nums sm:text-6xl"
                    >
                      {formatDuration(elapsedSeconds)}
                    </span>
                    <span className="mt-3 text-xs uppercase tracking-[0.16em] text-text-secondary">
                      tempo estudado
                    </span>
                  </>
                )}
              </div>
            </div>

            {erro && (
              <p className="mb-4 max-w-md text-center text-sm text-red-300">
                {erro}
              </p>
            )}

            {/* Controles abaixo do círculo */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {state === "idle" ? (
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-accent-orange px-8 py-4 font-semibold text-white shadow-lg shadow-black/20 transition-all hover:bg-hover-orange hover:scale-101"
                >
                  <Play size={18} fill="currentColor" />
                  Iniciar
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handlePause}
                    className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-accent-orange px-8 py-4 font-semibold text-white transition-all hover:bg-hover-orange hover:scale-101"
                  >
                    {state === "running" ? (
                      <>
                        <Pause size={18} />
                        Pausar
                      </>
                    ) : (
                      <>
                        <Play size={18} fill="currentColor" />
                        Retomar
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleFinalize}
                    className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg border border-border bg-surface-secondary px-8 py-4 font-semibold text-text-main transition-all hover:bg-surface-strong hover:scale-101 active:scale-[0.98]"
                  >
                    <Square size={16} fill="currentColor" />
                    Finalizar e registrar
                  </button>
                </>
              )}
            </div>

            <p className="mt-2 text-center text-xs text-text-secondary">
              {state === "idle"
                ? config.idleMessage
                : state === "paused"
                  ? "Retomar continua neste bloco, somando ao mesmo tempo."
                  : "Mantenha o foco. Você pode pausar quando precisar."}
            </p>
          </main>
          </div>,
          document.body,
        )}

      {/* Modal apenas para registrar resultados ao finalizar */}
      {state === "finalizing" && (
        <Modal
          open
          onClose={() => {
            setState("paused");
            setShowTimer(true);
          }}
          title={config.modalTitle}
          description={config.modalDescription}
        >
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
                  Questões feitas
                </label>
                <input
                  type="number"
                  min={0}
                  value={questionsTotais}
                  onChange={(event) =>
                    setQuestionsTotais(Math.max(0, Number(event.target.value)))
                  }
                  className="w-full rounded-lg border border-border bg-surface-secondary px-4 py-3 text-text-main focus:border-accent-orange focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
                  Questões certas
                </label>
                <input
                  type="number"
                  min={0}
                  value={questionsCorretas}
                  onChange={(event) =>
                    setQuestionsCorretas(Math.max(0, Number(event.target.value)))
                  }
                  className="w-full rounded-lg border border-border bg-surface-secondary px-4 py-3 text-text-main focus:border-accent-orange focus:outline-none"
                />
              </div>
            </div>

            {config.performanceOptions && (
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
                  {config.performanceLabel ?? "Performance"}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {config.performanceOptions.map((option) => {
                    const selected = performance === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex-1 cursor-pointer rounded-lg border px-3 py-2.5 text-center text-xs font-semibold transition-all active:scale-[0.98] focus-within:ring-2 focus-within:ring-accent-orange/60 ${
                          selected
                            ? "border-accent-orange bg-accent-orange/10 text-accent-orange"
                            : "border-border bg-surface-secondary text-text-secondary hover:text-text-main"
                        }`}
                      >
                        <input
                          type="radio"
                          name="timer-performance"
                          value={option.value}
                          checked={selected}
                          onChange={() => setPerformance(option.value)}
                          className="sr-only"
                        />
                        {option.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="space-y-2 rounded-lg border border-border bg-surface-secondary/60 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Tempo investido</span>
                <span className="font-mono text-text-main">
                  {formatDuration(elapsedSeconds)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Aproveitamento</span>
                <span className="font-bold text-accent-orange">
                  {questionsTotais > 0
                    ? Math.round((questionsCorretas / questionsTotais) * 100)
                    : 0}
                  %
                </span>
              </div>

            </div>

            {erro && <p className="text-sm text-red-400">{erro}</p>}

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="w-full rounded-lg bg-accent-orange py-4 text-lg font-bold text-white transition-all hover:bg-hover-orange active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Salvando..." : config.saveButtonLabel}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}