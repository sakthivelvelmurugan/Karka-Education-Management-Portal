import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  Clock
} from 'lucide-react';
import { GlassCard } from './GlassCard';

const FAQS = [
  {
    q: 'How is student "At-Risk" status calculated by the AI Engine?',
    a: 'கற்க (karka) continuously monitors attendance and academic scores. If a student falls below 75% aggregate attendance or below 50% in assignment/exam scores in any subject, the system flags an early warning and generates personalized remediation guidance.'
  },
  {
    q: 'Can instructors customize the attendance & score thresholds?',
    a: 'Yes. While the institutional default is 75% attendance and 50% score, faculty and administrators can review fine-grained metrics on their dashboards and adjust intervention triggers per department.'
  },
  {
    q: 'How does the AI recommendation engine work?',
    a: 'The engine synthesizes a student’s performance metrics across all subjects, identifying specific weak syllabus topics (e.g. Markov chains, distributed caches, graph algorithms) and generating empathetic actionable study roadmaps.'
  },
  {
    q: 'How do students submit assignments and receive feedback?',
    a: 'Students submit written solutions or repository links directly via their dashboard. An instant AI pre-grading diagnostic gives rapid feedback before the instructor issues the final score and remarks.'
  }
];

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [department, setDepartment] = useState('Academic Affairs');
  const [submitted, setSubmitted] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 500);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Institutional Support & Contact
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Get in touch with the Dean of Academic Affairs, University Registrar, or Technical Support Team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Information & Channels */}
        <div className="space-y-4">
          <GlassCard className="p-6 bg-white/90 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">
              Department Contacts
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Office of Academic Affairs</p>
                  <p className="text-slate-500">academic.affairs@karka.edu</p>
                  <p className="text-[11px] text-slate-400">Hours: Mon-Fri 08:30 - 17:30 IST</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">AI Tutoring & Advisory Desk</p>
                  <p className="text-slate-500">ai.support@karka.edu</p>
                  <p className="text-[11px] text-slate-400">Available 24/7 automated triage</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Registrar & Student Inquiries</p>
                  <p className="text-slate-500">+91 (044) 2835-4100</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Campus Administration Complex</p>
                  <p className="text-slate-500">கற்க Campus, Rajiv Gandhi IT Corridor, Chennai, TN</p>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-4 bg-blue-50/70 border border-blue-200 text-xs">
            <div className="flex items-center space-x-2 text-blue-800 font-bold mb-1">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Average Response SLA</span>
            </div>
            <p className="text-slate-600 text-[11px]">
              Faculty messages and academic advisory inquiries are typically answered within 2 to 4 business hours.
            </p>
          </GlassCard>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <GlassCard className="p-6 sm:p-8 bg-white/95">
            <h3 className="text-base font-bold text-slate-800 mb-1">
              Submit an Institutional Inquiry
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Our academic advisors and support officers will review and route your request.
            </p>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3 animate-in fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-emerald-800">Inquiry Received Successfully!</h4>
                <p className="text-xs text-emerald-700 max-w-md mx-auto">
                  Your ticket has been logged into the கற்க (karka) registry with priority dispatch. An academic officer will contact your institutional email shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Arun Karthik"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Institutional Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@karka.edu"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-700"
                    >
                      <option>Academic Affairs</option>
                      <option>Course Registration & Enrollment</option>
                      <option>AI Early-Warning Inquiry</option>
                      <option>Faculty / Grading Dispute</option>
                      <option>Technical IT Support</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Request for Attendance Review in MATH-205"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Message Details *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide relevant details regarding courses, syllabus units, or academic inquiries..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Inquiry</span>
                </button>
              </form>
            )}
          </GlassCard>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <section className="pt-4">
        <div className="text-center max-w-xl mx-auto mb-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center justify-center space-x-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <span>Academic Platform Frequently Asked Questions</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Key operational details about attendance thresholds, grading, and the AI advisory system
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-2.5">
          {FAQS.map((faq, idx) => {
            const isExp = expandedFaq === idx;
            return (
              <GlassCard
                key={idx}
                className="overflow-hidden bg-white/90 transition-all border border-slate-200/80"
              >
                <button
                  onClick={() => setExpandedFaq(isExp ? null : idx)}
                  className="w-full p-4 text-left flex items-center justify-between hover:bg-slate-50 transition-colors focus:outline-none"
                >
                  <span className="text-xs font-bold text-slate-800">{faq.q}</span>
                  {isExp ? (
                    <ChevronUp className="w-4 h-4 text-blue-600 flex-shrink-0 ml-2" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0 ml-2" />
                  )}
                </button>
                {isExp && (
                  <div className="p-4 pt-0 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    <p className="mt-2">{faq.a}</p>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      </section>
    </div>
  );
};
