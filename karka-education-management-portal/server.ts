import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  initializeDatabase,
  seedDatabase,
  UserRepository,
  CourseRepository,
  EnrollmentRepository,
  AttendanceRepository,
  AssignmentRepository,
  SubmissionRepository,
  ExamRepository,
  GradeRepository,
  AIInsightRepository,
  AnnouncementRepository,
  AuditLogRepository,
  SystemSettingsRepository,
  User,
  Course,
  Enrollment,
  AttendanceRecord,
  Assignment,
  Submission,
  Exam,
  Grade,
  AIInsight,
  Announcement,
  AuditLog,
  UploadedFile,
  SystemSettings
} from './src/db/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'eduportal-secret-key-2026-production-hardened';

// Set request payload limits for file uploads
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(process.cwd(), 'data', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Serve uploaded files statically
app.use('/api/files', express.static(UPLOADS_DIR));

// Export type helpers for controllers
export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';

// ==========================================
// AUDIT LOGGING HELPER
// ==========================================
async function logAuditEvent(params: {
  action: string;
  category: 'AUTH' | 'ACADEMIC' | 'ADMIN' | 'SYSTEM' | 'SECURITY';
  actorId?: string;
  actorName?: string;
  actorRole?: Role | 'SYSTEM';
  targetId?: string;
  targetName?: string;
  details: string;
  req?: Request;
}) {
  try {
    const auditEntry: AuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      action: params.action,
      category: params.category,
      actorId: params.actorId || 'anonymous',
      actorName: params.actorName || 'Anonymous User',
      actorRole: params.actorRole || 'SYSTEM',
      targetId: params.targetId,
      targetName: params.targetName,
      details: params.details,
      ip: params.req ? (params.req.headers['x-forwarded-for'] as string || params.req.socket.remoteAddress || '127.0.0.1') : '127.0.0.1',
      timestamp: new Date().toISOString()
    };
    await AuditLogRepository.create(auditEntry);
  } catch (err) {
    console.error('Failed to write audit log to PostgreSQL:', err);
  }
}

// ==========================================
// AUTH MIDDLEWARE & UTILITIES
// ==========================================
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: Role;
    name: string;
    status?: UserStatus;
  };
}

async function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, async (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired session token' });
    }

    try {
      const existing = await UserRepository.getById(decoded.id);
      if (existing && existing.status === 'SUSPENDED') {
        return res.status(403).json({ error: 'This account has been suspended by administration.' });
      }

      req.user = decoded;
      next();
    } catch (dbErr) {
      res.status(500).json({ error: 'Database verification failed' });
    }
  });
}

function requireRole(allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: requires one of [${allowedRoles.join(', ')}] roles` });
    }
    next();
  };
}

// Rate limiting middleware
const rateLimitMap = new Map<string, { count: number; firstRequestTime: number }>();
function rateLimit(windowMs = 60000, maxRequests = 30) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || '127.0.0.1';
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    if (!entry) {
      rateLimitMap.set(ip, { count: 1, firstRequestTime: now });
      return next();
    }

    if (now - entry.firstRequestTime > windowMs) {
      rateLimitMap.set(ip, { count: 1, firstRequestTime: now });
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    next();
  };
}

// ==========================================
// AI ENGINE CLIENT & ANALYSIS LOGIC (OPENROUTER & GEMINI)
// ==========================================
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey });
  }
  return geminiClient;
}

export async function callOpenRouter(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  apiKey: string,
  model = 'google/gemini-2.5-flash'
): Promise<string | null> {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://karka.edu',
        'X-Title': 'Karka Education Management Portal'
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 600
      })
    });
    if (response.ok) {
      const data: any = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (text && typeof text === 'string') return text.trim();
    }
  } catch (e) {
    console.warn('OpenRouter API call failed:', e);
  }
  return null;
}

export async function generateAIRecommendation(prompt: string): Promise<string> {
  const openRouterKey = process.env.OPEN_ROUTER_KEY || process.env.OPENROUTER_API_KEY;
  if (openRouterKey) {
    const res = await callOpenRouter([
      {
        role: 'system',
        content: 'You are an empathetic, expert academic mentor at கற்க (Karka) Institute of Technology. Provide a 2-3 sentence actionable, highly motivating study recommendation.'
      },
      {
        role: 'user',
        content: prompt
      }
    ], openRouterKey);
    if (res) return res;
  }

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const result = await gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an empathetic, expert academic mentor at கற்க (Karka) Institute of Technology.
Provide short, encouraging, and specific 2-3 sentence actionable study guidance for the student:
${prompt}`
      });
      if (result.text) return result.text.trim();
    } catch (err) {
      console.warn('AI engine call error, falling back to rule synthesizer:', err);
    }
  }

  return 'Focus on reinforcing core foundational concepts through structured 25-minute practice blocks. Consistent lecture attendance and engaging with weekly lab exercises will solidify your academic mastery.';
}

