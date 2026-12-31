"use client";

import { useState } from "react";

interface UseModalUpdatePasswordParams {
  open: boolean;
  onClose: () => void;
  onSavePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
}

export function useModalUpdatePassword({
  open,
  onClose,
  onSavePassword,
}: UseModalUpdatePasswordParams) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
    }
  }

  const handleSubmit = async () => {
    if (!currentPassword) {
      setError("Informe sua senha atual.");
      return;
    }

    if (!newPassword) {
      setError("Informe a nova senha.");
      return;
    }

    if (newPassword.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("A nova senha deve ser diferente da atual.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onSavePassword(currentPassword, newPassword);
      onClose();
    } catch {
      setError(
        "Não foi possível alterar a senha. Verifique sua senha atual e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    error,
    handleSubmit,
  };
}
