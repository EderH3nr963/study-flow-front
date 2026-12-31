import { describe, expect, it } from "vitest";
import {
  formatDayTitle,
  getEventAccent,
  getEventKey,
  getMonthGrid,
  groupProjectionByDate,
  isDayItemCompleted,
  isSameDay,
  isToday,
  sortDayItems,
  toDateKey,
} from "@/utils/calendar/calendar-utils";
import type {
  DayItem,
  DayStudyProjectionItem,
} from "@/types/calendar.types";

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

const studyProjection = (order: number): DayStudyProjectionItem => ({
  tipo: "STUDY_PROJECTION",
  dateKey: "2026-01-10",
  subject,
  subjectColor: "#FF7518",
  priority: 2,
  order,
  status: "PENDING",
});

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

describe("calendar-utils", () => {
  it("formats a local date as YYYY-MM-DD", () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("compares days ignoring the time of day", () => {
    expect(isSameDay(new Date(2026, 0, 5, 10), new Date(2026, 0, 5, 23))).toBe(true);
    expect(isSameDay(new Date(2026, 0, 5), new Date(2026, 0, 6))).toBe(false);
    expect(isToday(new Date())).toBe(true);
  });

  it("builds a 42-cell month grid starting on a Sunday", () => {
    const grid = getMonthGrid(2026, 0);

    expect(grid).toHaveLength(42);
    expect(grid[0].getDay()).toBe(0);
    expect(toDateKey(grid[0])).toBe("2025-12-28");
  });

  it("formats the day title in pt-BR", () => {
    expect(formatDayTitle(new Date(2026, 0, 5))).toBe(
      "Segunda-feira, 5 de janeiro",
    );
  });

  it("generates stable keys per day item type", () => {
    expect(getEventKey(reviewItem)).toBe("review:rev-1");
    expect(getEventKey(studyProjection(2))).toBe("study-proj:mat-1:2");
    expect(getEventKey(studySessionItem)).toBe("study-session:sess-1");
    expect(getEventKey(mockExamItem)).toBe("mock-exam:mock-1");
    expect(getEventKey(completedMockExamItem)).toBe("mock-exam:mock-2");
  });

  it("derives completion from server status and item type", () => {
    expect(isDayItemCompleted(reviewItem)).toBe(false);
    expect(
      isDayItemCompleted({ ...reviewItem, status: "STUDIED" }),
    ).toBe(true);
    expect(isDayItemCompleted(studyProjection(0))).toBe(false);
    expect(isDayItemCompleted(studySessionItem)).toBe(true);
    expect(isDayItemCompleted(completedMockExamItem)).toBe(true);
  });

  it("sorts projections by order before the remaining item types", () => {
    const sorted = sortDayItems([
      mockExamItem,
      studyProjection(2),
      reviewItem,
      studyProjection(0),
      studySessionItem,
    ]);

    expect(sorted.map((item) => item.tipo)).toEqual([
      "STUDY_PROJECTION",
      "STUDY_PROJECTION",
      "REVIEW",
      "STUDY_SESSION",
      "MOCK_EXAM",
    ]);
    expect(sorted[0]).toMatchObject({ tipo: "STUDY_PROJECTION", order: 0 });
    expect(sorted[1]).toMatchObject({ tipo: "STUDY_PROJECTION", order: 2 });
  });

  it("maps priority and item type to event accents", () => {
    expect(
      getEventAccent({
        ...studyProjection(0),
        priority: 3,
      }).priorityLabel,
    ).toBe("Alta");
    expect(
      getEventAccent({
        ...studyProjection(0),
        priority: 1,
      }).priorityLabel,
    ).toBe("Baixa");
    expect(getEventAccent(studyProjection(0)).priorityLabel).toBe("Normal");
    expect(getEventAccent(reviewItem).priorityLabel).toBe("Revisão");
    expect(getEventAccent(mockExamItem).priorityLabel).toBe("Simulado");
  });

  it("applies a custom valid hex color to the accent", () => {
    const accent = getEventAccent({ ...reviewItem, subjectColor: "#123456" });

    expect(accent.stripeStyle).toEqual({ backgroundColor: "#123456" });
    expect(accent.dotStyle).toEqual({ backgroundColor: "#123456" });
  });

  it("groups projection DTOs by date into sorted day items", () => {
    const grouped = groupProjectionByDate({
      studyProjections: [
        {
          date: "2026-01-10",
          subject,
          subjectColor: "#FF7518",
          priority: 2,
          order: 1,
        },
        {
          date: "2026-01-10",
          subject,
          subjectColor: "#FF7518",
          priority: 2,
          order: 0,
        },
      ],
      reviews: [
        {
          id: "rev-1",
          date: "2026-01-10",
          reviewLevel: 1,
          status: "COMPLETED",
          subject,
          topic: { id: "top-1", name: "Frações" },
          execution: {
            totalQuestions: 10,
            correctQuestions: 8,
            actualDuration: 300,
          },
        },
      ],
      studySessions: {
        "2026-01-11": [
          {
            id: "sess-1",
            subjectId: "mat-1",
            subjectName: "Matemática",
            subjectColor: "#FF7518",
            totalQuestions: 5,
            correctQuestions: 4,
            actualDuration: 600,
          },
        ],
      },
      mockExams: [{ id: "mock-1", date: "2026-01-12", status: "PENDING" }],
      completedMockExams: [
        { id: "mock-2", date: "2026-01-13", status: "COMPLETED" },
      ],
    });

    expect(grouped["2026-01-10"]).toHaveLength(3);
    expect(grouped["2026-01-10"][0]).toMatchObject({
      tipo: "STUDY_PROJECTION",
      order: 0,
    });
    expect(grouped["2026-01-10"][1]).toMatchObject({
      tipo: "STUDY_PROJECTION",
      order: 1,
    });
    expect(grouped["2026-01-10"][2]).toMatchObject({
      tipo: "REVIEW",
      status: "STUDIED",
      summary: {
        questionsResolved: 10,
        correctAnswers: 8,
        studyTime: 300,
      },
    });
    expect(grouped["2026-01-11"][0]).toMatchObject({
      tipo: "STUDY_SESSION",
      summary: {
        questionsResolved: 5,
        correctAnswers: 4,
        studyTime: 600,
      },
    });
    expect(grouped["2026-01-12"][0].tipo).toBe("MOCK_EXAM");
    expect(grouped["2026-01-13"][0].tipo).toBe("COMPLETED_MOCK_EXAM");
  });
});