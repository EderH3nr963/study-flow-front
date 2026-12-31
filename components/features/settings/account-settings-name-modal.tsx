"use client";

import type { UserInfo } from "@/services/types/api";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { useModalUpdateName } from "@/hooks/use-modal-update-name";

interface NameModalProps {
  open: boolean;
  onClose: () => void;
  user: UserInfo;
  onSave: (name: string) => void | Promise<void>;
}

export function NameModal({
  open,
  onClose,
  user,
  onSave,
}: NameModalProps) {
  const { nameValue, setNameValue, loading, error, handleSubmit } =
    useModalUpdateName({ open, onClose, user, onSave });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Editar nome"
      description="Atualize seu nome completo"
      closeDisabled={false}
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-3">
          <Input
            label="Nome completo"
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            className="w-full rounded-lg border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none focus:border-accent-orange"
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
            {loading ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
