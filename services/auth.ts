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
    const response = await api.post<AuthResponse>("/auth/login", data);
    return response.data;
  },

  verifyTwoFactor: async (data: TwoFactorRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login/2fa", data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<void> => {
    await api.post("/auth/register", data);
  },

  verifyRegistration: async (data: VerifyRegistrationRequest): Promise<void> => {
    await api.post("/auth/register/verify", data);
  },

  verifyToken: async (): Promise<void> => {
    await api.get("/auth/verify-token");
  },


  refresh: async (): Promise<void> => {
    await api.post("/auth/refresh");
  },

  logout: async (): Promise<void> => {
      await api.post("/auth/logout");
  },

  logoutAll: async (): Promise<void> => {
      await api.post("/auth/logout-all");
  },

  getSessions: async (): Promise<AuthSession[]> => {
    const response = await api.get<AuthSession[]>("/auth/sessions");
    return response.data;
  },

  getSessionById: async (sessionId: string): Promise<AuthSession> => {
    const response = await api.get<AuthSession>(`/auth/sessions/${sessionId}`);
    return response.data;
  },

  revokeSession: async (sessionId: string): Promise<void> => {
    await api.delete(`/auth/sessions/${sessionId}`);
  },

  forgotPassword: async (data: ForgotPasswordRequest): Promise<void> => {
    await api.post("/auth/forgot-password", data);
  },

  resetPassword: async (data: ResetPasswordRequest): Promise<void> => {
    await api.post("/auth/reset-password", data);
  },
};
