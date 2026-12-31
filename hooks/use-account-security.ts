
"use client";

import { useState } from "react";
import { userService } from "@/services/user";

export type TwoFactorModalMode = "enable" | "disable";

export function useAccountSecurity() {
  const [editingPassword, setEditingPassword] = useState(false);
  const [twoFactorModalOpen, setTwoFactorModalOpen] = useState(false);
  const [twoFactorMode, setTwoFactorMode] = useState<TwoFactorModalMode>("enable");

  const handlePasswordSave = async (currentPassword: string, newPassword: string) => {
    try {
      await userService.updatePassword(currentPassword, newPassword);
      setEditingPassword(false);
    } catch (error) {
      console.error("Erro ao atualizar senha:", error);
      throw error;
    }
  };

  const openTwoFactorModal = (mode: TwoFactorModalMode) => {
    setTwoFactorMode(mode);
    setTwoFactorModalOpen(true);
  };

  return {
    editingPassword,
    setEditingPassword,
    handlePasswordSave,
    twoFactorModalOpen,
    setTwoFactorModalOpen,
    twoFactorMode,
    openTwoFactorModal,
  };
}
