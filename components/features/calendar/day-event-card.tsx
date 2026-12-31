"use client";

import { ReviewCard } from "./review-card";
import { StudyProjectionCard } from "./study-projection-card";
import { MockExamCard } from "./mock-exam-card";
import { CompletedMockExamCard } from "./completed-mock-exam-card";
import { StudySessionCard } from "./study-session-card";
import type { DayItem } from "@/types/calendar.types";

export interface DayEventCardProps {
  item: DayItem;
  elapsedSeconds: number;
  onCommitElapsed: (seconds: number) => void;
  completed: boolean;
  onToggleCompleted: () => void;
  isCurrentDay: boolean;
  onSessionUpdated?: () => void;
}

export function DayEventCard({
  item,
  elapsedSeconds,
  onCommitElapsed,
  completed,
  onToggleCompleted,
  isCurrentDay,
  onSessionUpdated,
}: DayEventCardProps) {
  switch (item.tipo) {
    case "REVIEW":
      return (
        <ReviewCard
          item={item}
          elapsedSeconds={elapsedSeconds}
          onCommitElapsed={onCommitElapsed}
          completed={completed}
          onToggleCompleted={onToggleCompleted}
          isCurrentDay={isCurrentDay}
          onUpdated={onSessionUpdated}
        />
      );

    case "STUDY_PROJECTION":
      return (
        <StudyProjectionCard
          item={item}
          elapsedSeconds={elapsedSeconds}
          onCommitElapsed={onCommitElapsed}
          completed={completed}
          onToggleCompleted={onToggleCompleted}
          isCurrentDay={isCurrentDay}
        />
      );

    case "MOCK_EXAM":
      return (
        <MockExamCard
          item={item}
          completed={completed}
          onToggleCompleted={onToggleCompleted}
          isCurrentDay={isCurrentDay}
        />
      );

    case "COMPLETED_MOCK_EXAM":
      return <CompletedMockExamCard item={item} />;

    case "STUDY_SESSION":
      return (
        <StudySessionCard item={item} onSessionUpdated={onSessionUpdated} />
      );
  }
}
