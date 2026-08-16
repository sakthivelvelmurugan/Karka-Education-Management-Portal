import React, { useState, useEffect } from 'react';
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  CalendarCheck,
  Award,
  Sparkles,
  Search,
  Filter,
  FileText,
  Printer,
  ChevronRight,
  TrendingUp,
  Brain
} from 'lucide-react';
import { ClassSummaryReport, StudentMetrics, AIInsight } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';
import { AcademicReportModal } from './AcademicReportModal';

export const ReportsPage: React.FC = () => {
  const [report, setReport] = useState<ClassSummaryReport | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<'ALL' | 'AT_RISK' | 'ON_TRACK'>('ALL');
  const [selectedStudentMetrics, setSelectedStudentMetrics] = useState<StudentMetrics | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<AIInsight | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generatingForStudentId, setGeneratingForStudentId] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await api.getClassSummaryReport();
      setReport(data);
    } catch (e) {
      console.error('Failed to load class report:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleOpenStudentReport = async (studentMetrics: StudentMetrics) => {
    setGeneratingForStudentId(studentMetrics.studentId);
    try {
      const res = await api.analyzeStudent(studentMetrics.studentId);
      setSelectedStudentMetrics(res.metrics);
      setSelectedInsight(res.insight);
      setIsReportModalOpen(true);
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingForStudentId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Compiling Institutional Academic Reports & Early-Warning Diagnostics...</p>
      </div>
    );
  }

  const students = report?.students || [];
  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.studentName.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterRisk === 'AT_RISK') return matchesSearch && s.isAtRisk;
    if (filterRisk === 'ON_TRACK') return matchesSearch && !s.isAtRisk;
    return matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200/60 mb-2">
            <Brain className="w-3.5 h-3.5 text-blue-600" />
            <span>Institutional Early-Warning & Analytics Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Academic Performance & At-Risk Insights
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Cross-cohort student metrics, attendance monitoring, and automated AI intervention recommendations.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 flex items-center space-x-2"
        >
          <Printer className="w-4 h-4" />
          <span>Print Institutional Summary</span>
        </button>
      </div>

      {/* 1. Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Enrolled Cohort</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{report?.totalStudents || 0} Students</div>
          <p className="text-[11px] text-slate-400 mt-1">Undergraduate Computer Science & AI</p>
        </GlassCard>

        <GlassCard className="p-5 bg-rose-50/70 border-rose-200">
          <div className="flex items-center justify-between text-xs text-rose-700 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Flagged At-Risk</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700">
            {report?.atRiskCount || 0} Student(s)
          </div>
          <p className="text-[11px] text-rose-600 mt-1">Attendance &lt; 75% or Scores &lt; 50%</p>
        </GlassCard>

        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Cohort Attendance Avg</span>
            <CalendarCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{report?.averageAttendance || 0}%</div>
          <p className="text-[11px] text-slate-400 mt-1">Target institutional standard: ≥ 80%</p>
        </GlassCard>

        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Cohort GPA Average</span>
            <Award className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600">{report?.averageGrade || 0}%</div>
          <p className="text-[11px] text-slate-400 mt-1">Combined homework & exam scores</p>
        </GlassCard>
      </div>

      {/* 2. Filter & Search Controls */}
      <GlassCard className="p-4 bg-white/95 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student by name..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-800"
          />
        </div>

        <div className="flex items-center space-x-1.5 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-semibold mr-1">Status:</span>
          <button
            onClick={() => setFilterRisk('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterRisk === 'ALL' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
            }`}
          >
            All Students ({students.length})
          </button>
          <button
            onClick={() => setFilterRisk('AT_RISK')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterRisk === 'AT_RISK' ? 'bg-rose-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
            }`}
          >
            ⚠️ At-Risk Only ({report?.atRiskCount || 0})
          </button>
          <button
            onClick={() => setFilterRisk('ON_TRACK')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterRisk === 'ON_TRACK' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
            }`}
          >
            ✅ On Track ({report?.onTrackCount || 0})
          </button>
        </div>
      </GlassCard>

      {/* 3. Student Roster Table */}
      <GlassCard className="p-6 bg-white/95 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Student Name</th>
                <th className="p-3.5">Attendance</th>
                <th className="p-3.5">Assignments Avg</th>
                <th className="p-3.5">Exam Avg</th>
                <th className="p-3.5">Overall Grade</th>
                <th className="p-3.5">Risk Flag & Issues</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((st) => (
                <tr key={st.studentId} className={st.isAtRisk ? 'bg-rose-50/35 hover:bg-rose-50/60' : 'hover:bg-slate-50/50'}>
                  <td className="p-3.5">
                    <p className="font-bold text-slate-900">{st.studentName}</p>
                    <p className="text-[10px] text-slate-400">{st.studentId}</p>
                  </td>

                  <td className="p-3.5">
                    <span className={`font-bold ${st.aggregateAttendancePercent < 75 ? 'text-rose-600 font-black' : 'text-slate-700'}`}>
                      {st.aggregateAttendancePercent}%
                    </span>
                    {st.aggregateAttendancePercent < 75 && (
                      <span className="block text-[10px] text-rose-600">Critical (&lt;75%)</span>
                    )}
                  </td>

                  <td className="p-3.5">
                    <span className={`font-bold ${st.aggregateAssignmentPercent < 50 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {st.aggregateAssignmentPercent}%
                    </span>
                  </td>

                  <td className="p-3.5">
                    <span className={`font-bold ${st.aggregateExamPercent < 50 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {st.aggregateExamPercent}%
                    </span>
                  </td>

                  <td className="p-3.5 font-black text-slate-900">
                    {st.aggregateOverallPercent}%
                  </td>

                  <td className="p-3.5">
                    {st.isAtRisk ? (
                      <div className="space-y-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3 h-3 mr-1 text-rose-600" />
                          Risk Score: {st.riskScore}/100
                        </span>
                        {st.riskReasons.map((reason, idx) => (
                          <p key={idx} className="text-[10px] text-rose-600 leading-tight">
                            • {reason}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        Good Standing
                      </span>
                    )}
                  </td>

                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => handleOpenStudentReport(st)}
                      disabled={generatingForStudentId === st.studentId}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-bold rounded-lg shadow-sm transition-all inline-flex items-center space-x-1"
                    >
                      {generatingForStudentId === st.studentId ? (
                        <span className="animate-spin">🌀</span>
                      ) : (
                        <Sparkles className="w-3 h-3" />
                      )}
                      <span>AI Report & Plan</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Modal */}
      <AcademicReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        metrics={selectedStudentMetrics}
        insight={selectedInsight}
      />
    </div>
  );
};
