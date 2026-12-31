import api from "./api";
import { ReviewCompletionRequestDTO } from "./types/api";

export const revisaoService = {
  concluir: async (
    id: string,
    data: ReviewCompletionRequestDTO,
  ): Promise<void> => {
    await api.patch(`/api/reviews/${id}/complete`, data);
  },
};
