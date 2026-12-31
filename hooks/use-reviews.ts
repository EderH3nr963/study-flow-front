"use client";

import { useCallback } from "react";
import { revisaoService } from "@/services/revisao";
import type { ReviewCompletionRequestDTO } from "@/services/types/api";

export interface UseReviewsResult {
  completeReview: (id: string, data: ReviewCompletionRequestDTO) => Promise<void>;
}

export function useReviews(): UseReviewsResult {
  const completeReview = useCallback(async (id: string, data: ReviewCompletionRequestDTO) => {
    await revisaoService.concluir(id, data);
  }, []);

  return { completeReview };
}