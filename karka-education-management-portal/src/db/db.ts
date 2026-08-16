import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';
import path from 'path';
import fs from 'fs';
import { getSeedData } from './seed.js';

const { Pool } = pg;

export interface QueryResult<T = any> {
  rows: T[];
  rowCount: number;
}

export interface IDatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<QueryResult<T>>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
}

// Concrete PostgreSQL Pool adapter
class PostgresPoolClient implements IDatabaseClient {
  private pool: pg.Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      connectionTimeoutMillis: 3000,
      ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1') ? false : { rejectUnauthorized: false }
    });
    // Prevent unhandled error event crashes
    this.pool.on('error', (err) => {
      console.warn('PostgreSQL pool error:', err.message);
    });
  }

  async query<T = any>(sql: string, params?: any[]): Promise<QueryResult<T>> {
    const res = await this.pool.query(sql, params);
    if (Array.isArray(res)) {
      const last = res[res.length - 1];
      return {
        rows: (last?.rows || []) as T[],
        rowCount: last?.rowCount ?? (last?.rows ? last.rows.length : 0)
      };
    }
    return {
      rows: (res?.rows || []) as T[],
      rowCount: res?.rowCount ?? (res?.rows ? res.rows.length : 0)
    };
  }

  async exec(sql: string): Promise<void> {
    await this.pool.query(sql);
  }

  async close(): Promise<void> {
    try {
      await this.pool.end();
    } catch (_) {}
  }
}

// Embedded PGlite adapter (Full PostgreSQL execution engine in WebAssembly/Node)
class PGliteClient implements IDatabaseClient {
  private pglite: PGlite;

  constructor(dataDir?: string) {
    this.pglite = new PGlite(dataDir);
  }

  async query<T = any>(sql: string, params?: any[]): Promise<QueryResult<T>> {
    const res = await this.pglite.query<T>(sql, params);
    if (Array.isArray(res)) {
      const lastResult = res[res.length - 1];
      const rows = (lastResult?.rows || []) as T[];
      return {
        rows,
        rowCount: (lastResult as any)?.affectedRows ?? rows.length
      };
    }
    const rows = (res?.rows || []) as T[];
    return {
      rows,
      rowCount: (res as any)?.affectedRows ?? rows.length
    };
  }

  async exec(sql: string): Promise<void> {
    await this.pglite.exec(sql);
  }

  async close(): Promise<void> {
    await this.pglite.close();
  }
}

let dbClient: IDatabaseClient | null = null;

export async function getDatabaseClient(): Promise<IDatabaseClient> {
  if (dbClient) return dbClient;

  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl && (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://'))) {
    let client: PostgresPoolClient | null = null;
    try {
      console.log('Testing PostgreSQL database connection via DATABASE_URL...');
      client = new PostgresPoolClient(databaseUrl);
      // Test connectivity with query
      await client.query('SELECT 1');
      console.log('Successfully connected to external PostgreSQL instance.');
      dbClient = client;
      return client;
    } catch (err: any) {
      console.info('External PostgreSQL database not reachable (' + (err?.code || err?.message || 'ECONNREFUSED') + '), continuing with embedded PostgreSQL engine.');
      if (client) {
        await client.close();
      }
    }
  }

  // Initialize PGlite with persistent directory
  const pgDataPath = path.join(process.cwd(), '.pgdata');
  if (!fs.existsSync(pgDataPath)) {
    fs.mkdirSync(pgDataPath, { recursive: true });
  }

  console.log('Initializing local embedded PostgreSQL engine at:', pgDataPath);
  dbClient = new PGliteClient(pgDataPath);
  return dbClient;
}

