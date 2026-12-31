import api from "./api";
import {
  AuthResponse,
  AuthSession,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  TwoFactorRequest,
  VerifyRegistrationRequest,
} from "./types/api";

export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/api/auth/login", data);
    return response.data;
  },

  verifyTwoFactor: async (data: TwoFactorRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/api/auth/login/2fa", data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<void> => {
    await api.post("/api/auth/register", data);
  },

  verifyRegistration: async (data: VerifyRegistrationRequest): Promise<void> => {
    await api.post("/api/auth/register/verify", data);
  },

  verifyToken: async (): Promise<void> => {
    await api.get("/api/auth/verify-token");
  },


  refresh: async (): Promise<void> => {
    await api.post("/api/auth/refresh");
  },

  logout: async (): Promise<void> => {
      await api.post("/api/auth/logout");
  },

  logoutAll: async (): Promise<void> => {
      await api.post("/api/auth/logout-all");
  },

  getSessions: async (): Promise<AuthSession[]> => {
    const response = await api.get<AuthSession[]>("/api/auth/sessions");
    return response.data;
  },

  getSessionById: async (sessionId: string): Promise<AuthSession> => {
    const response = await api.get<AuthSession>(`/api/auth/sessions/${sessionId}`);
    return response.data;
  },

  revokeSession: async (sessionId: string): Promise<void> => {
    await api.delete(`/api/auth/sessions/${sessionId}`);
  },

  forgotPassword: async (data: ForgotPasswordRequest): Promise<void> => {
    await api.post("/api/auth/forgot-password", data);
  },

  resetPassword: async (data: ResetPasswordRequest): Promise<void> => {
    await api.post("/api/auth/reset-password", data);
  },
};
