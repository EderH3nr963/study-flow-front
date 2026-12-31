import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DayEventCard } from "@/components/features/calendar/day-event-card";
import type { DayItem } from "@/types/calendar.types";

const subject = { id: "mat-1", name: "Matemática" };

const reviewItem: DayItem = {
  tipo: "REVIEW",
  dateKey: "2026-01-10",
  id: "rev-1",
  subject,
  subjectColor: "#3B82F6",
  reviewLevel: 1,
  status: "PENDING",
};

const projectionItem: DayItem = {
  tipo: "STUDY_PROJECTION",
  dateKey: "2026-01-10",
  subject,
  subjectColor: "#FF7518",
  priority: 2,
  order: 1,
  status: "PENDING",
};

const mockExamItem: DayItem = {
  tipo: "MOCK_EXAM",
  dateKey: "2026-01-10",
  id: "mock-1",
  status: "PENDING",
};

const completedMockExamItem: DayItem = {
  tipo: "COMPLETED_MOCK_EXAM",
  dateKey: "2026-01-10",
  id: "mock-2",
  status: "STUDIED",
};

const studySessionItem: DayItem = {
  tipo: "STUDY_SESSION",
  dateKey: "2026-01-10",
  id: "sess-1",
  subject,
  subjectColor: "#FF7518",
  status: "STUDIED",
  summary: {},
};

vi.mock("@/components/features/calendar/review-card", () => ({
  ReviewCard: ({ completed }: { completed: boolean }) => (
    <div data-testid="review-card" data-completed={String(completed)} />
  ),
}));

vi.mock("@/components/features/calendar/study-projection-card", () => ({
  StudyProjectionCard: ({
    item,
  }: {
    item: { subject: { name: string } };
  }) => <div data-testid="study-projection-card" data-materia={item.subject.name} />,
}));

vi.mock("@/components/features/calendar/mock-exam-card", () => ({
  MockExamCard: () => <div data-testid="mock-exam-card" />,
}));

vi.mock("@/components/features/calendar/completed-mock-exam-card", () => ({
  CompletedMockExamCard: () => <div data-testid="completed-mock-exam-card" />,
}));

vi.mock("@/components/features/calendar/study-session-card", () => ({
  StudySessionCard: () => <div data-testid="study-session-card" />,
}));

describe("DayEventCard", () => {
  it("dispatches review items to ReviewCard with completion flag", () => {
    render(
      <DayEventCard
        item={reviewItem}
        elapsedSeconds={0}
        onCommitElapsed={() => {}}
        completed={true}
        onToggleCompleted={() => {}}
        isCurrentDay={true}
      />,
    );
    expect(screen.getByTestId("review-card")).toHaveAttribute(
      "data-completed",
      "true",
    );
  });

  it("dispatches study projection items to StudyProjectionCard", () => {
    render(
      <DayEventCard
        item={projectionItem}
        elapsedSeconds={0}
        onCommitElapsed={() => {}}
        completed={false}
        onToggleCompleted={() => {}}
        isCurrentDay={true}
      />,
    );
    expect(screen.getByTestId("study-projection-card")).toHaveAttribute(
      "data-materia",
      "Matemática",
    );
  });

  it("dispatches mock exams to MockExamCard", () => {
    render(
      <DayEventCard
        item={mockExamItem}
        elapsedSeconds={0}
        onCommitElapsed={() => {}}
        completed={false}
        onToggleCompleted={() => {}}
        isCurrentDay={false}
      />,
    );
    expect(screen.getByTestId("mock-exam-card")).toBeInTheDocument();
  });

  it("dispatches completed mock exams to CompletedMockExamCard", () => {
    render(
      <DayEventCard
        item={completedMockExamItem}
        elapsedSeconds={0}
        onCommitElapsed={() => {}}
        completed={false}
        onToggleCompleted={() => {}}
        isCurrentDay={false}
      />,
    );
    expect(screen.getByTestId("completed-mock-exam-card")).toBeInTheDocument();
  });

  it("dispatches study sessions to StudySessionCard", () => {
    render(
      <DayEventCard
        item={studySessionItem}
        elapsedSeconds={0}
        onCommitElapsed={() => {}}
        completed={false}
        onToggleCompleted={() => {}}
        isCurrentDay={false}
      />,
    );
    expect(screen.getByTestId("study-session-card")).toBeInTheDocument();
  });
});
