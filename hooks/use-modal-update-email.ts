import type { EmailStep } from "@/components/features/settings/account-settings-email-modal";
import { authService } from "@/services/auth";
import type { UserInfo } from "@/services/types/api";
import { userService } from "@/services/user";
import { useEffect, useRef, useState } from "react";

export default function useModalUpdateEmail({ onClose, user, open }: { onClose: () => void, user: UserInfo, open: boolean }) {
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");

  const [emailStep, setEmailStep] = useState<EmailStep>("confirm");

  const [codeDigits, setCodeDigits] = useState<string[]>(Array(6).fill(""));

  const [codeError, setCodeError] = useState("");
  const [formError, setFormError] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const resetModal = () => {
    setNewEmail("");
    setCurrentPassword("");
    setEmailStep("confirm");
    setCodeDigits(Array(6).fill(""));
    setCodeError("");
    setFormError("");
    setIsLoading(false);
  };

  useEffect(() => {
    if (!open) {
      resetModal();
    }
  }, [open]);

  const handleClose = () => {
    resetModal();
    onClose();
  };

  // Etapa 1: solicitar código de verificação
  const handleStartEmailChange = async () => {
    const email = newEmail.trim().toLowerCase();

    if (!email) {
      setFormError("Informe o novo e-mail.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setFormError("Informe um e-mail válido.");
      return;
    }

    if (email === user.email?.toLowerCase()) {
      setFormError("O novo e-mail deve ser diferente do atual.");
      return;
    }

    if (!currentPassword.trim()) {
      setFormError("Informe sua senha atual.");
      return;
    }

    setFormError("");
    setIsLoading(true);

    try {
      await userService.requestEmailChange(email, currentPassword);

      setEmailStep("code");
      setCodeDigits(Array(6).fill(""));
      setCodeError("");

      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar o código.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Etapa 2: verificar código de seis dígitos
  const handleDigitInput = (value: string, index: number) => {
    const digit = value.replace(/\D/g, "");

    if (!digit) {
      const digits = [...codeDigits];
      digits[index] = "";
      setCodeDigits(digits);
      setCodeError("");
      return;
    }

    // Suporte para colar o código completo
    if (digit.length > 1) {
      const pastedDigits = digit.slice(0, 6).split("");

      const digits = Array(6).fill("");

      pastedDigits.forEach((char, i) => {
        digits[i] = char;
      });

      setCodeDigits(digits);
      setCodeError("");

      const nextIndex = Math.min(pastedDigits.length, 5);

      inputRefs.current[nextIndex]?.focus();

      if (pastedDigits.length === 6) {
        verifyCode(digits.join(""));
      }

      return;
    }

    const digits = [...codeDigits];
    digits[index] = digit;

    setCodeDigits(digits);
    setCodeError("");

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (digits.every((d) => d !== "")) {
      verifyCode(digits.join(""));
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const verifyCode = async (code: string) => {
    if (isLoading) return;

    setIsLoading(true);
    setCodeError("");

    try {
      await userService.verifyEmailCode(code);
      setEmailStep("done");
    } catch (error) {
      setCodeError(
        error instanceof Error ? error.message : "Código inválido ou expirado.",
      );

      setCodeDigits(Array(6).fill(""));

      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleDone = () => {
    // onDone();
    handleClose();
  };

  return {
    handleClose,
    isLoading,
    emailStep,
    newEmail,
    setNewEmail,
    setFormError,
    currentPassword,
    setCurrentPassword,
    formError,
    handleStartEmailChange,
    codeDigits,
    inputRefs,
    handleDigitInput,
    handleKeyDown,
    codeError,
    handleDone,
    setCodeError,
    verifyCode,
    setEmailStep,
    setCodeDigits,
  }
}