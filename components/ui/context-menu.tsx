"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { LucideIcon } from "lucide-react";

interface ContextMenuProps {
  isOpen: boolean;
  onClose: () => void;
  x: number;
  y: number;
  children: React.ReactNode;
}

export function ContextMenu({ isOpen, onClose, x, y, children }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onCloseRef.current();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCloseRef.current();
    }

    function handleViewportChange() {
      onCloseRef.current();
    }

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("blur", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("blur", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const menu = menuRef.current;
    if (!menu) return;

    const { width, height } = menu.getBoundingClientRect();
    const padding = 12;
    const left = Math.max(
      padding,
      Math.min(x, window.innerWidth - width - padding),
    );
    const top = Math.max(
      padding,
      Math.min(y, window.innerHeight - height - padding),
    );

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }, [isOpen, x, y]);

  useEffect(() => {
    if (!isOpen) return;
    const firstItem = menuRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([disabled])',
    );
    firstItem?.focus({ preventScroll: true });
  }, [isOpen]);

  if (!isOpen) return null;

  function handleMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled])',
      ) ?? [],
    );
    if (items.length === 0) return;

    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const nextIndex =
      event.key === "ArrowDown"
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length;
    items[nextIndex]?.focus();
  }

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label="Ações do item"
      onKeyDown={handleMenuKeyDown}
      className="fixed z-[120] min-w-[200px] overflow-hidden rounded-xl border border-border-warm bg-surface-raised p-1.5 shadow-[0_20px_45px_-12px_rgba(0,0,0,0.75)]"
      style={{ left: `${x}px`, top: `${y}px` }}
    >
      {children}
    </div>,
    document.body,
  );
}

interface ContextMenuItemProps {
  icon: LucideIcon;
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
  hint?: string;
  destructive?: boolean;
}

export function ContextMenuItem({
  icon: Icon,
  label,
  onSelect,
  disabled = false,
  hint,
  destructive = false,
}: ContextMenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (disabled) return;
        onSelect?.();
      }}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 ${
        disabled
          ? "cursor-not-allowed text-muted-soft"
          : destructive
            ? "text-red-300 hover:bg-red-500/10 focus-visible:bg-red-500/10"
            : "text-text-strong hover:bg-surface-active focus-visible:bg-surface-active"
      }`}
    >
      <Icon
        size={15}
        className={
          disabled
            ? "text-muted-soft"
            : destructive
              ? "text-red-400"
              : "text-accent-orange"
        }
      />
      <span className="flex-1">{label}</span>
      {hint && (
        <span className="rounded-full border border-border-warm px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-muted-soft">
          {hint}
        </span>
      )}
    </button>
  );
}

export function ContextMenuSeparator() {
  return <div role="separator" className="my-1 h-px bg-border-warm" />;
}


