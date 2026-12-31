import api from "./api";
import {
  StudySessionRequest,
  StudySessionResponse,
} from "./types/api";

export const sessaoEstudoService = {
  listar: async (): Promise<StudySessionResponse[]> => {
    const response = await api.get<StudySessionResponse[]>(
      "/api/study-sessions",
    );
    return response.data;
  },

  buscarPorId: async (id: string): Promise<StudySessionResponse> => {
    const response = await api.get<StudySessionResponse>(
      `/api/study-sessions/${id}`,
    );
    return response.data;
  },

  criar: async (data: StudySessionRequest): Promise<StudySessionResponse> => {
    const response = await api.post<StudySessionResponse>(
      "/api/study-sessions",
      data,
    );
    return response.data;
  },

  atualizar: async (
    id: string,
    data: StudySessionRequest,
  ): Promise<StudySessionResponse> => {
    const response = await api.put<StudySessionResponse>(
      `/api/study-sessions/${id}`,
      data,
    );
    return response.data;
  },

  deletar: async (id: string): Promise<void> => {
    await api.delete(`/api/study-sessions/${id}`);
  },
};