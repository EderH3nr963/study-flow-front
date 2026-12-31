import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RegisterPage from "@/app/(auth)/register/page";

const registerMock = vi.hoisted(() => vi.fn());
const verifyRegistrationMock = vi.hoisted(() => vi.fn());

vi.mock("@/services/auth", () => ({
  authService: {
    register: registerMock,
    verifyRegistration: verifyRegistrationMock,
  },
}));

function fillRegisterForm() {
  fireEvent.change(screen.getByPlaceholderText("Seu nome"), {
    target: { value: "Maria Silva" },
  });
  fireEvent.change(screen.getByPlaceholderText("estudante@studyflow.com"), {
    target: { value: "maria@example.com" },
  });
  const passwordInputs = screen.getAllByPlaceholderText("••••••••");
  fireEvent.change(passwordInputs[0], {
    target: { value: "Senha123!" },
  });
  fireEvent.change(passwordInputs[1], {
    target: { value: "Senha123!" },
  });
}

describe("RegisterPage", () => {
  beforeEach(() => {
    registerMock.mockReset();
    verifyRegistrationMock.mockReset();
  });

  it("sends registration data and moves to the 6-digit email verification step", async () => {
    registerMock.mockResolvedValueOnce(undefined);
    render(<RegisterPage />);

    fillRegisterForm();
    fireEvent.click(screen.getByRole("button", { name: /cadastrar/i }));

    await waitFor(() =>
      expect(registerMock).toHaveBeenCalledWith({
        name: "Maria Silva",
        email: "maria@example.com",
        password: "Senha123!",
        confirmPassword: "Senha123!",
      }),
    );

    await screen.findByRole("heading", { name: /confirme seu e-mail/i });
    expect(screen.getByText("maria@example.com")).toBeInTheDocument();
    for (let i = 1; i <= 6; i++) {
      expect(
        screen.getByRole("textbox", { name: `Dígito ${i} de 6` }),
      ).toBeInTheDocument();
    }
  });

  it("verifies the 6-digit code and displays the account created state", async () => {
    registerMock.mockResolvedValueOnce(undefined);
    verifyRegistrationMock.mockResolvedValueOnce(undefined);
    render(<RegisterPage />);

    fillRegisterForm();
    fireEvent.click(screen.getByRole("button", { name: /cadastrar/i }));

    await screen.findByRole("heading", { name: /confirme seu e-mail/i });

    fireEvent.paste(screen.getByRole("textbox", { name: "Dígito 1 de 6" }), {
      clipboardData: { getData: () => "123456" },
    });

    await waitFor(() =>
      expect(verifyRegistrationMock).toHaveBeenCalledWith({
        email: "maria@example.com",
        code: "123456",
      }),
    );

    await screen.findByRole("heading", { name: /conta criada!/i });
    expect(screen.getByRole("link", { name: /ir para o login/i })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("shows API error and clears digits on invalid verification code", async () => {
    registerMock.mockResolvedValueOnce(undefined);
    verifyRegistrationMock.mockRejectedValueOnce({
      response: { data: { message: "Código de verificação inválido" } },
    });
    render(<RegisterPage />);

    fillRegisterForm();
    fireEvent.click(screen.getByRole("button", { name: /cadastrar/i }));

    await screen.findByRole("heading", { name: /confirme seu e-mail/i });

    fireEvent.paste(screen.getByRole("textbox", { name: "Dígito 1 de 6" }), {
      clipboardData: { getData: () => "000000" },
    });

    await screen.findByText("Código de verificação inválido");
    expect(
      screen.getByRole("textbox", { name: "Dígito 1 de 6" }),
    ).toHaveValue("");
  });
});
