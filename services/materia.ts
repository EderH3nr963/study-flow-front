import api from "./api";
import { SubjectRequest, SubjectResponse } from "./types/api";

export const materiaService = {
  listar: async (): Promise<SubjectResponse[]> => {
    const response = await api.get<SubjectResponse[]>("/subjects");
    return response.data;
  },

  criar: async (data: SubjectRequest): Promise<SubjectResponse> => {
    const response = await api.post<SubjectResponse>("/subjects", data);
    return response.data;
  },

  editar: async (id: string, data: SubjectRequest): Promise<SubjectResponse> => {
    const response = await api.put<SubjectResponse>(`/subjects/${id}`, data);
    return response.data;
  },

  arquivar: async (id: string): Promise<void> => {
    await api.delete(`/subjects/${id}`);
  },
};
