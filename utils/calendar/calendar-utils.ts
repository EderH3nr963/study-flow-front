import type { CSSProperties } from "react";
import type { CalendarProjectionResponseDTO } from "@/services/types/api";
import type { CalendarProjectionMap, DayItem } from "@/types/calendar.types";

export const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export const MONTH_SHORT = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export const WEEKDAY_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export const WEEKDAY_LONG = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/** 42-cell grid (6 weeks) starting on the Sunday on or before the 1st of the month. */
export function getMonthGrid(year: number, monthIndex: number): Date[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const start = new Date(year, monthIndex, 1 - firstOfMonth.getDay());

  return Array.from(
    { length: 42 },
    (_, index) =>
      new Date(start.getFullYear(), start.getMonth(), start.getDate() + index),
  );
}

export function formatDayTitle(date: Date): string {
  return `${WEEKDAY_LONG[date.getDay()]}, ${date.getDate()} de ${MONTH_NAMES[
    date.getMonth()
  ].toLowerCase()}`;
}

/** Chave única por item do dia, usada para acompanhar o progresso local. */
export function getEventKey(item: DayItem): string {
  switch (item.tipo) {
    case "REVIEW":
      return `review:${item.id || `${item.subject.id}:${item.reviewLevel}`}`;
    case "STUDY_PROJECTION":
      return `study-proj:${item.subject.id}:${item.order}`;
    case "STUDY_SESSION":
      return `study-session:${item.id || item.subject.id}`;
    case "MOCK_EXAM":
    case "COMPLETED_MOCK_EXAM":
      return `mock-exam:${item.id || item.dateKey}`;
  }
}

export function isDayItemCompleted(item: DayItem): boolean {
  switch (item.tipo) {
    case "REVIEW":
    case "MOCK_EXAM":
      return item.status === "STUDIED";
    case "COMPLETED_MOCK_EXAM":
    case "STUDY_SESSION":
      return true;
    case "STUDY_PROJECTION":
      return false;
  }
}

export function getEventLabel(item: DayItem): string {
  if (item.tipo === "MOCK_EXAM" || item.tipo === "COMPLETED_MOCK_EXAM") {
    return "Simulado";
  }
  if (item.tipo === "REVIEW") {
    return item.status === "STUDIED" ? item.subject.name : "Revisão";
  }
  return item.subject.name;
}

/** Ordena os itens do dia: projeções primeiro (por ordem) e demais por tipo. */
export function sortDayItems(items: DayItem[]): DayItem[] {
  return [...items].sort((a, b) => {
    const rankDiff = DAY_ITEM_RANK[a.tipo] - DAY_ITEM_RANK[b.tipo];
    if (rankDiff !== 0) return rankDiff;

    if (a.tipo === "STUDY_PROJECTION" && b.tipo === "STUDY_PROJECTION") {
      return a.order - b.order;
    }

    return 0;
  });
}

const DAY_ITEM_RANK: Record<DayItem["tipo"], number> = {
  STUDY_PROJECTION: 0,
  REVIEW: 1,
  STUDY_SESSION: 2,
  MOCK_EXAM: 3,
  COMPLETED_MOCK_EXAM: 4,
};

export interface EventAccent {
  chip: string;
  stripe: string;
  dot: string;
  priorityLabel: string;
  chipStyle?: CSSProperties;
  stripeStyle?: CSSProperties;
  dotStyle?: CSSProperties;
}

type Rgb = [number, number, number];

const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function parseHexColor(value?: string): Rgb | null {
  const hex = value?.trim();
  if (!hex || !HEX_COLOR_PATTERN.test(hex)) return null;

  const digits = hex.slice(1);
  const expanded =
    digits.length === 3
      ? digits
        .split("")
        .map((digit) => digit + digit)
        .join("")
      : digits;

  return [
    Number.parseInt(expanded.slice(0, 2), 16),
    Number.parseInt(expanded.slice(2, 4), 16),
    Number.parseInt(expanded.slice(4, 6), 16),
  ];
}

