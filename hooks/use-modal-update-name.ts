"use client";

import { useState } from "react";
import type { UserInfo } from "@/services/types/api";

interface UseModalUpdateNameParams {
  open: boolean;
  onClose: () => void;
  user: UserInfo;
  onSave: (name: string) => void | Promise<void>;
}

export function useModalUpdateName({
  open,
  onClose,
  user,
  onSave,
}: UseModalUpdateNameParams) {
  const [nameValue, setNameValue] = useState(user.name || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevUserName, setPrevUserName] = useState(user.name);

  if (open !== prevOpen || (open && user.name !== prevUserName)) {
    setPrevOpen(open);
    setPrevUserName(user.name);
    if (open) {
      setNameValue(user.name || "");
      setError("");
    }
  }

  const handleSubmit = async () => {
    const name = nameValue.trim();

    if (!name) {
      setError("Informe um nome.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onSave(name);
      onClose();
    } catch {
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return {
    nameValue,
    setNameValue,
    loading,
    error,
    handleSubmit,
  };
}
