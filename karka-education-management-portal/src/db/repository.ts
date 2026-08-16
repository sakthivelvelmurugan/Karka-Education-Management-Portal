import { getDatabaseClient } from './db.js';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
  avatar: string;
  department?: string;
  institutionName?: string;
  institutionCode?: string;
  bio?: string;
  phone?: string;
  status: 'ACTIVE' | 'SUSPENDED';
  isVerified: boolean;
  resetToken?: string;
  resetTokenExpiry?: number;
  createdAt: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  institutionName?: string;
  institutionCode?: string;
  teacherId: string;
  teacherName: string;
  thumbnail: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  rating: number;
  totalReviews: number;
  featured?: boolean;
  maxSeats: number;
  syllabus: any[];
  schedule: any[];
}

export interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  enrolledAt: string;
  status: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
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
  attachmentUrl?: string;
  attachmentName?: string;
  createdAt: string;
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
  attachmentUrl?: string;
  attachmentName?: string;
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
  riskScore: number;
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

export interface AuditLog {
  id: string;
  action: string;
  category: 'AUTH' | 'ACADEMIC' | 'ADMIN' | 'SYSTEM' | 'SECURITY';
  actorId: string;
  actorName: string;
  actorRole: 'STUDENT' | 'TEACHER' | 'ADMIN' | 'SYSTEM';
  targetId?: string;
  targetName?: string;
  details: string;
  ip?: string;
  timestamp: string;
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

export interface SystemSettings {
  atRiskAttendanceThreshold: number;
  atRiskScoreThreshold: number;
  institutionName: string;
  institutionDomain: string;
  institutionCode: string;
  studentJoinCode: string;
  teacherJoinCode: string;
  allowPublicRegistration: boolean;
  maintenanceMode: boolean;
  lastBackupAt?: string;
}

// ----------------------------------------------------
// USERS REPOSITORY
// ----------------------------------------------------
export const UserRepository = {
  async getAll(): Promise<User[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "User" ORDER BY "createdAt" ASC');
    return res.rows.map(mapUserRow);
  },

  async getById(id: string): Promise<User | null> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "User" WHERE "id" = $1', [id]);
    return res.rows.length > 0 ? mapUserRow(res.rows[0]) : null;
  },

