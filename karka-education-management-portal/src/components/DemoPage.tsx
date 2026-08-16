import React from 'react';
import {
  GraduationCap,
  BookOpen,
  Layers,
  ShieldCheck,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Calendar,
  FileText,
  BarChart3,
  UserCheck,
  Sliders,
  Play,
  Lock,
  Zap,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from './GlassCard';

interface DemoPageProps {
  setCurrentView: (view: string) => void;
}

export const DemoPage: React.FC<DemoPageProps> = ({ setCurrentView }) => {
  const { switchDemoUser, user } = useAuth();
  const [loadingRole, setLoadingRole] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleLaunchRole = async (role: 'STUDENT' | 'TEACHER' | 'ADMIN') => {
    setError(null);
    setLoadingRole(role);
    try {
      await switchDemoUser(role);
      if (role === 'STUDENT') setCurrentView('student-dashboard');
      else if (role === 'TEACHER') setCurrentView('teacher-dashboard');
      else if (role === 'ADMIN') setCurrentView('admin-dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to switch to demo workspace. Please try again.');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-200">
      {/* 1. Header Hero Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span>Interactive Multi-Role Simulation Sandbox</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Explore கற்க (karka) by Role
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Select any of the three pre-configured institutional accounts below to test real workflows, live attendance tracking, assignment grading, and AI early-warning diagnostics.
        </p>

        {error && (
          <div className="max-w-md mx-auto p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-center space-x-2">
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* 2. Three Interactive Persona Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {/* STUDENT ROLE CARD */}
        <div className="flex flex-col bg-white rounded-2xl border-2 border-blue-100 hover:border-blue-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-0 opacity-60 group-hover:scale-110 transition-transform" />
          
          <div className="relative z-10 flex-1 space-y-5">
            {/* Header / Avatar */}
            <div className="flex items-center space-x-3.5">
              <img
                src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80"
                alt="Arun Karthik"
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-blue-500/20 shadow-md"
              />
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 uppercase tracking-wide">
                  Student Persona
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">Arun Karthik</h3>
                <p className="text-xs text-slate-500">B.Tech Computer Science & Engineering</p>
              </div>
            </div>

            {/* Account Credentials Pill */}
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-600 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Demo Login:</span>
              <code className="text-[11px] font-mono font-semibold text-blue-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                arun.karthik@karka.edu
              </code>
            </div>

            {/* Core Capabilities Checklist */}
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Student Features to Try:
              </p>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Access enrolled active courses (CS-301, AI-402, MATH-205)</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Upload & submit assignments with document attachments</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Monitor live lecture attendance % and risk threshold status</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Calculate GPA and review examination grades</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Generate personalized AI study intervention roadmaps</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Action CTA */}
          <div className="relative z-10 pt-6 mt-6 border-t border-slate-100">
            <button
              id="btn-launch-student-demo"
              disabled={loadingRole !== null}
              onClick={() => handleLaunchRole('STUDENT')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-md ${
                user?.role === 'STUDENT'
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/20'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20 hover:-translate-y-0.5'
              } disabled:opacity-60`}
            >
              {loadingRole === 'STUDENT' ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>
                    {user?.role === 'STUDENT' ? 'Current Active Workspace' : 'Launch Student Workspace'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* TEACHER ROLE CARD */}
        <div className="flex flex-col bg-white rounded-2xl border-2 border-indigo-100 hover:border-indigo-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-0 opacity-60 group-hover:scale-110 transition-transform" />
          
          <div className="relative z-10 flex-1 space-y-5">
            {/* Header / Avatar */}
            <div className="flex items-center space-x-3.5">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80"
                alt="Prof. Ananya Ramanathan"
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/20 shadow-md"
              />
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-800 uppercase tracking-wide">
                  Faculty Persona
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">Prof. Ananya Ramanathan</h3>
                <p className="text-xs text-slate-500">Department of Computer Science & AI</p>
              </div>
            </div>

            {/* Account Credentials Pill */}
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-600 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Demo Login:</span>
              <code className="text-[11px] font-mono font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                ananya.ramanathan@karka.edu
              </code>
            </div>

            {/* Core Capabilities Checklist */}
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Faculty Features to Try:
              </p>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span>Mark roll-call lecture attendance with live present/absent states</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span>Grade student assignment submissions with custom feedback rubrics</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span>Create new course assignments with due dates and attachments</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span>Schedule examinations and record student grades</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span>Generate institutional class performance summary reports</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Action CTA */}
          <div className="relative z-10 pt-6 mt-6 border-t border-slate-100">
            <button
              id="btn-launch-teacher-demo"
              disabled={loadingRole !== null}
              onClick={() => handleLaunchRole('TEACHER')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-md ${
                user?.role === 'TEACHER'
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/20'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-500/20 hover:-translate-y-0.5'
              } disabled:opacity-60`}
            >
              {loadingRole === 'TEACHER' ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>
                    {user?.role === 'TEACHER' ? 'Current Active Workspace' : 'Launch Faculty Workspace'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* ADMIN ROLE CARD */}
        <div className="flex flex-col bg-white rounded-2xl border-2 border-slate-200 hover:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100 rounded-bl-full -z-0 opacity-60 group-hover:scale-110 transition-transform" />
          
          <div className="relative z-10 flex-1 space-y-5">
            {/* Header / Avatar */}
            <div className="flex items-center space-x-3.5">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80"
                alt="Dr. S. Ranganathan"
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-800/20 shadow-md"
              />
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-900 text-white uppercase tracking-wide">
                  Dean / Admin Persona
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">Dr. S. Ranganathan</h3>
                <p className="text-xs text-slate-500">Dean of Academic Affairs & Principal</p>
              </div>
            </div>

            {/* Account Credentials Pill */}
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-600 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Demo Login:</span>
              <code className="text-[11px] font-mono font-semibold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                admin@karka.edu
              </code>
            </div>

            {/* Core Capabilities Checklist */}
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Administrative Features to Try:
              </p>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-slate-800 flex-shrink-0 mt-0.5" />
                  <span>Campus user governance (suspend, reactivate & manage roles)</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-slate-800 flex-shrink-0 mt-0.5" />
                  <span>Inspect immutable system security audit logs in real time</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-slate-800 flex-shrink-0 mt-0.5" />
                  <span>View campus-wide at-risk student early warning diagnostics</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-slate-800 flex-shrink-0 mt-0.5" />
                  <span>Configure AI risk thresholds (attendance % / score cutoffs)</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-slate-800 flex-shrink-0 mt-0.5" />
                  <span>Broadcast campus-wide academic and institutional announcements</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Action CTA */}
          <div className="relative z-10 pt-6 mt-6 border-t border-slate-100">
            <button
              id="btn-launch-admin-demo"
              disabled={loadingRole !== null}
              onClick={() => handleLaunchRole('ADMIN')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-md ${
                user?.role === 'ADMIN'
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/20'
                  : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/20 hover:-translate-y-0.5'
              } disabled:opacity-60`}
            >
              {loadingRole === 'ADMIN' ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>
                    {user?.role === 'ADMIN' ? 'Current Active Workspace' : 'Launch Admin Console'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Guided Sandbox Walkthrough Steps */}
      <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md font-black text-lg">
            க
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Sandbox Test Scenarios</h3>
            <p className="text-xs text-slate-500">Recommended 4-step workflow to test the full lifecycle</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold text-blue-600">
              <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[11px]">1</span>
              <span>Student Workflow</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Launch as <strong>Arun Karthik</strong>. Go to <em>My Dashboard</em>, open the CS-301 assignment, and submit your project with code links or file upload.
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold text-indigo-600">
              <span className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[11px]">2</span>
              <span>Faculty Grading & Attendance</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Launch as <strong>Prof. Ananya Ramanathan</strong>. Open the <em>Teacher Dashboard</em>, mark attendance for today's lecture, and grade Arun's pending submission.
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold text-purple-600">
              <span className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center text-[11px]">3</span>
              <span>AI Early-Warning Intelligence</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Click <strong>Reports & Insights</strong> to inspect automatically flagged at-risk students with attendance under 75% and review synthesized interventions.
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
              <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[11px]">4</span>
              <span>Admin Governance & Auditing</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Launch as <strong>Dr. S. Ranganathan</strong>. Navigate to the <em>Admin Dashboard</em> to inspect the real-time security audit log trail and tune the AI threshold sliders.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