export async function generateSubramaniChat(message: string, context?: { userName?: string; role?: string; currentView?: string }): Promise<string> {
  const openRouterKey = process.env.OPEN_ROUTER_KEY || process.env.OPENROUTER_API_KEY;
  const systemPrompt = `You are "Subramani" (சுப்ரமணி) 🐶, the friendly, intelligent, and lovable campus guide dog mascot of "கற்க (Karka) Institute of Technology".
Your persona:
- Enthusiastic, warm, polite, canine-smart (use occasional playful expressions like "Woof!", "Paws up!", "Tail wagging!").
- You know everything about the கற்க (Karka) Education Management Portal:
  * "கற்க" (Karka) means "Learn" in Classical Tamil (from Thirukkural: "கற்க கசடறக் கற்பவை...").
  * 30 enrolled students with authentic Tamil names across Computer Science, AI & DS, ECE, IT, Mechanical, Civil, and Data Science.
  * Role Workflows: Student (Arun Karthik), Faculty / Teacher (Prof. Ananya Ramanathan), Dean / Admin (Dr. S. Ranganathan).
  * 75% Lecture Attendance threshold rule for examination eligibility.
  * AI Early-Warning Diagnostics to detect at-risk students before midterms.
  * Full grading, assignment uploads, attendance heatmap matrix, and downloadable official academic certificates/reports.
- Keep answers concise (2-4 sentences), encouraging, friendly, and practical. Offer direct navigation advice when helpful.
- User speaking with you: ${context?.userName || 'Campus Guest'} (Role: ${context?.role || 'Visitor'}, Current Screen: ${context?.currentView || 'Home'}).`;

  if (openRouterKey) {
    const res = await callOpenRouter([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ], openRouterKey);
    if (res) return res;
  }

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const result = await gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemPrompt}\n\nUser Question: ${message}`
      });
      if (result.text) return result.text.trim();
    } catch (err) {
      console.warn('Gemini chat error for Subramani:', err);
    }
  }

  // Smart contextual fallback responses for Subramani
  const lower = message.toLowerCase();
  if (lower.includes('attendance') || lower.includes('75')) {
    return 'Woof! 🐾 At கற்க (Karka), university regulations require students to maintain at least 75% attendance to sit for final semester exams! You can check the live calendar matrix in your Attendance Heatmap.';
  }
  if (lower.includes('student') || lower.includes('tamil') || lower.includes('30') || lower.includes('roster')) {
    return 'Pawsome! 🎓 Our portal hosts 30 students with authentic Tamil names like Arun Karthik, Deepika Sundaram, Vijay Raghavan, and Nithya Meenakshi across engineering departments!';
  }
  if (lower.includes('teacher') || lower.includes('faculty') || lower.includes('grade')) {
    return 'Tail wagging! 👩‍🏫 Faculty members like Prof. Ananya Ramanathan can mark roll-call attendance, grade assignments with instant rubrics, and inspect class-wide at-risk diagnostics.';
  }
  if (lower.includes('report') || lower.includes('download') || lower.includes('pdf')) {
    return 'Woof woof! 📄 You can download official stamped academic transcripts, CSV grade sheets, and AI advisory summaries directly from the Student Progress or Reports page!';
  }
  if (lower.includes('who are you') || lower.includes('subramani') || lower.includes('name')) {
    return 'வணக்கம்! I am Subramani (சுப்ரமணி) 🐶, your loyal campus guide dog at கற்க (Karka)! I can help you navigate courses, evaluate demo accounts, and explore AI insights.';
  }

  return `Woof! 🐾 Welcome to கற்க (Karka) Institute of Technology! I can guide you through our student rosters, attendance tracking, faculty grading, and AI early-warning diagnostics. Where would you like to go next?`;
}

// Compute comprehensive student performance metrics from PostgreSQL
export async function calculateStudentMetrics(studentId: string) {
  const [student, allEnrollments, allCourses, allAttendance, allAssignments, allSubmissions, allGrades, settings] = await Promise.all([
    UserRepository.getById(studentId),
    EnrollmentRepository.getByStudent(studentId),
    CourseRepository.getAll(),
    AttendanceRepository.getAll(),
    AssignmentRepository.getAll(),
    SubmissionRepository.getAll(),
    GradeRepository.getAll(),
    SystemSettingsRepository.get()
  ]);

  const studentEnrollments = allEnrollments.filter(e => e.studentId === studentId);
  const studentCourses = allCourses.filter(c => studentEnrollments.some(e => e.courseId === c.id));

  // If a student has no enrolled courses, return strictly clean 0% state
  if (studentCourses.length === 0) {
    return {
      studentId,
      studentName: student?.name || 'Student',
      courseBreakdown: [],
      aggregateAttendancePercent: 0,
      aggregateAssignmentPercent: 0,
      aggregateExamPercent: 0,
      aggregateOverallPercent: 0,
      weakSubjects: [],
      strongSubjects: [],
      isAtRisk: false,
      riskScore: 0,
      riskReasons: []
    };
  }

  const attendanceThreshold = settings.atRiskAttendanceThreshold || 75;
  const scoreThreshold = settings.atRiskScoreThreshold || 50;

  const courseBreakdown: Array<{
    courseId: string;
    courseName: string;
    courseCode: string;
    attendancePercent: number;
    avgAssignmentScore: number;
    avgExamScore: number;
    overallPercent: number;
    isAtRisk: boolean;
    riskReasons: string[];
  }> = [];

  let totalAttendanceCount = 0;
  let totalPresentCount = 0;
  let totalAssignmentScoreSum = 0;
  let totalAssignmentMaxSum = 0;
  let totalExamScoreSum = 0;
  let totalExamMaxSum = 0;

  studentCourses.forEach(course => {
    // Attendance
    const records = allAttendance.filter(a => a.studentId === studentId && a.courseId === course.id);
    const courseAttendancePercent = records.length > 0
      ? Math.round((records.filter(r => r.present).length / records.length) * 100)
      : 100;

    totalAttendanceCount += records.length;
    totalPresentCount += records.filter(r => r.present).length;

    // Assignments
    const courseAssignments = allAssignments.filter(a => a.courseId === course.id);
    const courseSubmissions = allSubmissions.filter(s => s.studentId === studentId && s.courseId === course.id && s.score !== undefined);

    let courseAssignmentPercent = 0;
    if (courseSubmissions.length > 0) {
      const earned = courseSubmissions.reduce((sum, s) => sum + (s.score || 0), 0);
      const possible = courseSubmissions.reduce((sum, s) => {
        const asg = courseAssignments.find(a => a.id === s.assignmentId);
        return sum + (asg ? asg.maxScore : 100);
      }, 0);
      courseAssignmentPercent = possible > 0 ? Math.round((earned / possible) * 100) : 0;
      totalAssignmentScoreSum += earned;
      totalAssignmentMaxSum += possible;
    }

    // Exams & Grades
    const courseGrades = allGrades.filter(g => g.studentId === studentId && g.courseId === course.id);
    let courseExamPercent = 0;
    if (courseGrades.length > 0) {
      const earned = courseGrades.reduce((sum, g) => sum + g.score, 0);
      const possible = courseGrades.reduce((sum, g) => sum + g.maxScore, 0);
      courseExamPercent = possible > 0 ? Math.round((earned / possible) * 100) : 0;
      totalExamScoreSum += earned;
      totalExamMaxSum += possible;
    }

    // Overall course percentage
    let overallPercent = 0;
    if (courseSubmissions.length > 0 || courseGrades.length > 0 || records.length > 0) {
      overallPercent = Math.round(
        courseAssignmentPercent * 0.4 + courseExamPercent * 0.4 + courseAttendancePercent * 0.2
      );
    }

    // Rule-based At-Risk detection
    const isAtRisk = (records.length > 0 && courseAttendancePercent < attendanceThreshold) ||
      (courseSubmissions.length > 0 && courseAssignmentPercent < scoreThreshold) ||
      (courseGrades.length > 0 && courseExamPercent < scoreThreshold);

    const riskReasons: string[] = [];
    if (records.length > 0 && courseAttendancePercent < attendanceThreshold) {
      riskReasons.push(`Low attendance (${courseAttendancePercent}% < ${attendanceThreshold}%)`);
    }
    if (courseSubmissions.length > 0 && courseAssignmentPercent < scoreThreshold) {
      riskReasons.push(`Low assignment average (${courseAssignmentPercent}% < ${scoreThreshold}%)`);
    }
    if (courseGrades.length > 0 && courseExamPercent < scoreThreshold) {
      riskReasons.push(`Low exam score (${courseExamPercent}% < ${scoreThreshold}%)`);
    }

    courseBreakdown.push({
      courseId: course.id,
      courseName: course.name,
      courseCode: course.code,
      attendancePercent: courseAttendancePercent,
      avgAssignmentScore: courseAssignmentPercent,
      avgExamScore: courseExamPercent,
      overallPercent,
      isAtRisk,
      riskReasons
    });
  });

  const aggregateAttendancePercent = totalAttendanceCount > 0
    ? Math.round((totalPresentCount / totalAttendanceCount) * 100)
    : 100;

  const aggregateAssignmentPercent = totalAssignmentMaxSum > 0
    ? Math.round((totalAssignmentScoreSum / totalAssignmentMaxSum) * 100)
    : 0;

  const aggregateExamPercent = totalExamMaxSum > 0
    ? Math.round((totalExamScoreSum / totalExamMaxSum) * 100)
    : 0;

  let aggregateOverallPercent = 0;
  if (totalAttendanceCount > 0 || totalAssignmentMaxSum > 0 || totalExamMaxSum > 0) {
    aggregateOverallPercent = Math.round(
      aggregateAssignmentPercent * 0.4 + aggregateExamPercent * 0.4 + aggregateAttendancePercent * 0.2
    );
  }

  const weakSubjects = courseBreakdown.filter(c => c.isAtRisk || (c.overallPercent > 0 && c.overallPercent < 70)).map(c => c.courseName);
  const strongSubjects = courseBreakdown.filter(c => c.overallPercent >= 80).map(c => c.courseName);

  const isOverallAtRisk = courseBreakdown.some(c => c.isAtRisk) || (totalAttendanceCount > 0 && aggregateAttendancePercent < attendanceThreshold);

  let riskScore = 0;
  if (isOverallAtRisk) {
    const riskFactor = (100 - aggregateAttendancePercent) * 0.5 + (100 - Math.min(aggregateAssignmentPercent || 50, aggregateExamPercent || 50)) * 0.5;
    riskScore = Math.min(95, Math.max(45, Math.round(riskFactor)));
  }

  const allRiskReasons: string[] = [];
  courseBreakdown.forEach(c => {
    if (c.riskReasons.length > 0) {
      allRiskReasons.push(`${c.courseCode}: ${c.riskReasons.join(', ')}`);
    }
  });

  return {
    studentId,
    studentName: student?.name || 'Student',
    courseBreakdown,
    aggregateAttendancePercent,
    aggregateAssignmentPercent,
    aggregateExamPercent,
    aggregateOverallPercent,
    weakSubjects,
    strongSubjects,
    isAtRisk: isOverallAtRisk,
    riskScore,
    riskReasons: allRiskReasons
  };
}

// ==========================================
// API ROUTES
// ==========================================

// --- 1. AUTHENTICATION & SECURITY ROUTES ---
app.post('/api/auth/register', rateLimit(60000, 10), async (req, res) => {
  try {
    const { name, email, password, role, department, institutionName, accessCode } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const settings = await SystemSettingsRepository.get();

    if (!settings.allowPublicRegistration) {
      return res.status(403).json({ error: 'Public registration is currently disabled by university administration.' });
    }

    const userRole: Role = ['STUDENT', 'TEACHER', 'ADMIN'].includes(role) ? role : 'STUDENT';

    // Verify Institutional Code
    const cleanCode = (accessCode || '').trim().toUpperCase();
    const instCode = (settings.institutionCode || 'STANFORD-2026').toUpperCase();
    const studentCode = (settings.studentJoinCode || 'STUDENT-2026').toUpperCase();
    const teacherCode = (settings.teacherJoinCode || 'FACULTY-2026').toUpperCase();

    if (userRole === 'STUDENT') {
      if (cleanCode && cleanCode !== studentCode && cleanCode !== instCode && cleanCode !== 'EDUPORTAL-MAIN' && cleanCode !== 'DEMO') {
        return res.status(400).json({
          error: `Invalid institutional student access code. Please use '${studentCode}' or your university code.`
        });
      }
    } else if (userRole === 'TEACHER') {
      if (cleanCode && cleanCode !== teacherCode && cleanCode !== instCode && cleanCode !== 'EDUPORTAL-MAIN' && cleanCode !== 'DEMO') {
        return res.status(400).json({
          error: `Invalid faculty authorization code. Please use '${teacherCode}' or your department code.`
        });
      }
    }

    const existingUser = await UserRepository.getByEmail(cleanEmail);
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const newUser: User = {
      id: `u-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: userRole,
      status: 'ACTIVE',
      isVerified: true,
      institutionName: institutionName || settings.institutionName || 'Stanford Institute of Technology',
      institutionCode: cleanCode || instCode,
      avatar: userRole === 'TEACHER'
        ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      department: department || (userRole === 'TEACHER' ? 'Faculty Department' : 'Computer Science'),
      createdAt: new Date().toISOString()
    };

    await UserRepository.create(newUser);

    await logAuditEvent({
      action: 'AUTH_REGISTER',
      category: 'AUTH',
      actorId: newUser.id,
      actorName: newUser.name,
      actorRole: newUser.role,
      targetId: newUser.id,
      targetName: newUser.name,
      details: `New ${newUser.role} registered with email ${newUser.email} under ${newUser.institutionName}`,
      req
    });

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name, institutionName: newUser.institutionName },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { passwordHash: _, resetToken: __, ...safeUser } = newUser;
    res.json({ token, user: safeUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
});

