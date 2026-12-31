import api from "./api";

export interface DashboardSummary {
  subjects: any[];
  sessions: any[];
  calendarProjection: any;
}

export const dashboardService = {
  obterResumo: async (): Promise<DashboardSummary> => {
    const response = await api.get<DashboardSummary>("/api/dashboard");
    return response.data;
  },
};