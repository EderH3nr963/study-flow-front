
"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import gsap from "gsap";

interface PriorityBarProps {
  value: number;
  onChange: (value: number) => void;
  labels?: string[];
}

export function PriorityBar({
  value,
  onChange,
  labels = ["Menos", "Normal", "Mais"],
}: PriorityBarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [activeValue, setActiveValue] = useState(value);

  const barRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);

  const activeValueRef = useRef(value);
  const isDraggingRef = useRef(false);

  const clampValue = (val: number) =>
    Math.max(1, Math.min(3, Math.round(val)));

  const getPercent = (val: number) => ((val - 1) / 2) * 100;

  const updateActiveValue = (val: number) => {
    const nextValue = clampValue(val);

    activeValueRef.current = nextValue;
    setActiveValue(nextValue);
  };

  const animateToValue = useCallback((val: number) => {
    const bar = barRef.current;
    const knob = knobRef.current;

    if (!bar || !knob) return;

    const nextValue = clampValue(val);

    const maxX = Math.max(0, bar.clientWidth - knob.clientWidth);
    const targetX = (getPercent(nextValue) / 100) * maxX;

    gsap.to(knob, {
      x: targetX,
      duration: 0.4,
      ease: "elastic.out(1, 0.6)",
      overwrite: "auto",
    });

    updateActiveValue(nextValue);
  }, []);

  const handleDrag = useCallback((clientX: number) => {
    const bar = barRef.current;
    const knob = knobRef.current;

    if (!bar || !knob) return;

    const rect = bar.getBoundingClientRect();

    const maxX = Math.max(0, rect.width - knob.offsetWidth);

    // Considera o centro do knob ao posicionar
    const mouseX = clientX - rect.left - knob.offsetWidth / 2;

    const clampedX = Math.max(0, Math.min(maxX, mouseX));

    const percent = maxX > 0 ? (clampedX / maxX) * 100 : 0;

    const newValue = clampValue(1 + (percent / 100) * 2);

    gsap.set(knob, { x: clampedX });

    updateActiveValue(newValue);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;

    e.preventDefault();

    isDraggingRef.current = true;
    setIsDragging(true);

    gsap.killTweensOf(knobRef.current);

    handleDrag(e.clientX);
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;

      handleDrag(e.clientX);
    };

    const handlePointerUp = () => {
      if (!isDraggingRef.current) return;

      isDraggingRef.current = false;
      setIsDragging(false);

      const finalValue = activeValueRef.current;

      animateToValue(finalValue);

      if (finalValue !== value) {
        onChange(finalValue);
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [handleDrag, animateToValue, onChange, value]);

  // Sincroniza alterações externas
  useEffect(() => {
    if (!isDraggingRef.current) {
      animateToValue(value);
    }
  }, [value, animateToValue]);

  // Limpa animações ao desmontar
  useEffect(() => {
    return () => {
      gsap.killTweensOf(knobRef.current);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let nextValue = activeValue;

    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        nextValue = Math.min(3, activeValue + 1);
        break;

      case "ArrowLeft":
      case "ArrowDown":
        nextValue = Math.max(1, activeValue - 1);
        break;

      case "Home":
        nextValue = 1;
        break;

      case "End":
        nextValue = 3;
        break;

      default:
        return;
    }

    e.preventDefault();

    animateToValue(nextValue);

    if (nextValue !== value) {
      onChange(nextValue);
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Track */}
      <div
        ref={barRef}
        className="group relative flex h-9 w-full items-center cursor-pointer touch-none select-none"
        onPointerDown={handlePointerDown}
      >
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-surface-secondary/50">
          <div
            className="h-full bg-accent-orange shadow-[0_0_12px_rgba(242,138,53,0.3)]"
            style={{
              width: `${getPercent(activeValue)}%`,
            }}
          />
        </div>

        {/* Indicators */}
        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-1 pointer-events-none">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1 w-1 rounded-full bg-white/20"
            />
          ))}
        </div>

        {/* Knob */}
        <div
          ref={knobRef}
          role="slider"
          tabIndex={0}
          aria-label="Prioridade"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={activeValue}
          aria-valuetext={labels[activeValue - 1]}
          onKeyDown={handleKeyDown}
          className={`absolute left-0 top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full bg-accent-orange shadow-lg ring-2 ring-accent-orange outline-none transition-[scale] duration-200 focus-visible:ring-4 ${
            isDragging
              ? "scale-125"
              : "hover:scale-110"
          }`}
        />
      </div>

      {/* Labels */}
      <div className="flex justify-between px-0.5 text-[10px] font-medium uppercase tracking-wider text-text-muted/60">
        {labels.map((label, i) => (
          <span
            key={i}
            className={`transition-colors duration-300 ${
              i + 1 === activeValue
                ? "font-bold text-accent-orange"
                : ""
            }`}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
