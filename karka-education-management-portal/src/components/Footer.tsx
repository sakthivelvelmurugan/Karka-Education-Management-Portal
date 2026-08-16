import React from 'react';
import { GraduationCap, Sparkles, Shield, Cpu, BookOpen, Mail, Github, Globe } from 'lucide-react';

interface FooterProps {
  setCurrentView: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentView }) => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 mt-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-lg leading-none">
                க
              </div>
              <span className="font-black text-lg text-slate-800">
                கற்க <span className="text-xs font-semibold text-blue-600 tracking-normal ml-0.5">karka</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Unified institutional education management platform powering real-time attendance, assignments, examinations, and intelligent academic early-warning detection.
            </p>
            <div className="flex items-center space-x-2 text-xs text-blue-600 font-medium pt-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              <span>AI-Powered Academic Intelligence</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setCurrentView('home')}
                  className="text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Home & Announcements
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('courses')}
                  className="text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Course Catalog
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('demo')}
                  className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                >
                  Interactive Role Demo
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('contact')}
                  className="text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Contact & Support
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('student-progress')}
                  className="text-slate-600 hover:text-blue-600 transition-colors"
                >
                  AI Study Insights
                </button>
              </li>
            </ul>
          </div>

          {/* Academic Modules */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Academic Modules
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>Attendance Tracking & Summaries</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>Assignment Workflow & AI Grading</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>Exam Management & Analysis</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>At-Risk Student Early Intervention</span>
              </li>
            </ul>
          </div>

          {/* Security & System Info */}
          <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 text-xs space-y-2">
            <div className="flex items-center space-x-2 text-slate-800 font-semibold">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Enterprise Grade Security</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Role-Based Access Control (RBAC), JWT session verification, and encrypted institutional records.
            </p>
            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-400">
              <span>கற்க (karka) Core</span>
              <span className="text-emerald-600 font-medium">● Systems Active</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© 2026 கற்க (karka) Education Management Portal. All rights reserved.</p>
          <div className="flex items-center space-x-4 mt-2 sm:mt-0">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>FERPA / GDPR Compliant</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
