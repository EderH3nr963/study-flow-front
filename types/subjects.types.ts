import type { SubjectResponse, TopicResponse } from "@/services/types/api";

export interface SubjectWithTopics extends SubjectResponse {
  topics: TopicResponse[];
  topicsError?: boolean;
}

export type DropIndicator = "before" | "after" | null;

export type ContextMenuTarget =
  | {
      type: "subject";
      id: string;
      name: string;
      description?: string;
    }
  | {
      type: "topic";
      id: string;
      name: string;
      description?: string;
      subjectId: string;
    };
