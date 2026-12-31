import type {
  SubjectRefDTO,
  ProjectionSummary,
  TopicRefDTO,
} from "@/services/types/api";

export interface DayProgress {
  studiedTopicIds: string[];
  elapsedByEvent: Record<string, number>;
  completedEvents: string[];
  dayCompleted: boolean;
}

export type CalendarProgressMap = Record<string, DayProgress>;

export const EMPTY_DAY_PROGRESS: DayProgress = {
  studiedTopicIds: [],
  elapsedByEvent: {},
  completedEvents: [],
  dayCompleted: false,
};

export interface DayReviewItem {
  tipo: "REVIEW";
  dateKey: string;
  id: string;
  subject: SubjectRefDTO;
  subjectColor: string;
  reviewLevel: number;
  status: "PENDING" | "STUDIED";
  topic?: TopicRefDTO;
  studiedTopic?: TopicRefDTO;
  scheduledDate?: string;
  completedAt?: string;
  summary?: ProjectionSummary;
  performance?: string;
}

export interface DayStudyProjectionItem {
  tipo: "STUDY_PROJECTION";
  dateKey: string;
  subject: SubjectRefDTO;
  subjectColor: string;
  priority: number;
  order: number;
  nextTopic?: TopicRefDTO;
  status: "PENDING";
}

export interface DayMockExamItem {
  tipo: "MOCK_EXAM";
  dateKey: string;
  id: string;
  status: "PENDING" | "STUDIED";
  board?: string;
  startTime?: string;
  endTime?: string;
  summary?: ProjectionSummary;
}

export interface DayCompletedMockExamItem {
  tipo: "COMPLETED_MOCK_EXAM";
  dateKey: string;
  id: string;
  status: "STUDIED";
  board?: string;
  startTime?: string;
  endTime?: string;
  summary?: ProjectionSummary;
}

export interface DayStudySessionItem {
  tipo: "STUDY_SESSION";
  dateKey: string;
  id: string;
  subject: SubjectRefDTO;
  subjectColor: string;
  topic?: TopicRefDTO;
  startedAt?: string;
  finishedAt?: string;
  status: "STUDIED";
  summary: ProjectionSummary;
}

export type DayItem =
  | DayReviewItem
  | DayStudyProjectionItem
  | DayMockExamItem
  | DayCompletedMockExamItem
  | DayStudySessionItem;

export type CalendarProjectionMap = Record<string, DayItem[]>;
