"use client";

import { useCallback } from "react";
import { sessaoEstudoService } from "@/services/sessao-estudo";
import type { StudySessionRequest, StudySessionResponse } from "@/services/types/api";

export interface UseStudySessionsResult {
  createSession: (data: StudySessionRequest) => Promise<StudySessionResponse>;
  fetchSession: (id: string) => Promise<StudySessionResponse>;
  updateSession: (id: string, data: StudySessionRequest) => Promise<StudySessionResponse>;
}

export function useStudySessions(): UseStudySessionsResult {
  const createSession = useCallback(async (data: StudySessionRequest) => {
    return sessaoEstudoService.criar(data);
  }, []);

  const fetchSession = useCallback(async (id: string) => {
    return sessaoEstudoService.buscarPorId(id);
  }, []);

  const updateSession = useCallback(async (id: string, data: StudySessionRequest) => {
    return sessaoEstudoService.atualizar(id, data);
  }, []);

  return { createSession, fetchSession, updateSession };
}