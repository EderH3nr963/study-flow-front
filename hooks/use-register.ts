"use client";

import {
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { authService } from "@/services/auth";

export type RegisterStep = "form" | "verify" | "done";

const CODE_LENGTH = 6;

function extractApiError(err: unknown, fallback: string): string {
  const errorData = (
    err as { response?: { data?: { message?: string; error?: string } } }
  ).response?.data;
  return errorData?.message || errorData?.error || fallback;
}

export function useRegister() {
  const [step, setStep] = useState<RegisterStep>("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [codeDigits, setCodeDigits] = useState<string[]>(
    Array(CODE_LENGTH).fill(""),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const toggleShowPassword = () => setShowPassword((prev) => !prev);
  const toggleShowConfirmPassword = () =>
    setShowConfirmPassword((prev) => !prev);

  const focusDigit = (index: number) => {
    inputRefs.current[index]?.focus();
  };

  const resetCode = () => {
    setCodeDigits(Array(CODE_LENGTH).fill(""));
    setTimeout(() => focusDigit(0), 50);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResendSuccess(false);
    try {
      await authService.register({
        name,
        email,
        password,
        confirmPassword,
      });
      setStep("verify");
      resetCode();
    } catch (err) {
      setError(
        extractApiError(
          err,
          "Ocorreu um erro ao realizar cadastro. Tente novamente.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const verifyCode = async (code: string) => {
    if (isLoading || code.length !== CODE_LENGTH) return;
    setIsLoading(true);
    setError(null);
    setResendSuccess(false);
    try {
      await authService.verifyRegistration({ email, code });
      setStep("done");
      setName("");
      setPassword("");
      setConfirmPassword("");
      setCodeDigits(Array(CODE_LENGTH).fill(""));
    } catch (err) {
      setError(
        extractApiError(err, "Código de verificação inválido ou expirado."),
      );
      resetCode();
    } finally {
      setIsLoading(false);
    }
  };

  const applyPastedDigits = (raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!clean) return;

    const nextDigits = Array(CODE_LENGTH).fill("");
    clean.split("").forEach((char, i) => {
      nextDigits[i] = char;
    });

    setCodeDigits(nextDigits);
    setError(null);
    setResendSuccess(false);

    if (clean.length === CODE_LENGTH) {
      focusDigit(CODE_LENGTH - 1);
      void verifyCode(nextDigits.join(""));
    } else {
      focusDigit(clean.length);
    }
  };

  const handleDigitInput = (value: string, index: number) => {
    const digitsOnly = value.replace(/\D/g, "");

    if (!digitsOnly) {
      const nextDigits = [...codeDigits];
      nextDigits[index] = "";
      setCodeDigits(nextDigits);
      setError(null);
      return;
    }

    if (digitsOnly.length > 1) {
      applyPastedDigits(digitsOnly);
      return;
    }

    const nextDigits = [...codeDigits];
    nextDigits[index] = digitsOnly;
    setCodeDigits(nextDigits);
    setError(null);
    setResendSuccess(false);

    if (index < CODE_LENGTH - 1) {
      focusDigit(index + 1);
    }

    if (nextDigits.every((d) => d !== "")) {
      void verifyCode(nextDigits.join(""));
    }
  };

  const handleDigitPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    if (!pasted) return;
    e.preventDefault();
    applyPastedDigits(pasted);
  };

  const handleDigitKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
      focusDigit(index - 1);
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      focusDigit(index - 1);
    } else if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      e.preventDefault();
      focusDigit(index + 1);
    }
  };

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault();
    const code = codeDigits.join("");
    if (code.length !== CODE_LENGTH) {
      setError("Informe os 6 dígitos do código de verificação.");
      return;
    }
    await verifyCode(code);
  };

  const handleResendCode = async () => {
    if (isResending || isLoading) return;
    setIsResending(true);
    setError(null);
    setResendSuccess(false);
    try {
      await authService.register({
        name,
        email,
        password,
        confirmPassword,
      });
      resetCode();
      setResendSuccess(true);
    } catch (err) {
      setError(
        extractApiError(err, "Não foi possível reenviar o código agora."),
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToForm = () => {
    setStep("form");
    setCodeDigits(Array(CODE_LENGTH).fill(""));
    setError(null);
    setResendSuccess(false);
  };

  const isCodeComplete = codeDigits.every((d) => d !== "");

  return {
    step,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    toggleShowPassword,
    showConfirmPassword,
    toggleShowConfirmPassword,
    codeDigits,
    inputRefs,
    isCodeComplete,
    isLoading,
    isResending,
    resendSuccess,
    error,
    handleSubmit,
    handleDigitInput,
    handleDigitPaste,
    handleDigitKeyDown,
    handleVerifySubmit,
    handleResendCode,
    handleBackToForm,
  };
}