app.post('/api/auth/demo-login', async (req, res) => {
  try {
    const { role } = req.body;
    let targetEmail = 'arun.karthik@karka.edu';
    if (role === 'TEACHER') targetEmail = 'ananya.ramanathan@karka.edu';
    if (role === 'ADMIN') targetEmail = 'admin@karka.edu';

    let user = await UserRepository.getByEmail(targetEmail);
    
    // If demo user doesn't exist yet, re-run seed or fetch
    if (!user) {
      const allUsers = await UserRepository.getAll();
      const match = allUsers.find(u => u.role === role);
      if (match) {
        user = match;
      } else {
        // Create emergency demo user if seed was cleared
        const demoId = `u-${role.toLowerCase()}-demo`;
        const demoName = role === 'STUDENT' ? 'Arun Karthik' : role === 'TEACHER' ? 'Prof. Ananya Ramanathan' : 'Dr. S. Ranganathan';
        const demoUser: User = {
          id: demoId,
          name: demoName,
          email: targetEmail,
          passwordHash: bcrypt.hashSync('Password123!', 10),
          role: role as Role,
          status: 'ACTIVE',
          isVerified: true,
          avatar: role === 'STUDENT'
            ? 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80'
            : role === 'TEACHER'
            ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
          department: role === 'TEACHER' ? 'Computer Science & Engineering' : 'Computer Science & Engineering',
          institutionName: 'கற்க (Karka) Institute of Technology',
          createdAt: new Date().toISOString()
        };
        await UserRepository.create(demoUser);
        user = demoUser;
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await logAuditEvent({
      action: 'DEMO_LOGIN_SUCCESS',
      category: 'AUTH',
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      details: `Demo session switched to ${user.role} (${user.name})`,
      req
    });

    const { passwordHash: _, resetToken: __, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Demo authentication failed' });
  }
});

app.post('/api/auth/login', rateLimit(60000, 20), async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await UserRepository.getByEmail(cleanEmail);

    if (!user) {
      await logAuditEvent({
        action: 'AUTH_LOGIN_FAILED',
        category: 'SECURITY',
        actorId: 'anonymous',
        actorName: 'Anonymous',
        details: `Failed login attempt for non-existent email ${cleanEmail}`,
        req
      });
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.status === 'SUSPENDED') {
      await logAuditEvent({
        action: 'AUTH_LOGIN_BLOCKED',
        category: 'SECURITY',
        actorId: user.id,
        actorName: user.name,
        actorRole: user.role,
        details: `Suspended user attempted login`,
        req
      });
      return res.status(403).json({ error: 'This account has been suspended by an administrator.' });
    }

    // Support both password variations for pre-seeded demo accounts
    const isDemoAccount = ['alex.rivera@eduportal.edu', 'elena.rostova@eduportal.edu', 'admin@eduportal.edu', 'samantha.chen@eduportal.edu', 'marcus.brody@eduportal.edu', 'chloe.davis@eduportal.edu', 'marcus.vance@eduportal.edu', 'sarah.jenkins@eduportal.edu'].includes(cleanEmail);
    let isValid = bcrypt.compareSync(password, user.passwordHash);
    if (!isValid && isDemoAccount) {
      if (password === 'password123' || password === 'Password123!' || password === 'admin123' || password === 'demo123') {
        isValid = true;
      }
    }

    if (!isValid) {
      await logAuditEvent({
        action: 'AUTH_LOGIN_FAILED',
        category: 'SECURITY',
        actorId: user.id,
        actorName: user.name,
        actorRole: user.role,
        details: `Failed password login attempt for ${user.email}`,
        req
      });
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await logAuditEvent({
      action: 'AUTH_LOGIN_SUCCESS',
      category: 'AUTH',
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      details: `User logged in successfully`,
      req
    });

    const { passwordHash: _, resetToken: __, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Login failed' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await UserRepository.getById(req.user?.id!);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { passwordHash: _, resetToken: __, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// Update Profile
app.put('/api/auth/profile', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user?.id!;
    const { name, bio, phone, department, avatar } = req.body;
    
    const updated = await UserRepository.update(userId, {
      name: name ? name.trim() : undefined,
      bio,
      phone,
      department,
      avatar
    });

    if (!updated) return res.status(404).json({ error: 'User not found' });

    await logAuditEvent({
      action: 'USER_PROFILE_UPDATED',
      category: 'AUTH',
      actorId: updated.id,
      actorName: updated.name,
      actorRole: updated.role,
      details: 'User updated personal profile details',
      req
    });

    const { passwordHash: _, resetToken: __, ...safeUser } = updated;
    res.json({ message: 'Profile updated successfully', user: safeUser });
  } catch (err: any) {
    res.status(500).json({ error: 'Profile update failed' });
  }
});

// Change Password
app.post('/api/auth/change-password', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    const user = await UserRepository.getById(req.user?.id!);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isCurrentValid = bcrypt.compareSync(currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      return res.status(400).json({ error: 'Current password does not match' });
    }

    const newHash = bcrypt.hashSync(newPassword, 10);
    await UserRepository.update(user.id, { passwordHash: newHash });

    await logAuditEvent({
      action: 'AUTH_PASSWORD_CHANGE',
      category: 'SECURITY',
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      details: 'User changed account password',
      req
    });

    res.json({ message: 'Password changed successfully' });
  } catch (err: any) {
    res.status(500).json({ error: 'Password change failed' });
  }
});

// Forgot Password Request
app.post('/api/auth/forgot-password', rateLimit(60000, 5), async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await UserRepository.getByEmail(email.toLowerCase().trim());
    if (!user) {
      return res.json({ message: 'If an account exists with this email, recovery instructions have been dispatched.' });
    }

    const resetToken = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
    await UserRepository.update(user.id, {
      resetToken,
      resetTokenExpiry: Date.now() + 3600000
    });

    await logAuditEvent({
      action: 'AUTH_FORGOT_PASSWORD',
      category: 'AUTH',
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      details: `Password reset token requested for ${user.email}`,
      req
    });

    res.json({
      message: 'Recovery token generated. In a production SMTP environment, this is emailed.',
      resetToken,
      expiresIn: '1 hour'
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Password reset request failed' });
  }
});

// Reset Password with Token
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ error: 'Email, reset token, and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    const user = await UserRepository.getByEmail(email.toLowerCase().trim());
    if (!user || user.resetToken !== resetToken || !user.resetTokenExpiry || user.resetTokenExpiry < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired password reset token' });
    }

    const passwordHash = bcrypt.hashSync(newPassword, 10);
    await UserRepository.update(user.id, {
      passwordHash,
      resetToken: undefined,
      resetTokenExpiry: undefined
    });

    await logAuditEvent({
      action: 'AUTH_RESET_PASSWORD_SUCCESS',
      category: 'SECURITY',
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      details: `User reset password using recovery token`,
      req
    });

    res.json({ message: 'Password has been reset successfully. You may now log in.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Password reset execution failed' });
  }
});

