export interface StudyTimePoint {
  day: string;
  minutes: number;
}


export interface DashboardData {
  subjects: any[];
  sessions: any[];
  topicProgress: any[];
  performanceData: any[];
  studyTimePerSubject: any[];
  dailyStudyData: any[];
  loading: boolean;
  error?: string;
}