import api from "./api";
import {
  MoveTopicRequest,
  MoveTopicResult,
  TopicRequest,
  TopicResponse,
} from "./types/api";

export const topicoService = {
  criar: async (data: TopicRequest): Promise<TopicResponse> => {
    const response = await api.post<TopicResponse>("/api/topics", data);
    return response.data;
  },

  editar: async (id: string, data: TopicRequest): Promise<TopicResponse> => {
    const response = await api.put<TopicResponse>(`/api/topics/${id}`, data);
    return response.data;
  },

  excluir: async (id: string): Promise<void> => {
    await api.delete(`/api/topics/${id}`);
  },

  mover: async (
    topicId: string,
    data: MoveTopicRequest,
  ): Promise<MoveTopicResult> => {
    const response = await api.patch<MoveTopicResult>(
      `/api/topics/${topicId}/move`,
      data,
    );
    return response.data;
  },

  listar: async (subjectId: string): Promise<TopicResponse[]> => {
    const response = await api.get<TopicResponse[]>(
      `/api/topics/subject/${subjectId}`,
    );
    return response.data;
  },
};
