"use client";

import { useId } from "react";

export const SUBJECT_COLOR_PRESETS = [
  "#F28A35",
  "#F2C14E",
  "#A3D977",
  "#4FC3A1",
  "#4FC3F7",
  "#6C8CF5",
  "#B07BF5",
  "#E77FB0",
  "#EF5B5B",
  "#B08A6A",
  "#C9C3BA",
  "#8A857D",
];

const HEX_PATTERN = /^#[0-9A-Fa-f]{6}$/;

interface ColorPickerProps {
  value?: string;
  onChange: (color: string) => void;
  label?: string;
  presets?: string[];
  className?: string;
}

export function ColorPicker({
  value,
  onChange,
  label,
  presets = SUBJECT_COLOR_PRESETS,
  className,
}: ColorPickerProps) {
  const customInputId = useId();
  const normalized = value?.toUpperCase() ?? "";
  const customValue = HEX_PATTERN.test(value ?? "") ? value! : "#F28A35";

  return (
    <div className={`flex flex-col gap-2.5 ${className ?? ""}`}>
      {label && (
        <span className="text-sm font-semibold text-text-strong">{label}</span>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((color) => {
          const selected = color.toUpperCase() === normalized;
          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              aria-label={`Selecionar cor ${color}`}
              aria-pressed={selected}
              className={`h-7 w-7 rounded-full border transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/60 ${
                selected
                  ? "border-white/80 ring-2 ring-accent-orange/70"
                  : "border-black/30"
              }`}
              style={{ backgroundColor: color }}
            />
          );
        })}

        <label
          htmlFor={customInputId}
          title="Cor personalizada"
          className="relative h-7 w-7 cursor-pointer rounded-full border border-white/20 transition-transform duration-150 hover:scale-110 focus-within:ring-2 focus-within:ring-accent-orange/60"
          style={{
            background:
              "conic-gradient(from 0deg, #F28A35, #F2C14E, #A3D977, #4FC3F7, #6C8CF5, #B07BF5, #E77FB0, #F28A35)",
          }}
        >
          <input
            id={customInputId}
            type="color"
            value={customValue}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            aria-label="Escolher cor personalizada"
            className="absolute inset-0 h-full w-full cursor-pointer rounded-full opacity-0"
          />
        </label>
      </div>
    </div>
  );
}
