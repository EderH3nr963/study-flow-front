import React from "react";

interface ChoiceGroupProps {
  options: number[];
  value: number;
  onChange: (value: number) => void;
}

export function ChoiceGroup({ options, value, onChange }: ChoiceGroupProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = value === option;

        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={selected}
            className={`flex h-11 min-w-11 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition-all duration-200 ${
              selected
                ? "border-accent-orange bg-accent-orange text-on-accent shadow-[0_0_18px_rgba(242,138,53,0.12)]"
                : "border-border-warm bg-surface-hover text-text-warm hover:border-accent-orange/50 hover:text-white"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}


