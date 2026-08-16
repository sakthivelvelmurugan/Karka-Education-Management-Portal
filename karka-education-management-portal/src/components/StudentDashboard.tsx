import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CalendarCheck,
  FileText,
  Award,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  ExternalLink,
  ChevronRight,
  Upload,
  Send,
  X,
  Brain,
  GraduationCap,
  Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Course, Assignment, AttendanceRecord, Grade, StudentMetrics, AIInsight } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';
import { CourseDetailsModal } from './CourseDetailsModal';
import { AcademicReportModal } from './AcademicReportModal';
import { AttendanceHeatMap } from './AttendanceHeatMap';

interface StudentDashboardProps {
  setCurrentView: (view: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ setCurrentView }) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [metrics, setMetrics] = useState<StudentMetrics | null>(null);
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  // Assignment Submission Modal
  const [activeSubmissionAsg, setActiveSubmissionAsg] = useState<Assignment | null>(null);
  const [submissionContent, setSubmissionContent] = useState('');
  const [submissionLink, setSubmissionLink] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccessMsg, setSubmitSuccessMsg] = useState<string | null>(null);

  const loadStudentData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [allCourses, asgList, attList, grList, aiData] = await Promise.all([
        api.getCourses(),
        api.getAssignments(),
        api.getAttendance({ studentId: user.id }),
        api.getGrades({ studentId: user.id }),
        api.analyzeStudent(user.id)
      ]);

      setCourses(allCourses);
      setAssignments(asgList);
      setAttendance(attList);
      setGrades(grList);
      setMetrics(aiData.metrics);
      setInsight(aiData.insight);
    } catch (err) {
      console.error('Failed to load student dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentData();
  }, [user]);

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubmissionAsg || !submissionContent) return;
    setSubmitting(true);
    try {
      const res = await api.submitAssignment({
        assignmentId: activeSubmissionAsg.id,
        content: submissionContent,
        link: submissionLink
      });
      setSubmitSuccessMsg('Assignment submitted successfully! Instant AI feedback attached.');
      setTimeout(() => {
        setActiveSubmissionAsg(null);
        setSubmissionContent('');
        setSubmissionLink('');
        setSubmitSuccessMsg(null);
        loadStudentData();
      }, 1500);
    } catch (err: any) {
      alert(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingAssignments = assignments.filter(a => a.status === 'PENDING' || !a.submission);
  const totalAttendance = attendance.length;
  const presentAttendance = attendance.filter(a => a.present).length;
  const attendanceRate = totalAttendance > 0 ? Math.round((presentAttendance / totalAttendance) * 100) : 90;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. Student Profile Header & Welcome Banner */}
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
                  Welcome back, {user?.name}!
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                  STUDENT
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {user?.department || 'Undergraduate Computer Science'} • ID: {user?.id}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setCurrentView('student-progress')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Academic Analysis & Insights</span>
            </button>
            <button
              onClick={() => setReportModalOpen(true)}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold rounded-xl shadow-sm hover:-translate-y-0.5 transition-all flex items-center space-x-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Report Card</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* 2. Key Academic Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Score */}
        <GlassCard className="p-5 bg-white/90">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Academic Average</span>
            <Award className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900">
              {metrics?.aggregateOverallPercent || 84}%
            </span>
            <span className="text-xs font-semibold text-emerald-600">On Track</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Weighted across assignments & exams</p>
        </GlassCard>

        {/* Attendance Rate */}
        <GlassCard className="p-5 bg-white/90">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Attendance Rate</span>
            <CalendarCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-black ${attendanceRate < 75 ? 'text-rose-600' : 'text-slate-900'}`}>
              {attendanceRate}%
            </span>
            {attendanceRate < 75 ? (
              <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                Below 75% Trigger
              </span>
            ) : (
              <span className="text-xs font-semibold text-emerald-600">Good Standing</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">{presentAttendance} attended of {totalAttendance} sessions</p>
        </GlassCard>

        {/* Pending Assignments */}
        <GlassCard className="p-5 bg-white/90">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Pending Tasks</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900">
              {pendingAssignments.length}
            </span>
            <span className="text-xs font-medium text-slate-500">due soon</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {assignments.length - pendingAssignments.length} completed & submitted
          </p>
        </GlassCard>

        {/* Early-Warning Risk Level */}
        <GlassCard className={`p-5 ${metrics?.isAtRisk ? 'bg-rose-50/60 border-rose-200' : 'bg-emerald-50/60 border-emerald-200'}`}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px] text-slate-600">Academic Standing</span>
            {metrics?.isAtRisk ? (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-black ${metrics?.isAtRisk ? 'text-rose-700' : 'text-emerald-700'}`}>
              {metrics?.isAtRisk ? 'At-Risk' : 'Good Standing'}
            </span>
            <span className="text-[11px] font-bold text-slate-600">
              Score: {metrics?.riskScore || 15}/100
            </span>
          </div>
          <p className="text-[11px] text-slate-600 mt-1">
            {metrics?.isAtRisk ? `${metrics.riskReasons.length} flagged alert(s)` : 'Meeting all academic standards'}
          </p>
        </GlassCard>
      </div>

      {/* 3. AI Insights Preview Hero Card */}
      {insight && (
        <GlassCard className="p-6 bg-gradient-to-r from-blue-50/90 to-indigo-50/50 border border-blue-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center space-x-2 text-blue-700 font-bold text-xs">
              <Brain className="w-4 h-4 text-blue-600" />
              <span>Academic Advisor Recommendation</span>
            </div>
            <button
              onClick={() => setCurrentView('student-progress')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>Explore Detailed Study Plan</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed italic mb-4">
            "{insight.recommendationText}"
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {insight.actionableSteps.slice(0, 3).map((step, idx) => (
              <div key={idx} className="p-2.5 bg-white/90 rounded-xl border border-slate-200/80 text-xs text-slate-700 flex items-center space-x-2">
                <span className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>
                <span className="truncate">{step}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* 4. Student Attendance Heat Map Component */}
      <AttendanceHeatMap
        records={attendance}
        courses={courses}
        studentName={user?.name}
        showCourseFilter={true}
      />

      {/* 5. Main Two-Column Layout: Enrolled Courses & Assignments Due Soon */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: My Active Courses */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              <span>My Enrolled Courses ({courses.length})</span>
            </h2>
            <button
              onClick={() => setCurrentView('courses')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              + Browse Catalog
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {courses.map((course) => {
              const courseAtt = attendance.filter(a => a.courseId === course.id);
              const courseAttRate = courseAtt.length > 0
                ? Math.round((courseAtt.filter(a => a.present).length / courseAtt.length) * 100)
                : 100;
              const isAtRiskHere = courseAttRate < 75;

              return (
                <GlassCard
                  key={course.id}
                  className="p-5 flex flex-col justify-between hover:border-blue-300 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">
                        {course.code}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isAtRiskHere ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {isAtRiskHere ? '⚠️ Risk' : 'Active'}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-slate-900 line-clamp-1 mb-1">
                      {course.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mb-3">
                      Instructor: {course.teacherName}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between text-[11px]">
                        <span>Attendance Rate:</span>
                        <span className={`font-bold ${courseAttRate < 75 ? 'text-rose-600' : 'text-slate-800'}`}>
                          {courseAttRate}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span>Syllabus:</span>
                        <span className="font-semibold text-slate-700">{course.syllabus?.length || 0} Modules</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() => {
                        setSelectedCourse(course);
                        setCourseModalOpen(true);
                      }}
                      className="text-blue-600 font-semibold hover:underline flex items-center"
                    >
                      <span>Syllabus & Details</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </button>
                    <span className="text-[10px] text-slate-400">{course.schedule?.[0]?.day || 'Mon/Wed'}</span>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Assignments Queue & Submissions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Assignments & Submissions</span>
            </h2>
          </div>

          <div className="space-y-3">
            {assignments.length === 0 ? (
              <GlassCard className="p-6 text-center text-xs text-slate-500">
                No assignments scheduled.
              </GlassCard>
            ) : (
              assignments.map((asg) => {
                const sub = asg.submission;
                return (
                  <GlassCard key={asg.id} className="p-4 bg-white/95">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        {asg.courseName.split('&')[0]}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        sub?.score !== undefined
                          ? 'bg-emerald-100 text-emerald-800'
                          : sub
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {sub?.score !== undefined ? `Graded: ${sub.score}/${asg.maxScore}` : sub ? 'Submitted' : 'Pending'}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1 mb-1">
                      {asg.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mb-2.5">
                      {asg.description}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        Due: {new Date(asg.dueDate).toLocaleDateString()}
                      </span>

                      <button
                        onClick={() => {
                          setActiveSubmissionAsg(asg);
                          setSubmissionContent(sub?.content || '');
                          setSubmissionLink(sub?.link || '');
                        }}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg shadow-sm transition-all"
                      >
                        {sub ? 'View / Edit Submission' : 'Submit Solution'}
                      </button>
                    </div>
                  </GlassCard>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Course Modal */}
      <CourseDetailsModal
        course={selectedCourse}
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        isEnrolled={true}
      />

      {/* Academic Report Modal */}
      <AcademicReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        metrics={metrics}
        insight={insight}
      />

      {/* Assignment Submission Drawer/Modal */}
      {activeSubmissionAsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg">
            <GlassCard className="p-6 bg-white relative shadow-2xl">
              <button
                onClick={() => setActiveSubmissionAsg(null)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-4">
                <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 rounded">
                  {activeSubmissionAsg.courseName}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {activeSubmissionAsg.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Max Score: {activeSubmissionAsg.maxScore} pts • Due Date: {new Date(activeSubmissionAsg.dueDate).toLocaleDateString()}
                </p>
              </div>

              {submitSuccessMsg ? (
                <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold text-center">
                  <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-600" />
                  {submitSuccessMsg}
                </div>
              ) : (
                <form onSubmit={handleSubmitAssignment} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Written Answer / Architectural Solution *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={submissionContent}
                      onChange={(e) => setSubmissionContent(e.target.value)}
                      placeholder="Explain your approach, technical architecture, formulas, or steps..."
                      className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Repository / Artifact URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={submissionLink}
                      onChange={(e) => setSubmissionLink(e.target.value)}
                      placeholder="https://github.com/username/project-repo"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                    />
                  </div>

                  {activeSubmissionAsg.submission?.aiFeedback && (
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold text-blue-800">
                        <Brain className="w-3.5 h-3.5 text-blue-600" />
                        <span>Diagnostic Feedback</span>
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed italic">
                        {activeSubmissionAsg.submission.aiFeedback}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveSubmissionAsg(null)}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 flex items-center space-x-1.5"
                    >
                      {submitting ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Submit for Grading</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};
