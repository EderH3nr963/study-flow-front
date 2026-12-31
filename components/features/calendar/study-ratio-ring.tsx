export function StudyRatioRing({
  correct,
  total,
}: {
  correct: number;
  total: number;
}) {
  const safeTotal = Math.max(0, total);
  const safeCorrect = Math.min(Math.max(0, correct), safeTotal);
  const ratio = safeTotal > 0 ? safeCorrect / safeTotal : 0;
  const percent = Math.round(ratio * 100);
  const radius = 18;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      role="img"
      aria-label={`${safeCorrect} de ${safeTotal} questões corretas (${percent}%)`}
      title={`${safeCorrect}/${safeTotal} questões corretas (${percent}%)`}
      className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center"
    >
      <svg
        viewBox="0 0 48 48"
        className="h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="var(--color-border-subtle)"
          strokeWidth="4"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="var(--color-accent-orange)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>

      <span className="absolute font-mono text-[10px] font-semibold leading-none tracking-tight text-text-strong tabular-nums">
        {safeCorrect}/{safeTotal}
      </span>
    </div>
  );
}