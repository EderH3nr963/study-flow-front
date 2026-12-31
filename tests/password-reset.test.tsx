import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "@/app/(auth)/login/page";
import ForgotPasswordPage from "@/app/(auth)/forgot-password/page";
import ResetPasswordPage from "@/app/(auth)/reset-password/page";

const forgotPasswordMock = vi.hoisted(() => vi.fn());
const resetPasswordMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/hooks/use-auth-animations", () => ({
  useAuthAnimations: vi.fn(),
}));

vi.mock("@/services/auth", () => ({
  authService: {
    login: vi.fn(),
    verifyTwoFactor: vi.fn(),
    forgotPassword: forgotPasswordMock,
    resetPassword: resetPasswordMock,
  },
}));

describe("Forgot and Reset Password flow", () => {
  beforeEach(() => {
    forgotPasswordMock.mockReset();
    resetPasswordMock.mockReset();
    window.history.replaceState(null, "", "/");
  });

  it("renders Esqueci minha senha link on login page", () => {
    render(<LoginPage />);

    const link = screen.getByRole("link", { name: "Esqueci minha senha" });
    expect(link).toHaveAttribute("href", "/forgot-password");
  });

  it("submits email on forgot-password page and shows confirmation", async () => {
    forgotPasswordMock.mockResolvedValueOnce(undefined);

    render(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "estudante@studyflow.com" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Enviar link de redefinição/i }),
    );

    await waitFor(() => {
      expect(forgotPasswordMock).toHaveBeenCalledWith({
        email: "estudante@studyflow.com",
      });
    });

    expect(screen.getByText("Verifique seu e-mail")).toBeInTheDocument();
  });

  it("extracts #token= from hash, validates and resets password", async () => {
    window.history.replaceState(null, "", "/reset-password#token=abc123token");
    resetPasswordMock.mockResolvedValueOnce(undefined);

    render(<ResetPasswordPage />);

    fireEvent.change(screen.getByLabelText("Nova senha"), {
      target: { value: "NewStrong123!" },
    });
    fireEvent.change(screen.getByLabelText("Confirmar nova senha"), {
      target: { value: "NewStrong123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Redefinir senha/i }));

    await waitFor(() => {
      expect(resetPasswordMock).toHaveBeenCalledWith({
        token: "abc123token",
        newPassword: "NewStrong123!",
        confirmPassword: "NewStrong123!",
      });
    });

    expect(screen.getByText("Senha redefinida")).toBeInTheDocument();
  });

  it("shows missing token state when hash does not contain token", () => {
    window.history.replaceState(null, "", "/reset-password");

    render(<ResetPasswordPage />);

    expect(screen.getByText("Token não encontrado")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Solicitar novo link/i }),
    ).toHaveAttribute("href", "/forgot-password");
  });
});
