import type { DayOption } from "@/types/settings.types";
import type { DayOfWeek } from "@/services/types/api";

export const STUDY_DAYS: DayOption[] = [
  { label: "Dom", fullLabel: "Domingo", value: "SUNDAY" },
  { label: "Seg", fullLabel: "Segunda", value: "MONDAY" },
  { label: "Ter", fullLabel: "Terça", value: "TUESDAY" },
  { label: "Qua", fullLabel: "Quarta", value: "WEDNESDAY" },
  { label: "Qui", fullLabel: "Quinta", value: "THURSDAY" },
  { label: "Sex", fullLabel: "Sexta", value: "FRIDAY" },
  { label: "Sáb", fullLabel: "Sábado", value: "SATURDAY" },
];

export const DEFAULT_STUDY_DAYS: DayOfWeek[] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
];