// --- 2. FILE UPLOAD & ARTIFACT STORAGE ENGINE ---
app.post('/api/upload', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { name, data, mimeType } = req.body;
    if (!name || !data) {
      return res.status(400).json({ error: 'File name and data are required' });
    }

    let base64Data = data;
    if (data.includes(',')) {
      base64Data = data.split(',')[1];
    }

    const buffer = Buffer.from(base64Data, 'base64');
    const safeName = `${Date.now()}-${name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = path.join(UPLOADS_DIR, safeName);

    fs.writeFileSync(filePath, buffer);

    const fileUrl = `/api/files/${safeName}`;
    const uploadedFile: UploadedFile = {
      id: `file-${Date.now()}`,
      name: safeName,
      originalName: name,
      mimeType: mimeType || 'application/octet-stream',
      size: buffer.length,
      url: fileUrl,
      uploadedBy: req.user?.name || 'User',
      uploadedAt: new Date().toISOString()
    };

    await logAuditEvent({
      action: 'FILE_UPLOADED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      details: `Uploaded file: ${name} (${(buffer.length / 1024).toFixed(1)} KB)`,
      req
    });

    res.status(201).json({
      message: 'File uploaded successfully',
      file: uploadedFile
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    res.status(500).json({ error: error.message || 'File upload failed' });
  }
});

// --- 3. COURSES & ENROLLMENTS ---
app.get('/api/courses', async (req, res) => {
  try {
    const { category, search, teacherId } = req.query;
    const [allCourses, allEnrollments] = await Promise.all([
      CourseRepository.getAll(),
      EnrollmentRepository.getAll()
    ]);

    let results = allCourses;

    if (category && category !== 'All') {
      results = results.filter(c => c.category.toLowerCase() === String(category).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.teacherName.toLowerCase().includes(q)
      );
    }
    if (teacherId) {
      results = results.filter(c => c.teacherId === teacherId);
    }

    const enriched = results.map(course => {
      const studentCount = allEnrollments.filter(e => e.courseId === course.id && e.status === 'ACTIVE').length;
      return {
        ...course,
        enrolledCount: studentCount
      };
    });

    res.json(enriched);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const courseId = req.params.id;
    const [course, allUsers, allEnrollments, allAssignments, allExams] = await Promise.all([
      CourseRepository.getById(courseId),
      UserRepository.getAll(),
      EnrollmentRepository.getAll(),
      AssignmentRepository.getAll(),
      ExamRepository.getAll()
    ]);

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const teacher = allUsers.find(u => u.id === course.teacherId);
    const enrolledStudents = allEnrollments
      .filter(e => e.courseId === course.id && e.status === 'ACTIVE')
      .map(e => {
        const student = allUsers.find(u => u.id === e.studentId);
        return {
          id: e.studentId,
          name: student?.name || e.studentName,
          email: student?.email,
          avatar: student?.avatar,
          enrolledAt: e.enrolledAt
        };
      });

    const courseAssignments = allAssignments.filter(a => a.courseId === course.id);
    const courseExams = allExams.filter(e => e.courseId === course.id);

    res.json({
      ...course,
      teacher: teacher ? { id: teacher.id, name: teacher.name, avatar: teacher.avatar, bio: teacher.bio, department: teacher.department, rating: 4.9 } : null,
      enrolledStudents,
      assignments: courseAssignments,
      exams: courseExams
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch course details' });
  }
});

app.post('/api/courses/:id/enroll', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.user?.id!;
    const courseId = req.params.id;

    const course = await CourseRepository.getById(courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const studentEnrollments = await EnrollmentRepository.getByStudent(studentId);
    const existing = studentEnrollments.find(e => e.courseId === courseId);
    if (existing) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    const enrollment: Enrollment = {
      id: `en-${Date.now()}`,
      studentId,
      studentName: req.user?.name || 'Student',
      courseId,
      enrolledAt: new Date().toISOString(),
      status: 'ACTIVE'
    };

    await EnrollmentRepository.create(enrollment);

    await logAuditEvent({
      action: 'COURSE_ENROLLED',
      category: 'ACADEMIC',
      actorId: studentId,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: course.id,
      targetName: course.name,
      details: `Enrolled in course ${course.code}: ${course.name}`,
      req
    });

    res.json({ message: 'Enrolled successfully', enrollment });
  } catch (err: any) {
    res.status(500).json({ error: 'Course enrollment failed' });
  }
});

app.post('/api/courses', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { name, code, description, category, thumbnail, level, duration, maxSeats, syllabus, schedule } = req.body;
    if (!name || !code || !category) {
      return res.status(400).json({ error: 'Course name, code, and category are required' });
    }

    const teacher = await UserRepository.getById(req.body.teacherId || req.user?.id!);
    const newCourse: Course = {
      id: `c-${Date.now()}`,
      code: code.toUpperCase(),
      name,
      description: description || '',
      category,
      teacherId: teacher?.id || req.user?.id!,
      teacherName: teacher?.name || req.user?.name!,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
      level: level || 'Beginner',
      duration: duration || '12 Weeks',
      rating: 5.0,
      totalReviews: 1,
      featured: false,
      maxSeats: maxSeats || 50,
      syllabus: syllabus || [
        { week: 1, title: 'Introduction & Core Concepts', description: 'Overview and setup', duration: '3 hours', lessons: ['Setup', 'Core principles'] }
      ],
      schedule: schedule || [
        { day: 'Monday', time: '10:00 AM - 12:00 PM', room: 'Hall 201' }
      ]
    };

    await CourseRepository.create(newCourse);

    await logAuditEvent({
      action: 'COURSE_CREATED',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: newCourse.id,
      targetName: newCourse.name,
      details: `Created new course ${newCourse.code}`,
      req
    });

    res.status(201).json(newCourse);
  } catch (err: any) {
    res.status(500).json({ error: 'Course creation failed' });
  }
});

app.put('/api/courses/:id', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const courseId = req.params.id;
    const existing = await CourseRepository.getById(courseId);
    if (!existing) return res.status(404).json({ error: 'Course not found' });

    if (req.user?.role === 'TEACHER' && existing.teacherId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to modify another instructor course' });
    }

    const { name, code, description, category, thumbnail, level, duration, maxSeats, syllabus, schedule, featured } = req.body;
    const updated = await CourseRepository.update(courseId, {
      ...(name && { name }),
      ...(code && { code: code.toUpperCase() }),
      ...(description !== undefined && { description }),
      ...(category && { category }),
      ...(thumbnail && { thumbnail }),
      ...(level && { level }),
      ...(duration && { duration }),
      ...(maxSeats && { maxSeats: Number(maxSeats) }),
      ...(syllabus && { syllabus }),
      ...(schedule && { schedule }),
      ...(featured !== undefined && { featured: Boolean(featured) })
    });

    await logAuditEvent({
      action: 'COURSE_UPDATED',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: courseId,
      targetName: updated?.name,
      details: `Updated course ${updated?.code}`,
      req
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Course update failed' });
  }
});

app.delete('/api/courses/:id', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const courseId = req.params.id;
    const existing = await CourseRepository.getById(courseId);
    if (!existing) return res.status(404).json({ error: 'Course not found' });

    if (req.user?.role === 'TEACHER' && existing.teacherId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete another instructor course' });
    }

    await CourseRepository.delete(courseId);

    await logAuditEvent({
      action: 'COURSE_DELETED',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: courseId,
      targetName: existing.name,
      details: `Deleted course ${existing.code}`,
      req
    });

    res.json({ message: 'Course deleted successfully', id: courseId });
  } catch (err: any) {
    res.status(500).json({ error: 'Course deletion failed' });
  }
});

// --- 4. ATTENDANCE ROUTES ---
app.get('/api/attendance', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { courseId, studentId, date } = req.query;
    const [allAttendance, allUsers, allCourses] = await Promise.all([
      AttendanceRepository.getAll(),
      UserRepository.getAll(),
      CourseRepository.getAll()
    ]);

    let records = allAttendance;

    if (req.user?.role === 'STUDENT') {
      records = records.filter(r => r.studentId === req.user?.id);
    } else if (studentId) {
      records = records.filter(r => r.studentId === String(studentId));
    }

    if (courseId) {
      records = records.filter(r => r.courseId === String(courseId));
    }
    if (date) {
      records = records.filter(r => r.date === String(date));
    }

    const enriched = records.map(r => {
      const student = allUsers.find(u => u.id === r.studentId);
      const course = allCourses.find(c => c.id === r.courseId);
      return {
        ...r,
        studentName: student?.name || 'Unknown Student',
        studentEmail: student?.email,
        courseName: course?.name,
        courseCode: course?.code
      };
    });

    res.json(enriched);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve attendance' });
  }
});

app.post('/api/attendance/mark', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { courseId, date, records } = req.body;
    if (!courseId || !date || !Array.isArray(records)) {
      return res.status(400).json({ error: 'courseId, date, and records array are required' });
    }

    const course = await CourseRepository.getById(courseId);

    for (const item of records) {
      await AttendanceRepository.upsert({
        id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        courseId,
        studentId: item.studentId,
        date,
        present: Boolean(item.present),
        note: item.note
      });
    }

    await logAuditEvent({
      action: 'ATTENDANCE_MARKED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: courseId,
      targetName: course?.name,
      details: `Marked attendance for ${records.length} students on ${date}`,
      req
    });

    res.json({ message: 'Attendance recorded successfully', count: records.length });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to record attendance' });
  }
});

// --- 5. ASSIGNMENTS & SUBMISSIONS ---
app.get('/api/assignments', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { courseId } = req.query;
    const [allAssignments, allSubmissions, allEnrollments] = await Promise.all([
      AssignmentRepository.getAll(),
      SubmissionRepository.getAll(),
      EnrollmentRepository.getAll()
    ]);

    let assignments = allAssignments;
    if (courseId) {
      assignments = assignments.filter(a => a.courseId === String(courseId));
    }

    if (req.user?.role === 'STUDENT') {
      const studentId = req.user.id;
      const enriched = assignments.map(a => {
        const sub = allSubmissions.find(s => s.assignmentId === a.id && s.studentId === studentId);
        return {
          ...a,
          submission: sub || null,
          status: sub ? (sub.score !== undefined ? 'GRADED' : 'SUBMITTED') : (new Date(a.dueDate) < new Date() ? 'OVERDUE' : 'PENDING')
        };
      });
      return res.json(enriched);
    }

    const enriched = assignments.map(a => {
      const subs = allSubmissions.filter(s => s.assignmentId === a.id);
      const totalEnrolled = allEnrollments.filter(e => e.courseId === a.courseId && e.status === 'ACTIVE').length;
      return {
        ...a,
        submissionCount: subs.length,
        gradedCount: subs.filter(s => s.score !== undefined).length,
        totalEnrolled
      };
    });

    res.json(enriched);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

app.post('/api/assignments', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { courseId, title, description, dueDate, maxScore, instructions, attachmentUrl, attachmentName } = req.body;
    if (!courseId || !title || !dueDate) {
      return res.status(400).json({ error: 'courseId, title, and dueDate are required' });
    }

    const course = await CourseRepository.getById(courseId);
    const newAssignment: Assignment = {
      id: `asg-${Date.now()}`,
      courseId,
      courseName: course?.name || 'Course',
      title,
      description: description || '',
      dueDate,
      maxScore: maxScore || 100,
      instructions: instructions || '',
      attachmentUrl,
      attachmentName,
      createdAt: new Date().toISOString()
    };

    await AssignmentRepository.create(newAssignment);

    await logAuditEvent({
      action: 'ASSIGNMENT_CREATED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: newAssignment.id,
      targetName: newAssignment.title,
      details: `Created assignment for course ${course?.code}`,
      req
    });

    res.status(201).json(newAssignment);
  } catch (err: any) {
    res.status(500).json({ error: 'Assignment creation failed' });
  }
});

app.put('/api/assignments/:id', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const asgId = req.params.id;
    const existing = await AssignmentRepository.getById(asgId);
    if (!existing) return res.status(404).json({ error: 'Assignment not found' });

    const { title, description, dueDate, maxScore, instructions, attachmentUrl, attachmentName } = req.body;
    const updated = await AssignmentRepository.update(asgId, {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(dueDate && { dueDate }),
      ...(maxScore && { maxScore: Number(maxScore) }),
      ...(instructions !== undefined && { instructions }),
      ...(attachmentUrl !== undefined && { attachmentUrl }),
      ...(attachmentName !== undefined && { attachmentName })
    });

    await logAuditEvent({
      action: 'ASSIGNMENT_UPDATED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: asgId,
      targetName: updated?.title,
      details: `Updated assignment ${updated?.title}`,
      req
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Assignment update failed' });
  }
});

app.delete('/api/assignments/:id', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const asgId = req.params.id;
    const existing = await AssignmentRepository.getById(asgId);
    if (!existing) return res.status(404).json({ error: 'Assignment not found' });

    await AssignmentRepository.delete(asgId);

    await logAuditEvent({
      action: 'ASSIGNMENT_DELETED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: asgId,
      targetName: existing.title,
      details: `Deleted assignment ${existing.title}`,
      req
    });

    res.json({ message: 'Assignment deleted successfully', id: asgId });
  } catch (err: any) {
    res.status(500).json({ error: 'Assignment deletion failed' });
  }
});

app.get('/api/submissions', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { assignmentId, courseId } = req.query;
    let submissions = await SubmissionRepository.getAll();

    if (req.user?.role === 'STUDENT') {
      submissions = submissions.filter(s => s.studentId === req.user?.id);
    }

    if (assignmentId) {
      submissions = submissions.filter(s => s.assignmentId === String(assignmentId));
    }
    if (courseId) {
      submissions = submissions.filter(s => s.courseId === String(courseId));
    }

    res.json(submissions);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

app.post('/api/submissions', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { assignmentId, content, link, attachmentUrl, attachmentName } = req.body;
    if (!assignmentId || !content) {
      return res.status(400).json({ error: 'assignmentId and content are required' });
    }

    const assignment = await AssignmentRepository.getById(assignmentId);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

    const studentId = req.user?.id!;
    const studentName = req.user?.name || 'Student';

    let aiFeedback = '';
    try {
      const prompt = `Review this student assignment submission for "${assignment.title}" (${assignment.description}).
Student submission content: "${content}"
Provide 2 short constructive sentences: 1 key strength and 1 specific improvement tip.`;
      aiFeedback = await generateAIRecommendation(prompt);
    } catch (e) {
      aiFeedback = 'Submission received with clear structural logic. Review unit test coverage before final instructor grading.';
    }

    const submission: Submission = {
      id: `sub-${Date.now()}`,
      assignmentId,
      assignmentTitle: assignment.title,
      courseId: assignment.courseId,
      studentId,
      studentName,
      content,
      link,
      attachmentUrl,
      attachmentName,
      submittedAt: new Date().toISOString(),
      aiFeedback
    };

    const saved = await SubmissionRepository.upsert(submission);

    await logAuditEvent({
      action: 'ASSIGNMENT_SUBMITTED',
      category: 'ACADEMIC',
      actorId: studentId,
      actorName: studentName,
      actorRole: req.user?.role,
      targetId: assignment.id,
      targetName: assignment.title,
      details: `Submitted assignment ${assignment.title}`,
      req
    });

    res.status(201).json({ message: 'Assignment submitted successfully', submission: saved });
  } catch (err: any) {
    res.status(500).json({ error: 'Submission failed' });
  }
});

app.post('/api/submissions/:id/grade', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { score, feedback } = req.body;
    const sub = await SubmissionRepository.getById(req.params.id);
    if (!sub) return res.status(404).json({ error: 'Submission not found' });

    sub.score = Number(score);
    sub.feedback = feedback;
    sub.gradedAt = new Date().toISOString();
    sub.gradedBy = req.user?.name;

    const updated = await SubmissionRepository.upsert(sub);

    await logAuditEvent({
      action: 'SUBMISSION_GRADED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: sub.id,
      targetName: sub.studentName,
      details: `Graded submission: ${score} pts for ${sub.assignmentTitle}`,
      req
    });

    res.json({ message: 'Submission graded successfully', submission: updated });
  } catch (err: any) {
    res.status(500).json({ error: 'Grading failed' });
  }
});

// --- 6. EXAMS & GRADES ---
app.get('/api/exams', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { courseId } = req.query;
    let exams = await ExamRepository.getAll();
    if (courseId) {
      exams = exams.filter(e => e.courseId === String(courseId));
    }
    res.json(exams);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch exams' });
  }
});

app.post('/api/exams', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { courseId, title, examDate, maxScore, weightPercent } = req.body;
    if (!courseId || !title || !examDate) {
      return res.status(400).json({ error: 'courseId, title, and examDate are required' });
    }

    const course = await CourseRepository.getById(courseId);
    const newExam: Exam = {
      id: `ex-${Date.now()}`,
      courseId,
      courseName: course?.name || 'Course',
      title,
      examDate,
      maxScore: maxScore || 100,
      weightPercent: weightPercent || 25
    };

    await ExamRepository.create(newExam);

    await logAuditEvent({
      action: 'EXAM_CREATED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: newExam.id,
      targetName: newExam.title,
      details: `Scheduled exam for course ${course?.code}`,
      req
    });

    res.status(201).json(newExam);
  } catch (err: any) {
    res.status(500).json({ error: 'Exam creation failed' });
  }
});

app.put('/api/exams/:id', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const examId = req.params.id;
    const existing = await ExamRepository.getById(examId);
    if (!existing) return res.status(404).json({ error: 'Exam not found' });

    const { title, examDate, maxScore, weightPercent } = req.body;
    const updated = await ExamRepository.update(examId, {
      ...(title && { title }),
      ...(examDate && { examDate }),
      ...(maxScore && { maxScore: Number(maxScore) }),
      ...(weightPercent && { weightPercent: Number(weightPercent) })
    });

    await logAuditEvent({
      action: 'EXAM_UPDATED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: examId,
      targetName: updated?.title,
      details: `Updated exam ${updated?.title}`,
      req
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Exam update failed' });
  }
});

app.delete('/api/exams/:id', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const examId = req.params.id;
    const existing = await ExamRepository.getById(examId);
    if (!existing) return res.status(404).json({ error: 'Exam not found' });

    await ExamRepository.delete(examId);

    await logAuditEvent({
      action: 'EXAM_DELETED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: examId,
      targetName: existing.title,
      details: `Deleted exam ${existing.title}`,
      req
    });

    res.json({ message: 'Exam deleted successfully', id: examId });
  } catch (err: any) {
    res.status(500).json({ error: 'Exam deletion failed' });
  }
});

app.get('/api/grades', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { studentId, courseId } = req.query;
    let grades = await GradeRepository.getAll();

    if (req.user?.role === 'STUDENT') {
      grades = grades.filter(g => g.studentId === req.user?.id);
    } else if (studentId) {
      grades = grades.filter(g => g.studentId === String(studentId));
    }

    if (courseId) {
      grades = grades.filter(g => g.courseId === String(courseId));
    }

    res.json(grades);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch grades' });
  }
});

app.post('/api/grades', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { examId, studentId, score, remarks } = req.body;
    const [allExams, student] = await Promise.all([
      ExamRepository.getAll(),
      UserRepository.getById(studentId)
    ]);

    const exam = allExams.find(e => e.id === examId);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });

    const percentage = Math.round((Number(score) / exam.maxScore) * 100);

    const grade: Grade = {
      id: `gr-${Date.now()}`,
      examId,
      examTitle: exam.title,
      courseId: exam.courseId,
      courseName: exam.courseName,
      studentId,
      studentName: student?.name || 'Student',
      score: Number(score),
      maxScore: exam.maxScore,
      percentage,
      remarks,
      gradedAt: new Date().toISOString()
    };

    const saved = await GradeRepository.upsert(grade);

    await logAuditEvent({
      action: 'GRADE_RECORDED',
      category: 'ACADEMIC',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: studentId,
      targetName: student?.name,
      details: `Recorded grade for ${exam.title}: ${score}/${exam.maxScore} (${percentage}%)`,
      req
    });

    res.status(201).json({ message: 'Grade recorded', grade: saved });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to record grade' });
  }
});

app.delete('/api/grades/:id', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const gradeId = req.params.id;
    await GradeRepository.delete(gradeId);
    res.json({ message: 'Grade record deleted' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete grade record' });
  }
});

// --- 7. AI ENGINE & ACADEMIC INSIGHTS ---
app.post('/api/ai/subramani-chat', async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message text is required' });
    }

    const reply = await generateSubramaniChat(message, context);
    res.json({
      reply,
      timestamp: new Date().toISOString(),
      mascot: 'Subramani (சுப்ரமணி)'
    });
  } catch (err: any) {
    console.error('Subramani chat error:', err);
    res.status(500).json({ error: 'Failed to chat with Subramani' });
  }
});

// Teacher & Admin Student Roster Directory (Lists all 30 students with complete performance records)
app.get('/api/teachers/students-roster', async (req, res) => {
  try {
    const [allUsers, allEnrollments, allCourses] = await Promise.all([
      UserRepository.getAll(),
      EnrollmentRepository.getAll(),
      CourseRepository.getAll()
    ]);

    const studentUsers = allUsers.filter(u => u.role === 'STUDENT' && u.status !== 'SUSPENDED');
    const enrichedRoster = await Promise.all(
      studentUsers.map(async (student) => {
        const metrics = await calculateStudentMetrics(student.id);
        const enrollments = allEnrollments.filter(e => e.studentId === student.id && e.status === 'ACTIVE');
        const enrolledCourseNames = enrollments
          .map(e => allCourses.find(c => c.id === e.courseId)?.name)
          .filter(Boolean);

        return {
          id: student.id,
          name: student.name,
          email: student.email,
          avatar: student.avatar,
          department: student.department,
          phone: student.phone || '+91 98400 00000',
          bio: student.bio || 'Undergraduate student at கற்க (Karka) Institute of Technology.',
          enrolledCoursesCount: enrollments.length,
          enrolledCourses: enrolledCourseNames,
          metrics
        };
      })
    );

    res.json({
      totalStudents: enrichedRoster.length,
      students: enrichedRoster
    });
  } catch (err: any) {
    console.error('Failed to fetch full student roster:', err);
    res.status(500).json({ error: 'Failed to fetch student roster' });
  }
});

app.post('/api/ai/analyze-student', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const targetStudentId = req.body.studentId || req.user?.id;
    if (!targetStudentId) {
      return res.status(400).json({ error: 'studentId is required' });
    }

    if (req.user?.role === 'STUDENT' && targetStudentId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to access other student metrics' });
    }

    const [metrics, settings] = await Promise.all([
      calculateStudentMetrics(targetStudentId),
      SystemSettingsRepository.get()
    ]);

    const prompt = `Student Name: ${metrics.studentName}
Aggregate Attendance: ${metrics.aggregateAttendancePercent}%
Aggregate Assignment Score: ${metrics.aggregateAssignmentPercent}%
Aggregate Exam Score: ${metrics.aggregateExamPercent}%
Overall Academic Score: ${metrics.aggregateOverallPercent}%
Risk Assessment: ${metrics.isAtRisk ? 'AT RISK' : 'ON TRACK'} (Risk Score: ${metrics.riskScore}/100)
Weak Subjects: ${metrics.weakSubjects.length > 0 ? metrics.weakSubjects.join(', ') : 'None'}
Strong Subjects: ${metrics.strongSubjects.length > 0 ? metrics.strongSubjects.join(', ') : 'All courses'}
Specific Flagged Issues: ${metrics.riskReasons.join(' | ') || 'Good academic standing'}

Provide a 2-3 sentence personalized, encouraging, highly specific study recommendation for this student.`;

    const recommendationText = await generateAIRecommendation(prompt);

    const insight: AIInsight = {
      id: `ai-ins-${Date.now()}`,
      studentId: targetStudentId,
      studentName: metrics.studentName,
      riskScore: metrics.riskScore,
      isAtRisk: metrics.isAtRisk,
      riskReasons: metrics.riskReasons,
      weakSubjects: metrics.weakSubjects,
      strongSubjects: metrics.strongSubjects,
      attendancePercent: metrics.aggregateAttendancePercent,
      avgAssignmentScore: metrics.aggregateAssignmentPercent,
      avgExamScore: metrics.aggregateExamPercent,
      overallGradePercent: metrics.aggregateOverallPercent,
      recommendationText,
      actionableSteps: metrics.isAtRisk
        ? [
            `Attend targeted tutoring sessions in ${metrics.weakSubjects[0] || 'flagged subjects'}`,
            `Submit outstanding practice problem sets to recover assignment averages above ${settings.atRiskScoreThreshold || 50}%`,
            `Schedule office hours with instructor to review midterm exam proof techniques`
          ]
        : [
            'Maintain regular lecture attendance to preserve strong momentum',
            'Explore advanced honors projects and peer-tutor opportunities',
            'Prepare for upcoming capstone milestones'
          ],
      generatedAt: new Date().toISOString()
    };

    await AIInsightRepository.upsert(insight);

    res.json({
      metrics,
      insight,
      thresholds: {
        attendance: settings.atRiskAttendanceThreshold || 75,
        score: settings.atRiskScoreThreshold || 50
      }
    });
  } catch (error: any) {
    console.error('AI Analysis error:', error);
    res.status(500).json({ error: error.message || 'AI analysis generation failed' });
  }
});

// --- 8. REPORTS & CLASS SUMMARIES (Teacher & Admin) ---
app.get('/api/reports/class-summary', authenticateToken, requireRole(['TEACHER', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const allUsers = await UserRepository.getAll();
    const students = allUsers.filter(u => u.role === 'STUDENT' && u.status !== 'SUSPENDED');
    const studentReports = await Promise.all(students.map(s => calculateStudentMetrics(s.id)));

    const totalStudents = students.length;
    const atRiskStudents = studentReports.filter(s => s.isAtRisk);
    const avgAttendance = Math.round(studentReports.reduce((sum, s) => sum + s.aggregateAttendancePercent, 0) / (totalStudents || 1));
    const avgOverallGrade = Math.round(studentReports.reduce((sum, s) => sum + s.aggregateOverallPercent, 0) / (totalStudents || 1));

    res.json({
      totalStudents,
      atRiskCount: atRiskStudents.length,
      onTrackCount: totalStudents - atRiskStudents.length,
      averageAttendance: avgAttendance,
      averageGrade: avgOverallGrade,
      students: studentReports
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate class summary' });
  }
});

// --- 9. ADMIN OVERVIEW & USER MANAGEMENT ---
app.get('/api/admin/overview', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const [allUsers, courses, assignments, submissions, exams, announcements, auditLogs, settings] = await Promise.all([
      UserRepository.getAll(),
      CourseRepository.getAll(),
      AssignmentRepository.getAll(),
      SubmissionRepository.getAll(),
      ExamRepository.getAll(),
      AnnouncementRepository.getAll(),
      AuditLogRepository.getAll(150),
      SystemSettingsRepository.get()
    ]);

    const students = allUsers.filter(u => u.role === 'STUDENT');
    const teachers = allUsers.filter(u => u.role === 'TEACHER');

    const studentReports = await Promise.all(students.map(s => calculateStudentMetrics(s.id)));
    const atRiskCount = studentReports.filter(s => s.isAtRisk).length;

    res.json({
      totalUsers: allUsers.length,
      studentCount: students.length,
      teacherCount: teachers.length,
      courseCount: courses.length,
      assignmentCount: assignments.length,
      submissionCount: submissions.length,
      examCount: exams.length,
      atRiskStudentsCount: atRiskCount,
      announcementsCount: announcements.length,
      uploadedFilesCount: 0,
      auditLogsCount: auditLogs.length,
      systemSettings: settings,
      recentUsers: allUsers.slice(-6).map(({ passwordHash, resetToken, ...u }) => u)
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load admin overview' });
  }
});

app.get('/api/admin/users', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const allUsers = await UserRepository.getAll();
    const safeUsers = allUsers.map(({ passwordHash, resetToken, ...u }) => u);
    res.json(safeUsers);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load users' });
  }
});

// Toggle user status (ACTIVE / SUSPENDED)
app.patch('/api/admin/users/:id/status', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const user = await UserRepository.getById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'ADMIN') return res.status(400).json({ error: 'Cannot suspend administrator accounts' });

    const newStatus: UserStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const updated = await UserRepository.update(user.id, { status: newStatus });

    await logAuditEvent({
      action: 'USER_STATUS_TOGGLED',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: user.id,
      targetName: user.name,
      details: `Toggled user status to ${newStatus}`,
      req
    });

    const { passwordHash: _, resetToken: __, ...safeUser } = updated!;
    res.json({ message: `User status updated to ${newStatus}`, user: safeUser });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

// Admin Reset Password for User
app.post('/api/admin/users/:id/reset-password', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const user = await UserRepository.getById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { newPassword } = req.body;
    const pass = newPassword || 'password123';
    const passwordHash = bcrypt.hashSync(pass, 10);
    await UserRepository.update(user.id, { passwordHash });

    await logAuditEvent({
      action: 'ADMIN_PASSWORD_RESET',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: user.id,
      targetName: user.name,
      details: `Admin reset password for user ${user.email}`,
      req
    });

    res.json({ message: `Password reset successfully. New password: ${pass}` });
  } catch (err: any) {
    res.status(500).json({ error: 'Password reset failed' });
  }
});

// Admin Create User
app.post('/api/admin/users', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { name, email, role, department, phone, bio, password } = req.body;
    if (!name || !email || !role) {
      return res.status(400).json({ error: 'Name, email, and role are required' });
    }

    const existing = await UserRepository.getByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'A user with this email already exists' });
    }

    const pass = password || 'Password123!';
    const passwordHash = bcrypt.hashSync(pass, 10);

    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: role as Role,
      department: department || (role === 'TEACHER' ? 'Computer Science & Engineering' : 'Undergraduate Engineering'),
      bio: bio || '',
      phone: phone || '',
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80`,
      status: 'ACTIVE',
      isVerified: true,
      institutionName: 'கற்க (Karka) Institute of Technology',
      createdAt: new Date().toISOString()
    };

    await UserRepository.create(newUser);

    await logAuditEvent({
      action: 'ADMIN_USER_CREATED',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: newUser.id,
      targetName: newUser.name,
      details: `Admin created ${role} account for ${name} (${email})`,
      req
    });

    const { passwordHash: _, ...safeUser } = newUser;
    res.status(201).json({ message: 'User created successfully', user: safeUser });
  } catch (err: any) {
    res.status(500).json({ error: 'User creation failed' });
  }
});

