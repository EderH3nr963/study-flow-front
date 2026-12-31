"use client";

import {
  BaseTimer,
  type MateriaInfo,
  type TimerConfig,
  type TimerSaveParams,
} from "./base-timer";
import { useStudySessions } from "@/hooks/use-study-sessions";
import type { StudySessionRequest } from "@/services/types/api";

interface StudyTimerProps {
  elapsedSeconds: number;
  onCommit: (seconds: number) => void;
  onSaved?: () => void;
  materia?: MateriaInfo;
  podeTrocarMateria?: boolean;
  disabled?: boolean;
}

const STUDY_TIMER_CONFIG: TimerConfig = {
  disabledTitle: "Iniciar estudos está disponível apenas no dia atual",
  startError: "Você só pode iniciar estudos no dia atual.",
  emptyTimeError: "Defina um tempo de estudo maior que zero.",
  closeError: "Pause ou finalize a sessão antes de sair do timer.",
  headerBadge: "Foco",
  durationLabel: "Tempo de estudo",
  defaultTitle: "Sessão de Foco",
  buttonLabelRunning: "Estudo em andamento",
  buttonLabelIdle: "Iniciar Estudos",
  dialogAriaLabel: "Timer de estudos",
  modalTitle: "Sessão Finalizada",
  modalDescription: "Registre os resultados do seu estudo.",
  saveButtonLabel: "Salvar Sessão",
  saveError: "Não foi possível salvar a sessão. Tente novamente.",
  saveErrorLog: "Erro ao salvar sessão",
  idleMessage: "Defina seu tempo e inicie seu bloco de foco.",
};

export function StudyTimer({
  elapsedSeconds,
  onCommit,
  onSaved,
  materia,
  disabled = false,
}: StudyTimerProps) {
  const { createSession } = useStudySessions();

  const handleSave = async (params: TimerSaveParams) => {
    const request: StudySessionRequest = {
      subjectId: params.materia?.id || "",
      topicId: params.materia?.topicoId || params.materia?.topico || "",
      startedAt: new Date(Date.now() - params.elapsedSeconds * 1000).toISOString(),
      finishedAt: new Date().toISOString(),
      plannedDuration: params.plannedSeconds,
      actualDuration: params.elapsedSeconds,
      totalQuestions: params.questionsTotais,
      correctQuestions: params.questionsCorretas,
      incorrectQuestions: params.questionsIncorretas,
      notes: params.notesContent,
      sessionType: "STUDY",
    };

    await createSession(request);
  };

  return (
    <BaseTimer
      elapsedSeconds={elapsedSeconds}
      onCommit={onCommit}
      onSaved={onSaved}
      materia={materia}
      disabled={disabled}
      config={STUDY_TIMER_CONFIG}
      onSave={handleSave}
    />
  );
}