"use client";

import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  closeDisabled?: boolean;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  closeDisabled = false,
  children,
}: ModalProps) {
  const dialogId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !closeDisabled) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow ?? "";
    };
  }, [open, onClose, closeDisabled]);

  if (!open) return null;

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !closeDisabled) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogId}
          aria-describedby={description ? descriptionId : undefined}
          className="w-full max-w-lg rounded-2xl border border-border-warm bg-surface-card p-6 shadow-2xl"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-serif text-xl text-text-strong" id={dialogId}>
                {title}
              </h2>
              {description && (
                <p className="text-sm text-text-muted" id={descriptionId}>
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={closeDisabled}
              aria-label="Fechar"
              className="p-2 rounded-xl border border-border-warm bg-transparent hover:bg-surface-hover text-text-muted/60 flex items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4">{children}</div>
        </div>
      </div>
    </Portal>
  );
}

// Simple portal component for rendering modal to body
const Portal = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return createPortal(children, document.body);
};
Portal.displayName = "Portal";

