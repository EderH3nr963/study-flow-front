import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { StudyTimer } from "@/components/features/calendar/study-timer";
import { sessaoEstudoService } from "@/services/sessao-estudo";

vi.mock("@/services/sessao-estudo", () => ({
  sessaoEstudoService: { criar: vi.fn() },
}));

function StudyHarness({
  materia,
  onSaved,
}: {
  materia?: { id: string; nome: string; topico?: string; topicoId?: string };
  onSaved?: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  return (
    <StudyTimer
      elapsedSeconds={elapsed}
      onCommit={setElapsed}
      onSaved={onSaved}
      materia={materia}
    />
  );
}

function openStudyTimer() {
  fireEvent.click(screen.getByRole("button", { name: /iniciar estudos/i }));
  return screen.getByRole("dialog", { name: "Timer de estudos" });
}

describe("StudyTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("registers a study session with the configured payload", async () => {
    const criar = vi.mocked(sessaoEstudoService.criar).mockResolvedValue({});
    const onSaved = vi.fn();
    render(
      <StudyHarness
        onSaved={onSaved}
        materia={{
          id: "mat-1",
          nome: "Matemática",
          topico: "Funções",
          topicoId: "top-1",
        }}
      />,
    );

    const dialog = openStudyTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    fireEvent.click(
      within(dialog).getByRole("button", { name: /finalizar e registrar/i }),
    );
    const [total, correct] = screen.getAllByRole("spinbutton");
    fireEvent.change(total, { target: { value: "10" } });
    fireEvent.change(correct, { target: { value: "8" } });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /salvar sessão/i }));
    });

    expect(criar).toHaveBeenCalledTimes(1);
    expect(criar).toHaveBeenCalledWith(
      expect.objectContaining({
        subjectId: "mat-1",
        topicId: "top-1",
        actualDuration: 5,
        plannedDuration: 1500,
        totalQuestions: 10,
        correctQuestions: 8,
        incorrectQuestions: 2,
        notes: "",
        sessionType: "STUDY",
        startedAt: expect.any(String),
        finishedAt: expect.any(String),
      }),
    );
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole("dialog", { name: "Sessão Finalizada" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the modal open and reports an error when saving fails", async () => {
    vi.mocked(sessaoEstudoService.criar).mockRejectedValueOnce(
      new Error("network"),
    );
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onSaved = vi.fn();
    render(<StudyHarness onSaved={onSaved} />);

    const dialog = openStudyTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));
    fireEvent.click(
      within(dialog).getByRole("button", { name: /finalizar e registrar/i }),
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /salvar sessão/i }));
    });

    expect(
      screen.getByText("Não foi possível salvar a sessão. Tente novamente."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "Sessão Finalizada" }),
    ).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("blocks opening the timer when disabled", () => {
    render(<StudyTimer elapsedSeconds={0} onCommit={() => {}} disabled />);

    const trigger = screen.getByRole("button", {
      name: /iniciar estudos/i,
    });
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});