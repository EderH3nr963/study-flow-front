"use client";

interface SliderProps {
  min?: number;
  max?: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  labels?: string[];
  className?: string;
}

export function Slider({
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  ariaLabel,
  labels,
  className = "",
}: SliderProps) {
  const range = max - min || 1;
  const percent = Math.min(100, Math.max(0, ((value - min) / range) * 100));
  const activeIndex = Math.round((value - min) / step);

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="group relative flex h-9 w-full items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={ariaLabel}
          onChange={(event) => onChange(Number(event.target.value))}
          className="peer absolute inset-0 z-20 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0"
        />

        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-track shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-hover-orange via-accent-orange to-accent-light shadow-[0_0_12px_rgba(242,138,53,0.35)] transition-[width] duration-300 ease-out group-active:duration-0"
            style={{ width: `${percent}%` }}
          />
        </div>

        <span
          className="pointer-events-none absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-orange shadow-[0_0_0_4px_rgba(242,138,53,0.14)] ring-1 ring-accent-lighter/50 transition-all duration-300 ease-out group-hover:scale-110 group-active:scale-110 group-active:duration-0 peer-focus-visible:ring-2 peer-focus-visible:ring-accent-orange peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface-raised"
          style={{ left: `${percent}%` }}
        />
      </div>

      {labels && labels.length > 0 && (
        <div
          className="grid text-[11px]"
          style={{
            gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))`,
          }}
        >
          {labels.map((label, index) => (
            <span
              key={label}
              className={`transition-colors duration-200 ${
                index === 0
                  ? "text-left"
                  : index === labels.length - 1
                    ? "text-right"
                    : "text-center"
              } ${
                index === activeIndex
                  ? "font-semibold text-accent-orange"
                  : "text-muted-soft"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}


