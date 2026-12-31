import { LucideIcon } from "lucide-react";
import type { DayOfWeek } from "@/services/types/api";

export type Tab = "study" | "contests" | "subjects" | "subscription" | "account" | "security";

export interface TabOption {
  id: Tab;
  label: string;
  icon: LucideIcon;
}

export interface DayOption {
  label: string;
  fullLabel: string;
  value: DayOfWeek;
}
