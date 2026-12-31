import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountSettingsTab } from "@/components/features/settings/account-settings-tab";

const routerMock = vi.hoisted(() => ({ push: vi.fn() }));
const meMock = vi.hoisted(() => vi.fn());
const enableTwoFactorMock = vi.hoisted(() => vi.fn());
const requestDisableTwoFactorMock = vi.hoisted(() => vi.fn());
const verifyDisableTwoFactorMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerMock.push }),
}));

vi.mock("@/services/user", () => ({
  userService: {
    me: meMock,
    updateName: vi.fn(),
    requestEmailChange: vi.fn(),
    verifyEmailCode: vi.fn(),
    updatePassword: vi.fn(),
    enableTwoFactor: enableTwoFactorMock,
    requestDisableTwoFactor: requestDisableTwoFactorMock,
    verifyDisableTwoFactor: verifyDisableTwoFactorMock,
  },
}));

vi.mock("@/services/auth", () => ({
  authService: {
    logout: vi.fn(),
    logoutAll: vi.fn(),
    getSessions: vi.fn().mockResolvedValue([]),
  },
}));

describe("AccountSettingsTab 2FA", () => {
  beforeEach(() => {
    meMock.mockReset();
    enableTwoFactorMock.mockReset();
    requestDisableTwoFactorMock.mockReset();
    verifyDisableTwoFactorMock.mockReset();
    routerMock.push.mockReset();
  });

  it("enables 2FA through the confirmation modal and refreshes user", async () => {
    meMock
      .mockResolvedValueOnce({
        id: "user-1",
        nome: "StudyFlow User",
        email: "user@example.com",
        ativo: true,
        twoFactorEnabled: false,
      })
      .mockResolvedValueOnce({
        id: "user-1",
        nome: "StudyFlow User",
        email: "user@example.com",
        ativo: true,
        twoFactorEnabled: true,
      });
    enableTwoFactorMock.mockResolvedValueOnce(undefined);

    render(<AccountSettingsTab />);

    const activateButton = await screen.findByRole("button", { name: "Ativar" });
    expect(screen.getByText("Inativo")).toBeInTheDocument();

    fireEvent.click(activateButton);

    expect(
      screen.getByRole("dialog", { name: /Ativar autenticação em dois fatores/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Ativar 2FA/i }));

    await waitFor(() => expect(enableTwoFactorMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByText("2FA ativado!")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Concluir" }));

    await waitFor(() => expect(screen.getByText("Ativo")).toBeInTheDocument());
  });

  it("requests a 6-digit email code and disables 2FA after verification", async () => {
    meMock
      .mockResolvedValueOnce({
        id: "user-1",
        nome: "StudyFlow User",
        email: "user@example.com",
        ativo: true,
        twoFactorEnabled: true,
      })
      .mockResolvedValueOnce({
        id: "user-1",
        nome: "StudyFlow User",
        email: "user@example.com",
        ativo: true,
        twoFactorEnabled: false,
      });
    requestDisableTwoFactorMock.mockResolvedValueOnce(undefined);
    verifyDisableTwoFactorMock.mockResolvedValueOnce(undefined);

    render(<AccountSettingsTab />);

    const disableButton = await screen.findByRole("button", { name: "Desativar" });
    expect(screen.getByText("Ativo")).toBeInTheDocument();

    fireEvent.click(disableButton);

    expect(
      screen.getByRole("dialog", { name: /Desativar autenticação em dois fatores/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Enviar código/i }));

    await waitFor(() =>
      expect(requestDisableTwoFactorMock).toHaveBeenCalledTimes(1),
    );

    const firstDigitInput = await screen.findByLabelText(
      "Dígito 1 do código de verificação",
    );
    fireEvent.change(firstDigitInput, { target: { value: "654321" } });

    await waitFor(() =>
      expect(verifyDisableTwoFactorMock).toHaveBeenCalledWith("654321"),
    );
    await waitFor(() =>
      expect(screen.getByText("2FA desativado!")).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Concluir" }));

    await waitFor(() => expect(screen.getByText("Inativo")).toBeInTheDocument());
  });

  it("shows API error message when the 6-digit disable code is invalid", async () => {
    meMock.mockResolvedValueOnce({
      id: "user-1",
      nome: "StudyFlow User",
      email: "user@example.com",
      ativo: true,
      twoFactorEnabled: true,
    });
    requestDisableTwoFactorMock.mockResolvedValueOnce(undefined);
    verifyDisableTwoFactorMock.mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { message: "Código inválido ou expirado" } },
    });

    render(<AccountSettingsTab />);

    fireEvent.click(await screen.findByRole("button", { name: "Desativar" }));
    fireEvent.click(screen.getByRole("button", { name: /Enviar código/i }));

    const firstDigitInput = await screen.findByLabelText(
      "Dígito 1 do código de verificação",
    );
    fireEvent.change(firstDigitInput, { target: { value: "000000" } });

    await waitFor(() =>
      expect(screen.getByText("Código inválido ou expirado")).toBeInTheDocument(),
    );
  });
});
