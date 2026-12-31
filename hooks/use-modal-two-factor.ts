"use client";

import { useRef, useState } from "react";
import { userService } from "@/services/user";
import { getApiErrorMessage } from "@/lib/api-error";
import type { TwoFactorModalMode } from "./use-account-security";

export type TwoFactorStep = "confirm" | "code" | "done";

interface UseModalTwoFactorParams {
  open: boolean;
  mode: TwoFactorModalMode;
  onClose: () => void;
  onSuccess?: () => void | Promise<void>;
}

export function useModalTwoFactor({
  open,
  mode,
  onClose,
  onSuccess,
}: UseModalTwoFactorParams) {
  const [step, setStep] = useState<TwoFactorStep>("confirm");
  const [codeDigits, setCodeDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [prevOpen, setPrevOpen] = useState(open);

  const resetModal = () => {
    setStep("confirm");
    setCodeDigits(Array(6).fill(""));
    setError("");
    setIsLoading(false);
  };

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setStep("confirm");
      setCodeDigits(Array(6).fill(""));
      setError("");
      setIsLoading(false);
    }
  }

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const handleEnableTwoFactor = async () => {
    if (isLoading) return;

    setError("");
    setIsLoading(true);

    try {
      await userService.enableTwoFactor();
      await onSuccess?.();
      setStep("done");
    } catch (err) {
      setError(getApiErrorMessage(err, "Não foi possível ativar o 2FA."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestDisableCode = async () => {
    if (isLoading) return;

    setError("");
    setIsLoading(true);

    try {
      await userService.requestDisableTwoFactor();
      setStep("code");
      setCodeDigits(Array(6).fill(""));

      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Não foi possível enviar o código de verificação."),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const verifyDisableCode = async (code: string) => {
    if (isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      await userService.verifyDisableTwoFactor(code);
      await onSuccess?.();
      setStep("done");
    } catch (err) {
      setError(getApiErrorMessage(err, "Código inválido ou expirado."));
      setCodeDigits(Array(6).fill(""));
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleDigitInput = (value: string, index: number) => {
    const digit = value.replace(/\D/g, "");

    if (!digit) {
      const digits = [...codeDigits];
      digits[index] = "";
      setCodeDigits(digits);
      setError("");
      return;
    }

    if (digit.length > 1) {
      const pastedDigits = digit.slice(0, 6).split("");
      const digits = Array(6).fill("");

      pastedDigits.forEach((char, i) => {
        digits[i] = char;
      });

      setCodeDigits(digits);
      setError("");

      const nextIndex = Math.min(pastedDigits.length, 5);
      inputRefs.current[nextIndex]?.focus();

      if (pastedDigits.length === 6) {
        verifyDisableCode(digits.join(""));
      }

      return;
    }

    const digits = [...codeDigits];
    digits[index] = digit;
    setCodeDigits(digits);
    setError("");

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (digits.every((d) => d !== "")) {
      verifyDisableCode(digits.join(""));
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

  return {
    step,
    setStep,
    codeDigits,
    setCodeDigits,
    error,
    setError,
    isLoading,
    inputRefs,
    handleClose,
    handleEnableTwoFactor,
    handleRequestDisableCode,
    verifyDisableCode,
    handleDigitInput,
    handleKeyDown,
  };
}
