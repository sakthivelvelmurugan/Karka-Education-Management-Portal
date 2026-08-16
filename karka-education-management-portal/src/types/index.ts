export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  department?: string;
  institutionName?: string;
  institutionCode?: string;
  bio?: string;
  phone?: string;
  status?: UserStatus;
  isVerified?: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  category: 'AUTH' | 'ACADEMIC' | 'ADMIN' | 'SYSTEM' | 'SECURITY';
  actorId: string;
  actorName: string;
  actorRole: Role | 'SYSTEM';
  targetId?: string;
  targetName?: string;
  details: string;
  ip?: string;
  timestamp: string;
}

export interface SystemSettings {
  atRiskAttendanceThreshold: number; // default 75
  atRiskScoreThreshold: number; // default 50
  institutionName: string;
  institutionDomain: string;
  institutionCode: string;
  studentJoinCode: string;
  teacherJoinCode: string;
  allowPublicRegistration: boolean;
  maintenanceMode: boolean;
  lastBackupAt?: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface SyllabusItem {
  week: number;
  title: string;
  description: string;
  duration: string;
  lessons: string[];
}

export interface CourseSchedule {
  day: string;
  time: string;
  room: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  institutionName?: string;
  teacherId: string;
  teacherName: string;
  thumbnail: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  rating: number;
  totalReviews: number;
  featured?: boolean;
  syllabus: SyllabusItem[];
  schedule: CourseSchedule[];
  maxSeats: number;
  enrolledCount?: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  courseId: string;
  courseName?: string;
  courseCode?: string;
  date: string;
  present: boolean;
  note?: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  description: string;
  dueDate: string;
  maxScore: number;
  instructions?: string;
  createdAt: string;
  submission?: Submission | null;
  status?: 'PENDING' | 'SUBMITTED' | 'GRADED' | 'OVERDUE';
  submissionCount?: number;
  gradedCount?: number;
  totalEnrolled?: number;
}

export interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  courseId: string;
  studentId: string;
  studentName: string;
  content: string;
  link?: string;
  submittedAt: string;
  score?: number;
  feedback?: string;
  aiFeedback?: string;
  gradedAt?: string;
  gradedBy?: string;
}

export interface Exam {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  examDate: string;
  maxScore: number;
  weightPercent: number;
}

export interface Grade {
  id: string;
  examId: string;
  examTitle: string;
  courseId: string;
  courseName: string;
  studentId: string;
  studentName: string;
  score: number;
  maxScore: number;
  percentage: number;
  remarks?: string;
  gradedAt: string;
}

export interface AIInsight {
  id: string;
  studentId: string;
  studentName: string;
  courseId?: string;
  courseName?: string;
  riskScore: number; // 0 to 100
  isAtRisk: boolean;
  riskReasons: string[];
  weakSubjects: string[];
  strongSubjects: string[];
  attendancePercent: number;
  avgAssignmentScore: number;
  avgExamScore: number;
  overallGradePercent: number;
  recommendationText: string;
  actionableSteps: string[];
  generatedAt: string;
}

export interface StudentMetrics {
  studentId: string;
  studentName: string;
  courseBreakdown: Array<{
    courseId: string;
    courseName: string;
    courseCode: string;
    attendancePercent: number;
    avgAssignmentScore: number;
    avgExamScore: number;
    overallPercent: number;
    isAtRisk: boolean;
    riskReasons: string[];
  }>;
  aggregateAttendancePercent: number;
  aggregateAssignmentPercent: number;
  aggregateExamPercent: number;
  aggregateOverallPercent: number;
  weakSubjects: string[];
  strongSubjects: string[];
  isAtRisk: boolean;
  riskScore: number;
  riskReasons: string[];
}

export interface ClassSummaryReport {
  totalStudents: number;
  atRiskCount: number;
  onTrackCount: number;
  averageAttendance: number;
  averageGrade: number;
  students: StudentMetrics[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  category: string;
  institutionName?: string;
  isPinned: boolean;
}

export interface StudentDashboardData {
  student: User;
  enrolledCourses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  attendanceRecords: AttendanceRecord[];
  grades: Grade[];
  metrics: StudentMetrics;
  insight: AIInsight | null;
}

