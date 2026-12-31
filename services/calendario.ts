import api from "./api";
import { CalendarProjectionResponseDTO } from "./types/api";

export const calendarioService = {
  obterProjecao: async (
    mes: number,
    ano: number,
  ): Promise<CalendarProjectionResponseDTO> => {
    const response = await api.get<CalendarProjectionResponseDTO>(
      "/api/calendar/projection",
      {
        params: { month: mes, year: ano },
      },
    );
    return response.data;
  },
};