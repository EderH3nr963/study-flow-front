export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export type ReviewPerformance =
  | "VERY_EASY"
  | "EASY"
  | "MEDIUM"
  | "HARD"
  | "FORGOT";

export interface UserInfo {
  id?: string;
  email?: string;
  name?: string;
}

export interface UserProfile extends UserInfo {
  active?: boolean;
  twoFactorEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
}

export interface VerifyRegistrationRequest {
  email: string;
  code: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TwoFactorRequest {
  email: string;
  code: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AuthResponse {
  tokenType?: string;
  expiresIn?: number;
  userInfo?: UserInfo;
  twoFactorRequired?: boolean;
}

export interface AuthSession {
  id: string;
  location?: string | null;
  loginAt?: string | null;
  deviceType?: string | null;
  userAgent?: string | null;
  expiresAt?: string;
  createdAt?: string;
  current?: boolean;
}

export interface SubjectRequest {
  name: string;
  description?: string;
  estimatedDuration?: number;
  color?: string;
}

export interface SubjectResponse {
  id?: string;
  name?: string;
  description?: string;
  priority?: number;
  active?: boolean;
  estimatedDuration?: number;
  topics?: TopicResponse[];
  color?: string;
}

export interface TopicRequest {
  name: string;
  description?: string;
  subjectId?: string;
  priority?: number;
}

export interface TopicResponse {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  subjectId?: string;
  name?: string;
  description?: string;
  order?: number;
  priority?: number;
  active?: boolean;
}

export interface MoveTopicRequest {
  targetPosition?: number;
}

export interface MoveTopicResult {
  moved?: TopicResponse;
  sourceScope?: TopicResponse[];
  targetScope?: TopicResponse[];
}

export interface SubjectPriorityItem {
  id?: string;
  priority?: number;
}

export interface StudyConfigRequest {
  weeklyMockEnabled?: boolean;
  subjectsPerDay: number;
  reviewsPerDay?: number;
  availableWeekDays?: DayOfWeek[];
  weeklySimulationDay?: DayOfWeek;
  subjectPriorities?: SubjectPriorityItem[];
}

export interface SubjectSummary {
  id?: string;
  name?: string;
  priority?: number;
  color?: string;
  topics?: TopicResponse[];
}

export interface StudyConfigResponse {
  subjectsPerDay?: number;
  reviewsPerDay?: number;
  availableWeekDays?: DayOfWeek[];
  weeklyMockEnabled?: boolean;
  weeklySimulationDay?: DayOfWeek;
  subjects?: SubjectSummary[];
}

export interface ExecutionSummaryDTO {
  sessionId?: string;
  startedAt?: string;
  finishedAt?: string;
  actualDuration?: number;
  plannedDuration?: number;
  totalQuestions?: number;
  correctQuestions?: number;
  incorrectQuestions?: number;
  notes?: string;
}

export interface MockExamCalendarDTO {
  id?: string;
  date?: string;
  examDate?: string;
  board?: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  execution?: ExecutionSummaryDTO;
}

export interface ReviewCalendarDTO {
  id?: string;
  date?: string;
  scheduledDate?: string;
  reviewLevel?: number;
  status?: string;
  performance?: string;
  completedAt?: string;
  subject?: SubjectRefDTO;
  subjectColor?: string;
  topic?: TopicRefDTO;
  execution?: ExecutionSummaryDTO;
}

export interface StudyProjectionDTO {
  date?: string;
  subject?: SubjectRefDTO;
  subjectColor?: string;
  priority?: number;
  nextTopic?: TopicRefDTO;
  order?: number;
}

export interface CalendarProjectionResponseDTO {
  studyProjections?: StudyProjectionDTO[];
  reviews?: ReviewCalendarDTO[];
  mockExams?: MockExamCalendarDTO[];
  completedMockExams?: MockExamCalendarDTO[];
  studySessions?: Record<string, StudySessionResponse[]>;
}

export interface ProjectionSummary {
  questionsResolved?: number;
  studyTime?: number;
  correctAnswers?: number;
}

export interface ErrorResponse {
  error?: string;
  errors?: Record<string, string[]>;
  message?: string;
  path?: string;
  status?: number;
  timestamp?: string;
}

export interface SubjectRefDTO {
  id: string;
  name: string;
}

export interface TopicRefDTO {
  id: string;
  name: string;
}

export type SessionType = "STUDY" | "REVIEW" | "MOCK_EXAM";

export interface ReviewCompletionRequestDTO {
  performance?: ReviewPerformance;
  totalQuestions?: number;
  correctQuestions?: number;
  incorrectQuestions?: number;
  startedAt?: string;
  finishedAt?: string;
  actualDuration?: number;
  plannedDuration?: number;
  notes?: string;
}

export interface StudySessionRequest {
  subjectId: string;
  topicId: string;
  startedAt: string;
  finishedAt: string;
  actualDuration?: number;
  plannedDuration?: number;
  totalQuestions?: number;
  correctQuestions?: number;
  incorrectQuestions?: number;
  notes?: string;
  sessionType?: SessionType;
}

export interface StudySessionResponse {
  id?: string;
  subjectId?: string;
  subjectName?: string;
  subjectColor?: string;
  topicId?: string;
  topicName?: string;
  startedAt?: string;
  finishedAt?: string;
  actualDuration?: number;
  plannedDuration?: number;
  totalQuestions?: number;
  correctQuestions?: number;
  incorrectQuestions?: number;
  notes?: string;
  sessionType?: SessionType;
  createdAt?: string;
}
