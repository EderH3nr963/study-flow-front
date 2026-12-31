import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { ReviewTimer } from "@/components/features/calendar/review-timer";
import { revisaoService } from "@/services/revisao";

vi.mock("@/services/revisao", () => ({
  revisaoService: { concluir: vi.fn() },
}));

function ReviewHarness({
  onSaved,
}: {
  onSaved?: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  return (
    <ReviewTimer
      elapsedSeconds={elapsed}
      onCommit={setElapsed}
      onSaved={onSaved}
      reviewId="rev-1"
    />
  );
}

function openReviewTimer() {
  fireEvent.click(screen.getByRole("button", { name: /iniciar revisão/i }));
  return screen.getByRole("dialog", { name: "Timer de revisão" });
}

describe("ReviewTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("submits the selected performance when completing a review", async () => {
    const concluir = vi.mocked(revisaoService.concluir).mockResolvedValue();
    const onSaved = vi.fn();
    render(<ReviewHarness onSaved={onSaved} />);

    const dialog = openReviewTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    fireEvent.click(
      within(dialog).getByRole("button", { name: /finalizar e registrar/i }),
    );

    expect(
      screen.getByRole("dialog", { name: "Revisão Finalizada" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.getByRole("radio", { name: "Médio" })).toBeChecked();

    fireEvent.click(screen.getByRole("radio", { name: "Difícil" }));
    expect(screen.getByRole("radio", { name: "Difícil" })).toBeChecked();

    const [total, correct] = screen.getAllByRole("spinbutton");
    fireEvent.change(total, { target: { value: "10" } });
    fireEvent.change(correct, { target: { value: "7" } });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /salvar revisão/i }));
    });

    expect(concluir).toHaveBeenCalledTimes(1);
    expect(concluir).toHaveBeenCalledWith(
      "rev-1",
      expect.objectContaining({
        performance: "HARD",
        totalQuestions: 10,
        correctQuestions: 7,
        incorrectQuestions: 3,
        actualDuration: 5,
        notes: "",
        startedAt: expect.any(String),
        finishedAt: expect.any(String),
      }),
    );
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole("dialog", { name: "Revisão Finalizada" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the modal open and reports an error when saving fails", async () => {
    vi.mocked(revisaoService.concluir).mockRejectedValueOnce(
      new Error("network"),
    );
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onSaved = vi.fn();
    render(<ReviewHarness onSaved={onSaved} />);

    const dialog = openReviewTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));
    fireEvent.click(
      within(dialog).getByRole("button", { name: /finalizar e registrar/i }),
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /salvar revisão/i }));
    });

    expect(
      screen.getByText("Não foi possível concluir a revisão. Tente novamente."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "Revisão Finalizada" }),
    ).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