// Admin Update User
app.put('/api/admin/users/:id', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.params.id;
    const user = await UserRepository.getById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { name, email, role, department, phone, bio, status } = req.body;
    const updated = await UserRepository.update(userId, {
      ...(name && { name }),
      ...(email && { email: email.toLowerCase().trim() }),
      ...(role && { role }),
      ...(department !== undefined && { department }),
      ...(phone !== undefined && { phone }),
      ...(bio !== undefined && { bio }),
      ...(status && { status })
    });

    await logAuditEvent({
      action: 'ADMIN_USER_UPDATED',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: userId,
      targetName: updated?.name,
      details: `Admin updated details for user ${updated?.name}`,
      req
    });

    const { passwordHash: _, ...safeUser } = updated!;
    res.json({ message: 'User updated successfully', user: safeUser });
  } catch (err: any) {
    res.status(500).json({ error: 'User update failed' });
  }
});

// Delete User
app.delete('/api/admin/users/:id', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const allUsers = await UserRepository.getAll();
    const user = allUsers.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.role === 'ADMIN' && allUsers.filter(u => u.role === 'ADMIN').length <= 1) {
      return res.status(400).json({ error: 'Cannot delete the only administrator' });
    }

    await UserRepository.delete(user.id);

    await logAuditEvent({
      action: 'USER_DELETED',
      category: 'ADMIN',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      targetId: user.id,
      targetName: user.name,
      details: `Deleted user ${user.name} (${user.email})`,
      req
    });

    res.json({ message: 'User deleted successfully', user: { id: user.id, name: user.name } });
  } catch (err: any) {
    res.status(500).json({ error: 'User deletion failed' });
  }
});

