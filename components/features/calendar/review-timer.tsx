"use client";

import {
  BaseTimer,
  type MateriaInfo,
  type TimerConfig,
  type TimerSaveParams,
} from "./base-timer";
import { useReviews } from "@/hooks/use-reviews";
import type { ReviewCompletionRequestDTO } from "@/services/types/api";

interface ReviewTimerProps {
  elapsedSeconds: number;
  onCommit: (seconds: number) => void;
  onSaved?: () => void;
  reviewId?: string;
  materia?: MateriaInfo;
  disabled?: boolean;
}

const REVIEW_TIMER_CONFIG: TimerConfig = {
  disabledTitle: "Iniciar revisão está disponível apenas no dia atual",
  startError: "Você só pode iniciar revisão no dia atual.",
  emptyTimeError: "Defina um tempo de revisão maior que zero.",
  closeError: "Pause ou finalize a revisão antes de sair do timer.",
  headerBadge: "Revisão",
  durationLabel: "Tempo de revisão",
  defaultTitle: "Revisão",
  buttonLabelRunning: "Revisão em andamento",
  buttonLabelIdle: "Iniciar Revisão",
  dialogAriaLabel: "Timer de revisão",
  modalTitle: "Revisão Finalizada",
  modalDescription: "Registre os resultados da sua revisão.",
  saveButtonLabel: "Salvar Revisão",
  saveError: "Não foi possível concluir a revisão. Tente novamente.",
  saveErrorLog: "Erro ao concluir revisão",
  idleMessage: "Defina seu tempo e inicie sua revisão.",
  performanceLabel: "Como foi a revisão?",
  performanceOptions: [
    { value: "VERY_EASY", label: "Muito fácil" },
    { value: "EASY", label: "Fácil" },
    { value: "MEDIUM", label: "Médio" },
    { value: "HARD", label: "Difícil" },
    { value: "FORGOT", label: "Esqueci" },
  ],
};

export function ReviewTimer({
  elapsedSeconds,
  onCommit,
  onSaved,
  reviewId,
  materia,
  disabled = false,
}: ReviewTimerProps) {
  const { completeReview } = useReviews();

  const handleSave = async (params: TimerSaveParams) => {
    const data: ReviewCompletionRequestDTO = {
      performance: params.performance ?? "MEDIUM",
      totalQuestions: params.questionsTotais,
      correctQuestions: params.questionsCorretas,
      incorrectQuestions: params.questionsIncorretas,
      startedAt: new Date(Date.now() - params.elapsedSeconds * 1000).toISOString(),
      finishedAt: new Date().toISOString(),
      actualDuration: params.elapsedSeconds,
      plannedDuration: params.plannedSeconds,
      notes: params.notesContent,
    };

    await completeReview(params.reviewId!, data);
  };

  return (
    <BaseTimer
      elapsedSeconds={elapsedSeconds}
      onCommit={onCommit}
      onSaved={onSaved}
      materia={materia}
      disabled={disabled}
      reviewId={reviewId}
      config={REVIEW_TIMER_CONFIG}
      onSave={handleSave}
    />
  );
}