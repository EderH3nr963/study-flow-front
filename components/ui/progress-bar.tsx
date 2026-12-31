"use client";

import { useCallback, useState } from "react";

/**
 * ProgressBar - A modern, elegant progress bar component for StudyFlow
 *
 * Supports two visual styles:
 * - "linear": A horizontal progress bar
 * - "circular": A circular progress indicator (uses SVG)
 *
 * The component is fully responsive and respects the StudyFlow design identity:
 * - Dark theme with subtle surfaces
 * - Orange accent color as primary highlight
 * - Minimalist aesthetic without excessive decoration
 */
export type ProgressBarStyle = "linear" | "circular";

export interface ProgressBarProps {
  /** Progress percentage (0-100) */
  progress: number;
  /** Optional label to display inside/near the progress bar */
  label?: string;
  /** Visual style: "linear" or "circular" */
  style?: ProgressBarStyle;
  /** Optional className for additional styling */
  className?: string;
  /** Optional onComplete callback when progress reaches 100% */
  onComplete?: () => void;
  /** Text to display when progress is 0% */
  emptyText?: string;
  /** Text to display when progress is 100% */
  fullText?: string;
}

/**
 * Calculates progress percentage and determines if completion threshold is reached.
 */
const useProgressState = (progress: number) => {
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);

  useCallback(() => {
    if (progress >= 100 && !hasCompleted) {
      setHasCompleted(true);
    }
  }, []);

  return { hasCompleted, markComplete: useCallback(() => setHasCompleted(true), []) };
};

/**
 * Linear Progress Bar - Horizontal bar showing progress
 */
const LinearProgressBar = ({
  progress,
  label,
  className,
  onComplete,
  fullText = "100%",
}: {
  progress: number;
  label?: string;
  className?: string;
  onComplete?: () => void;
  fullText?: string;
}) => {
  const [hasCompleted, setHasCompleted] = useState(false);

  // Cap progress at 100
  const cappedProgress = Math.min(100, Math.max(0, progress));

  if (cappedProgress >= 100 && !hasCompleted) {
    setHasCompleted(true);
    onComplete?.();
  }

  return (
    <div
      className={`relative flex h-2 w-full items-center ${className}`}
      role="progressbar"
      aria-valuenow={cappedProgress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* Track (background) */}
      <div className="absolute inset-0 rounded-full bg-track opacity-20" />

      {/* Progress fill */}
      <div
        className={`relative h-full rounded-full transition-[width] duration-500 ease-out ${
          cappedProgress > 0 ? "bg-accent-orange" : "bg-transparent"
        } ${
          hasCompleted ? "shadow-[0_0_8px_rgba(255,117,24,0.4)]" : ""
        }`}
        style={{ width: `${cappedProgress}%` }}
      >
        {/* Subtle highlight */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-black/10 to-white/10" />
      </div>

      {/* Label/Percentage display */}
      <div className="absolute -top-6 right-0 flex items-center gap-1.5 text-[10px] font-medium tracking-wider uppercase text-text-muted">
        {label && <span className="text-text-low">{label}</span>}
        <span className={hasCompleted ? "text-accent-orange" : ""}>
          {cappedProgress >= 100 ? fullText : `${Math.round(cappedProgress)}%`}
        </span>
      </div>
    </div>
  );
};

/**
 * Circular Progress Bar - SVG circular progress indicator
 */
const CircularProgressBar = ({
  progress,
  label,
  className,
  onComplete,
  fullText = "100%",
}: {
  progress: number;
  label?: string;
  className?: string;
  onComplete?: () => void;
  fullText?: string;
}) => {
  const [hasCompleted, setHasCompleted] = useState(false);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  const cappedProgress = Math.min(100, Math.max(0, progress));

  if (cappedProgress >= 100 && !hasCompleted) {
    setHasCompleted(true);
    onComplete?.();
  }

  const strokeDashoffset = circumference - (cappedProgress / 100) * circumference;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full -rotate-90 transform"
        aria-valuenow={cappedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="fill-none stroke-track opacity-20"
          strokeWidth="6"
        />

        {/* Progress circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="fill-none stroke-accent-orange transition-[stroke-dashoffset] duration-700 ease-in-out"
          strokeWidth="6"
          strokeLinecap="round"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: strokeDashoffset,
          }}
        />

        {/* Glossy overlay effect for circular */}
        {hasCompleted && (
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="animate-pulse fill-none stroke-accent-orange opacity-20"
            strokeWidth="10"
          />
        )}
      </svg>

      {/* Center text */}
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span
          className={`text-lg font-bold leading-none ${
            hasCompleted ? "text-accent-orange" : "text-text-main"
          }`}
        >
          {cappedProgress >= 100 ? fullText : `${Math.round(cappedProgress)}%`}
        </span>
        {label && (
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-tighter text-text-muted">
            {label}
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * Main ProgressBar component
 */
export function ProgressBar({
  progress,
  label,
  style = "linear",
  className,
  onComplete,
  fullText = "100%",
}: Omit<ProgressBarProps, "emptyText">) {
  return style === "circular" ? (
    <CircularProgressBar
      progress={progress}
      label={label}
      className={className}
      onComplete={onComplete}
      fullText={fullText}
    />
  ) : (
    <LinearProgressBar
      progress={progress}
      label={label}
      className={className}
      onComplete={onComplete}
      fullText={fullText}
    />
  );
}

/**
 * Hook for progress-related state
 */
export function useProgressTracker(
  progress: number,
  onComplete?: () => void
) {
  const { hasCompleted, markComplete } = useProgressState(progress);

  const triggerComplete = useCallback(() => {
    markComplete();
    onComplete?.();
  }, [markComplete, onComplete]);

  return {
    hasCompleted,
    triggerComplete,
  };
}