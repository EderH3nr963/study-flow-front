import api from "./api";
import { UserProfile } from "./types/api";

export interface EditNameRequest {
  name: string;
}

export interface EditEmailRequest {
  currentPassword: string;
  newEmail: string;
}

export interface EmailVerificationRequest {
  code: string;
}

export interface EditPasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const userService = {
  me: async (): Promise<UserProfile> => {
    const response = await api.get<UserProfile>("/api/users/me");
    return response.data;
  },

  updateName: async (name: string): Promise<void> => {
    await api.put("/api/users/name", { name });
  },

  requestEmailChange: async (email: string, currentPassword: string): Promise<void> => {
    await api.post("/api/users/request-email-change", {
      newEmail: email,
      currentPassword
    });
  },

  verifyEmailCode: async (code: string): Promise<void> => {
    await api.post("/api/users/request-email-change/verify", {
      code
    });
  },

  updatePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await api.put("/api/users/password", {
      currentPassword,
      newPassword
    });
  },

  enableTwoFactor: async (): Promise<void> => {
    await api.post("/api/users/2fa/enable");
  },

  requestDisableTwoFactor: async (): Promise<void> => {
    await api.post("/api/users/2fa/disable/request");
  },

  verifyDisableTwoFactor: async (code: string): Promise<void> => {
    await api.post("/api/users/2fa/disable/verify", {
      code,
    });
  },
};