  async getByEmail(email: string): Promise<User | null> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "User" WHERE LOWER("email") = LOWER($1)', [email]);
    return res.rows.length > 0 ? mapUserRow(res.rows[0]) : null;
  },

  async create(user: User): Promise<User> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "User" ("id", "name", "email", "passwordHash", "role", "avatar", "department", "institutionName", "institutionCode", "bio", "phone", "status", "isVerified", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14::timestamp, CURRENT_TIMESTAMP)
    `, [
      user.id,
      user.name,
      user.email,
      user.passwordHash,
      user.role,
      user.avatar,
      user.department || null,
      user.institutionName || 'கற்க (Karka) Institute of Technology',
      user.institutionCode || 'KARKA-2026',
      user.bio || null,
      user.phone || null,
      user.status,
      user.isVerified,
      user.createdAt || new Date().toISOString()
    ]);
    return user;
  },

  async update(id: string, updates: Partial<User>): Promise<User | null> {
    const db = await getDatabaseClient();
    const current = await this.getById(id);
    if (!current) return null;

    const merged: User = { ...current, ...updates };
    await db.query(`
      UPDATE "User" SET
        "name" = $1,
        "email" = $2,
        "passwordHash" = $3,
        "role" = $4,
        "avatar" = $5,
        "department" = $6,
        "institutionName" = $7,
        "institutionCode" = $8,
        "bio" = $9,
        "phone" = $10,
        "status" = $11,
        "isVerified" = $12,
        "resetToken" = $13,
        "resetTokenExpiry" = $14,
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = $15
    `, [
      merged.name,
      merged.email,
      merged.passwordHash,
      merged.role,
      merged.avatar,
      merged.department || null,
      merged.institutionName || 'கற்க (Karka) Institute of Technology',
      merged.institutionCode || 'KARKA-2026',
      merged.bio || null,
      merged.phone || null,
      merged.status,
      merged.isVerified,
      merged.resetToken || null,
      merged.resetTokenExpiry || null,
      id
    ]);
    return merged;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "User" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapUserRow(row: any): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role,
    avatar: row.avatar,
    department: row.department || undefined,
    institutionName: row.institutionName || 'கற்க (Karka) Institute of Technology',
    institutionCode: row.institutionCode || 'KARKA-2026',
    bio: row.bio || undefined,
    phone: row.phone || undefined,
    status: row.status,
    isVerified: row.isVerified,
    resetToken: row.resetToken || undefined,
    resetTokenExpiry: row.resetTokenExpiry ? Number(row.resetTokenExpiry) : undefined,
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date(row.createdAt).toISOString()
  };
}

// ----------------------------------------------------
// COURSES REPOSITORY
// ----------------------------------------------------
export const CourseRepository = {
  async getAll(): Promise<Course[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Course" ORDER BY "createdAt" ASC');
    return res.rows.map(mapCourseRow);
  },

  async getById(id: string): Promise<Course | null> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Course" WHERE "id" = $1', [id]);
    return res.rows.length > 0 ? mapCourseRow(res.rows[0]) : null;
  },

  async getByCode(code: string): Promise<Course | null> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Course" WHERE LOWER("code") = LOWER($1)', [code]);
    return res.rows.length > 0 ? mapCourseRow(res.rows[0]) : null;
  },

  async create(course: Course): Promise<Course> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "Course" ("id", "code", "name", "description", "category", "institutionName", "institutionCode", "teacherId", "teacherName", "thumbnail", "level", "duration", "rating", "totalReviews", "featured", "maxSeats", "syllabus", "schedule", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17::jsonb, $18::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `, [
      course.id,
      course.code,
      course.name,
      course.description,
      course.category,
      course.institutionName || 'கற்க (Karka) Institute of Technology',
      course.institutionCode || 'KARKA-2026',
      course.teacherId,
      course.teacherName,
      course.thumbnail,
      course.level,
      course.duration,
      course.rating,
      course.totalReviews,
      Boolean(course.featured),
      course.maxSeats,
      JSON.stringify(course.syllabus || []),
      JSON.stringify(course.schedule || [])
    ]);
    return course;
  },

  async update(id: string, updates: Partial<Course>): Promise<Course | null> {
    const db = await getDatabaseClient();
    const current = await this.getById(id);
    if (!current) return null;

    const merged: Course = { ...current, ...updates };
    await db.query(`
      UPDATE "Course" SET
        "code" = $1,
        "name" = $2,
        "description" = $3,
        "category" = $4,
        "institutionName" = $5,
        "institutionCode" = $6,
        "teacherId" = $7,
        "teacherName" = $8,
        "thumbnail" = $9,
        "level" = $10,
        "duration" = $11,
        "rating" = $12,
        "totalReviews" = $13,
        "featured" = $14,
        "maxSeats" = $15,
        "syllabus" = $16::jsonb,
        "schedule" = $17::jsonb,
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = $18
    `, [
      merged.code,
      merged.name,
      merged.description,
      merged.category,
      merged.institutionName || 'கற்க (Karka) Institute of Technology',
      merged.institutionCode || 'KARKA-2026',
      merged.teacherId,
      merged.teacherName,
      merged.thumbnail,
      merged.level,
      merged.duration,
      merged.rating,
      merged.totalReviews,
      Boolean(merged.featured),
      merged.maxSeats,
      JSON.stringify(merged.syllabus || []),
      JSON.stringify(merged.schedule || []),
      id
    ]);
    return merged;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "Course" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapCourseRow(row: any): Course {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    category: row.category,
    institutionName: row.institutionName || 'கற்க (Karka) Institute of Technology',
    institutionCode: row.institutionCode || 'KARKA-2026',
    teacherId: row.teacherId,
    teacherName: row.teacherName,
    thumbnail: row.thumbnail,
    level: row.level,
    duration: row.duration,
    rating: parseFloat(row.rating),
    totalReviews: parseInt(row.totalReviews, 10),
    featured: Boolean(row.featured),
    maxSeats: parseInt(row.maxSeats, 10),
    syllabus: typeof row.syllabus === 'string' ? JSON.parse(row.syllabus) : (row.syllabus || []),
    schedule: typeof row.schedule === 'string' ? JSON.parse(row.schedule) : (row.schedule || [])
  };
}

