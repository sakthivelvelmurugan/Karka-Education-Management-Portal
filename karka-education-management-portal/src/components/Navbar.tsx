import React, { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Mail,
  Home,
  LogOut,
  Sparkles,
  BarChart3,
  ChevronDown,
  Menu,
  X,
  Layers,
  UserCog,
  Play
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onOpenProfileModal?: () => void;
  onOpenCourseModal?: (courseId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onOpenAuthModal,
  onOpenProfileModal
}) => {
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardView = () => {
    if (!user) return 'home';
    if (user.role === 'STUDENT') return 'student-dashboard';
    if (user.role === 'TEACHER') return 'teacher-dashboard';
    if (user.role === 'ADMIN') return 'admin-dashboard';
    return 'home';
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Platform Title */}
          <div className="flex items-center space-x-3">
            <button
              id="brand-logo-btn"
              onClick={() => setCurrentView('home')}
              className="flex items-center space-x-3 text-left group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform flex-shrink-0 font-black text-xl leading-none">
                க
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-2">
                  <span className="font-black text-xl text-slate-900 tracking-tight leading-none group-hover:text-blue-600 transition-colors">
                    கற்க <span className="text-xs font-semibold text-blue-600 tracking-normal ml-0.5">karka</span>
                  </span>
                </div>
                <span className="text-[11px] font-medium text-slate-500 hidden sm:block leading-tight mt-0.5">
                  Education Management Portal
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1.5">
            <button
              id="nav-home"
              onClick={() => setCurrentView('home')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'home'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>

            <button
              id="nav-courses"
              onClick={() => setCurrentView('courses')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'courses'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Courses</span>
            </button>

            <button
              id="nav-contact"
              onClick={() => setCurrentView('contact')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'contact'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Contact</span>
            </button>

            {/* Dedicated Demo Navigation Link */}
            <button
              id="nav-demo"
              onClick={() => setCurrentView('demo')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'demo'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Play className="w-3.5 h-3.5 text-blue-500 fill-blue-500/20" />
              <span>Interactive Demo</span>
            </button>

            {/* Authenticated Links */}
            {user && (
              <div className="flex items-center space-x-1 pl-2 border-l border-slate-200">
                <button
                  id="nav-dashboard"
                  onClick={() => setCurrentView(getDashboardView())}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                    currentView.includes('dashboard')
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Dashboard</span>
                </button>

                {user.role === 'STUDENT' && (
                  <button
                    id="nav-student-progress"
                    onClick={() => setCurrentView('student-progress')}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                      currentView === 'student-progress'
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 text-blue-500" />
                    <span>My Progress & AI</span>
                  </button>
                )}

                {(user.role === 'TEACHER' || user.role === 'ADMIN') && (
                  <button
                    id="nav-reports"
                    onClick={() => setCurrentView('reports')}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                      currentView === 'reports'
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 text-blue-500" />
                    <span>Reports & Insights</span>
                  </button>
                )}
              </div>
            )}
          </nav>

          {/* Right Action Area */}
          <div className="flex items-center space-x-2.5">
            {/* Single Demo Button for Quick Navigation */}
            <button
              id="btn-single-demo"
              onClick={() => setCurrentView('demo')}
              className={`hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                currentView === 'demo'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-100/90 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border-slate-200'
              }`}
            >
              <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
              <span>Explore Demo</span>
            </button>

            {/* Auth State Button */}
            {user ? (
              <div className="relative">
                <button
                  id="user-profile-menu-btn"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center space-x-2.5 p-1 pl-2 pr-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs transition-all focus:outline-none"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-lg object-cover ring-2 ring-blue-500/20"
                  />
                  <div className="text-left hidden md:block">
                    <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[110px]">
                      {user.name}
                    </p>
                    <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wide">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-[11px] text-slate-400 font-medium">Signed in as</p>
                      <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                        {user.role} ACCOUNT
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setCurrentView(getDashboardView());
                          setShowProfileMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center space-x-2"
                      >
                        <Layers className="w-4 h-4 text-blue-600" />
                        <span>Go to {user.role.toLowerCase()} dashboard</span>
                      </button>

                      {onOpenProfileModal && (
                        <button
                          onClick={() => {
                            onOpenProfileModal();
                            setShowProfileMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center space-x-2"
                        >
                          <UserCog className="w-4 h-4 text-blue-600" />
                          <span>Profile & Security Settings</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setCurrentView('demo');
                          setShowProfileMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center space-x-2"
                      >
                        <Play className="w-4 h-4 text-blue-600" />
                        <span>Switch Demo Role (Demo Page)</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-slate-100">
                      <button
                        id="logout-btn"
                        onClick={() => {
                          logout();
                          setShowProfileMenu(false);
                          setCurrentView('home');
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center space-x-2"
                      >
                        <LogOut className="w-4 h-4 text-rose-600" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  id="btn-nav-login"
                  onClick={() => onOpenAuthModal('login')}
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                >
                  Sign In
                </button>
                <button
                  id="btn-nav-register"
                  onClick={() => onOpenAuthModal('register')}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm shadow-blue-500/20 hover:-translate-y-0.5 transition-all"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 py-3 space-y-1 bg-white">
            <button
              onClick={() => {
                setCurrentView('home');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50"
            >
              Home
            </button>
            <button
              onClick={() => {
                setCurrentView('courses');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50"
            >
              Course Catalog
            </button>
            <button
              onClick={() => {
                setCurrentView('demo');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 flex items-center space-x-2"
            >
              <Play className="w-3.5 h-3.5 text-blue-600" />
              <span>Interactive Role Demo</span>
            </button>
            <button
              onClick={() => {
                setCurrentView('contact');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50"
            >
              Contact & Support
            </button>

            {user && (
              <>
                <div className="pt-2 border-t border-slate-100" />
                <button
                  onClick={() => {
                    setCurrentView(getDashboardView());
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50"
                >
                  My Dashboard ({user.role})
                </button>
                {onOpenProfileModal && (
                  <button
                    onClick={() => {
                      onOpenProfileModal();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50"
                  >
                    Profile & Security Settings
                  </button>
                )}
                {user.role === 'STUDENT' && (
                  <button
                    onClick={() => {
                      setCurrentView('student-progress');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50"
                  >
                    AI Progress & Insights
                  </button>
                )}
                {(user.role === 'TEACHER' || user.role === 'ADMIN') && (
                  <button
                    onClick={() => {
                      setCurrentView('reports');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50"
                  >
                    Reports & Insights
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
