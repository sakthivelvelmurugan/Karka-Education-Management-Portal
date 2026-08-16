import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Users,
  Award,
  CheckCircle2,
  TrendingUp,
  Brain,
  ShieldCheck,
  Star,
  ChevronRight,
  Calendar,
  Layers,
  GraduationCap,
  Play,
  Clock,
  BookMarked,
  FileText,
  AlertCircle,
  Building,
  KeyRound,
  Compass,
  Zap,
  BarChart3,
  CheckCircle,
  Lock,
  User
} from 'lucide-react';
import { Course, Announcement, StudentDashboardData } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';
import { CourseCard } from './CourseCard';
import { CourseDetailsModal } from './CourseDetailsModal';
import { useAuth } from '../context/AuthContext';

interface HomePageProps {
  setCurrentView: (view: string) => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  setCurrentView,
  onOpenAuthModal
}) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [studentData, setStudentData] = useState<StudentDashboardData | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseList, annList] = await Promise.all([
          api.getCourses(),
          api.getAnnouncements()
        ]);
        setCourses(courseList);
        setAnnouncements(annList);

        if (user && user.role === 'STUDENT') {
          try {
            const data = await api.getStudentDashboard();
            setStudentData(data);
          } catch (e) {
            console.warn('Failed to load student personal metrics on home:', e);
          }
        }
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleViewCourse = (course: Course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const handleEnroll = async (course: Course) => {
    if (!user) {
      onOpenAuthModal('login');
      return;
    }
    try {
      await api.enrollCourse(course.id);
      // Refresh student data
      if (user.role === 'STUDENT') {
        const data = await api.getStudentDashboard();
        setStudentData(data);
      }
      setCurrentView('student-dashboard');
    } catch (e: any) {
      alert(e.message || 'Enrollment failed');
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-300">
      {/* ========================================================================= */}
      {/* 1. TOP HERO SECTION: Conditional between Logged-in & Non-logged-in */}
      {/* ========================================================================= */}
      {!user ? (
        // --- NON-LOGGED-IN FEATURES & PLATFORM LANDING ---
        <section className="space-y-14">
          <div className="relative pt-6 pb-2">
            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
              {/* Institution / Platform Banner */}
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 text-blue-700 text-xs font-semibold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
                <span>கற்க (karka) • Education Management Portal</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight sm:leading-none">
                கற்க <br />
                <span className="text-blue-600">Education Management Platform</span>
              </h1>

              {/* Sub-headline */}
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
                A unified education management portal uniting courses, assignments, attendance tracking, examinations, and personalized academic performance diagnostics.
              </p>

              {/* Primary Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  id="hero-demo-public-btn"
                  onClick={() => setCurrentView('demo')}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
                >
                  <Play className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span>Try Interactive Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="hero-register-btn"
                  onClick={() => onOpenAuthModal('register')}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-slate-900/20 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
                >
                  <User className="w-4 h-4 text-blue-400" />
                  <span>Create Account</span>
                </button>

                <button
                  id="hero-login-btn"
                  onClick={() => onOpenAuthModal('login')}
                  className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 text-xs sm:text-sm font-bold rounded-xl shadow-xs hover:-translate-y-0.5 transition-all flex items-center space-x-2"
                >
                  <Lock className="w-4 h-4 text-slate-500" />
                  <span>Sign In</span>
                </button>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* CORE PLATFORM CAPABILITIES & FEATURES TOUR */}
          {/* ========================================================================= */}
          <section className="space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Designed for Academic Excellence
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Courses, assignments, attendance, and AI diagnostic insights in one cohesive system:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Feature 1: Attendance */}
              <GlassCard className="p-6 flex flex-col justify-between hover:shadow-md transition-all border border-slate-200/80">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4 shadow-xs">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                    Lecture Attendance Compliance
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Real-time lecture roll-call tracking with automated threshold enforcement. Instant policy alerts when attendance drops below 75%.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center space-x-2 text-[11px] font-semibold text-blue-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Automated Status Tracking</span>
                </div>
              </GlassCard>

              {/* Feature 2: AI Early Warning */}
              <GlassCard className="p-6 flex flex-col justify-between hover:shadow-md transition-all border border-slate-200/80">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4 shadow-xs">
                    <Brain className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                    AI Academic Diagnostic Engine
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Evaluates student attendance and coursework benchmarks in real time, generating personalized study roadmaps and interventions.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center space-x-2 text-[11px] font-semibold text-indigo-600">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Proactive Interventions</span>
                </div>
              </GlassCard>

              {/* Feature 3: Gradebook & Coursework */}
              <GlassCard className="p-6 flex flex-col justify-between hover:shadow-md transition-all border border-slate-200/80">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mb-4 shadow-xs">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                    Weighted Coursework & Gradebook
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Standardized academic grading: 40% Assignments, 40% Midterm/Final Examinations, and 20% Attendance, with online assignment submissions.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center space-x-2 text-[11px] font-semibold text-emerald-600">
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>40 / 40 / 20 Calculation</span>
                </div>
              </GlassCard>

              {/* Feature 4: Role-Based Workspaces */}
              <GlassCard className="p-6 flex flex-col justify-between hover:shadow-md transition-all border border-slate-200/80">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mb-4 shadow-xs">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                    Role-Gated Campus Ecosystem
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Dedicated, secure portals for Students (schedules, grades, AI advice), Teachers (roster attendance, grading), and Administrators (course management, user governance).
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center space-x-2 text-[11px] font-semibold text-amber-600">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>Student • Faculty • Admin</span>
                </div>
              </GlassCard>

              {/* Feature 5: Multi-Campus Security */}
              <GlassCard className="p-6 flex flex-col justify-between hover:shadow-md transition-all border border-slate-200/80">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 mb-4 shadow-xs">
                    <Building className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                    Comprehensive Curriculum
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    30+ Indian undergraduate & postgraduate engineering and science courses with syllabi, schedules, and active classroom management.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center space-x-2 text-[11px] font-semibold text-violet-600">
                  <BookOpen className="w-3.5 h-3.5 text-violet-600" />
                  <span>30+ Indian Courses</span>
                </div>
              </GlassCard>

              {/* Feature 6: Interactive Demo Card */}
              <GlassCard className="p-6 flex flex-col justify-between bg-gradient-to-br from-blue-900 to-indigo-900 text-white shadow-lg border-none">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-amber-300 mb-4">
                    <Play className="w-6 h-6 fill-amber-300" />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">
                    Interactive Demo Sandbox
                  </h3>
                  <p className="text-xs text-blue-100 leading-relaxed">
                    Experience all three roles instantly without signing in. Test live attendance roll-call, assignment submissions, and AI risk scoring.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10">
                  <button
                    onClick={() => setCurrentView('demo')}
                    className="w-full py-2 bg-white hover:bg-blue-50 text-blue-900 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-1.5"
                  >
                    <span>Launch Role Sandbox</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </GlassCard>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* FAST-TRACK INTERACTIVE DEMO SELECTOR FOR EVALUATION */}
          {/* ========================================================================= */}
          <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 relative overflow-hidden shadow-2xl">
            <div className="relative z-10 max-w-3xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Fast-Track Demo Evaluation</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Experience கற்க (karka) in 1-Click
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Select a persona below to immediately simulate the student attendance experience, instructor grade evaluations, or administrator campus overview.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <button
                  onClick={() => setCurrentView('demo')}
                  className="p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-left transition-all group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-blue-300 flex items-center justify-between">
                    <span>🎓 Student Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Arun Karthik • AI Risk Alerts</div>
                </button>

                <button
                  onClick={() => setCurrentView('demo')}
                  className="p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-left transition-all group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-blue-300 flex items-center justify-between">
                    <span>👩‍🏫 Faculty Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Prof. Ananya • Attendance & Grades</div>
                </button>

                <button
                  onClick={() => setCurrentView('demo')}
                  className="p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-left transition-all group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-blue-300 flex items-center justify-between">
                    <span>🛡️ Admin Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Dr. S. Ranganathan • Campus Portal</div>
                </button>
              </div>
            </div>
          </section>
        </section>
      ) : (
        // --- LOGGED-IN PERSONALIZED HERO & ACTION CENTER ---
        <section className="space-y-6">
          {/* Welcome Banner Card */}
          <GlassCard className="p-6 sm:p-8 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white relative overflow-hidden shadow-xl border-none">
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-blue-200 text-xs font-semibold">
                  <GraduationCap className="w-3.5 h-3.5 text-blue-300" />
                  <span>{user.institutionName || 'Stanford Institute of Technology'}</span>
                  <span>•</span>
                  <span>{user.role} PORTAL</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Welcome back, {user.name}!
                </h1>

                <p className="text-xs sm:text-sm text-blue-100 max-w-xl leading-relaxed">
                  {user.role === 'STUDENT' && 'Continue your active courses, check real-time attendance thresholds, and review personalized AI study roadmaps.'}
                  {user.role === 'TEACHER' && 'Manage your departmental courses, submit lecture attendance rosters, and evaluate student assignments.'}
                  {user.role === 'ADMIN' && 'Manage campus users, assign course faculties, and configure institutional access codes.'}
                </p>
              </div>

              {/* Quick Navigation Action Button */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  id="home-open-dashboard-btn"
                  onClick={() => {
                    if (user.role === 'STUDENT') setCurrentView('student-dashboard');
                    else if (user.role === 'TEACHER') setCurrentView('teacher-dashboard');
                    else setCurrentView('admin-dashboard');
                  }}
                  className="px-5 py-2.5 bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center space-x-2"
                >
                  <Layers className="w-4 h-4" />
                  <span>Open Full Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {user.role === 'STUDENT' && (
                  <button
                    id="home-open-progress-btn"
                    onClick={() => setCurrentView('student-progress')}
                    className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold rounded-xl transition-all flex items-center space-x-2"
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-300" />
                    <span>My Academic Progress</span>
                  </button>
                )}
              </div>
            </div>
          </GlassCard>

          {/* ========================================================================= */}
          {/* STUDENT CONTINUE COURSE & PROGRESS SECTION */}
          {/* ========================================================================= */}
          {user.role === 'STUDENT' && (
            <div className="space-y-6">
              {/* If student has active enrolled courses */}
              {studentData && studentData.enrolledCourses && studentData.enrolledCourses.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-800 flex items-center space-x-2">
                        <BookMarked className="w-5 h-5 text-blue-600" />
                        <span>Continue Your Courses</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Pick up right where you left off in your enrolled semester subjects
                      </p>
                    </div>

                    <button
                      onClick={() => setCurrentView('student-dashboard')}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
                    >
                      <span>View All in Dashboard</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {studentData.enrolledCourses.map((course) => {
                      const breakdown = studentData.metrics.courseBreakdown?.find(c => c.courseId === course.id);
                      const progress = breakdown ? breakdown.overallPercent : 0;

                      return (
                        <GlassCard key={course.id} className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-2">
                              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                                {course.code}
                              </span>
                              <span>{course.category}</span>
                            </div>

                            <h3 className="text-sm font-bold text-slate-900 line-clamp-1 mb-1">
                              {course.name}
                            </h3>
                            <p className="text-xs text-slate-500 mb-3">
                              Instructor: {course.teacherName}
                            </p>

                            {/* Progress bar */}
                            <div className="space-y-1 mb-4">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-600 font-medium">Overall Progress</span>
                                <span className="font-bold text-blue-600">{progress}%</span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => setCurrentView('student-dashboard')}
                            className="w-full py-2 px-3 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5"
                          >
                            <span>Continue Course</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </GlassCard>
                      );
                    })}
                  </div>
                </div>
              ) : (
                // --- NEW ACCOUNT EMPTY PROGRESS STATE ---
                <GlassCard className="p-8 text-center bg-white border border-dashed border-slate-300">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mx-auto mb-4 shadow-xs">
                    <Compass className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">
                    You are not enrolled in any courses yet
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
                    Every new student account begins with clean 0% progress. Explore your institution's course catalog to register for semester subjects.
                  </p>
                  <button
                    id="btn-empty-explore-courses"
                    onClick={() => setCurrentView('courses')}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all inline-flex items-center space-x-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Explore Institutional Courses</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </GlassCard>
              )}

              {/* Intelligent Academic Insights Widget */}
              {studentData?.insight && (
                <GlassCard className="p-6 bg-gradient-to-br from-indigo-50/70 via-blue-50/50 to-white border border-blue-200/80">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-500/20">
                        <Brain className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="text-sm font-bold text-slate-900">
                            Intelligent Academic Insights & Study Recommendations
                          </h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            studentData.insight.isAtRisk
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {studentData.insight.isAtRisk ? 'NEEDS ATTENTION' : 'ON TRACK'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Real-time AI diagnostic evaluation tailored for {studentData.insight.studentName}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setCurrentView('student-progress')}
                      className="px-3.5 py-1.5 bg-white hover:bg-blue-50 border border-slate-200 text-blue-600 text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center space-x-1.5"
                    >
                      <span>Full Academic Report</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 bg-white/80 p-3.5 rounded-xl border border-blue-100 leading-relaxed italic mb-4">
                    "{studentData.insight.recommendationText}"
                  </p>

                  {/* Actionable Steps */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {studentData.insight.actionableSteps?.slice(0, 3).map((step, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-[11px] text-slate-600 bg-white/60 p-2.5 rounded-lg border border-slate-100">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* INSTITUTIONAL COURSE CATALOG (ONLY FOR AUTHENTICATED USERS) */}
          {/* ========================================================================= */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  {user.institutionName || 'Institutional'} Course Offerings
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Academic curriculum provisioned and taught by your institution's faculty
                </p>
              </div>

              <button
                onClick={() => setCurrentView('courses')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
              >
                <span>View Full Catalog</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-80 bg-slate-100 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.slice(0, 3).map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onViewDetails={handleViewCourse}
                    onEnroll={handleEnroll}
                  />
                ))}
              </div>
            )}
          </section>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 2. CAMPUS & ACADEMIC ANNOUNCEMENTS */}
      {/* ========================================================================= */}
      {announcements.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
                <span>Campus & Academic Announcements</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Official notices from {user?.institutionName || 'University Administration'}
              </p>
            </div>
            <span className="text-xs text-slate-400 font-medium">Updated Daily</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {announcements.map((ann) => (
              <GlassCard key={ann.id} className="p-4 bg-white/95 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                    {ann.category}
                  </span>
                  <span>{ann.date}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 mb-1 line-clamp-1">
                  {ann.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {ann.content}
                </p>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
                  Author: {ann.author}
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 3. DISTINGUISHED FACULTY SPOTLIGHT */}
      {/* ========================================================================= */}
      <section>
        <div className="mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Distinguished Faculty & Instructors
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Learn from research leaders and university professors
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <GlassCard className="p-5 text-center">
            <img
              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80"
              alt="Prof. Ananya Ramanathan"
              className="w-16 h-16 rounded-full object-cover mx-auto ring-4 ring-blue-50 mb-3"
            />
            <h4 className="text-sm font-bold text-slate-800">Prof. Ananya Ramanathan</h4>
            <p className="text-xs text-blue-600 font-semibold mt-0.5">Computer Science & AI</p>
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">
              Specialist in Deep Learning, Natural Language Processing, and Generative Systems.
            </p>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-center space-x-3 text-xs text-slate-500">
              <span className="flex items-center text-amber-500 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                4.96 Rating
              </span>
              <span>•</span>
              <span>240 Students</span>
            </div>
          </GlassCard>

          <GlassCard className="p-5 text-center">
            <img
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80"
              alt="Dr. Murugan Swaminathan"
              className="w-16 h-16 rounded-full object-cover mx-auto ring-4 ring-blue-50 mb-3"
            />
            <h4 className="text-sm font-bold text-slate-800">Dr. Murugan Swaminathan</h4>
            <p className="text-xs text-blue-600 font-semibold mt-0.5">Algorithms & Data Structures</p>
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">
              Competitive programming, graph optimization, and algorithm complexity analysis.
            </p>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-center space-x-3 text-xs text-slate-500">
              <span className="flex items-center text-amber-500 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                4.92 Rating
              </span>
              <span>•</span>
              <span>310 Students</span>
            </div>
          </GlassCard>

          <GlassCard className="p-5 text-center">
            <img
              src="https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=200&auto=format&fit=crop&q=80"
              alt="Prof. Kavitha Balasubramanian"
              className="w-16 h-16 rounded-full object-cover mx-auto ring-4 ring-blue-50 mb-3"
            />
            <h4 className="text-sm font-bold text-slate-800">Prof. Kavitha Balasubramanian</h4>
            <p className="text-xs text-blue-600 font-semibold mt-0.5">Database Systems & Big Data</p>
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">
              Distributed SQL, query execution planning, and high-throughput data pipelines.
            </p>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-center space-x-3 text-xs text-slate-500">
              <span className="flex items-center text-amber-500 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                4.88 Rating
              </span>
              <span>•</span>
              <span>195 Students</span>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Course Details Modal */}
      <CourseDetailsModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEnroll={handleEnroll}
      />
    </div>
  );
};