// ----------------------------------------------------
// ENROLLMENTS REPOSITORY
// ----------------------------------------------------
export const EnrollmentRepository = {
  async getAll(): Promise<Enrollment[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Enrollment" ORDER BY "enrolledAt" ASC');
    return res.rows.map(mapEnrollmentRow);
  },

  async getByStudent(studentId: string): Promise<Enrollment[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Enrollment" WHERE "studentId" = $1', [studentId]);
    return res.rows.map(mapEnrollmentRow);
  },

  async create(enrollment: Enrollment): Promise<Enrollment> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "Enrollment" ("id", "studentId", "studentName", "courseId", "enrolledAt", "status")
      VALUES ($1, $2, $3, $4, $5::timestamp, $6)
      ON CONFLICT ("studentId", "courseId") DO NOTHING
    `, [enrollment.id, enrollment.studentId, enrollment.studentName, enrollment.courseId, enrollment.enrolledAt || new Date().toISOString(), enrollment.status]);
    return enrollment;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "Enrollment" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapEnrollmentRow(row: any): Enrollment {
  return {
    id: row.id,
    studentId: row.studentId,
    studentName: row.studentName,
    courseId: row.courseId,
    enrolledAt: typeof row.enrolledAt === 'string' ? row.enrolledAt : new Date(row.enrolledAt).toISOString(),
    status: row.status
  };
}

// ----------------------------------------------------
// ATTENDANCE REPOSITORY
// ----------------------------------------------------
export const AttendanceRepository = {
  async getAll(): Promise<AttendanceRecord[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "AttendanceRecord" ORDER BY "date" DESC');
    return res.rows.map(mapAttendanceRow);
  },

  async upsert(record: AttendanceRecord): Promise<AttendanceRecord> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "AttendanceRecord" ("id", "studentId", "courseId", "date", "present", "note", "createdAt")
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
      ON CONFLICT ("studentId", "courseId", "date") DO UPDATE SET
        "present" = EXCLUDED."present",
        "note" = EXCLUDED."note"
    `, [record.id, record.studentId, record.courseId, record.date, record.present, record.note || null]);
    return record;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "AttendanceRecord" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapAttendanceRow(row: any): AttendanceRecord {
  return {
    id: row.id,
    studentId: row.studentId,
    courseId: row.courseId,
    date: row.date,
    present: Boolean(row.present),
    note: row.note || undefined
  };
}

