import axios from "axios";
import type { ErrorResponse } from "@/services/types/api";

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ErrorResponse>(error)) {
    const data = error.response?.data;
    const fieldErrors = data?.errors
      ? Object.values(data.errors).flat()
      : [];

    return fieldErrors[0] ?? data?.message ?? fallback;
  }

  return fallback;
}
