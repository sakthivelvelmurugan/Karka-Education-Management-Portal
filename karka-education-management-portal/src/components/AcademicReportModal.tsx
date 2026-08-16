import React, { useState } from 'react';
import { X, Printer, Download, Sparkles, GraduationCap, CheckCircle, AlertTriangle, ShieldCheck, FileSpreadsheet, FileText, Check } from 'lucide-react';
import { StudentMetrics, AIInsight } from '../types';
import { GlassCard } from './GlassCard';

interface AcademicReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: StudentMetrics | null;
  insight: AIInsight | null;
}

export const AcademicReportModal: React.FC<AcademicReportModalProps> = ({
  isOpen,
  onClose,
  metrics,
  insight
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen || !metrics) return null;

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloadSuccess(`Downloaded ${filename} successfully!`);
      setTimeout(() => setDownloadSuccess(null), 3500);
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const handleDownloadOfficialReport = () => {
    const reportDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const refCode = insight?.id || `REP-${Date.now().toString(36).toUpperCase()}`;

    const coursesRowsHtml = metrics.courseBreakdown
      .map(
        (c) => `
      <tr style="border-bottom: 1px solid #e2e8f0; ${c.isAtRisk ? 'background-color: #fff1f2;' : ''}">
        <td style="padding: 10px 12px; font-weight: 600;">
          <div style="color: #2563eb; font-weight: 700;">${c.courseCode}</div>
          <div style="color: #64748b; font-size: 11px;">${c.courseName}</div>
        </td>
        <td style="padding: 10px 12px; text-align: center; color: ${c.attendancePercent < 75 ? '#e11d48' : '#1e293b'}; font-weight: 700;">
          ${c.attendancePercent}%
        </td>
        <td style="padding: 10px 12px; text-align: center; color: ${c.avgAssignmentScore < 50 ? '#e11d48' : '#1e293b'};">
          ${c.avgAssignmentScore}%
        </td>
        <td style="padding: 10px 12px; text-align: center; color: ${c.avgExamScore < 50 ? '#e11d48' : '#1e293b'};">
          ${c.avgExamScore}%
        </td>
        <td style="padding: 10px 12px; text-align: center; font-weight: 700; color: #0f172a;">
          ${c.overallPercent}%
        </td>
        <td style="padding: 10px 12px; text-align: center;">
          <span style="display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 10px; font-weight: 700; background: ${
            c.isAtRisk ? '#fee2e2; color: #b91c1c;' : '#dcfce7; color: #15803d;'
          }">
            ${c.isAtRisk ? 'FLAGGED (AT RISK)' : 'PASSED (NORMAL)'}
          </span>
        </td>
      </tr>
    `
      )
      .join('');

    const actionsHtml = (insight?.actionableSteps || [
      'Reinforce core concept review through daily scheduled practice',
      'Attend weekly faculty tutoring office hours'
    ])
      .map(
        (step) => `
      <li style="margin-bottom: 6px; color: #334155;">${step}</li>
    `
      )
      .join('');

    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Official Academic Performance Report - ${metrics.studentName}</title>
  <style>
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none !important; }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background: #f8fafc;
      margin: 0;
      padding: 30px;
      color: #1e293b;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      padding: 40px;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    }
    .header {
      border-bottom: 2px solid #2563eb;
      padding-bottom: 20px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo-box {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .badge {
      width: 44px;
      height: 44px;
      background: #2563eb;
      color: white;
      font-size: 24px;
      font-weight: 900;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .title {
      font-size: 20px;
      font-weight: 800;
      color: #0f172a;
      margin: 0;
    }
    .sub {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 24px;
      background: #f1f5f9;
      padding: 16px;
      border-radius: 8px;
    }
    .card-label {
      font-size: 10px;
      text-transform: uppercase;
      font-weight: 700;
      color: #64748b;
    }
    .card-val {
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
      margin-top: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
      font-size: 12px;
    }
    th {
      background: #f8fafc;
      border-bottom: 2px solid #cbd5e1;
      padding: 10px 12px;
      text-align: left;
      font-weight: 700;
      color: #475569;
    }
    .ai-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      padding: 18px;
      margin-bottom: 24px;
    }
    .footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 16px;
      font-size: 11px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .print-btn {
      background: #2563eb;
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 16px;
    }
  </style>
</head>
<body>
  <div style="max-width: 800px; margin: 0 auto 12px auto; text-align: right;" class="no-print">
    <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>
  <div class="container">
    <div class="header">
      <div class="logo-box">
        <div class="badge">க</div>
        <div>
          <div class="title">கற்க (Karka) Institute of Technology</div>
          <div class="sub">Office of the Academic Registrar & Student Performance Analytics</div>
        </div>
      </div>
      <div style="text-align: right; font-size: 12px; color: #475569;">
        <div><strong>Date:</strong> ${reportDate}</div>
        <div><strong>Ref:</strong> ${refCode}</div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="card-label">Student Name</div>
        <div class="card-val">${metrics.studentName}</div>
      </div>
      <div>
        <div class="card-label">Cumulative GPA / Score</div>
        <div class="card-val" style="color: #2563eb;">${metrics.aggregateOverallPercent}%</div>
      </div>
      <div>
        <div class="card-label">Attendance Rate</div>
        <div class="card-val" style="color: ${metrics.aggregateAttendancePercent < 75 ? '#e11d48' : '#16a34a'};">
          ${metrics.aggregateAttendancePercent}%
        </div>
      </div>
      <div>
        <div class="card-label">Academic Status</div>
        <div class="card-val" style="color: ${metrics.isAtRisk ? '#b91c1c' : '#15803d'};">
          ${metrics.isAtRisk ? '⚠️ AT RISK' : '✅ GOOD STANDING'}
        </div>
      </div>
    </div>

    <h4 style="font-size: 13px; text-transform: uppercase; color: #334155; margin-bottom: 8px;">Course Performance & Attendance Roster</h4>
    <table>
      <thead>
        <tr>
          <th>Course Code & Title</th>
          <th style="text-align: center;">Attendance</th>
          <th style="text-align: center;">Assignments</th>
          <th style="text-align: center;">Exams</th>
          <th style="text-align: center;">Overall</th>
          <th style="text-align: center;">Status</th>
        </tr>
      </thead>
      <tbody>
        ${coursesRowsHtml}
      </tbody>
    </table>

    <div class="ai-box">
      <div style="font-weight: 700; color: #1e40af; font-size: 13px; margin-bottom: 6px;">
        ✨ AI Academic Advisory Roadmap
      </div>
      <p style="font-size: 12px; color: #1e293b; font-style: italic; line-height: 1.5; margin: 0 0 12px 0;">
        "${insight?.recommendationText || 'Maintain continuous lecture attendance and review weekly assignment practice sets to reinforce concept retention.'}"
      </p>
      <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #475569; margin-bottom: 4px;">Recommended Action Plan:</div>
      <ul style="margin: 0; padding-left: 18px; font-size: 12px;">
        ${actionsHtml}
      </ul>
    </div>

    <div class="footer">
      <div>🛡️ Digitally Certified by கற்க (Karka) Academic Registry. Verified Secure.</div>
      <div>Official Document Signature: #KARKA-${refCode}</div>
    </div>
  </div>
</body>
</html>`;

    const filename = `Karka_Academic_Report_${metrics.studentName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
    triggerDownload(filename, fullHtml, 'text/html');
  };

  const handleDownloadCSV = () => {
    let csv = 'Course Code,Course Name,Attendance %,Assignment Avg %,Exam Avg %,Overall %,Risk Status\n';
    metrics.courseBreakdown.forEach((c) => {
      csv += `"${c.courseCode}","${c.courseName.replace(/"/g, '""')}",${c.attendancePercent},${c.avgAssignmentScore},${c.avgExamScore},${c.overallPercent},"${c.isAtRisk ? 'AT RISK' : 'PASSED'}"\n`;
    });
    csv += `\nAggregate Overall %,${metrics.aggregateOverallPercent}%\nAggregate Attendance %,${metrics.aggregateAttendancePercent}%\nAcademic Status,${metrics.isAtRisk ? 'AT RISK' : 'GOOD STANDING'}\n`;

    const filename = `Academic_Performance_${metrics.studentName.replace(/\s+/g, '_')}.csv`;
    triggerDownload(filename, csv, 'text/csv');
  };

  const handleDownloadTextSummary = () => {
    let txt = `===========================================================\n`;
    txt += `  கற்க (KARKA) INSTITUTE OF TECHNOLOGY - ACADEMIC REPORT\n`;
    txt += `===========================================================\n`;
    txt += `Student Name: ${metrics.studentName}\n`;
    txt += `Report Date:  ${new Date().toLocaleDateString()}\n`;
    txt += `Overall GPA:  ${metrics.aggregateOverallPercent}%\n`;
    txt += `Attendance:   ${metrics.aggregateAttendancePercent}%\n`;
    txt += `Standing:     ${metrics.isAtRisk ? 'AT RISK (Action Required)' : 'GOOD STANDING'}\n\n`;
    txt += `---------------- COURSE BREAKDOWN ----------------\n`;
    metrics.courseBreakdown.forEach((c) => {
      txt += `* [${c.courseCode}] ${c.courseName}\n`;
      txt += `  Attendance: ${c.attendancePercent}% | Assignments: ${c.avgAssignmentScore}% | Exams: ${c.avgExamScore}% | Overall: ${c.overallPercent}%\n`;
      txt += `  Status: ${c.isAtRisk ? '⚠️ AT RISK' : '✅ PASSED'}\n\n`;
    });
    txt += `---------------- AI ADVISORY SYNTHESIS ----------------\n`;
    txt += `"${insight?.recommendationText || 'Focus on consistent lecture attendance and active revision.'}"\n\n`;
    txt += `ACTIONABLE STEPS:\n`;
    (insight?.actionableSteps || []).forEach((step, idx) => {
      txt += `${idx + 1}. ${step}\n`;
    });
    txt += `\n===========================================================\n`;
    txt += `Certified by கற்க (Karka) Academic Registry\n`;

    const filename = `Academic_Summary_${metrics.studentName.replace(/\s+/g, '_')}.txt`;
    triggerDownload(filename, txt, 'text/plain');
  };

  const handlePrint = () => {
    try {
      window.print();
    } catch {
      handleDownloadOfficialReport();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col">
        <GlassCard className="p-0 bg-white relative overflow-hidden flex flex-col max-h-[90vh] shadow-2xl border border-slate-300">
          {/* Header Action Bar */}
          <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-5 h-5 text-blue-400" />
              <span className="font-bold text-sm">Official Academic Performance & AI Report</span>
            </div>
            <div className="flex items-center space-x-2">
              {/* Primary Instant Download Button */}
              <button
                id="btn-download-official-report"
                onClick={handleDownloadOfficialReport}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 transition-all shadow-sm"
                title="Download complete standalone styled report (.html)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Report</span>
              </button>

              {/* CSV Dataset */}
              <button
                id="btn-download-csv-report"
                onClick={handleDownloadCSV}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-lg flex items-center space-x-1 transition-all border border-slate-700"
                title="Export CSV spreadsheet"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">CSV</span>
              </button>

              {/* Text Summary */}
              <button
                id="btn-download-txt-report"
                onClick={handleDownloadTextSummary}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-lg flex items-center space-x-1 transition-all border border-slate-700"
                title="Export Plain Text summary"
              >
                <FileText className="w-3.5 h-3.5 text-blue-300" />
                <span className="hidden sm:inline">Text</span>
              </button>

              {/* Print Dialog */}
              <button
                id="btn-print-report"
                onClick={handlePrint}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-lg flex items-center space-x-1 transition-all border border-slate-700"
                title="Open browser print dialog"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>

              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Download Notification Banner */}
          {downloadSuccess && (
            <div className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold flex items-center justify-between animate-in slide-in-from-top duration-200">
              <div className="flex items-center space-x-2">
                <Check className="w-4 h-4" />
                <span>{downloadSuccess}</span>
              </div>
              <button onClick={() => setDownloadSuccess(null)} className="text-white/80 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Printable Report Document Body */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-slate-800 bg-white" id="printable-academic-report">
            {/* Institution Header */}
            <div className="border-b border-slate-300 pb-4 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 flex items-center space-x-2">
                  <span className="w-7 h-7 rounded-lg bg-blue-600 text-white inline-flex items-center justify-center font-black text-sm">
                    க
                  </span>
                  <span>கற்க (Karka) Institute of Technology</span>
                </h1>
                <p className="text-xs text-slate-500">Center for Academic Analytics & Student Success</p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <p className="font-semibold text-slate-700">Date: {new Date().toLocaleDateString()}</p>
                <p>Academic Year: 2025-2026</p>
              </div>
            </div>

            {/* Student Profile Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Student Name</p>
                <p className="text-sm font-bold text-slate-900">{metrics.studentName}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Overall GPA / Grade</p>
                <p className="text-sm font-bold text-blue-600">{metrics.aggregateOverallPercent}%</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Attendance Rate</p>
                <p className={`text-sm font-bold ${metrics.aggregateAttendancePercent < 75 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {metrics.aggregateAttendancePercent}%
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Academic Standing</p>
                <p className={`text-xs font-bold px-2 py-0.5 rounded-md inline-block mt-0.5 ${
                  metrics.isAtRisk ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {metrics.isAtRisk ? '⚠️ AT RISK' : '✅ GOOD STANDING'}
                </p>
              </div>
            </div>

            {/* Subject Breakdown Table */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Course Performance Breakdown
              </h3>
              <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Course Code & Name</th>
                    <th className="p-2.5">Attendance</th>
                    <th className="p-2.5">Assignments</th>
                    <th className="p-2.5">Exams</th>
                    <th className="p-2.5">Overall</th>
                    <th className="p-2.5">Risk Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.courseBreakdown.map((c, i) => (
                    <tr key={i} className={c.isAtRisk ? 'bg-rose-50/40' : ''}>
                      <td className="p-2.5 font-medium text-slate-900">
                        <div className="font-bold text-blue-600">{c.courseCode}</div>
                        <div className="text-[11px] text-slate-500">{c.courseName}</div>
                      </td>
                      <td className={`p-2.5 font-semibold ${c.attendancePercent < 75 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {c.attendancePercent}%
                      </td>
                      <td className={`p-2.5 font-semibold ${c.avgAssignmentScore < 50 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {c.avgAssignmentScore}%
                      </td>
                      <td className={`p-2.5 font-semibold ${c.avgExamScore < 50 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {c.avgExamScore}%
                      </td>
                      <td className="p-2.5 font-bold text-slate-900">
                        {c.overallPercent}%
                      </td>
                      <td className="p-2.5">
                        {c.isAtRisk ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                            Flagged
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">
                            Passed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* AI Recommendation Engine Report */}
            {insight && (
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
                <div className="flex items-center space-x-2 text-blue-800 font-bold text-xs mb-1">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>AI Academic Advisory Synthesis</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed italic mb-3">
                  "{insight.recommendationText}"
                </p>

                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">Recommended Action Steps:</p>
                  {insight.actionableSteps.map((step, sIdx) => (
                    <div key={sIdx} className="flex items-center space-x-2 text-xs text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Download Action Footer */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">Export this academic record to your device:</span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleDownloadOfficialReport}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center space-x-1 text-[11px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .HTML Report</span>
                </button>
                <button
                  onClick={handleDownloadCSV}
                  className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg flex items-center space-x-1 text-[11px]"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            {/* Verification Footer */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center space-x-1">
                <ShieldCheck className="w-4 h-4 text-slate-500" />
                <span>Digitally Certified by கற்க (Karka) Academic Registry</span>
              </div>
              <span>Report Ref: {insight?.id || `REP-${Date.now()}`}</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
