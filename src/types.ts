export type StageLevel = 'beginner' | 'intermediate' | 'advanced';
export type TaskDifficulty = 'easy' | 'medium' | 'hard';
export type ResourceType = 'video' | 'article' | 'book' | 'interactive' | 'doc';
export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer';

export type NavigationTab =
  | 'dashboard'
  | 'roadmap'
  | 'revision'
  | 'quiz'
  | 'analytics'
  | 'calendar'
  | 'resources'
  | 'final'
  | 'certificate';

export interface Resource {
  title: string;
  type: ResourceType;
  url: string;
  description: string;
  durationOrPages?: string;
}

export type LearningResource = Resource;

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  estimatedMinutes?: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  difficulty: TaskDifficulty;
  completed: boolean;
  completedAt?: string;
  subTasks?: SubTask[];
  keyTakeaways: string[];
  resources: Resource[];
  detailedContent?: string;
  practicePrompt?: string;
  notes?: string;
}

export interface UserAccount {
  userId: string;
  email: string;
  password?: string;
  name: string;
  avatar: string;
  createdAt: string;
  dailyGoalMinutes?: number;
  role?: 'admin' | 'user';
  isAdmin?: boolean;
}

export interface DayPlan {
  dayNumber: number;
  dateStr: string;
  isRevisionDay: boolean;
  isCompleted: boolean;
  tasks: Task[];
  revisionNotes?: string;
}

export interface WeekPlan {
  weekNumber: number;
  title: string;
  focus: string;
  days: DayPlan[];
  weeklyQuizCompleted: boolean;
  weeklyQuizScore?: number;
  weeklyQuizPassed?: boolean;
}

export interface Stage {
  id: string;
  level: StageLevel;
  title: string;
  description: string;
  estimatedHours: number;
  milestone: string;
  weeks: WeekPlan[];
}

export interface Roadmap {
  id: string;
  topic: string;
  overview: string;
  targetLevel: string;
  estimatedWeeks: number;
  dailyMinutesTarget: number;
  stages: Stage[];
  createdAt: string;
  updatedAt?: string;
  lastStudiedAt?: string;
  isCompleted?: boolean;
  completedAt?: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  userAnswer?: string;
  isCorrect?: boolean;
}

export interface Quiz {
  id: string;
  topic: string;
  weekNumber: number;
  stageTitle: string;
  totalQuestions: number;
  questions: QuizQuestion[];
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  topic: string;
  weekNumber: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  completedAt: string;
  questions: QuizQuestion[];
}

export interface DailyStudyLog {
  date: string; // YYYY-MM-DD
  minutesSpent: number;
  tasksCompleted: number;
  quizzesCompleted: number;
}

export interface CertificateData {
  id: string;
  userFullName: string;
  courseTopic: string;
  completionDate: string;
  certificateId: string;
  totalHoursSpent: number;
  averageQuizScore: number;
  tasksCompleted: number;
  stagesUnlocked: string[];
  signatureName: string;
  signatureRole: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  totalMinutesLearned: number;
  theme: 'light' | 'dark' | 'system';
  dailyGoalMinutes: number;
  notificationsEnabled: boolean;
  role?: 'admin' | 'user';
  isAdmin?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  timestamp: string;
  relatedTask?: string;
}