// ----------------------------------------------------
// ASSIGNMENTS REPOSITORY
// ----------------------------------------------------
export const AssignmentRepository = {
  async getAll(): Promise<Assignment[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Assignment" ORDER BY "dueDate" ASC');
    return res.rows.map(mapAssignmentRow);
  },

  async getById(id: string): Promise<Assignment | null> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Assignment" WHERE "id" = $1', [id]);
    return res.rows.length > 0 ? mapAssignmentRow(res.rows[0]) : null;
  },

  async create(assignment: Assignment): Promise<Assignment> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "Assignment" ("id", "courseId", "courseName", "title", "description", "dueDate", "maxScore", "instructions", "attachmentUrl", "attachmentName", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6::timestamp, $7, $8, $9, $10, $11::timestamp, CURRENT_TIMESTAMP)
    `, [
      assignment.id,
      assignment.courseId,
      assignment.courseName,
      assignment.title,
      assignment.description,
      assignment.dueDate,
      assignment.maxScore,
      assignment.instructions || null,
      assignment.attachmentUrl || null,
      assignment.attachmentName || null,
      assignment.createdAt || new Date().toISOString()
    ]);
    return assignment;
  },

  async update(id: string, updates: Partial<Assignment>): Promise<Assignment | null> {
    const db = await getDatabaseClient();
    const current = await this.getById(id);
    if (!current) return null;

    const merged: Assignment = { ...current, ...updates };
    await db.query(`
      UPDATE "Assignment" SET
        "title" = $1,
        "description" = $2,
        "dueDate" = $3::timestamp,
        "maxScore" = $4,
        "instructions" = $5,
        "attachmentUrl" = $6,
        "attachmentName" = $7,
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = $8
    `, [
      merged.title,
      merged.description,
      merged.dueDate,
      merged.maxScore,
      merged.instructions || null,
      merged.attachmentUrl || null,
      merged.attachmentName || null,
      id
    ]);
    return merged;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "Assignment" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapAssignmentRow(row: any): Assignment {
  return {
    id: row.id,
    courseId: row.courseId,
    courseName: row.courseName,
    title: row.title,
    description: row.description,
    dueDate: typeof row.dueDate === 'string' ? row.dueDate : new Date(row.dueDate).toISOString(),
    maxScore: parseInt(row.maxScore, 10),
    instructions: row.instructions || undefined,
    attachmentUrl: row.attachmentUrl || undefined,
    attachmentName: row.attachmentName || undefined,
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date(row.createdAt).toISOString()
  };
}

// ----------------------------------------------------
// SUBMISSIONS REPOSITORY
// ----------------------------------------------------
export const SubmissionRepository = {
  async getAll(): Promise<Submission[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Submission" ORDER BY "submittedAt" DESC');
    return res.rows.map(mapSubmissionRow);
  },

  async getById(id: string): Promise<Submission | null> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Submission" WHERE "id" = $1', [id]);
    return res.rows.length > 0 ? mapSubmissionRow(res.rows[0]) : null;
  },

  async upsert(submission: Submission): Promise<Submission> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "Submission" ("id", "assignmentId", "assignmentTitle", "courseId", "studentId", "studentName", "content", "link", "attachmentUrl", "attachmentName", "submittedAt", "score", "feedback", "aiFeedback", "gradedAt", "gradedBy")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::timestamp, $12, $13, $14, $15::timestamp, $16)
      ON CONFLICT ("assignmentId", "studentId") DO UPDATE SET
        "content" = EXCLUDED."content",
        "link" = EXCLUDED."link",
        "attachmentUrl" = EXCLUDED."attachmentUrl",
        "attachmentName" = EXCLUDED."attachmentName",
        "score" = EXCLUDED."score",
        "feedback" = EXCLUDED."feedback",
        "aiFeedback" = EXCLUDED."aiFeedback",
        "gradedAt" = EXCLUDED."gradedAt",
        "gradedBy" = EXCLUDED."gradedBy"
    `, [
      submission.id,
      submission.assignmentId,
      submission.assignmentTitle,
      submission.courseId,
      submission.studentId,
      submission.studentName,
      submission.content,
      submission.link || null,
      submission.attachmentUrl || null,
      submission.attachmentName || null,
      submission.submittedAt || new Date().toISOString(),
      submission.score ?? null,
      submission.feedback || null,
      submission.aiFeedback || null,
      submission.gradedAt ? submission.gradedAt : null,
      submission.gradedBy || null
    ]);
    return submission;
  }
};

function mapSubmissionRow(row: any): Submission {
  return {
    id: row.id,
    assignmentId: row.assignmentId,
    assignmentTitle: row.assignmentTitle,
    courseId: row.courseId,
    studentId: row.studentId,
    studentName: row.studentName,
    content: row.content,
    link: row.link || undefined,
    attachmentUrl: row.attachmentUrl || undefined,
    attachmentName: row.attachmentName || undefined,
    submittedAt: typeof row.submittedAt === 'string' ? row.submittedAt : new Date(row.submittedAt).toISOString(),
    score: row.score !== null ? parseFloat(row.score) : undefined,
    feedback: row.feedback || undefined,
    aiFeedback: row.aiFeedback || undefined,
    gradedAt: row.gradedAt ? (typeof row.gradedAt === 'string' ? row.gradedAt : new Date(row.gradedAt).toISOString()) : undefined,
    gradedBy: row.gradedBy || undefined
  };
}