// ----------------------------------------------------
// DATABASE INITIALIZATION & MIGRATIONS
// ----------------------------------------------------
export async function initializeDatabase(): Promise<void> {
  const db = await getDatabaseClient();

  // Create tables, indexes, constraints
  await db.exec(`
    CREATE TABLE IF NOT EXISTS "User" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT UNIQUE NOT NULL,
      "passwordHash" TEXT NOT NULL,
      "role" TEXT NOT NULL DEFAULT 'STUDENT',
      "avatar" TEXT NOT NULL,
      "department" TEXT,
      "bio" TEXT,
      "phone" TEXT,
      "status" TEXT NOT NULL DEFAULT 'ACTIVE',
      "isVerified" BOOLEAN NOT NULL DEFAULT true,
      "resetToken" TEXT,
      "resetTokenExpiry" BIGINT,
      "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS "User_email_idx" ON "User"("email");
    CREATE INDEX IF NOT EXISTS "User_role_idx" ON "User"("role");

    CREATE TABLE IF NOT EXISTS "Course" (
      "id" TEXT PRIMARY KEY,
      "code" TEXT UNIQUE NOT NULL,
      "name" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "teacherId" TEXT NOT NULL,
      "teacherName" TEXT NOT NULL,
      "thumbnail" TEXT NOT NULL,
      "level" TEXT NOT NULL DEFAULT 'Intermediate',
      "duration" TEXT NOT NULL,
      "rating" FLOAT NOT NULL DEFAULT 4.8,
      "totalReviews" INTEGER NOT NULL DEFAULT 0,
      "featured" BOOLEAN NOT NULL DEFAULT false,
      "maxSeats" INTEGER NOT NULL DEFAULT 50,
      "syllabus" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "schedule" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS "Course_teacherId_idx" ON "Course"("teacherId");
    CREATE INDEX IF NOT EXISTS "Course_category_idx" ON "Course"("category");
    CREATE INDEX IF NOT EXISTS "Course_code_idx" ON "Course"("code");

    CREATE TABLE IF NOT EXISTS "Enrollment" (
      "id" TEXT PRIMARY KEY,
      "studentId" TEXT NOT NULL,
      "studentName" TEXT NOT NULL,
      "courseId" TEXT NOT NULL,
      "enrolledAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "status" TEXT NOT NULL DEFAULT 'ACTIVE',
      UNIQUE("studentId", "courseId")
    );
    CREATE INDEX IF NOT EXISTS "Enrollment_studentId_idx" ON "Enrollment"("studentId");
    CREATE INDEX IF NOT EXISTS "Enrollment_courseId_idx" ON "Enrollment"("courseId");

    CREATE TABLE IF NOT EXISTS "AttendanceRecord" (
      "id" TEXT PRIMARY KEY,
      "studentId" TEXT NOT NULL,
      "courseId" TEXT NOT NULL,
      "date" TEXT NOT NULL,
      "present" BOOLEAN NOT NULL,
      "note" TEXT,
      "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE("studentId", "courseId", "date")
    );
    CREATE INDEX IF NOT EXISTS "AttendanceRecord_studentId_idx" ON "AttendanceRecord"("studentId");
    CREATE INDEX IF NOT EXISTS "AttendanceRecord_courseId_idx" ON "AttendanceRecord"("courseId");
    CREATE INDEX IF NOT EXISTS "AttendanceRecord_date_idx" ON "AttendanceRecord"("date");

    CREATE TABLE IF NOT EXISTS "Assignment" (
      "id" TEXT PRIMARY KEY,
      "courseId" TEXT NOT NULL,
      "courseName" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "dueDate" TIMESTAMP NOT NULL,
      "maxScore" INTEGER NOT NULL DEFAULT 100,
      "instructions" TEXT,
      "attachmentUrl" TEXT,
      "attachmentName" TEXT,
      "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS "Assignment_courseId_idx" ON "Assignment"("courseId");
    CREATE INDEX IF NOT EXISTS "Assignment_dueDate_idx" ON "Assignment"("dueDate");

    CREATE TABLE IF NOT EXISTS "Submission" (
      "id" TEXT PRIMARY KEY,
      "assignmentId" TEXT NOT NULL,
      "assignmentTitle" TEXT NOT NULL,
      "courseId" TEXT NOT NULL,
      "studentId" TEXT NOT NULL,
      "studentName" TEXT NOT NULL,
      "content" TEXT NOT NULL,
      "link" TEXT,
      "attachmentUrl" TEXT,
      "attachmentName" TEXT,
      "submittedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "score" FLOAT,
      "feedback" TEXT,
      "aiFeedback" TEXT,
      "gradedAt" TIMESTAMP,
      "gradedBy" TEXT,
      UNIQUE("assignmentId", "studentId")
    );
    CREATE INDEX IF NOT EXISTS "Submission_assignmentId_idx" ON "Submission"("assignmentId");
    CREATE INDEX IF NOT EXISTS "Submission_studentId_idx" ON "Submission"("studentId");
    CREATE INDEX IF NOT EXISTS "Submission_courseId_idx" ON "Submission"("courseId");

    CREATE TABLE IF NOT EXISTS "Exam" (
      "id" TEXT PRIMARY KEY,
      "courseId" TEXT NOT NULL,
      "courseName" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "examDate" TIMESTAMP NOT NULL,
      "maxScore" INTEGER NOT NULL DEFAULT 100,
      "weightPercent" INTEGER NOT NULL DEFAULT 20,
      "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS "Exam_courseId_idx" ON "Exam"("courseId");
    CREATE INDEX IF NOT EXISTS "Exam_examDate_idx" ON "Exam"("examDate");

    CREATE TABLE IF NOT EXISTS "Grade" (
      "id" TEXT PRIMARY KEY,
      "examId" TEXT NOT NULL,
      "examTitle" TEXT NOT NULL,
      "courseId" TEXT NOT NULL,
      "courseName" TEXT NOT NULL,
      "studentId" TEXT NOT NULL,
      "studentName" TEXT NOT NULL,
      "score" FLOAT NOT NULL,
      "maxScore" FLOAT NOT NULL,
      "percentage" FLOAT NOT NULL,
      "remarks" TEXT,
      "gradedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE("examId", "studentId")
    );
    CREATE INDEX IF NOT EXISTS "Grade_examId_idx" ON "Grade"("examId");
    CREATE INDEX IF NOT EXISTS "Grade_studentId_idx" ON "Grade"("studentId");
    CREATE INDEX IF NOT EXISTS "Grade_courseId_idx" ON "Grade"("courseId");

    CREATE TABLE IF NOT EXISTS "AIInsight" (
      "id" TEXT PRIMARY KEY,
      "studentId" TEXT NOT NULL,
      "studentName" TEXT NOT NULL,
      "courseId" TEXT,
      "courseName" TEXT,
      "riskScore" INTEGER NOT NULL,
      "isAtRisk" BOOLEAN NOT NULL DEFAULT false,
      "riskReasons" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "weakSubjects" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "strongSubjects" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "attendancePercent" FLOAT NOT NULL DEFAULT 100,
      "avgAssignmentScore" FLOAT NOT NULL DEFAULT 0,
      "avgExamScore" FLOAT NOT NULL DEFAULT 0,
      "overallGradePercent" FLOAT NOT NULL DEFAULT 0,
      "recommendationText" TEXT NOT NULL,
      "actionableSteps" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "generatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS "AIInsight_studentId_idx" ON "AIInsight"("studentId");
    CREATE INDEX IF NOT EXISTS "AIInsight_courseId_idx" ON "AIInsight"("courseId");
    CREATE INDEX IF NOT EXISTS "AIInsight_isAtRisk_idx" ON "AIInsight"("isAtRisk");

    CREATE TABLE IF NOT EXISTS "Announcement" (
      "id" TEXT PRIMARY KEY,
      "title" TEXT NOT NULL,
      "content" TEXT NOT NULL,
      "date" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "author" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "isPinned" BOOLEAN NOT NULL DEFAULT false
    );

    CREATE TABLE IF NOT EXISTS "AuditLog" (
      "id" TEXT PRIMARY KEY,
      "action" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "actorId" TEXT,
      "actorName" TEXT NOT NULL,
      "actorRole" TEXT NOT NULL,
      "targetId" TEXT,
      "targetName" TEXT,
      "details" TEXT NOT NULL,
      "ip" TEXT,
      "timestamp" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS "AuditLog_actorId_idx" ON "AuditLog"("actorId");
    CREATE INDEX IF NOT EXISTS "AuditLog_category_idx" ON "AuditLog"("category");
    CREATE INDEX IF NOT EXISTS "AuditLog_timestamp_idx" ON "AuditLog"("timestamp");

    CREATE TABLE IF NOT EXISTS "UploadedFile" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "originalName" TEXT NOT NULL,
      "mimeType" TEXT NOT NULL,
      "size" INTEGER NOT NULL,
      "url" TEXT NOT NULL,
      "uploadedBy" TEXT NOT NULL,
      "uploadedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS "SystemSettings" (
      "id" TEXT PRIMARY KEY DEFAULT 'default',
      "atRiskAttendanceThreshold" INTEGER NOT NULL DEFAULT 75,
      "atRiskScoreThreshold" INTEGER NOT NULL DEFAULT 50,
      "institutionName" TEXT NOT NULL DEFAULT 'கற்க (Karka) Institute of Technology',
      "institutionDomain" TEXT NOT NULL DEFAULT 'karka.edu',
      "institutionCode" TEXT NOT NULL DEFAULT 'KARKA-2026',
      "studentJoinCode" TEXT NOT NULL DEFAULT 'STUDENT-2026',
      "teacherJoinCode" TEXT NOT NULL DEFAULT 'FACULTY-2026',
      "allowPublicRegistration" BOOLEAN NOT NULL DEFAULT true,
      "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
      "lastBackupAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Safe schema updates for existing database tables
  await db.exec(`
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "institutionName" TEXT DEFAULT 'கற்க (Karka) Institute of Technology';
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "institutionCode" TEXT DEFAULT 'KARKA-2026';
    ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "institutionName" TEXT DEFAULT 'கற்க (Karka) Institute of Technology';
    ALTER TABLE "Announcement" ADD COLUMN IF NOT EXISTS "institutionName" TEXT DEFAULT 'கற்க (Karka) Institute of Technology';
    ALTER TABLE "SystemSettings" ADD COLUMN IF NOT EXISTS "institutionCode" TEXT DEFAULT 'KARKA-2026';
    ALTER TABLE "SystemSettings" ADD COLUMN IF NOT EXISTS "studentJoinCode" TEXT DEFAULT 'STUDENT-2026';
    ALTER TABLE "SystemSettings" ADD COLUMN IF NOT EXISTS "teacherJoinCode" TEXT DEFAULT 'FACULTY-2026';
  `);

  // Check if seed is needed or needs upgrade to 30 courses / 17 teachers
  const courseCountRes = await db.query('SELECT COUNT(*) as count FROM "Course"');
  const courseCount = parseInt(courseCountRes.rows[0]?.count || '0', 10);

  if (courseCount < 30) {
    console.log('Seeding / updating PostgreSQL database with full கற்க 30-course & 17-faculty dataset...');
    await seedDatabase();
  }
}

export async function seedDatabase(): Promise<void> {
  const db = await getDatabaseClient();
  const seed = await getSeedData();

  // Insert Users
  for (const u of seed.users) {
    await db.query(`
      INSERT INTO "User" ("id", "name", "email", "passwordHash", "role", "avatar", "department", "bio", "phone", "status", "isVerified", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::timestamp, CURRENT_TIMESTAMP)
      ON CONFLICT ("id") DO UPDATE SET
        "name" = EXCLUDED."name",
        "email" = EXCLUDED."email",
        "passwordHash" = EXCLUDED."passwordHash",
        "role" = EXCLUDED."role",
        "avatar" = EXCLUDED."avatar",
        "department" = EXCLUDED."department",
        "bio" = EXCLUDED."bio",
        "phone" = EXCLUDED."phone",
        "status" = EXCLUDED."status",
        "isVerified" = EXCLUDED."isVerified"
    `, [u.id, u.name, u.email, u.passwordHash, u.role, u.avatar, u.department || null, u.bio || null, u.phone || null, u.status, u.isVerified, u.createdAt]);
  }

  // Insert Courses
  for (const c of seed.courses) {
    await db.query(`
      INSERT INTO "Course" ("id", "code", "name", "description", "category", "teacherId", "teacherName", "thumbnail", "level", "duration", "rating", "totalReviews", "featured", "maxSeats", "syllabus", "schedule", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::jsonb, $16::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT ("id") DO UPDATE SET
        "code" = EXCLUDED."code",
        "name" = EXCLUDED."name",
        "description" = EXCLUDED."description",
        "category" = EXCLUDED."category",
        "teacherId" = EXCLUDED."teacherId",
        "teacherName" = EXCLUDED."teacherName",
        "thumbnail" = EXCLUDED."thumbnail",
        "level" = EXCLUDED."level",
        "duration" = EXCLUDED."duration",
        "rating" = EXCLUDED."rating",
        "totalReviews" = EXCLUDED."totalReviews",
        "featured" = EXCLUDED."featured",
        "maxSeats" = EXCLUDED."maxSeats",
        "syllabus" = EXCLUDED."syllabus",
        "schedule" = EXCLUDED."schedule"
    `, [c.id, c.code, c.name, c.description, c.category, c.teacherId, c.teacherName, c.thumbnail, c.level, c.duration, c.rating, c.totalReviews, c.featured, c.maxSeats, JSON.stringify(c.syllabus), JSON.stringify(c.schedule)]);
  }

  // Insert Enrollments
  for (const e of seed.enrollments) {
    await db.query(`
      INSERT INTO "Enrollment" ("id", "studentId", "studentName", "courseId", "enrolledAt", "status")
      VALUES ($1, $2, $3, $4, $5::timestamp, $6)
      ON CONFLICT ("studentId", "courseId") DO NOTHING
    `, [e.id, e.studentId, e.studentName, e.courseId, e.enrolledAt, e.status]);
  }

  // Insert Attendance
  for (const a of seed.attendance) {
    await db.query(`
      INSERT INTO "AttendanceRecord" ("id", "studentId", "courseId", "date", "present", "note", "createdAt")
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
      ON CONFLICT ("studentId", "courseId", "date") DO UPDATE SET
        "present" = EXCLUDED."present",
        "note" = EXCLUDED."note"
    `, [a.id, a.studentId, a.courseId, a.date, a.present, a.note || null]);
  }

  // Insert Assignments
  for (const asg of seed.assignments) {
    await db.query(`
      INSERT INTO "Assignment" ("id", "courseId", "courseName", "title", "description", "dueDate", "maxScore", "instructions", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6::timestamp, $7, $8, $9::timestamp, CURRENT_TIMESTAMP)
      ON CONFLICT ("id") DO UPDATE SET
        "title" = EXCLUDED."title",
        "description" = EXCLUDED."description",
        "dueDate" = EXCLUDED."dueDate",
        "maxScore" = EXCLUDED."maxScore",
        "instructions" = EXCLUDED."instructions"
    `, [asg.id, asg.courseId, asg.courseName, asg.title, asg.description, asg.dueDate, asg.maxScore, asg.instructions || null, asg.createdAt]);
  }

  // Insert Submissions
  for (const s of seed.submissions) {
    await db.query(`
      INSERT INTO "Submission" ("id", "assignmentId", "assignmentTitle", "courseId", "studentId", "studentName", "content", "link", "submittedAt", "score", "feedback", "aiFeedback", "gradedAt", "gradedBy")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamp, $10, $11, $12, $13::timestamp, $14)
      ON CONFLICT ("assignmentId", "studentId") DO UPDATE SET
        "content" = EXCLUDED."content",
        "link" = EXCLUDED."link",
        "score" = EXCLUDED."score",
        "feedback" = EXCLUDED."feedback",
        "aiFeedback" = EXCLUDED."aiFeedback",
        "gradedAt" = EXCLUDED."gradedAt",
        "gradedBy" = EXCLUDED."gradedBy"
    `, [s.id, s.assignmentId, s.assignmentTitle, s.courseId, s.studentId, s.studentName, s.content, s.link || null, s.submittedAt, s.score || null, s.feedback || null, s.aiFeedback || null, s.gradedAt || null, s.gradedBy || null]);
  }

  // Insert Exams
  for (const ex of seed.exams) {
    await db.query(`
      INSERT INTO "Exam" ("id", "courseId", "courseName", "title", "examDate", "maxScore", "weightPercent", "createdAt")
      VALUES ($1, $2, $3, $4, $5::timestamp, $6, $7, CURRENT_TIMESTAMP)
      ON CONFLICT ("id") DO NOTHING
    `, [ex.id, ex.courseId, ex.courseName, ex.title, ex.examDate, ex.maxScore, ex.weightPercent]);
  }

  // Insert Grades
  for (const g of seed.grades) {
    await db.query(`
      INSERT INTO "Grade" ("id", "examId", "examTitle", "courseId", "courseName", "studentId", "studentName", "score", "maxScore", "percentage", "remarks", "gradedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::timestamp)
      ON CONFLICT ("examId", "studentId") DO UPDATE SET
        "score" = EXCLUDED."score",
        "percentage" = EXCLUDED."percentage",
        "remarks" = EXCLUDED."remarks"
    `, [g.id, g.examId, g.examTitle, g.courseId, g.courseName, g.studentId, g.studentName, g.score, g.maxScore, g.percentage, g.remarks || null, g.gradedAt]);
  }

  // Insert Announcements
  for (const ann of seed.announcements) {
    await db.query(`
      INSERT INTO "Announcement" ("id", "title", "content", "date", "author", "category", "isPinned")
      VALUES ($1, $2, $3, $4::timestamp, $5, $6, $7)
      ON CONFLICT ("id") DO NOTHING
    `, [ann.id, ann.title, ann.content, ann.date, ann.author, ann.category, ann.isPinned]);
  }

  // Insert AI Insights
  for (const ai of seed.aiInsights) {
    await db.query(`
      INSERT INTO "AIInsight" ("id", "studentId", "studentName", "courseId", "courseName", "riskScore", "isAtRisk", "riskReasons", "weakSubjects", "strongSubjects", "attendancePercent", "avgAssignmentScore", "avgExamScore", "overallGradePercent", "recommendationText", "actionableSteps", "generatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10::jsonb, $11, $12, $13, $14, $15, $16::jsonb, $17::timestamp)
      ON CONFLICT ("id") DO NOTHING
    `, [ai.id, ai.studentId, ai.studentName, ai.courseId || null, ai.courseName || null, ai.riskScore, ai.isAtRisk, JSON.stringify(ai.riskReasons), JSON.stringify(ai.weakSubjects), JSON.stringify(ai.strongSubjects), ai.attendancePercent, ai.avgAssignmentScore, ai.avgExamScore, ai.overallGradePercent, ai.recommendationText, JSON.stringify(ai.actionableSteps), ai.generatedAt]);
  }

  // Insert Audit Logs
  for (const log of seed.auditLogs) {
    await db.query(`
      INSERT INTO "AuditLog" ("id", "action", "category", "actorId", "actorName", "actorRole", "details", "ip", "timestamp")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamp)
      ON CONFLICT ("id") DO NOTHING
    `, [log.id, log.action, log.category, log.actorId, log.actorName, log.actorRole, log.details, log.ip || null, log.timestamp]);
  }

  // Insert System Settings
  const s = seed.systemSettings;
  await db.query(`
    INSERT INTO "SystemSettings" ("id", "atRiskAttendanceThreshold", "atRiskScoreThreshold", "institutionName", "institutionDomain", "allowPublicRegistration", "maintenanceMode", "lastBackupAt", "updatedAt")
    VALUES ('default', $1, $2, $3, $4, $5, $6, $7::timestamp, CURRENT_TIMESTAMP)
    ON CONFLICT ("id") DO UPDATE SET
      "atRiskAttendanceThreshold" = EXCLUDED."atRiskAttendanceThreshold",
      "atRiskScoreThreshold" = EXCLUDED."atRiskScoreThreshold",
      "institutionName" = EXCLUDED."institutionName",
      "institutionDomain" = EXCLUDED."institutionDomain",
      "allowPublicRegistration" = EXCLUDED."allowPublicRegistration",
      "maintenanceMode" = EXCLUDED."maintenanceMode"
  `, [s.atRiskAttendanceThreshold, s.atRiskScoreThreshold, s.institutionName, s.institutionDomain, s.allowPublicRegistration, s.maintenanceMode, s.lastBackupAt]);

  console.log('PostgreSQL database seeded successfully.');
}
