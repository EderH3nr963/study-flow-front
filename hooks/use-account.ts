
"use client";

import { useState, useEffect, useCallback } from "react";
import { AuthSession, UserProfile } from "@/services/types/api";
import { authService } from "@/services/auth";
import { userService } from "@/services/user";
import { useRouter } from "next/navigation";

export function useAccount() {
  const [user, setUser] = useState<UserProfile>({} as UserProfile);
  const [loadingUser, setLoadingUser] = useState(true);
  const [sessions, setSessions] = useState<AuthSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [revokingSessionId, setRevokingSessionId] = useState<string | null>(null);
  const router = useRouter();

  const [editingName, setEditingName] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);

  const fetchUser = useCallback(async () => {
    try {
      const data = await userService.me();
      setUser(data);
    } catch (err) {
      console.error("Erro ao carregar usuário:", err);
    } finally {
      setLoadingUser(false);
    }
  }, []);

  const fetchSessions = useCallback(async () => {
    try {
      const data = await authService.getSessions();
      setSessions(data);
    } catch (err) {
      console.error("Erro ao carregar sessões:", err);
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
    fetchSessions();
  }, [fetchUser, fetchSessions]);

  const handleNameSave = async (name: string) => {
    try {
      await userService.updateName(name);
      await fetchUser();
      setEditingName(false);
    } catch (error) {
      console.error("Erro ao atualizar nome:", error);
      throw error;
    }
  };

  const handleEmailClose = () => {
    setEditingEmail(false);
    fetchUser();
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      router.push("/login");
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  };

  const handleLogoutAll = async () => {
    try {
      await authService.logoutAll();
      router.push("/login");
    } catch (error) {
      console.error("Erro ao sair de todas as sessões:", error);
    }
  };

  const handleRevokeSession = async (sessionId: string, isCurrent?: boolean) => {
    try {
      setRevokingSessionId(sessionId);
      await authService.revokeSession(sessionId);
      if (isCurrent) {
        router.push("/login");
        return;
      }
      setSessions((prev) => prev.filter((session) => session.id !== sessionId));
    } catch (error) {
      console.error("Erro ao revogar sessão:", error);
    } finally {
      setRevokingSessionId(null);
    }
  };

  return {
    user,
    loadingUser,
    sessions,
    loadingSessions,
    revokingSessionId,

    editingName,
    setEditingName,
    editingEmail,
    setEditingEmail,

    handleNameSave,
    handleEmailClose,
    handleLogout,
    handleLogoutAll,
    handleRevokeSession,
    refreshUser: fetchUser,
    refreshSessions: fetchSessions,
  };
}
