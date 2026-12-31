"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ColorPicker } from "@/components/ui/color-picker";

interface SubjectColorPickerProps {
  color?: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}

export function SubjectColorPicker({
  color,
  onChange,
  disabled = false,
}: SubjectColorPickerProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );
  const activeColor = color ?? "#F28A35";

  useLayoutEffect(() => {
    if (!open) return;
    const popover = popoverRef.current;
    const button = buttonRef.current;
    if (!popover || !button) return;

    const rect = button.getBoundingClientRect();
    const pop = popover.getBoundingClientRect();
    const padding = 12;

    const left = Math.max(
      padding,
      Math.min(
        rect.left + rect.width / 2 - pop.width / 2,
        window.innerWidth - pop.width - padding,
      ),
    );

    let top = rect.bottom + 8;
    if (top + pop.height > window.innerHeight - padding) {
      top = rect.top - pop.height - 8;
    }
    top = Math.max(padding, top);

    setCoords({ top, left });
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target)) return;
      if (buttonRef.current?.contains(target)) return;
      setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function handleViewportChange() {
      setOpen(false);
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
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          if (open) {
            setOpen(false);
            setCoords(null);
          } else {
            setOpen(true);
          }
        }}
        onContextMenu={(event) => event.stopPropagation()}
        disabled={disabled}
        aria-label="Alterar cor da matéria"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Alterar cor da matéria"
        className="h-6 w-6 shrink-0 rounded-full border-2 border-black/40 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/60 disabled:cursor-not-allowed disabled:opacity-50"
        style={{ backgroundColor: activeColor }}
      />

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Selecionar cor da matéria"
            className="fixed z-[130] w-[236px] rounded-xl border border-border-warm bg-surface-raised p-3 shadow-[0_20px_45px_-12px_rgba(0,0,0,0.75)]"
            style={{
              left: `${coords?.left ?? 0}px`,
              top: `${coords?.top ?? 0}px`,
              visibility: coords ? "visible" : "hidden",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <p className="mb-2.5 text-xs font-semibold text-text-strong">
              Cor da matéria
            </p>
            <ColorPicker
              value={color}
              onChange={(next) => {
                onChange(next);
                setOpen(false);
              }}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
