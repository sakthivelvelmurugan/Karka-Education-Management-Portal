import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Building,
  Sparkles,
  ArrowRight,
  X,
  AlertCircle,
  CheckCircle2,
  Shield,
  KeyRound,
  Eye,
  EyeOff,
  ChevronLeft,
  Play,
  UserCheck,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onSuccess: (role: Role) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  onSuccess
}) => {
  const { login, register, switchDemoUser } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [role, setRole] = useState<Role>('STUDENT');
  const [loginRole, setLoginRole] = useState<Role>('STUDENT');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoLogins, setShowDemoLogins] = useState(false);
  const [showDemoPickerFirst, setShowDemoPickerFirst] = useState(initialMode === 'register');

  useEffect(() => {
    setMode(initialMode);
    if (initialMode === 'register') {
      setShowDemoPickerFirst(true);
    }
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const user = await login(email, password);
        onSuccess(user.role);
        onClose();
      } else if (mode === 'register') {
        const user = await register({
          name,
          email,
          password,
          role,
          department: department || (role === 'TEACHER' ? 'Computer Science & Engineering' : 'Computer Science & Engineering'),
          institutionName: 'கற்க (Karka) Institute of Technology'
        });
        onSuccess(user.role);
        onClose();
      } else if (mode === 'forgot') {
        const res = await api.forgotPassword(email);
        setSuccessMsg(res.message);
        if (res.resetToken) {
          setResetToken(res.resetToken);
          setMode('reset');
        }
      } else if (mode === 'reset') {
        const res = await api.resetPassword({ email, resetToken, newPassword });
        setSuccessMsg(res.message);
        setTimeout(() => {
          setMode('login');
          setSuccessMsg(null);
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication operation failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoRole: Role) => {
    setError(null);
    setLoading(true);
    try {
      const user = await switchDemoUser(demoRole);
      onSuccess(user.role);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full ${mode === 'register' && showDemoPickerFirst ? 'max-w-lg' : 'max-w-md'} transition-all`}>
        <GlassCard className="p-6 sm:p-8 bg-white/95 relative overflow-hidden shadow-2xl border border-slate-200/90">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* ========================================================================= */}
          {/* POPUP: DEMO ACCOUNTS SELECTION FOR REGISTRATION */}
          {/* ========================================================================= */}
          {mode === 'register' && showDemoPickerFirst ? (
            <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
                  <span>Hackathon Evaluation Mode</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Select a Demo Account
                </h2>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  For rapid hackathon testing, jump right in with a pre-configured role or cancel to create a custom account.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* 3 Interactive Persona Options */}
              <div className="space-y-2.5">
                {/* 1. Student Demo */}
                <button
                  type="button"
                  id="btn-popup-demo-student"
                  disabled={loading}
                  onClick={() => handleDemoLogin('STUDENT')}
                  className="w-full p-3.5 rounded-xl border-2 border-blue-100 hover:border-blue-500 bg-white hover:bg-blue-50/50 text-left transition-all flex items-center justify-between group shadow-xs hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-base flex-shrink-0">
                      🎓
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                          Arun Karthik (Student)
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                          Recommended
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Active enrollments, attendance tracking, & AI study advice
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </button>

                {/* 2. Teacher Demo */}
                <button
                  type="button"
                  id="btn-popup-demo-teacher"
                  disabled={loading}
                  onClick={() => handleDemoLogin('TEACHER')}
                  className="w-full p-3.5 rounded-xl border-2 border-slate-200/80 hover:border-blue-500 bg-white hover:bg-blue-50/50 text-left transition-all flex items-center justify-between group shadow-xs hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-base flex-shrink-0">
                      👩‍🏫
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                        Prof. Ananya Ramanathan (Faculty)
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Lecture roll-call attendance, coursework grading, & student rosters
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </button>

                {/* 3. Admin Demo */}
                <button
                  type="button"
                  id="btn-popup-demo-admin"
                  disabled={loading}
                  onClick={() => handleDemoLogin('ADMIN')}
                  className="w-full p-3.5 rounded-xl border-2 border-slate-200/80 hover:border-blue-500 bg-white hover:bg-blue-50/50 text-left transition-all flex items-center justify-between group shadow-xs hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-base flex-shrink-0">
                      🛡️
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                        Dr. S. Ranganathan (Admin)
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Campus user rosters, course approvals, & academic governance
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </button>
              </div>

              {/* Bottom Actions: Continue Custom Registration or Cancel */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <button
                  type="button"
                  id="btn-continue-custom-register"
                  onClick={() => setShowDemoPickerFirst(false)}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center space-x-2"
                >
                  <User className="w-4 h-4 text-blue-400" />
                  <span>Continue with Custom Account Registration</span>
                </button>

                <div className="flex items-center justify-between text-xs text-slate-500 px-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setShowDemoPickerFirst(false);
                      setError(null);
                    }}
                    className="text-slate-600 hover:text-blue-600 hover:underline font-medium"
                  >
                    Cancel / Already have an account? Sign In
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="text-slate-400 hover:text-slate-600 font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // =========================================================================
            // STANDARD AUTH FORM (LOGIN / CUSTOM REGISTER / FORGOT / RESET)
            // =========================================================================
            <>
              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white mx-auto mb-3 shadow-md shadow-blue-500/20 font-black text-2xl leading-none">
                  க
                </div>
                <h2 className="text-xl font-black text-slate-900">
                  {mode === 'login' && 'Sign In to கற்க (karka)'}
                  {mode === 'register' && 'Create Your கற்க (karka) Account'}
                  {mode === 'forgot' && 'Reset Your Password'}
                  {mode === 'reset' && 'Set New Password'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {mode === 'login' && 'Access courses, attendance, grades, and AI study insights.'}
                  {mode === 'register' && 'Join the கற்க (Karka) Institute of Technology learning portal.'}
                  {mode === 'forgot' && 'Enter your campus email to generate a secure recovery token.'}
                  {mode === 'reset' && 'Provide your reset verification token and enter a strong new password.'}
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Success Message */}
              {successMsg && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Register Banner to reopen Demo Selection */}
              {mode === 'register' && (
                <div className="mb-4 p-2.5 rounded-xl bg-blue-50/70 border border-blue-200/70 flex items-center justify-between text-xs text-blue-900">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                    <span className="text-[11px]">Evaluating for Demo?</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDemoPickerFirst(true)}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 underline"
                  >
                    Open Demo Accounts Popup
                  </button>
                </div>
              )}

              {/* Role Selection Tabs for Sign In */}
              {mode === 'login' && (
                <div className="mb-4 space-y-2.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Sign In As
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/80 rounded-xl border border-slate-200/80">
                    <button
                      type="button"
                      id="btn-signin-tab-student"
                      onClick={() => {
                        setLoginRole('STUDENT');
                        setEmail('arun.karthik@karka.edu');
                        setPassword('Password123!');
                      }}
                      className={`py-2 px-1 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center space-y-0.5 ${
                        loginRole === 'STUDENT'
                          ? 'bg-white text-blue-700 shadow-sm border border-blue-200'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      <span className="text-sm">🎓</span>
                      <span className="text-[11px]">Student</span>
                    </button>

                    <button
                      type="button"
                      id="btn-signin-tab-teacher"
                      onClick={() => {
                        setLoginRole('TEACHER');
                        setEmail('ananya.ramanathan@karka.edu');
                        setPassword('Password123!');
                      }}
                      className={`py-2 px-1 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center space-y-0.5 ${
                        loginRole === 'TEACHER'
                          ? 'bg-white text-indigo-700 shadow-sm border border-indigo-200'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      <span className="text-sm">👩‍🏫</span>
                      <span className="text-[11px]">Teacher</span>
                    </button>

                    <button
                      type="button"
                      id="btn-signin-tab-admin"
                      onClick={() => {
                        setLoginRole('ADMIN');
                        setEmail('admin@karka.edu');
                        setPassword('Password123!');
                      }}
                      className={`py-2 px-1 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center space-y-0.5 ${
                        loginRole === 'ADMIN'
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-300'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      <span className="text-sm">🛡️</span>
                      <span className="text-[11px]">Admin</span>
                    </button>
                  </div>

                  {/* Pre-fill Quick Action Pill */}
                  <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <span className="text-[11px] text-slate-700">
                        {loginRole === 'STUDENT' && 'Demo: Arun Karthik (Student)'}
                        {loginRole === 'TEACHER' && 'Demo: Prof. Ananya Ramanathan (Faculty)'}
                        {loginRole === 'ADMIN' && 'Demo: Dr. S. Ranganathan (Dean)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      id="btn-quick-1click-login"
                      onClick={() => handleDemoLogin(loginRole)}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition-all shadow-xs"
                    >
                      1-Click Login
                    </button>
                  </div>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-auth-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. K. Sundaram"
                          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Role Selector */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Academic Role *
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          id="btn-role-student"
                          onClick={() => setRole('STUDENT')}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                            role === 'STUDENT'
                              ? 'bg-blue-50 border-blue-600 text-blue-600 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span>🎓 Student</span>
                        </button>
                        <button
                          type="button"
                          id="btn-role-teacher"
                          onClick={() => setRole('TEACHER')}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                            role === 'TEACHER'
                              ? 'bg-blue-50 border-blue-600 text-blue-600 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span>👩‍🏫 Teacher</span>
                        </button>
                        <button
                          type="button"
                          id="btn-role-admin"
                          onClick={() => setRole('ADMIN')}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                            role === 'ADMIN'
                              ? 'bg-blue-50 border-blue-600 text-blue-600 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span>🛡️ Admin</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Department / Branch
                      </label>
                      <div className="relative">
                        <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-auth-dept"
                          type="text"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          placeholder={role === 'TEACHER' ? 'e.g. Computer Science & Engineering' : 'e.g. Artificial Intelligence & Data Science'}
                          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Campus Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="input-auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@karka.edu"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                    />
                  </div>
                </div>

                {(mode === 'login' || mode === 'register') && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Password *
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setError(null);
                            setSuccessMsg(null);
                          }}
                          className="text-[11px] font-semibold text-blue-600 hover:underline"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        id="input-auth-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-10 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'reset' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Recovery Reset Token *
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          required
                          value={resetToken}
                          onChange={(e) => setResetToken(e.target.value)}
                          placeholder="e.g. 7a9bf2..."
                          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        New Password *
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="password"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  id="btn-auth-submit"
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2 mt-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>
                        {mode === 'login' && 'Sign In to Account'}
                        {mode === 'register' && 'Register & Enter Dashboard'}
                        {mode === 'forgot' && 'Send Recovery Token'}
                        {mode === 'reset' && 'Update & Save New Password'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {/* Navigation Links */}
              <div className="mt-4 pt-4 border-t border-slate-100 text-center text-xs text-slate-500 space-y-1.5">
                {mode === 'login' && (
                  <p>
                    Don't have an account?{' '}
                    <button
                      id="btn-switch-to-register"
                      onClick={() => {
                        setMode('register');
                        setShowDemoPickerFirst(true);
                        setError(null);
                      }}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Create one now
                    </button>
                  </p>
                )}

                {mode === 'register' && (
                  <p>
                    Already have an account?{' '}
                    <button
                      id="btn-switch-to-login"
                      onClick={() => {
                        setMode('login');
                        setShowDemoPickerFirst(false);
                        setError(null);
                      }}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Sign in here
                    </button>
                  </p>
                )}

                {(mode === 'forgot' || mode === 'reset') && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="font-semibold text-blue-600 hover:underline flex items-center justify-center mx-auto space-x-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Return to Sign In</span>
                  </button>
                )}
              </div>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  );
};
