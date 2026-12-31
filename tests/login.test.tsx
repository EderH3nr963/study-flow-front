import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "@/app/(auth)/login/page";

const routerMock = vi.hoisted(() => ({ push: vi.fn() }));
const loginMock = vi.hoisted(() => vi.fn());
const verifyTwoFactorMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerMock.push }),
}));

vi.mock("@/services/auth", () => ({
  authService: {
    login: loginMock,
    verifyTwoFactor: verifyTwoFactorMock,
  },
}));

function fillCredentials(email: string, password: string) {
  fireEvent.change(screen.getByPlaceholderText("estudante@studyflow.com"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByPlaceholderText("••••••••"), {
    target: { value: password },
  });
}

describe("LoginPage", () => {
  beforeEach(() => {
    loginMock.mockReset();
    verifyTwoFactorMock.mockReset();
    routerMock.push.mockReset();
    localStorage.clear();
  });

  it("logs in with email and senha, redirects to /dashboard and keeps tokens out of localStorage", async () => {
    loginMock.mockResolvedValue({
      tokenType: "Bearer",
      expiresIn: 86400,
      twoFactorRequired: false,
    });
    render(<LoginPage />);

    fillCredentials("user@example.com", "Senha123!");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() =>
      expect(loginMock).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "Senha123!",
      }),
    );
    expect(routerMock.push).toHaveBeenCalledWith("/dashboard");
    expect(localStorage.getItem("@StudyFlow:token")).toBeNull();
  });

  it("shows the API error message and does not redirect on failure", async () => {
    loginMock.mockRejectedValueOnce({
      response: { data: { message: "Credenciais inválidas" } },
    });
    render(<LoginPage />);

    fillCredentials("user@example.com", "Senha123!");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await screen.findByText("Credenciais inválidas");
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("switches to the 6-digit verification step when twoFactorRequired is true", async () => {
    loginMock.mockResolvedValueOnce({ twoFactorRequired: true });
    render(<LoginPage />);

    fillCredentials("user@example.com", "Senha123!");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await screen.findByRole("heading", { name: /código de verificação/i });
    expect(screen.getByText("user@example.com")).toBeInTheDocument();
    for (let i = 1; i <= 6; i++) {
      expect(
        screen.getByRole("textbox", { name: `Dígito ${i} de 6` }),
      ).toBeInTheDocument();
    }
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("verifies the 6-digit code and redirects to /dashboard", async () => {
    loginMock.mockResolvedValueOnce({ twoFactorRequired: true });
    verifyTwoFactorMock.mockResolvedValueOnce({
      tokenType: "Bearer",
      expiresIn: 86400,
      twoFactorRequired: false,
    });
    render(<LoginPage />);

    fillCredentials("user@example.com", "Senha123!");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await screen.findByRole("heading", { name: /código de verificação/i });

    const code = "123456";
    for (let i = 0; i < 6; i++) {
      fireEvent.change(
        screen.getByRole("textbox", { name: `Dígito ${i + 1} de 6` }),
        { target: { value: code[i] } },
      );
    }

    await waitFor(() =>
      expect(verifyTwoFactorMock).toHaveBeenCalledWith({
        email: "user@example.com",
        code: "123456",
      }),
    );
    expect(routerMock.push).toHaveBeenCalledWith("/dashboard");
  });

  it("supports pasting a 6-digit code", async () => {
    loginMock.mockResolvedValueOnce({ twoFactorRequired: true });
    verifyTwoFactorMock.mockResolvedValueOnce({
      tokenType: "Bearer",
      expiresIn: 86400,
      twoFactorRequired: false,
    });
    render(<LoginPage />);

    fillCredentials("user@example.com", "Senha123!");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await screen.findByRole("heading", { name: /código de verificação/i });

    fireEvent.paste(screen.getByRole("textbox", { name: "Dígito 1 de 6" }), {
      clipboardData: { getData: () => "654321" },
    });

    await waitFor(() =>
      expect(verifyTwoFactorMock).toHaveBeenCalledWith({
        email: "user@example.com",
        code: "654321",
      }),
    );
    expect(routerMock.push).toHaveBeenCalledWith("/dashboard");
  });

  it("shows API error and clears digits on invalid 2FA code", async () => {
    loginMock.mockResolvedValueOnce({ twoFactorRequired: true });
    verifyTwoFactorMock.mockRejectedValueOnce({
      response: { data: { message: "Código de verificação inválido" } },
    });
    render(<LoginPage />);

    fillCredentials("user@example.com", "Senha123!");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await screen.findByRole("heading", { name: /código de verificação/i });

    fireEvent.paste(screen.getByRole("textbox", { name: "Dígito 1 de 6" }), {
      clipboardData: { getData: () => "000000" },
    });

    await screen.findByText("Código de verificação inválido");
    expect(routerMock.push).not.toHaveBeenCalled();
    expect(
      screen.getByRole("textbox", { name: "Dígito 1 de 6" }),
    ).toHaveValue("");
  });

  it("allows going back to the credentials form", async () => {
    loginMock.mockResolvedValueOnce({ twoFactorRequired: true });
    render(<LoginPage />);

    fillCredentials("user@example.com", "Senha123!");
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await screen.findByRole("heading", { name: /código de verificação/i });
    fireEvent.click(screen.getByRole("button", { name: /voltar ao login/i }));

    await screen.findByRole("heading", { name: /acessar studyflow/i });
  });
});
