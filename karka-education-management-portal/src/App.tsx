/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { CoursesPage } from './components/CoursesPage';
import { ContactPage } from './components/ContactPage';
import { StudentDashboard } from './components/StudentDashboard';
import { StudentProgressPage } from './components/StudentProgressPage';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ReportsPage } from './components/ReportsPage';
import { DemoPage } from './components/DemoPage';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<string>('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Open auth modal helper
  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <HomePage
            setCurrentView={setCurrentView}
            onOpenAuthModal={openAuth}
          />
        );
      case 'courses':
        return (
          <CoursesPage
            setCurrentView={setCurrentView}
            onOpenAuthModal={openAuth}
          />
        );
      case 'contact':
        return <ContactPage />;
      case 'student-dashboard':
        return <StudentDashboard setCurrentView={setCurrentView} />;
      case 'student-progress':
        return <StudentProgressPage />;
      case 'teacher-dashboard':
        return <TeacherDashboard setCurrentView={setCurrentView} />;
      case 'admin-dashboard':
        return <AdminDashboard setCurrentView={setCurrentView} />;
      case 'reports':
        return <ReportsPage />;
      case 'demo':
        return <DemoPage setCurrentView={setCurrentView} />;
      default:
        return (
          <HomePage
            setCurrentView={setCurrentView}
            onOpenAuthModal={openAuth}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-slate-800 selection:bg-blue-100 selection:text-blue-900 font-sans">
      {/* Global Glass Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenAuthModal={openAuth}
        onOpenProfileModal={() => setProfileModalOpen(true)}
      />

      {/* Main Viewport Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {renderView()}
      </main>

      {/* Global Footer */}
      <Footer setCurrentView={setCurrentView} />

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onSuccess={(role) => {
          if (role === 'STUDENT') setCurrentView('student-dashboard');
          else if (role === 'TEACHER') setCurrentView('teacher-dashboard');
          else if (role === 'ADMIN') setCurrentView('admin-dashboard');
        }}
      />

      {/* User Profile & Security Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
