import React, { useState, useEffect } from 'react';
import {
  Users,
  CalendarCheck,
  FileText,
  Award,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  BookOpen,
  Sparkles,
  ChevronRight,
  Send,
  Save,
  Clock,
  X,
  Layers,
  GraduationCap,
  Download,
  Filter,
  Phone,
  Mail,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Course, Assignment, Submission, Exam, Grade, StudentMetrics, AIInsight } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';
import { AcademicReportModal } from './AcademicReportModal';

interface TeacherDashboardProps {
  setCurrentView: (view: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ setCurrentView }) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'attendance' | 'assignments' | 'exams' | 'roster' | 'at-risk'>('attendance');
  const [loading, setLoading] = useState(true);

  // Full 30 Students Roster State
  const [all30Students, setAll30Students] = useState<any[]>([]);
  const [rosterSearch, setRosterSearch] = useState('');
  const [rosterRiskFilter, setRosterRiskFilter] = useState<'ALL' | 'AT_RISK' | 'GOOD_STANDING'>('ALL');
  const [rosterDeptFilter, setRosterDeptFilter] = useState('ALL');
  const [loadingRoster, setLoadingRoster] = useState(false);

  // Selected Student for AI Report
  const [selectedStudentMetrics, setSelectedStudentMetrics] = useState<StudentMetrics | null>(null);
  const [selectedStudentInsight, setSelectedStudentInsight] = useState<AIInsight | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [generatingReportFor, setGeneratingReportFor] = useState<string | null>(null);

  // Attendance Form State
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, { present: boolean; note: string }>>({});
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [attendanceSuccess, setAttendanceSuccess] = useState(false);

  // Create Assignment Modal State
  const [isCreateAsgOpen, setIsCreateAsgOpen] = useState(false);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgDueDate, setAsgDueDate] = useState('');
  const [asgMaxScore, setAsgMaxScore] = useState(100);
  const [asgInstructions, setAsgInstructions] = useState('');

  // Grading Modal State
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(90);
  const [gradeFeedback, setGradeFeedback] = useState<string>('');
  const [savingGrade, setSavingGrade] = useState(false);

  // Create Exam Modal State
  const [isCreateExamOpen, setIsCreateExamOpen] = useState(false);
  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState('');
  const [examMaxScore, setExamMaxScore] = useState(100);
  const [examWeight, setExamWeight] = useState(30);

  // Record Exam Grade Modal State
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examStudentGrades, setExamStudentGrades] = useState<Record<string, { score: number; remarks: string }>>({});

  const loadTeacherData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const allCourses = await api.getCourses();
      setCourses(allCourses);
      const initialCourse = allCourses[0];
      if (initialCourse) {
        setSelectedCourseId(initialCourse.id);
      }

      const [asgList, subList, examList, grList, rosterRes] = await Promise.all([
        api.getAssignments(),
        api.getSubmissions(),
        api.getExams(),
        api.getGrades(),
        api.getTeacherStudentsRoster().catch(() => ({ totalStudents: 0, students: [] }))
      ]);

      setAssignments(asgList);
      setSubmissions(subList);
      setExams(examList);
      setGrades(grList);
      if (rosterRes?.students) {
        setAll30Students(rosterRes.students);
      }
    } catch (e) {
      console.error('Failed to load teacher dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchFullRoster = async () => {
    setLoadingRoster(true);
    try {
      const res = await api.getTeacherStudentsRoster();
      setAll30Students(res.students || []);
    } catch (e) {
      console.error('Failed to fetch roster:', e);
    } finally {
      setLoadingRoster(false);
    }
  };

  const handleOpenStudentAIReport = async (studentId: string) => {
    setGeneratingReportFor(studentId);
    try {
      const res = await api.analyzeStudent(studentId);
      setSelectedStudentMetrics(res.metrics);
      setSelectedStudentInsight(res.insight);
      setIsReportModalOpen(true);
    } catch (e) {
      console.error('Failed to generate report for student:', e);
    } finally {
      setGeneratingReportFor(null);
    }
  };

  useEffect(() => {
    loadTeacherData();
  }, [user]);

  // When selectedCourseId changes, fetch course details for enrolled students
  useEffect(() => {
    if (!selectedCourseId) return;
    const fetchEnrolled = async () => {
      try {
        const details = await api.getCourseDetails(selectedCourseId);
        setStudents(details.enrolledStudents || []);
        
        // Initialize attendance form
        const initialAtt: Record<string, { present: boolean; note: string }> = {};
        (details.enrolledStudents || []).forEach((s: any) => {
          initialAtt[s.id] = { present: true, note: '' };
        });
        setAttendanceRecords(initialAtt);
      } catch (e) {
        console.error(e);
      }
    };
    fetchEnrolled();
  }, [selectedCourseId]);

  const handleSaveAttendance = async () => {
    if (!selectedCourseId) return;
    setSavingAttendance(true);
    try {
      const records = Object.entries(attendanceRecords).map(([studentId, data]: [string, { present: boolean; note: string }]) => ({
        studentId,
        present: data.present,
        note: data.note
      }));

      await api.markAttendance({
        courseId: selectedCourseId,
        date: attendanceDate,
        records
      });

      setAttendanceSuccess(true);
      setTimeout(() => setAttendanceSuccess(false), 2500);
    } catch (err: any) {
      alert(err.message || 'Failed to save attendance');
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleMarkAllPresent = () => {
    const updated = { ...attendanceRecords };
    Object.keys(updated).forEach(id => {
      updated[id] = { ...updated[id], present: true };
    });
    setAttendanceRecords(updated);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !asgTitle || !asgDueDate) return;
    try {
      await api.createAssignment({
        courseId: selectedCourseId,
        title: asgTitle,
        description: asgDesc,
        dueDate: new Date(asgDueDate).toISOString(),
        maxScore: asgMaxScore,
        instructions: asgInstructions
      });
      setIsCreateAsgOpen(false);
      setAsgTitle('');
      setAsgDesc('');
      setAsgDueDate('');
      loadTeacherData();
    } catch (e: any) {
      alert(e.message || 'Failed to create assignment');
    }
  };

  const handleGradeSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;
    setSavingGrade(true);
    try {
      await api.gradeSubmission(gradingSubmission.id, {
        score: Number(gradeScore),
        feedback: gradeFeedback
      });
      setGradingSubmission(null);
      loadTeacherData();
    } catch (err: any) {
      alert(err.message || 'Grading failed');
    } finally {
      setSavingGrade(false);
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !examTitle || !examDate) return;
    try {
      await api.createExam({
        courseId: selectedCourseId,
        title: examTitle,
        examDate: new Date(examDate).toISOString(),
        maxScore: examMaxScore,
        weightPercent: examWeight
      });
      setIsCreateExamOpen(false);
      setExamTitle('');
      setExamDate('');
      loadTeacherData();
    } catch (e: any) {
      alert(e.message || 'Failed to create exam');
    }
  };

  const handleSaveExamGrade = async (examId: string, studentId: string) => {
    const data = examStudentGrades[studentId];
    if (!data || data.score === undefined) return;
    try {
      await api.recordGrade({
        examId,
        studentId,
        score: Number(data.score),
        remarks: data.remarks
      });
      alert('Exam grade recorded successfully');
      loadTeacherData();
    } catch (e: any) {
      alert(e.message || 'Failed to record grade');
    }
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  const pendingSubmissions = submissions.filter(s => s.score === undefined);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. Welcome & Faculty Header */}
      <GlassCard className="p-6 sm:p-8 bg-gradient-to-r from-blue-50/70 via-white to-white border border-blue-200/60">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-4 ring-blue-500/20 shadow-md"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                  {user?.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                  FACULTY / TEACHER
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {user?.department || 'Computer Science & AI'} • Faculty Portal
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setCurrentView('reports')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Institutional AI Risk Reports</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* 2. Key Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5 bg-white/90">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Courses</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{courses.length}</div>
          <p className="text-[11px] text-slate-400 mt-1">Accredited institutional curricula</p>
        </GlassCard>

        <GlassCard className="p-5 bg-white/90">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Enrolled</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {courses.reduce((acc, c) => acc + (c.enrolledCount || 8), 0)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Students across all lecture sections</p>
        </GlassCard>

        <GlassCard className="p-5 bg-white/90">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Pending Grading</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600">
            {pendingSubmissions.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Submissions awaiting score & feedback</p>
        </GlassCard>

        <GlassCard className="p-5 bg-rose-50/70 border-rose-200">
          <div className="flex items-center justify-between text-xs text-rose-700 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">At-Risk Alerts</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700">1 Student</div>
          <p className="text-[11px] text-rose-600 mt-1">Trigger: Attendance &lt; 75% or Score &lt; 50%</p>
        </GlassCard>
      </div>

      {/* 3. Course Selector Bar */}
      <GlassCard className="p-4 bg-white/95 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-700 whitespace-nowrap">
            Selected Course:
          </label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-800 w-full sm:w-80"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Academic Module Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              activeTab === 'attendance'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Attendance</span>
          </button>

          <button
            onClick={() => setActiveTab('assignments')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              activeTab === 'assignments'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Assignments ({assignments.filter(a => a.courseId === selectedCourseId).length})</span>
          </button>

          <button
            onClick={() => setActiveTab('exams')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              activeTab === 'exams'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Exams & Grades</span>
          </button>

          <button
            id="btn-tab-teacher-roster"
            onClick={() => setActiveTab('roster')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              activeTab === 'roster'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>All 30 Students Roster</span>
            <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-[10px] font-black">
              {all30Students.length || 30}
            </span>
          </button>
        </div>
      </GlassCard>

      {/* 4. Tab 1: Attendance Marking Module */}
      {activeTab === 'attendance' && (
        <GlassCard className="p-6 bg-white/95 space-y-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Mark Lecture Attendance — {selectedCourse?.code}
              </h3>
              <p className="text-xs text-slate-500">
                Institutional attendance feeds directly into AI Early-Warning risk calculations (&lt;75% threshold).
              </p>
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium"
              />
              <button
                type="button"
                onClick={handleMarkAllPresent}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all"
              >
                Mark All Present
              </button>
            </div>
          </div>

          {attendanceSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Attendance recorded and synchronized with institutional database!</span>
            </div>
          )}

          {students.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No students currently enrolled in this course.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Student Name & ID</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3">Session Notes / Absence Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student) => {
                    const record = attendanceRecords[student.id] || { present: true, note: '' };
                    return (
                      <tr key={student.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-800">
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px]">
                              {student.name[0]}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800">{student.name}</p>
                              <p className="text-[10px] text-slate-400">{student.id}</p>
                            </div>
                          </div>
                        </td>

                        <td className="p-3 text-center">
                          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl">
                            <button
                              type="button"
                              onClick={() => {
                                setAttendanceRecords({
                                  ...attendanceRecords,
                                  [student.id]: { ...record, present: true }
                                });
                              }}
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                record.present ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAttendanceRecords({
                                  ...attendanceRecords,
                                  [student.id]: { ...record, present: false }
                                });
                              }}
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                !record.present ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600'
                              }`}
                            >
                              Absent
                            </button>
                          </div>
                        </td>

                        <td className="p-3">
                          <input
                            type="text"
                            value={record.note}
                            onChange={(e) => {
                              setAttendanceRecords({
                                ...attendanceRecords,
                                [student.id]: { ...record, note: e.target.value }
                              });
                            }}
                            placeholder="Optional note (e.g. Excused illness, Medical note)..."
                            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveAttendance}
              disabled={savingAttendance}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 flex items-center space-x-1.5"
            >
              {savingAttendance ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save & Record Attendance Session</span>
                </>
              )}
            </button>
          </div>
        </GlassCard>
      )}

      {/* 5. Tab 2: Assignments & Submissions Grading */}
      {activeTab === 'assignments' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Header & Create Button */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Course Assignments & Submissions Queue
              </h3>
              <p className="text-xs text-slate-500">
                Create new problem sets or grade incoming student work with AI assist diagnostics.
              </p>
            </div>

            <button
              onClick={() => setIsCreateAsgOpen(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Assignment</span>
            </button>
          </div>

          {/* Submissions Review List */}
          <GlassCard className="p-6 bg-white/95 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Student Submissions Queue ({submissions.filter(s => s.courseId === selectedCourseId).length})
            </h4>

            {submissions.filter(s => s.courseId === selectedCourseId).length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No student submissions submitted yet for this course.</p>
            ) : (
              <div className="space-y-3">
                {submissions.filter(s => s.courseId === selectedCourseId).map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/60 hover:bg-white transition-all space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded mr-2">
                          {sub.assignmentTitle}
                        </span>
                        <span className="text-xs font-bold text-slate-900">Student: {sub.studentName}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[11px] text-slate-400">
                          Submitted: {new Date(sub.submittedAt).toLocaleDateString()}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          sub.score !== undefined ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {sub.score !== undefined ? `Graded: ${sub.score}/100` : 'Pending Grade'}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-700">
                      <p className="font-semibold text-slate-900 text-[11px] mb-1">Student Answer:</p>
                      <p className="leading-relaxed">{sub.content}</p>
                      {sub.link && (
                        <p className="mt-2 text-[11px] text-blue-600 font-medium truncate">
                          Attachment: <a href={sub.link} target="_blank" rel="noreferrer" className="underline">{sub.link}</a>
                        </p>
                      )}
                    </div>

                    {sub.aiFeedback && (
                      <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-lg text-xs space-y-0.5">
                        <span className="text-[10px] font-bold text-blue-800 flex items-center">
                          <Sparkles className="w-3 h-3 mr-1 text-blue-600" />
                          AI Pre-Grading Diagnostic
                        </span>
                        <p className="text-slate-700 text-[11px] italic leading-relaxed">{sub.aiFeedback}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      {sub.feedback ? (
                        <p className="text-xs text-slate-600 italic">
                          <strong>Instructor Remark:</strong> "{sub.feedback}"
                        </p>
                      ) : (
                        <span className="text-xs text-slate-400">No instructor feedback recorded yet.</span>
                      )}

                      <button
                        onClick={() => {
                          setGradingSubmission(sub);
                          setGradeScore(sub.score || 90);
                          setGradeFeedback(sub.feedback || '');
                        }}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm"
                      >
                        {sub.score !== undefined ? 'Update Grade' : 'Grade & Enter Remarks'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* 6. Tab 3: Exams & Grades Management */}
      {activeTab === 'exams' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Examination Management & Grade Recording
              </h3>
              <p className="text-xs text-slate-500">
                Exams with scores &lt; 50% automatically feed into the student risk alert matrix.
              </p>
            </div>

            <button
              onClick={() => setIsCreateExamOpen(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Exam</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.filter(e => e.courseId === selectedCourseId).map((exam) => (
              <GlassCard key={exam.id} className="p-5 bg-white/95 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">
                    {exam.courseName}
                  </span>
                  <span className="text-xs text-slate-400">
                    Weight: {exam.weightPercent}%
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900">{exam.title}</h4>
                <p className="text-xs text-slate-500 flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Date: {new Date(exam.examDate).toLocaleDateString()} • Max: {exam.maxScore} pts
                </p>

                <div className="pt-2 border-t border-slate-100">
                  <h5 className="text-xs font-bold text-slate-800 mb-2">Student Grades</h5>
                  <div className="space-y-2">
                    {students.map((st) => {
                      const existingGrade = grades.find(g => g.examId === exam.id && g.studentId === st.id);
                      return (
                        <div key={st.id} className="p-2 bg-slate-50 rounded-lg flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{st.name}</span>
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              placeholder="Score"
                              defaultValue={existingGrade?.score || ''}
                              onChange={(e) => {
                                setExamStudentGrades({
                                  ...examStudentGrades,
                                  [st.id]: {
                                    score: Number(e.target.value),
                                    remarks: examStudentGrades[st.id]?.remarks || 'Recorded by instructor'
                                  }
                                });
                              }}
                              className="w-16 px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-center"
                            />
                            <button
                              onClick={() => handleSaveExamGrade(exam.id, st.id)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* 5. Tab 4: All 30 Students Roster */}
      {activeTab === 'roster' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Header & Controls */}
          <GlassCard className="p-6 bg-white/95 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-black text-slate-900">
                    Institutional Student Cohort Roster
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-100 text-blue-800 border border-blue-200">
                    {all30Students.length} Enrolled Tamil Students
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Complete directory of all registered students with real-time attendance, cumulative academic grades, and instant AI Diagnostic triggers.
                </p>
              </div>

              <button
                onClick={fetchFullRoster}
                disabled={loadingRoster}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${loadingRoster ? 'animate-spin' : ''}`} />
                <span>Sync Roster</span>
              </button>
            </div>

            {/* Filters and Search Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                  placeholder="Search name, register ID, email..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              {/* Risk Filter */}
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                <select
                  value={rosterRiskFilter}
                  onChange={(e) => setRosterRiskFilter(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="ALL">All Risk Standings</option>
                  <option value="AT_RISK">⚠️ At-Risk Only (&lt;75% Att. or &lt;50% Grade)</option>
                  <option value="GOOD_STANDING">✅ Good Standing Only</option>
                </select>
              </div>

              {/* Department Filter */}
              <select
                value={rosterDeptFilter}
                onChange={(e) => setRosterDeptFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="ALL">All Departments</option>
                <option value="Computer Science">Computer Science & AI</option>
                <option value="Artificial Intelligence">Artificial Intelligence & DS</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Data Science">Data Science</option>
              </select>
            </div>
          </GlassCard>

          {/* Student Grid / List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {all30Students
              .filter((st) => {
                const matchSearch =
                  st.name.toLowerCase().includes(rosterSearch.toLowerCase()) ||
                  st.email.toLowerCase().includes(rosterSearch.toLowerCase()) ||
                  (st.studentId && st.studentId.toLowerCase().includes(rosterSearch.toLowerCase())) ||
                  (st.department && st.department.toLowerCase().includes(rosterSearch.toLowerCase()));

                const isAtRisk = st.atRisk || st.attendanceRate < 75 || st.gradeAverage < 50;
                const matchRisk =
                  rosterRiskFilter === 'ALL'
                    ? true
                    : rosterRiskFilter === 'AT_RISK'
                    ? isAtRisk
                    : !isAtRisk;

                const matchDept =
                  rosterDeptFilter === 'ALL' ? true : st.department?.includes(rosterDeptFilter);

                return matchSearch && matchRisk && matchDept;
              })
              .map((st) => {
                const isAtRisk = st.atRisk || st.attendanceRate < 75 || st.gradeAverage < 50;
                const isAnalyzingThis = generatingReportFor === st.id;

                return (
                  <GlassCard
                    key={st.id}
                    className={`p-5 bg-white transition-all hover:shadow-md border ${
                      isAtRisk ? 'border-amber-300/80 bg-amber-50/20' : 'border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center space-x-3">
                        <img
                          src={st.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`}
                          alt={st.name}
                          className="w-12 h-12 rounded-xl object-cover ring-2 ring-blue-500/20 shadow-sm"
                        />
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{st.name}</span>
                          </h4>
                          <span className="text-[11px] font-mono font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                            {st.studentId || st.id.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isAtRisk
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {isAtRisk ? '⚠️ At-Risk' : '✅ Good Standing'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-2.5 font-medium">
                      {st.department || 'Computer Science & AI'} • Year {st.year || 3}
                    </p>

                    {/* Academic Performance Metrics */}
                    <div className="grid grid-cols-2 gap-2 mt-3.5 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Attendance</div>
                        <div className="text-sm font-black text-slate-800 flex items-center space-x-1">
                          <span className={st.attendanceRate < 75 ? 'text-rose-600' : 'text-emerald-600'}>
                            {st.attendanceRate}%
                          </span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            ({st.totalClassesAttended || 0}/{st.totalClasses || 0})
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Overall Grade</div>
                        <div className="text-sm font-black text-slate-800 flex items-center space-x-1">
                          <span className={st.gradeAverage < 50 ? 'text-rose-600' : 'text-blue-600'}>
                            {st.gradeAverage}%
                          </span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            ({st.gradeAverage >= 85 ? 'Grade A' : st.gradeAverage >= 70 ? 'Grade B' : st.gradeAverage >= 50 ? 'Grade C' : 'Grade F'})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Contact & Actions */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-slate-400 truncate max-w-[140px]" title={st.email}>
                        {st.email}
                      </div>

                      <button
                        onClick={() => handleOpenStudentAIReport(st.id)}
                        disabled={isAnalyzingThis}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center space-x-1.5 transition-all shrink-0"
                      >
                        {isAnalyzingThis ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                        )}
                        <span>{isAnalyzingThis ? 'Analyzing...' : 'AI Report'}</span>
                      </button>
                    </div>
                  </GlassCard>
                );
              })}
          </div>
        </div>
      )}

      {/* Modal: Create Assignment */}
      {isCreateAsgOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md">
            <GlassCard className="p-6 bg-white shadow-2xl relative">
              <button
                onClick={() => setIsCreateAsgOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-bold text-slate-900 mb-1">
                Create Course Assignment
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Assign problem sets, code repositories, or analytical essays to enrolled students.
              </p>

              <form onSubmit={handleCreateAssignment} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={asgTitle}
                    onChange={(e) => setAsgTitle(e.target.value)}
                    placeholder="e.g. Distributed Consensus Lab"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={asgDesc}
                    onChange={(e) => setAsgDesc(e.target.value)}
                    placeholder="Provide overview and objectives..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date *</label>
                    <input
                      type="date"
                      required
                      value={asgDueDate}
                      onChange={(e) => setAsgDueDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Max Score</label>
                    <input
                      type="number"
                      value={asgMaxScore}
                      onChange={(e) => setAsgMaxScore(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateAsgOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md"
                  >
                    Publish Assignment
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        </div>
      )}

      {/* Modal: Grade Submission */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-lg">
            <GlassCard className="p-6 bg-white shadow-2xl relative">
              <button
                onClick={() => setGradingSubmission(null)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-bold text-slate-900 mb-1">
                Grade Submission: {gradingSubmission.studentName}
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Assignment: {gradingSubmission.assignmentTitle}
              </p>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 mb-4 max-h-40 overflow-y-auto">
                <p className="font-bold text-slate-900 mb-1">Student Answer:</p>
                <p className="leading-relaxed">{gradingSubmission.content}</p>
              </div>

              <form onSubmit={handleGradeSubmission} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Score (out of 100) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={gradeScore}
                    onChange={(e) => setGradeScore(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Instructor Feedback & Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={gradeFeedback}
                    onChange={(e) => setGradeFeedback(e.target.value)}
                    placeholder="Provide constructive feedback..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setGradingSubmission(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingGrade}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md"
                  >
                    Save Grade
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        </div>
      )}

      {/* Modal: Create Exam */}
      {isCreateExamOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md">
            <GlassCard className="p-6 bg-white shadow-2xl relative">
              <button
                onClick={() => setIsCreateExamOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-bold text-slate-900 mb-1">
                Schedule New Examination
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Set midterm, quiz, or final assessment details.
              </p>

              <form onSubmit={handleCreateExam} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Title *</label>
                  <input
                    type="text"
                    required
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    placeholder="e.g. Midterm: Distributed Protocols"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Date *</label>
                    <input
                      type="date"
                      required
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (%)</label>
                    <input
                      type="number"
                      value={examWeight}
                      onChange={(e) => setExamWeight(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateExamOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md"
                  >
                    Schedule Exam
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};
