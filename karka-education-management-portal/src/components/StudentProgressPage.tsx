import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Award,
  AlertTriangle,
  CheckCircle2,
  CalendarCheck,
  FileText,
  TrendingUp,
  RefreshCw,
  Printer,
  Download,
  ChevronRight,
  ShieldCheck,
  Brain,
  Sliders,
  Target,
  Layers,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { StudentMetrics, AIInsight } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';
import { AcademicReportModal } from './AcademicReportModal';

export const StudentProgressPage: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<StudentMetrics | null>(null);
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const fetchAnalysis = async (showLoadingState = true) => {
    if (!user) return;
    if (showLoadingState) setLoading(true);
    else setAnalyzing(true);

    try {
      const res = await api.analyzeStudent(user.id);
      setMetrics(res.metrics);
      setInsight(res.insight);
    } catch (err) {
      console.error('Failed to run AI analysis:', err);
    } finally {
      setLoading(false);
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, [user]);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Synthesizing AI Academic Metrics & Early-Warning Triages...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200/60 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>AI Academic Diagnostic Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Academic Performance & AI Study Insights
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time threshold calculations, subject-by-subject gap analysis, and tailored learning interventions for {user?.name}.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => fetchAnalysis(false)}
            disabled={analyzing}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-sm hover:-translate-y-0.5 transition-all flex items-center space-x-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${analyzing ? 'animate-spin' : ''}`} />
            <span>{analyzing ? 'Re-analyzing...' : 'Refresh AI Diagnostic'}</span>
          </button>

          <button
            id="btn-open-download-report-modal"
            onClick={() => setReportModalOpen(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Official Report</span>
          </button>
        </div>
      </div>

      {/* 1. Core Metric Quadrant Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Percentage */}
        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Attendance Rate</span>
            <CalendarCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-black ${(metrics?.aggregateAttendancePercent || 0) < 75 ? 'text-rose-600' : 'text-slate-900'}`}>
              {metrics?.aggregateAttendancePercent}%
            </span>
            {(metrics?.aggregateAttendancePercent || 0) < 75 ? (
              <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                Below 75% Threshold
              </span>
            ) : (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Above 75% Minimum
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Institutional requirement: ≥ 75% attendance</p>
        </GlassCard>

        {/* Assignment Average */}
        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Assignment Average</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-black ${(metrics?.aggregateAssignmentPercent || 0) < 50 ? 'text-rose-600' : 'text-slate-900'}`}>
              {metrics?.aggregateAssignmentPercent}%
            </span>
            {(metrics?.aggregateAssignmentPercent || 0) < 50 ? (
              <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                Under 50% Threshold
              </span>
            ) : (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Satisfactory
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Weighted homework, labs & projects</p>
        </GlassCard>

        {/* Exam Average */}
        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Examination Average</span>
            <Award className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-black ${(metrics?.aggregateExamPercent || 0) < 50 ? 'text-rose-600' : 'text-slate-900'}`}>
              {metrics?.aggregateExamPercent}%
            </span>
            {(metrics?.aggregateExamPercent || 0) < 50 ? (
              <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                Under 50% Threshold
              </span>
            ) : (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Passing
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Midterms & institutional assessments</p>
        </GlassCard>

        {/* AI Early-Warning Risk Score Meter */}
        <GlassCard className={`p-5 ${metrics?.isAtRisk ? 'bg-rose-50/70 border-rose-200' : 'bg-emerald-50/70 border-emerald-200'}`}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700">Risk Assessment</span>
            {metrics?.isAtRisk ? (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-black ${metrics?.isAtRisk ? 'text-rose-700' : 'text-emerald-700'}`}>
              {metrics?.riskScore || 15}/100
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
              metrics?.isAtRisk ? 'bg-rose-200/80 text-rose-800' : 'bg-emerald-200/80 text-emerald-800'
            }`}>
              {metrics?.isAtRisk ? '⚠️ AT-RISK' : '✅ ON TRACK'}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 mt-1">
            {metrics?.isAtRisk ? 'Early intervention active' : 'Stable academic standing'}
          </p>
        </GlassCard>
      </div>

      {/* 2. Hero AI Recommendation & Intervention Plan */}
      {insight && (
        <GlassCard className="p-6 sm:p-8 bg-gradient-to-r from-blue-600 to-indigo-700 text-white border-none shadow-xl shadow-blue-500/15 relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold">
                <Brain className="w-4 h-4 text-blue-200" />
                <span>AI Academic Advisor Recommendation</span>
              </div>
              <span className="text-[11px] text-blue-200">
                Synthesized at {new Date(insight.generatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <blockquote className="text-sm sm:text-base text-white leading-relaxed font-medium bg-black/15 p-4 rounded-xl border border-white/15">
              "{insight.recommendationText}"
            </blockquote>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-100 mb-2.5 flex items-center">
                <Target className="w-3.5 h-3.5 mr-1.5" />
                Personalized 3-Step Action Plan:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {insight.actionableSteps.map((step, idx) => (
                  <div key={idx} className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/15 text-xs text-white flex items-start space-x-2">
                    <span className="w-5 h-5 rounded-md bg-white text-blue-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* 3. Detailed Course Breakdown Table */}
      <GlassCard className="p-6 bg-white/95">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Course-by-Course Diagnostics & Early Flags
            </h3>
            <p className="text-xs text-slate-500">
              Threshold triggers: Attendance &lt; 75% or Scores &lt; 50%
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Course Code & Name</th>
                <th className="p-3.5">Attendance</th>
                <th className="p-3.5">Assignments Avg</th>
                <th className="p-3.5">Exam Scores</th>
                <th className="p-3.5">Overall Grade</th>
                <th className="p-3.5">AI Risk Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics?.courseBreakdown.map((course) => (
                <tr key={course.courseId} className={course.isAtRisk ? 'bg-rose-50/40' : 'hover:bg-slate-50/50'}>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white mr-2">
                      {course.courseCode}
                    </span>
                    <span className="font-bold text-slate-800">{course.courseName}</span>
                  </td>

                  <td className="p-3.5">
                    <span className={`font-bold ${course.attendancePercent < 75 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {course.attendancePercent}%
                    </span>
                    {course.attendancePercent < 75 && (
                      <span className="block text-[10px] text-rose-500">Low Attendance</span>
                    )}
                  </td>

                  <td className="p-3.5">
                    <span className={`font-bold ${course.avgAssignmentScore < 50 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {course.avgAssignmentScore}%
                    </span>
                  </td>

                  <td className="p-3.5">
                    <span className={`font-bold ${course.avgExamScore < 50 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {course.avgExamScore}%
                    </span>
                  </td>

                  <td className="p-3.5 font-black text-slate-900">
                    {course.overallPercent}%
                  </td>

                  <td className="p-3.5">
                    {course.isAtRisk ? (
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3 h-3 mr-1 text-rose-600" />
                          At-Risk Flagged
                        </span>
                        {course.riskReasons.map((r, rIdx) => (
                          <p key={rIdx} className="text-[10px] text-rose-600">{r}</p>
                        ))}
                      </div>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        Good Standing
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Official Report Modal */}
      <AcademicReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        metrics={metrics}
        insight={insight}
      />
    </div>
  );
};
