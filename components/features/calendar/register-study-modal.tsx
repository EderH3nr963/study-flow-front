"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useStudySessions } from "@/hooks/use-study-sessions";
import {
  formatTimeInput,
  parseTimeToSeconds,
} from "@/utils/timer/timer-utils";
import type { StudySessionRequest } from "@/services/types/api";

interface RegisterStudyModalProps {
  open: boolean;
  onClose: () => void;
  materiaId?: string;
  topicoId?: string;
  materiaNome?: string;
  topicoNome?: string;
  onSaved: () => void;
}

export function RegisterStudyModal({
  open,
  onClose,
  materiaId,
  topicoId,
  materiaNome,
  topicoNome,
  onSaved,
}: RegisterStudyModalProps) {
  const { createSession } = useStudySessions();
  const [time, setTime] = useState("");
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setTime("");
    setCorrect(0);
    setWrong(0);
    setSaving(false);
    setError(null);
  }

  function handleClose() {
    if (saving) return;
    resetForm();
    onClose();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const durationSeconds = parseTimeToSeconds(time);
    if (durationSeconds === null) {
      setError("Informe o tempo estudado no formato HH:MM (ex.: 01:30).");
      return;
    }

    const correctQuestions = Math.max(0, Math.floor(correct));
    const incorrectQuestions = Math.max(0, Math.floor(wrong));

    const finishedAt = new Date();
    const startedAt = new Date(finishedAt.getTime() - durationSeconds * 1000);

    const request: StudySessionRequest = {
      subjectId: materiaId ?? "",
      topicId: topicoId ?? "",
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      actualDuration: durationSeconds,
      totalQuestions: correctQuestions + incorrectQuestions,
      correctQuestions,
      incorrectQuestions,
      notes: "",
      sessionType: "STUDY",
    };

    setSaving(true);
    setError(null);

    try {
      await createSession(request);
      resetForm();
      onSaved();
    } catch (submitError) {
      console.error("Erro ao registrar estudo", submitError);
      setError("Não foi possível registrar o estudo. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  const totalQuestoes = Math.max(0, Math.floor(correct)) + Math.max(0, Math.floor(wrong));

  return (
    <Modal
      open={open}
      onClose={handleClose}
      closeDisabled={saving}
      title="Registrar estudo"
      description={
        materiaNome
          ? `${materiaNome}${topicoNome ? ` • ${topicoNome}` : ""}`
          : "Registre o tempo estudado e o desempenho nas questões."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="register-study-time"
            className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
          >
            Tempo estudado (HH:MM)
          </label>
          <input
            id="register-study-time"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="00:00"
            maxLength={5}
            value={time}
            onChange={(event) => setTime(formatTimeInput(event.target.value))}
            className="w-full rounded-lg border border-border-warm bg-surface-input px-4 py-3 text-center font-mono text-2xl tracking-widest text-text-strong focus:border-accent-orange/50 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              htmlFor="register-study-correct"
              className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
            >
              Questões certas
            </label>
            <input
              id="register-study-correct"
              type="number"
              min={0}
              step={1}
              value={correct}
              onChange={(event) =>
                setCorrect(Math.max(0, Number(event.target.value) || 0))
              }
              className="w-full rounded-lg border border-border-warm bg-surface-input px-4 py-3 text-text-strong focus:border-accent-orange/50 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="register-study-wrong"
              className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
            >
              Questões erradas
            </label>
            <input
              id="register-study-wrong"
              type="number"
              min={0}
              step={1}
              value={wrong}
              onChange={(event) =>
                setWrong(Math.max(0, Number(event.target.value) || 0))
              }
              className="w-full rounded-lg border border-border-warm bg-surface-input px-4 py-3 text-text-strong focus:border-accent-orange/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border-warm bg-surface-input/50 px-4 py-3 text-sm">
          <span className="text-text-muted">Total de questões</span>
          <span className="font-semibold tabular-nums text-text-strong">
            {totalQuestoes}
          </span>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-lg border border-border-warm px-4 py-2.5 text-sm font-semibold text-text-warm transition-colors hover:border-accent-orange/50 hover:text-text-strong disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-orange px-5 py-2.5 text-sm font-bold text-on-accent transition-colors hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Registrando..." : "Salvar registro"}
          </button>
        </div>
      </form>
    </Modal>
  );
}