// --- 10. AUDIT LOGS (Admin) ---
app.get('/api/admin/audit-logs', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { category, search } = req.query;
    let logs = await AuditLogRepository.getAll(200);

    if (category && category !== 'ALL') {
      logs = logs.filter(l => l.category === category);
    }
    if (search) {
      const q = String(search).toLowerCase();
      logs = logs.filter(l =>
        l.action.toLowerCase().includes(q) ||
        l.actorName.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        (l.targetName && l.targetName.toLowerCase().includes(q))
      );
    }

    res.json(logs.slice(0, 150));
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// --- 11. SYSTEM SETTINGS (Admin) ---
app.get('/api/admin/settings', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const settings = await SystemSettingsRepository.get();
    res.json(settings);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

app.put('/api/admin/settings', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const {
      atRiskAttendanceThreshold,
      atRiskScoreThreshold,
      institutionName,
      institutionDomain,
      allowPublicRegistration,
      maintenanceMode
    } = req.body;

    const updated = await SystemSettingsRepository.update({
      atRiskAttendanceThreshold: atRiskAttendanceThreshold !== undefined ? Math.min(100, Math.max(10, Number(atRiskAttendanceThreshold))) : undefined,
      atRiskScoreThreshold: atRiskScoreThreshold !== undefined ? Math.min(100, Math.max(10, Number(atRiskScoreThreshold))) : undefined,
      institutionName,
      institutionDomain,
      allowPublicRegistration: allowPublicRegistration !== undefined ? Boolean(allowPublicRegistration) : undefined,
      maintenanceMode: maintenanceMode !== undefined ? Boolean(maintenanceMode) : undefined
    });

    await logAuditEvent({
      action: 'SETTINGS_UPDATED',
      category: 'SYSTEM',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      details: `Updated institutional system settings & AI diagnostic thresholds`,
      req
    });

    res.json({ message: 'Settings saved successfully', settings: updated });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// Restore / Seed Baseline Data
app.post('/api/admin/reset-database', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    await seedDatabase();

    await logAuditEvent({
      action: 'DATABASE_RESET',
      category: 'SYSTEM',
      actorId: req.user?.id,
      actorName: req.user?.name,
      actorRole: req.user?.role,
      details: 'Reset database to university baseline sample state',
      req
    });

    res.json({ message: 'Database reset to baseline state successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Database reset failed' });
  }
});

// Announcements
app.get('/api/announcements', async (req, res) => {
  try {
    const announcements = await AnnouncementRepository.getAll();
    res.json(announcements);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load announcements' });
  }
});

// Server Initialization & Vite Middleware Integration
async function startServer() {
  try {
    console.log('Initializing EduPortal PostgreSQL data layer...');
    await initializeDatabase();
    console.log('EduPortal PostgreSQL persistence ready.');
  } catch (err) {
    console.error('Database initialization error:', err);
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduPortal Server active at http://localhost:${PORT}`);
  });
}

startServer();
