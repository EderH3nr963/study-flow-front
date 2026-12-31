import api from "./api";
import {
  StudyConfigRequest,
  StudyConfigResponse,
} from "./types/api";

export const configuracaoEstudoService = {
  obter: async (): Promise<StudyConfigResponse> => {
    const response = await api.get<StudyConfigResponse>(
      "/api/study-config",
    );
    return response.data;
  },

  atualizar: async (
    data: StudyConfigRequest,
  ): Promise<StudyConfigResponse> => {
    const response = await api.put<StudyConfigResponse>(
      "/api/study-config",
      data,
    );
    return response.data;
  },
};
