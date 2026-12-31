import React from "react";

export type PasswordStrengthLevel = "empty" | "weak" | "medium" | "strong";

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  label: string;
  hint: string;
  activeSegments: number;
}

const TOTAL_SEGMENTS = 6;

const STRENGTH_STYLES: Record<
  PasswordStrengthLevel,
  { bar: string; text: string }
> = {
  empty: {
    bar: "bg-border",
    text: "text-text-secondary",
  },
  weak: {
    bar: "bg-red-500",
    text: "text-red-400",
  },
  medium: {
    bar: "bg-accent-orange",
    text: "text-accent-orange",
  },
  strong: {
    bar: "bg-emerald-500",
    text: "text-emerald-400",
  },
};

function getWeakHint(password: string, hasUpper: boolean, hasNumber: boolean): string {
  if (password.length < 6) {
    return "Use ao menos 6 caracteres";
  }
  if (!hasNumber) {
    return "Adicione números ou símbolos";
  }
  if (!hasUpper) {
    return "Misture letras e números";
  }
  return "Adicione mais variedade";
}

function getMediumHint(
  password: string,
  hasUpper: boolean,
  hasNumber: boolean,
  hasSpecial: boolean
): string {
  if (password.length < 8) {
    return "Use 8+ caracteres";
  }
  if (!hasUpper) {
    return "Inclua letra maiúscula";
  }
  if (!hasNumber) {
    return "Inclua um número";
  }
  if (!hasSpecial) {
    return "Inclua um símbolo";
  }
  return "Quase lá";
}

/**
 * Avalia a força da senha em três níveis (fraca, média e forte) para feedback visual.
 */
export function evaluatePasswordStrength(
  password: string
): PasswordStrengthResult {
  if (!password) {
    return {
      level: "empty",
      label: "Força da senha",
      hint: "8+ caracteres",
      activeSegments: 0,
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const variety = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;

  if (password.length < 6 || variety < 2) {
    return {
      level: "weak",
      label: "Fraca",
      hint: getWeakHint(password, hasUpper, hasNumber),
      activeSegments: 2,
    };
  }

  if (password.length >= 8 && variety >= 3) {
    return {
      level: "strong",
      label: "Forte",
      hint: "Senha segura",
      activeSegments: 6,
    };
  }

  return {
    level: "medium",
    label: "Média",
    hint: getMediumHint(password, hasUpper, hasNumber, hasSpecial),
    activeSegments: 4,
  };
}

interface PasswordStrengthIndicatorProps {
  password: string;
  className?: string;
}

/**
 * Indicador visual tracejado para exibir a força da senha (fraca, média ou forte).
 */
export const PasswordStrengthIndicator = ({
  password,
  className = "",
}: PasswordStrengthIndicatorProps) => {
  const { level, label, hint, activeSegments } = evaluatePasswordStrength(password);
  const styles = STRENGTH_STYLES[level];

  return (
    <div className={`flex flex-col gap-1.5 ${className}`} role="status" aria-live="polite">
      <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
        {Array.from({ length: TOTAL_SEGMENTS }, (_, index) => {
          const isActive = index < activeSegments;
          return (
            <span
              key={index}
              className={`h-1 rounded-full transition-colors duration-300 ${
                isActive ? styles.bar : "bg-border"
              }`}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={`font-medium transition-colors duration-300 ${styles.text}`}>
          {level === "empty" ? label : `Senha ${label.toLowerCase()}`}
        </span>
        <span className="text-text-secondary/80 truncate">{hint}</span>
      </div>
    </div>
  );
};
