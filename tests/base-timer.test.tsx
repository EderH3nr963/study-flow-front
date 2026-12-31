import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import {
  BaseTimer,
  type BaseTimerProps,
  type TimerConfig,
  type TimerSaveParams,
} from "@/components/features/calendar/base-timer";

const config: TimerConfig = {
  disabledTitle: "Indisponível",
  startError: "Inicie apenas no dia atual.",
  emptyTimeError: "Defina um tempo maior que zero.",
  closeError: "Pause ou finalize antes de sair.",
  headerBadge: "Foco",
  durationLabel: "Tempo de estudo",
  defaultTitle: "Sessão",
  buttonLabelRunning: "Em andamento",
  buttonLabelIdle: "Iniciar Estudos",
  dialogAriaLabel: "Timer de teste",
  modalTitle: "Finalizada",
  modalDescription: "Registre os resultados.",
  saveButtonLabel: "Salvar",
  saveError: "Erro ao salvar.",
  saveErrorLog: "Erro ao salvar",
  idleMessage: "Defina o tempo.",
};

function makeProps(overrides: Partial<BaseTimerProps> = {}): BaseTimerProps {
  return {
    elapsedSeconds: 0,
    onCommit: vi.fn(),
    config,
    onSave: vi.fn(async () => {}),
    ...overrides,
  };
}

function openTimer() {
  fireEvent.click(screen.getByRole("button", { name: /iniciar estudos/i }));
  return screen.getByRole("dialog", { name: "Timer de teste" });
}

function ControlledTimer({
  onSave,
  onSaved,
}: {
  onSave: (params: TimerSaveParams) => Promise<void>;
  onSaved?: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  return (
    <BaseTimer
      elapsedSeconds={elapsed}
      onCommit={setElapsed}
      onSave={onSave}
      onSaved={onSaved}
      config={config}
      reviewId="rev-9"
    />
  );
}

describe("BaseTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("counts elapsed time while running and stops when paused", () => {
    const onCommit = vi.fn();
    render(<BaseTimer {...makeProps({ onCommit })} />);

    const dialog = openTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onCommit).toHaveBeenNthCalledWith(1, 1);
    expect(onCommit).toHaveBeenNthCalledWith(2, 2);

    fireEvent.click(within(dialog).getByRole("button", { name: /pausar/i }));
    onCommit.mockClear();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onCommit).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: /retomar/i }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onCommit).toHaveBeenCalledWith(3);
  });

  it("prevents closing while running and allows closing when paused", () => {
    render(<BaseTimer {...makeProps()} />);

    const dialog = openTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));

    fireEvent.click(within(dialog).getByRole("button", { name: /voltar/i }));
    expect(
      screen.getByText("Pause ou finalize antes de sair."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "Timer de teste" }),
    ).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /pausar/i }));
    fireEvent.click(within(dialog).getByRole("button", { name: /voltar/i }));
    expect(
      screen.queryByRole("dialog", { name: "Timer de teste" }),
    ).not.toBeInTheDocument();
  });

  it("blocks opening when disabled and reports the start error if disabled while open", () => {
    const { rerender } = render(<BaseTimer {...makeProps({ disabled: true })} />);

    const trigger = screen.getByRole("button", { name: /iniciar estudos/i });
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<BaseTimer {...makeProps({ disabled: false })} />);
    const dialog = openTimer();
    rerender(<BaseTimer {...makeProps({ disabled: true })} />);
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));
    expect(
      screen.getByText("Inicie apenas no dia atual."),
    ).toBeInTheDocument();
  });

  it("edits the duration digits, clamps minutes and starts on Enter", () => {
    render(<BaseTimer {...makeProps()} />);

    const dialog = openTimer();
    expect(within(dialog).getByText("00:25")).toBeInTheDocument();

    const hourDigit = within(dialog).getByLabelText(
      "Primeiro dígito das horas",
    );
    const minuteTens = within(dialog).getByLabelText(
      "Primeiro dígito dos minutos",
    );

    fireEvent.change(hourDigit, { target: { value: "1" } });
    expect(within(dialog).getByText("10:25")).toBeInTheDocument();

    fireEvent.change(minuteTens, { target: { value: "9" } });
    expect(within(dialog).getByText("10:55")).toBeInTheDocument();

    hourDigit.focus();
    fireEvent.keyDown(hourDigit, { key: "ArrowRight" });
    expect(document.activeElement).toBe(
      within(dialog).getByLabelText("Segundo dígito das horas"),
    );

    fireEvent.keyDown(hourDigit, { key: "Enter" });
    expect(
      within(dialog).getByRole("button", { name: /pausar/i }),
    ).toBeInTheDocument();
  });

  it("rejects starting with a zero duration", () => {
    render(<BaseTimer {...makeProps()} />);

    const dialog = openTimer();
    const minuteTens = within(dialog).getByLabelText(
      "Primeiro dígito dos minutos",
    );
    const minuteOnes = within(dialog).getByLabelText(
      "Segundo dígito dos minutos",
    );

    fireEvent.change(minuteTens, { target: { value: "0" } });
    fireEvent.change(minuteOnes, { target: { value: "0" } });
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));

    expect(
      screen.getByText("Defina um tempo maior que zero."),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: /^iniciar$/i }),
    ).toBeInTheDocument();
  });

  it("finalizes, validates results and submits the save callback", async () => {
    const onSave = vi.fn(async () => {});
    const onSaved = vi.fn();
    render(<ControlledTimer onSave={onSave} onSaved={onSaved} />);

    const dialog = openTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(within(dialog).getByRole("timer")).toHaveTextContent("00:05");

    fireEvent.click(
      within(dialog).getByRole("button", { name: /finalizar e registrar/i }),
    );

    expect(
      screen.getByRole("dialog", { name: "Finalizada" }),
    ).toBeInTheDocument();
    expect(screen.getByText("00:05")).toBeInTheDocument();

    const [totalInput, correctInput] = screen.getAllByRole("spinbutton");

    fireEvent.change(totalInput, { target: { value: "10" } });
    fireEvent.change(correctInput, { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(
      screen.getByText(
        "O número de questões corretas não pode ser maior que o total.",
      ),
    ).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(correctInput, { target: { value: "8" } });
    expect(screen.getByText("80%")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    });

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith({
      elapsedSeconds: 5,
      questionsTotais: 10,
      questionsCorretas: 8,
      questionsIncorretas: 2,
      notesContent: "",
      plannedSeconds: 1500,
      materia: undefined,
      reviewId: "rev-9",
    });
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole("dialog", { name: "Finalizada" }),
    ).not.toBeInTheDocument();
  });

  it("shows an error and keeps the modal open when saving fails", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onSave = vi.fn(async () => {
      throw new Error("boom");
    });
    const onSaved = vi.fn();
    render(<ControlledTimer onSave={onSave} onSaved={onSaved} />);

    const dialog = openTimer();
    fireEvent.click(within(dialog).getByRole("button", { name: /^iniciar$/i }));
    fireEvent.click(
      within(dialog).getByRole("button", { name: /finalizar e registrar/i }),
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    });

    expect(screen.getByText("Erro ao salvar.")).toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "Finalizada" }),
    ).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});