// ----------------------------------------------------
// EXAMS REPOSITORY
// ----------------------------------------------------
export const ExamRepository = {
  async getAll(): Promise<Exam[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Exam" ORDER BY "examDate" ASC');
    return res.rows.map(mapExamRow);
  },

  async getById(id: string): Promise<Exam | null> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Exam" WHERE "id" = $1', [id]);
    return res.rows.length > 0 ? mapExamRow(res.rows[0]) : null;
  },

  async create(exam: Exam): Promise<Exam> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "Exam" ("id", "courseId", "courseName", "title", "examDate", "maxScore", "weightPercent", "createdAt")
      VALUES ($1, $2, $3, $4, $5::timestamp, $6, $7, CURRENT_TIMESTAMP)
    `, [exam.id, exam.courseId, exam.courseName, exam.title, exam.examDate, exam.maxScore, exam.weightPercent]);
    return exam;
  },

  async update(id: string, updates: Partial<Exam>): Promise<Exam | null> {
    const db = await getDatabaseClient();
    const current = await this.getById(id);
    if (!current) return null;

    const merged: Exam = { ...current, ...updates };
    await db.query(`
      UPDATE "Exam" SET
        "title" = $1,
        "examDate" = $2::timestamp,
        "maxScore" = $3,
        "weightPercent" = $4
      WHERE "id" = $5
    `, [merged.title, merged.examDate, merged.maxScore, merged.weightPercent, id]);
    return merged;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "Exam" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapExamRow(row: any): Exam {
  return {
    id: row.id,
    courseId: row.courseId,
    courseName: row.courseName,
    title: row.title,
    examDate: typeof row.examDate === 'string' ? row.examDate : new Date(row.examDate).toISOString(),
    maxScore: parseInt(row.maxScore, 10),
    weightPercent: parseInt(row.weightPercent, 10)
  };
}

// ----------------------------------------------------
// GRADES REPOSITORY
// ----------------------------------------------------
export const GradeRepository = {
  async getAll(): Promise<Grade[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Grade" ORDER BY "gradedAt" DESC');
    return res.rows.map(mapGradeRow);
  },

  async upsert(grade: Grade): Promise<Grade> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "Grade" ("id", "examId", "examTitle", "courseId", "courseName", "studentId", "studentName", "score", "maxScore", "percentage", "remarks", "gradedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::timestamp)
      ON CONFLICT ("examId", "studentId") DO UPDATE SET
        "score" = EXCLUDED."score",
        "percentage" = EXCLUDED."percentage",
        "remarks" = EXCLUDED."remarks",
        "gradedAt" = EXCLUDED."gradedAt"
    `, [grade.id, grade.examId, grade.examTitle, grade.courseId, grade.courseName, grade.studentId, grade.studentName, grade.score, grade.maxScore, grade.percentage, grade.remarks || null, grade.gradedAt || new Date().toISOString()]);
    return grade;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "Grade" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapGradeRow(row: any): Grade {
  return {
    id: row.id,
    examId: row.examId,
    examTitle: row.examTitle,
    courseId: row.courseId,
    courseName: row.courseName,
    studentId: row.studentId,
    studentName: row.studentName,
    score: parseFloat(row.score),
    maxScore: parseFloat(row.maxScore),
    percentage: parseFloat(row.percentage),
    remarks: row.remarks || undefined,
    gradedAt: typeof row.gradedAt === 'string' ? row.gradedAt : new Date(row.gradedAt).toISOString()
  };
}

