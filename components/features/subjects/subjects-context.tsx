"use client";

import { createContext, useContext } from "react";
import { ContextMenuTarget } from "@/types/subjects.types";

interface SubjectsContextValue {
  reorderTopics: (
    subjectId: string,
    fromIndex: number,
    insertionIndex: number,
  ) => void;
  reloadTopics: (subjectId: string) => void;
  updateSubjectColor: (subjectId: string, color: string) => Promise<void>;
  isReordering: boolean;
  movingId: string | null;
  openCreateTopic: (subjectId: string, subjectLabel: string) => void;
  openContextMenu: (
    event: React.MouseEvent,
    target: ContextMenuTarget,
  ) => void;
}

export const SubjectsContext = createContext<SubjectsContextValue | null>(null);

export function useSubjectsContext() {
  const context = useContext(SubjectsContext);

  if (!context) {
    throw new Error(
      "useSubjectsContext deve ser usado dentro de SubjectsContext.Provider",
    );
  }

  return context;
}
