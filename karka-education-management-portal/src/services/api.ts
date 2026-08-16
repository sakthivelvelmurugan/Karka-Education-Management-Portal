import {
  Role,
  User,
  Course,
  AttendanceRecord,
  Assignment,
  Submission,
  Exam,
  Grade,
  AIInsight,
  StudentMetrics,
  ClassSummaryReport,
  Announcement,
  AuditLog,
  SystemSettings,
  UploadedFile,
  StudentDashboardData
} from '../types';

const TOKEN_KEY = 'karka_jwt_token';
const LEGACY_TOKEN_KEY = 'eduportal_jwt_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY),
  set: (token: string) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
  }
};

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = tokenStorage.get();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.error || `HTTP error! status: ${response.status}`;
    throw new Error(errorMsg);
  }

  return data as T;
}

export const api = {
  // Auth & Profile
  login: async (credentials: { email: string; password: string }) => {
    return apiFetch<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },

  demoLogin: async (role: string) => {
    return apiFetch<{ token: string; user: User }>('/api/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ role })
    });
  },

  register: async (payload: { name: string; email: string; password: string; role: string; department?: string; institutionName?: string; accessCode?: string }) => {
    return apiFetch<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  getMe: async () => {
    return apiFetch<{ user: User }>('/api/auth/me');
  },

  updateProfile: async (payload: { name?: string; bio?: string; phone?: string; department?: string; avatar?: string }) => {
    return apiFetch<{ message: string; user: User }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  changePassword: async (payload: { currentPassword: string; newPassword: string }) => {
    return apiFetch<{ message: string }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  forgotPassword: async (email: string) => {
    return apiFetch<{ message: string; resetToken?: string; expiresIn?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },

  resetPassword: async (payload: { email: string; resetToken: string; newPassword: string }) => {
    return apiFetch<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // File Upload
  uploadFile: async (payload: { name: string; data: string; mimeType?: string }) => {
    return apiFetch<{ message: string; file: UploadedFile }>('/api/upload', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Courses
  getCourses: async (params?: { category?: string; search?: string; teacherId?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.teacherId) query.append('teacherId', params.teacherId);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return apiFetch<Course[]>(`/api/courses${queryString}`);
  },

  getCourseDetails: async (courseId: string) => {
    return apiFetch<Course & {
      teacher: any;
      enrolledStudents: any[];
      assignments: Assignment[];
      exams: Exam[];
    }>(`/api/courses/${courseId}`);
  },

  createCourse: async (courseData: Partial<Course>) => {
    return apiFetch<Course>('/api/courses', {
      method: 'POST',
      body: JSON.stringify(courseData)
    });
  },

  updateCourse: async (courseId: string, courseData: Partial<Course>) => {
    return apiFetch<{ message: string; course: Course }>(`/api/courses/${courseId}`, {
      method: 'PUT',
      body: JSON.stringify(courseData)
    });
  },

  deleteCourse: async (courseId: string) => {
    return apiFetch<{ message: string }>(`/api/courses/${courseId}`, {
      method: 'DELETE'
    });
  },

  enrollCourse: async (courseId: string) => {
    return apiFetch<{ message: string; enrollment: any }>(`/api/courses/${courseId}/enroll`, {
      method: 'POST'
    });
  },

  // Attendance
  getAttendance: async (params?: { courseId?: string; studentId?: string; date?: string }) => {
    const query = new URLSearchParams();
    if (params?.courseId) query.append('courseId', params.courseId);
    if (params?.studentId) query.append('studentId', params.studentId);
    if (params?.date) query.append('date', params.date);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return apiFetch<AttendanceRecord[]>(`/api/attendance${queryString}`);
  },

  markAttendance: async (payload: {
    courseId: string;
    date: string;
    records: Array<{ studentId: string; present: boolean; note?: string }>;
  }) => {
    return apiFetch<{ message: string; count: number }>('/api/attendance/mark', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Assignments & Submissions
  getAssignments: async (courseId?: string) => {
    const query = courseId ? `?courseId=${courseId}` : '';
    return apiFetch<Assignment[]>(`/api/assignments${query}`);
  },

  createAssignment: async (payload: Partial<Assignment>) => {
    return apiFetch<Assignment>('/api/assignments', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  updateAssignment: async (assignmentId: string, payload: Partial<Assignment>) => {
    return apiFetch<{ message: string; assignment: Assignment }>(`/api/assignments/${assignmentId}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  deleteAssignment: async (assignmentId: string) => {
    return apiFetch<{ message: string }>(`/api/assignments/${assignmentId}`, {
      method: 'DELETE'
    });
  },

  getSubmissions: async (params?: { assignmentId?: string; courseId?: string }) => {
    const query = new URLSearchParams();
    if (params?.assignmentId) query.append('assignmentId', params.assignmentId);
    if (params?.courseId) query.append('courseId', params.courseId);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return apiFetch<Submission[]>(`/api/submissions${queryString}`);
  },

  submitAssignment: async (payload: {
    assignmentId: string;
    content: string;
    link?: string;
    attachmentUrl?: string;
    attachmentName?: string;
  }) => {
    return apiFetch<{ message: string; submission: Submission }>('/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  gradeSubmission: async (submissionId: string, payload: { score: number; feedback?: string }) => {
    return apiFetch<{ message: string; submission: Submission }>(`/api/submissions/${submissionId}/grade`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Exams & Grades
  getExams: async (courseId?: string) => {
    const query = courseId ? `?courseId=${courseId}` : '';
    return apiFetch<Exam[]>(`/api/exams${query}`);
  },

  createExam: async (payload: Partial<Exam>) => {
    return apiFetch<Exam>('/api/exams', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  updateExam: async (examId: string, payload: Partial<Exam>) => {
    return apiFetch<Exam>(`/api/exams/${examId}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  deleteExam: async (examId: string) => {
    return apiFetch<{ message: string; id: string }>(`/api/exams/${examId}`, {
      method: 'DELETE'
    });
  },

  getGrades: async (params?: { studentId?: string; courseId?: string }) => {
    const query = new URLSearchParams();
    if (params?.studentId) query.append('studentId', params.studentId);
    if (params?.courseId) query.append('courseId', params.courseId);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return apiFetch<Grade[]>(`/api/grades${queryString}`);
  },

  recordGrade: async (payload: { examId: string; studentId: string; score: number; remarks?: string }) => {
    return apiFetch<{ message: string; grade: Grade }>('/api/grades', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  deleteGrade: async (gradeId: string) => {
    return apiFetch<{ message: string }>(`/api/grades/${gradeId}`, {
      method: 'DELETE'
    });
  },

  // AI Insights Engine
  analyzeStudent: async (studentId?: string) => {
    return apiFetch<{
      metrics: StudentMetrics;
      insight: AIInsight;
      thresholds: { attendance: number; score: number };
    }>('/api/ai/analyze-student', {
      method: 'POST',
      body: JSON.stringify({ studentId })
    });
  },

  getStudentDashboard: async (): Promise<StudentDashboardData> => {
    const [courses, assignments, submissions, attendance, grades, aiData, meRes] = await Promise.all([
      api.getCourses(),
      api.getAssignments(),
      api.getSubmissions(),
      api.getAttendance(),
      api.getGrades(),
      api.analyzeStudent(),
      api.getMe()
    ]);
    return {
      student: meRes.user,
      enrolledCourses: courses,
      assignments,
      submissions,
      attendanceRecords: attendance,
      grades,
      metrics: aiData.metrics,
      insight: aiData.insight
    };
  },

  // Reports
  getClassSummaryReport: async () => {
    return apiFetch<ClassSummaryReport>('/api/reports/class-summary');
  },

  // Admin
  getAdminOverview: async () => {
    return apiFetch<{
      totalUsers: number;
      studentCount: number;
      teacherCount: number;
      courseCount: number;
      assignmentCount: number;
      submissionCount: number;
      examCount: number;
      atRiskStudentsCount: number;
      announcementsCount: number;
      uploadedFilesCount: number;
      auditLogsCount: number;
      systemSettings: SystemSettings;
      recentUsers: User[];
    }>('/api/admin/overview');
  },

  getAdminUsers: async () => {
    return apiFetch<User[]>('/api/admin/users');
  },

  createAdminUser: async (payload: { name: string; email: string; role: Role; department?: string; password?: string; institutionName?: string; phone?: string; bio?: string }) => {
    return apiFetch<{ message: string; user: User }>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  updateAdminUser: async (userId: string, payload: Partial<User>) => {
    return apiFetch<{ message: string; user: User }>(`/api/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  toggleUserStatus: async (userId: string) => {
    return apiFetch<{ message: string; user: User }>(`/api/admin/users/${userId}/status`, {
      method: 'PATCH'
    });
  },

  adminResetUserPassword: async (userId: string, newPassword?: string) => {
    return apiFetch<{ message: string }>(`/api/admin/users/${userId}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword })
    });
  },

  deleteUser: async (userId: string) => {
    return apiFetch<{ message: string; user: { id: string; name: string } }>(`/api/admin/users/${userId}`, {
      method: 'DELETE'
    });
  },

  getAuditLogs: async (params?: { category?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return apiFetch<AuditLog[]>(`/api/admin/audit-logs${queryString}`);
  },

  getSystemSettings: async () => {
    return apiFetch<SystemSettings>('/api/admin/settings');
  },

  updateSystemSettings: async (settings: Partial<SystemSettings>) => {
    return apiFetch<{ message: string; settings: SystemSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    });
  },

  resetDatabase: async () => {
    return apiFetch<{ message: string }>('/api/admin/reset-database', {
      method: 'POST'
    });
  },

  // Announcements
  getAnnouncements: async () => {
    return apiFetch<Announcement[]>('/api/announcements');
  },

  // Teacher Student Roster (All 30 Tamil students directory with metrics)
  getTeacherStudentsRoster: async () => {
    return apiFetch<{
      totalStudents: number;
      students: Array<{
        id: string;
        name: string;
        email: string;
        avatar?: string;
        department: string;
        phone: string;
        bio: string;
        enrolledCoursesCount: number;
        enrolledCourses: string[];
        metrics: StudentMetrics;
      }>;
    }>('/api/teachers/students-roster');
  },

  // Subramani Campus Guide Mascot AI Chat
  chatWithSubramani: async (message: string, context?: { userName?: string; role?: string; currentView?: string }) => {
    return apiFetch<{
      reply: string;
      timestamp: string;
      mascot: string;
    }>('/api/ai/subramani-chat', {
      method: 'POST',
      body: JSON.stringify({ message, context })
    });
  }
};
