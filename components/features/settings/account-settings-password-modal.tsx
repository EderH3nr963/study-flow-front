"use client";

import type { UserInfo } from "@/services/types/api";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { useModalUpdatePassword } from "@/hooks/use-modal-update-password";

interface PasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSavePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
  user: UserInfo;
}

export function PasswordModal({
  open,
  onClose,
  onSavePassword,
}: PasswordModalProps) {
  const {
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    error,
    handleSubmit,
  } = useModalUpdatePassword({ open, onClose, onSavePassword });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Alterar senha"
      description="Informe sua senha atual e defina uma nova senha."
      closeDisabled={false}
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-4">
          <Input
            label="Senha atual"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none focus:border-accent-orange"
          />

          <Input
            label="Nova senha"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none focus:border-accent-orange"
          />

          <Input
            label="Confirmar nova senha"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none focus:border-accent-orange"
          />

          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-sm border border-border-warm px-4 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-sm bg-accent-orange px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Salvando..." : "Alterar senha"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
