"use client";

import { useEffect, useState } from "react";
import { userService } from "@/services/user";
import type { UserProfile } from "@/services/types/api";

export function useUserProfile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      setLoading(true);
      setError(null);

      try {
        const userInfo = await userService.me();
        if (!cancelled) {
          setUser(userInfo);
        }
      } catch {
        if (!cancelled) {
          setError("Não foi possível carregar seus dados de perfil.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

  return { user, loading, error };
}