// ----------------------------------------------------
// AI INSIGHTS REPOSITORY
// ----------------------------------------------------
export const AIInsightRepository = {
  async getAll(): Promise<AIInsight[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "AIInsight" ORDER BY "generatedAt" DESC');
    return res.rows.map(mapAIInsightRow);
  },

  async upsert(insight: AIInsight): Promise<AIInsight> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "AIInsight" ("id", "studentId", "studentName", "courseId", "courseName", "riskScore", "isAtRisk", "riskReasons", "weakSubjects", "strongSubjects", "attendancePercent", "avgAssignmentScore", "avgExamScore", "overallGradePercent", "recommendationText", "actionableSteps", "generatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10::jsonb, $11, $12, $13, $14, $15, $16::jsonb, $17::timestamp)
      ON CONFLICT ("id") DO UPDATE SET
        "riskScore" = EXCLUDED."riskScore",
        "isAtRisk" = EXCLUDED."isAtRisk",
        "riskReasons" = EXCLUDED."riskReasons",
        "weakSubjects" = EXCLUDED."weakSubjects",
        "strongSubjects" = EXCLUDED."strongSubjects",
        "attendancePercent" = EXCLUDED."attendancePercent",
        "avgAssignmentScore" = EXCLUDED."avgAssignmentScore",
        "avgExamScore" = EXCLUDED."avgExamScore",
        "overallGradePercent" = EXCLUDED."overallGradePercent",
        "recommendationText" = EXCLUDED."recommendationText",
        "actionableSteps" = EXCLUDED."actionableSteps",
        "generatedAt" = EXCLUDED."generatedAt"
    `, [
      insight.id,
      insight.studentId,
      insight.studentName,
      insight.courseId || null,
      insight.courseName || null,
      insight.riskScore,
      insight.isAtRisk,
      JSON.stringify(insight.riskReasons || []),
      JSON.stringify(insight.weakSubjects || []),
      JSON.stringify(insight.strongSubjects || []),
      insight.attendancePercent,
      insight.avgAssignmentScore,
      insight.avgExamScore,
      insight.overallGradePercent,
      insight.recommendationText,
      JSON.stringify(insight.actionableSteps || []),
      insight.generatedAt || new Date().toISOString()
    ]);
    return insight;
  }
};

function mapAIInsightRow(row: any): AIInsight {
  return {
    id: row.id,
    studentId: row.studentId,
    studentName: row.studentName,
    courseId: row.courseId || undefined,
    courseName: row.courseName || undefined,
    riskScore: parseInt(row.riskScore, 10),
    isAtRisk: Boolean(row.isAtRisk),
    riskReasons: typeof row.riskReasons === 'string' ? JSON.parse(row.riskReasons) : (row.riskReasons || []),
    weakSubjects: typeof row.weakSubjects === 'string' ? JSON.parse(row.weakSubjects) : (row.weakSubjects || []),
    strongSubjects: typeof row.strongSubjects === 'string' ? JSON.parse(row.strongSubjects) : (row.strongSubjects || []),
    attendancePercent: parseFloat(row.attendancePercent),
    avgAssignmentScore: parseFloat(row.avgAssignmentScore),
    avgExamScore: parseFloat(row.avgExamScore),
    overallGradePercent: parseFloat(row.overallGradePercent),
    recommendationText: row.recommendationText,
    actionableSteps: typeof row.actionableSteps === 'string' ? JSON.parse(row.actionableSteps) : (row.actionableSteps || []),
    generatedAt: typeof row.generatedAt === 'string' ? row.generatedAt : new Date(row.generatedAt).toISOString()
  };
}

// ----------------------------------------------------
// ANNOUNCEMENTS REPOSITORY
// ----------------------------------------------------
export const AnnouncementRepository = {
  async getAll(): Promise<Announcement[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "Announcement" ORDER BY "isPinned" DESC, "date" DESC');
    return res.rows.map(mapAnnouncementRow);
  },

  async create(ann: Announcement): Promise<Announcement> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "Announcement" ("id", "title", "content", "date", "author", "category", "institutionName", "isPinned")
      VALUES ($1, $2, $3, $4::timestamp, $5, $6, $7, $8)
    `, [
      ann.id,
      ann.title,
      ann.content,
      ann.date || new Date().toISOString(),
      ann.author,
      ann.category,
      ann.institutionName || 'கற்க (Karka) Institute of Technology',
      Boolean(ann.isPinned)
    ]);
    return ann;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabaseClient();
    const res = await db.query('DELETE FROM "Announcement" WHERE "id" = $1', [id]);
    return res.rowCount > 0;
  }
};

function mapAnnouncementRow(row: any): Announcement {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    date: typeof row.date === 'string' ? row.date : new Date(row.date).toISOString(),
    author: row.author,
    category: row.category,
    institutionName: row.institutionName || 'கற்க (Karka) Institute of Technology',
    isPinned: Boolean(row.isPinned)
  };
}