function toRgba([r, g, b]: Rgb, alpha: number): string {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getPriorityAccent(prioridade?: number): EventAccent {
  if (prioridade === 3) {
    return {
      chip: "border-accent-orange/35 bg-accent-orange/15 text-accent-light",
      stripe: "bg-accent-orange",
      dot: "bg-accent-orange",
      priorityLabel: "Alta",
    };
  }

  if (prioridade === 1) {
    return {
      chip: "border-border-low bg-surface-low text-text-low",
      stripe: "bg-priority-low",
      dot: "bg-priority-low",
      priorityLabel: "Baixa",
    };
  }

  return {
    chip: "border-priority-normal-border/35 bg-priority-normal-border/15 text-priority-normal-text",
    stripe: "bg-priority-normal",
    dot: "bg-priority-normal",
    priorityLabel: "Normal",
  };
}

function withColor(base: EventAccent, color?: string): EventAccent {
  const rgb = parseHexColor(color);
  if (!rgb) return base;

  const hex = color!.trim();
  return {
    ...base,
    chipStyle: {
      borderColor: toRgba(rgb, 1),
      backgroundColor: toRgba(rgb, 1),
    },
    stripeStyle: { backgroundColor: hex },
    dotStyle: { backgroundColor: hex },
  };
}

export function getEventAccent(item: DayItem): EventAccent {
  if (item.tipo === "MOCK_EXAM" || item.tipo === "COMPLETED_MOCK_EXAM") {
    return {
      chip: "border-mock bg-mock text-mock-text",
      stripe: "bg-mock",
      dot: "bg-mock",
      priorityLabel: "Simulado",
      chipStyle: { borderColor: "var(--color-mock)", backgroundColor: "var(--color-mock)" },
    };
  }

  if (item.tipo === "REVIEW") {
    const base: EventAccent = {
      chip: "border-review/35 bg-review/15 text-review-text",
      stripe: "bg-review",
      dot: "bg-review",
      priorityLabel: "Revisão",
    };
    return withColor(base, item.subjectColor);
  }

  if (item.tipo === "STUDY_SESSION") {
    return withColor(getPriorityAccent(2), item.subjectColor);
  }

  const accent = getPriorityAccent(item.priority);
  return withColor(accent, item.subjectColor);
}

const FALLBACK_SUBJECT = { id: "", name: "Matéria" };

function toSummary(execution: {
  totalQuestions?: number;
  correctQuestions?: number;
  actualDuration?: number;
} | undefined) {
  if (!execution) return undefined;
  return {
    questionsResolved: execution.totalQuestions,
    correctAnswers: execution.correctQuestions,
    studyTime: execution.actualDuration,
  };
}

/**
 * Agrupa a projeção bruta da API por data, convertendo cada item de origem
 * em um DayItem tipado para renderização no calendário.
 */
export function groupProjectionByDate(
  dto: CalendarProjectionResponseDTO,
): CalendarProjectionMap {
  const grouped: CalendarProjectionMap = {};

  const addItem = (dateKey: string | undefined, item: DayItem) => {
    if (!dateKey) return;
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(item);
  };

  dto.studyProjections?.forEach((sp) => {
    if (!sp.date) return;
    addItem(sp.date, {
      tipo: "STUDY_PROJECTION",
      dateKey: sp.date,
      subject: sp.subject ?? FALLBACK_SUBJECT,
      subjectColor: sp.subjectColor ?? "#FF7518",
      priority: sp.priority ?? 2,
      order: sp.order ?? 0,
      nextTopic: sp.nextTopic,
      status: "PENDING",
    });
  });

  dto.reviews?.forEach((r) => {
    if (!r.date) return;
    const isCompleted = r.status?.toUpperCase() === "COMPLETED";
    addItem(r.date, {
      tipo: "REVIEW",
      dateKey: r.date,
      id: r.id ?? "",
      subject: r.subject ?? FALLBACK_SUBJECT,
      subjectColor: r.subjectColor ?? "#3B82F6",
      reviewLevel: r.reviewLevel ?? 1,
      status: isCompleted ? "STUDIED" : "PENDING",
      topic: r.topic,
      studiedTopic: isCompleted ? r.topic : undefined,
      scheduledDate: r.scheduledDate,
      completedAt: r.completedAt,
      summary: toSummary(r.execution),
      performance: isCompleted ? r.performance : undefined,
    });
  });

  if (dto.studySessions) {
    for (const [dateKey, sessions] of Object.entries(dto.studySessions)) {
      sessions.forEach((session) => {
        addItem(dateKey, {
          tipo: "STUDY_SESSION",
          dateKey,
          id: session.id ?? "",
          subject: {
            id: session.subjectId ?? "",
            name: session.subjectName ?? "Matéria",
          },
          subjectColor: session.subjectColor ?? "#FF7518",
          topic: session.topicName
            ? { id: session.topicId ?? "", name: session.topicName }
            : undefined,
          startedAt: session.startedAt,
          finishedAt: session.finishedAt,
          status: "STUDIED",
          summary: {
            questionsResolved: session.totalQuestions,
            correctAnswers: session.correctQuestions,
            studyTime: session.actualDuration,
          },
        });
      });
    }
  }

  dto.mockExams?.forEach((m) => {
    if (!m.date) return;
    addItem(m.date, {
      tipo: "MOCK_EXAM",
      dateKey: m.date,
      id: m.id ?? "",
      status:
        m.status?.toUpperCase() === "COMPLETED" ? "STUDIED" : "PENDING",
      board: m.board,
      startTime: m.startTime,
      endTime: m.endTime,
      summary: toSummary(m.execution),
    });
  });

  dto.completedMockExams?.forEach((m) => {
    if (!m.date) return;
    addItem(m.date, {
      tipo: "COMPLETED_MOCK_EXAM",
      dateKey: m.date,
      id: m.id ?? "",
      status: "STUDIED",
      board: m.board,
      startTime: m.startTime,
      endTime: m.endTime,
      summary: toSummary(m.execution),
    });
  });

  for (const dateKey of Object.keys(grouped)) {
    grouped[dateKey] = sortDayItems(grouped[dateKey]);
  }

  return grouped;
}

/** Converte uma string ISO de data/hora para "HH:MM" em pt-BR. */
export function formatSessionHour(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Converte segundos para a string HH:MM usada nos painéis de tempo. */
export function formatStudyTime(totalSeconds?: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds ?? 0));
  const totalMinutes = Math.floor(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Converte segundos totais para a string HH:MM:SS do temporizador. */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return hours > 0
    ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** Converte minutos totais para a string HH:MM. */
export function formatMinutesToHHMM(totalMinutes: number): string {
  const mins = Math.max(0, Math.floor(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Converte os 4 dígitos do timer (HHMM) em minutos totais. */
export function digitsToMinutes(digits: string[]): number {
  const hours = (Number(digits[0]) || 0) * 10 + (Number(digits[1]) || 0);
  const minutes = (Number(digits[2]) || 0) * 10 + (Number(digits[3]) || 0);
  return hours * 60 + minutes;
}

export const DIGIT_LABELS = [
  "Primeiro dígito das horas",
  "Segundo dígito das horas",
  "Primeiro dígito dos minutos",
  "Segundo dígito dos minutos",
];

export function formatTimeInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

export function parseTimeToSeconds(value: string): number | null {
  const match = /^(\d{2}):([0-5]\d)$/.exec(value);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const total = hours * 3600 + minutes * 60;
  return total > 0 ? total : null;
}

export function parseTimeToMinutes(value: string): number | null {
  const match = /^(\d{2}):([0-5]\d)$/.exec(value);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23) return null;
  return hours * 60 + minutes;
}

export function toTimeInput(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function withOriginalDate(original?: string, time = "00:00"): Date {
  const base = original ? new Date(original) : new Date();
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    hours,
    minutes,
    0,
    0,
  );
}