// ----------------------------------------------------
// AUDIT LOGS REPOSITORY
// ----------------------------------------------------
export const AuditLogRepository = {
  async getAll(limit = 100): Promise<AuditLog[]> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "AuditLog" ORDER BY "timestamp" DESC LIMIT $1', [limit]);
    return res.rows.map(mapAuditLogRow);
  },

  async create(log: AuditLog): Promise<AuditLog> {
    const db = await getDatabaseClient();
    await db.query(`
      INSERT INTO "AuditLog" ("id", "action", "category", "actorId", "actorName", "actorRole", "targetId", "targetName", "details", "ip", "timestamp")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::timestamp)
    `, [
      log.id,
      log.action,
      log.category,
      log.actorId,
      log.actorName,
      log.actorRole,
      log.targetId || null,
      log.targetName || null,
      log.details,
      log.ip || null,
      log.timestamp || new Date().toISOString()
    ]);
    return log;
  }
};

function mapAuditLogRow(row: any): AuditLog {
  return {
    id: row.id,
    action: row.action,
    category: row.category,
    actorId: row.actorId,
    actorName: row.actorName,
    actorRole: row.actorRole,
    targetId: row.targetId || undefined,
    targetName: row.targetName || undefined,
    details: row.details,
    ip: row.ip || undefined,
    timestamp: typeof row.timestamp === 'string' ? row.timestamp : new Date(row.timestamp).toISOString()
  };
}

// ----------------------------------------------------
// SYSTEM SETTINGS REPOSITORY
// ----------------------------------------------------
export const SystemSettingsRepository = {
  async get(): Promise<SystemSettings> {
    const db = await getDatabaseClient();
    const res = await db.query('SELECT * FROM "SystemSettings" WHERE "id" = $1', ['default']);
    if (res.rows.length === 0) {
      return {
        atRiskAttendanceThreshold: 75,
        atRiskScoreThreshold: 50,
        institutionName: 'கற்க (Karka) Institute of Technology',
        institutionDomain: 'karka.edu',
        institutionCode: 'KARKA-2026',
        studentJoinCode: 'STUDENT-2026',
        teacherJoinCode: 'FACULTY-2026',
        allowPublicRegistration: true,
        maintenanceMode: false
      };
    }
    const r = res.rows[0];
    return {
      atRiskAttendanceThreshold: parseInt(r.atRiskAttendanceThreshold, 10),
      atRiskScoreThreshold: parseInt(r.atRiskScoreThreshold, 10),
      institutionName: r.institutionName || 'கற்க (Karka) Institute of Technology',
      institutionDomain: r.institutionDomain || 'karka.edu',
      institutionCode: r.institutionCode || 'KARKA-2026',
      studentJoinCode: r.studentJoinCode || 'STUDENT-2026',
      teacherJoinCode: r.teacherJoinCode || 'FACULTY-2026',
      allowPublicRegistration: Boolean(r.allowPublicRegistration),
      maintenanceMode: Boolean(r.maintenanceMode),
      lastBackupAt: r.lastBackupAt ? (typeof r.lastBackupAt === 'string' ? r.lastBackupAt : new Date(r.lastBackupAt).toISOString()) : undefined
    };
  },

  async update(settings: Partial<SystemSettings>): Promise<SystemSettings> {
    const db = await getDatabaseClient();
    const current = await this.get();
    const merged = { ...current, ...settings };

    await db.query(`
      UPDATE "SystemSettings" SET
        "atRiskAttendanceThreshold" = $1,
        "atRiskScoreThreshold" = $2,
        "institutionName" = $3,
        "institutionDomain" = $4,
        "institutionCode" = $5,
        "studentJoinCode" = $6,
        "teacherJoinCode" = $7,
        "allowPublicRegistration" = $8,
        "maintenanceMode" = $9,
        "lastBackupAt" = $10::timestamp,
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = 'default'
    `, [
      merged.atRiskAttendanceThreshold,
      merged.atRiskScoreThreshold,
      merged.institutionName,
      merged.institutionDomain,
      merged.institutionCode,
      merged.studentJoinCode,
      merged.teacherJoinCode,
      merged.allowPublicRegistration,
      merged.maintenanceMode,
      merged.lastBackupAt ? merged.lastBackupAt : new Date().toISOString()
    ]);
    return merged;
  }
};
