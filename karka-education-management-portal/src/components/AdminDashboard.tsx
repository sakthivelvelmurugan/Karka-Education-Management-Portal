import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  GraduationCap,
  BookOpen,
  FileText,
  Award,
  AlertTriangle,
  Sparkles,
  Trash2,
  Plus,
  Search,
  CheckCircle2,
  Layers,
  Settings,
  Cpu,
  RefreshCw,
  History,
  Lock,
  UserCheck,
  UserX,
  KeyRound,
  Database,
  Globe,
  Sliders,
  Check,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { User, Course, Assignment, AuditLog, SystemSettings } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';

interface AdminDashboardProps {
  setCurrentView: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ setCurrentView }) => {
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courses' | 'audit' | 'settings'>('overview');
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | 'STUDENT' | 'TEACHER' | 'ADMIN'>('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [auditCategoryFilter, setAuditCategoryFilter] = useState<string>('ALL');
  const [auditSearch, setAuditSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Settings form state
  const [attThreshold, setAttThreshold] = useState(75);
  const [scoreThreshold, setScoreThreshold] = useState(50);
  const [instName, setInstName] = useState('கற்க (Karka) Institute of Technology');
  const [instDomain, setInstDomain] = useState('karka.edu');
  const [studentJoinCode, setStudentJoinCode] = useState('STUDENT-2026');
  const [teacherJoinCode, setTeacherJoinCode] = useState('FACULTY-2026');
  const [allowPublicReg, setAllowPublicReg] = useState(true);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);

  // User creation modal for admin
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN'>('STUDENT');
  const [newUserDept, setNewUserDept] = useState('');
  const [newUserPass, setNewUserPass] = useState('password123');

  // Course creation modal for admin
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseCategory, setNewCourseCategory] = useState('Computer Science');
  const [newCourseTeacher, setNewCourseTeacher] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');

  // Password reset modal for specific user
  const [resetUserTarget, setResetUserTarget] = useState<User | null>(null);
  const [resetNewPass, setResetNewPass] = useState('password123');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [ovData, userList, courseList, asgList, logList, sysSettings] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminUsers(),
        api.getCourses(),
        api.getAssignments(),
        api.getAuditLogs(),
        api.getSystemSettings()
      ]);
      setOverview(ovData);
      setUsers(userList);
      setCourses(courseList);
      setAssignments(asgList);
      setAuditLogs(logList);
      setSystemSettings(sysSettings);

      setAttThreshold(sysSettings.atRiskAttendanceThreshold || 75);
      setScoreThreshold(sysSettings.atRiskScoreThreshold || 50);
      setInstName(sysSettings.institutionName || 'கற்க (Karka) Institute of Technology');
      setInstDomain(sysSettings.institutionDomain || 'karka.edu');
      setStudentJoinCode(sysSettings.studentJoinCode || 'STUDENT-2026');
      setTeacherJoinCode(sysSettings.teacherJoinCode || 'FACULTY-2026');
      setAllowPublicReg(sysSettings.allowPublicRegistration ?? true);

      if (userList.filter(u => u.role === 'TEACHER')[0]) {
        setNewCourseTeacher(userList.filter(u => u.role === 'TEACHER')[0].id);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleUserStatus = async (user: User) => {
    try {
      const res = await api.toggleUserStatus(user.id);
      setUsers(users.map(u => u.id === user.id ? res.user : u));
    } catch (err: any) {
      alert(err.message || 'Failed to update user status');
    }
  };

  const handleAdminResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetUserTarget) return;
    try {
      const res = await api.adminResetUserPassword(resetUserTarget.id, resetNewPass);
      alert(res.message);
      setResetUserTarget(null);
    } catch (err: any) {
      alert(err.message || 'Failed to reset password');
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to permanently remove user "${userName}" from கற்க (Karka)?`)) return;
    try {
      await api.deleteUser(userId);
      setUsers(users.filter(u => u.id !== userId));
      alert(`User ${userName} removed.`);
      loadAdminData();
    } catch (e: any) {
      alert(e.message || 'Failed to delete user');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.updateSystemSettings({
        atRiskAttendanceThreshold: attThreshold,
        atRiskScoreThreshold: scoreThreshold,
        institutionName: instName,
        institutionDomain: instDomain,
        studentJoinCode: studentJoinCode.trim(),
        teacherJoinCode: teacherJoinCode.trim(),
        allowPublicRegistration: allowPublicReg
      });
      setSystemSettings(res.settings);
      setSettingsSavedMsg('System configuration & AI thresholds saved to persistent database.');
      setTimeout(() => setSettingsSavedMsg(null), 3500);
    } catch (err: any) {
      alert(err.message || 'Failed to save system settings');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;
    try {
      await api.createAdminUser({
        name: newUserName,
        email: newUserEmail,
        role: newUserRole,
        department: newUserDept || (newUserRole === 'TEACHER' ? 'Computer Science & AI' : 'Undergraduate Computer Science'),
        password: newUserPass || 'password123',
        institutionName: instName
      });
      setIsAddUserOpen(false);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserDept('');
      setNewUserPass('password123');
      alert(`User ${newUserName} successfully added to ${instName}.`);
      loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to create user');
    }
  };

  const handleResetDatabase = async () => {
    if (!confirm('Warning: This will restore the database to the initial university seed dataset. Continue?')) return;
    try {
      const res = await api.resetDatabase();
      alert(res.message);
      loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Reset failed');
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName || !newCourseCode) return;
    try {
      await api.createCourse({
        name: newCourseName,
        code: newCourseCode,
        category: newCourseCategory,
        teacherId: newCourseTeacher,
        description: newCourseDesc,
        duration: '14 Weeks (3 Credits)',
        level: 'Intermediate',
        maxSeats: 45
      });
      setIsAddCourseOpen(false);
      setNewCourseName('');
      setNewCourseCode('');
      setNewCourseDesc('');
      loadAdminData();
    } catch (e: any) {
      alert(e.message || 'Failed to create course');
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Loading University Administration Records...</p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
    if (userRoleFilter === 'ALL') return matchesSearch;
    return matchesSearch && u.role === userRoleFilter;
  });

  const filteredAuditLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.actorName.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.details.toLowerCase().includes(auditSearch.toLowerCase()) ||
      (log.targetName && log.targetName.toLowerCase().includes(auditSearch.toLowerCase()));

    if (auditCategoryFilter === 'ALL') return matchesSearch;
    return matchesSearch && log.category === auditCategoryFilter;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. Admin Header */}
      <GlassCard className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white border-none shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-black">
                  University Administration Portal
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center space-x-1">
                  <Database className="w-3 h-3 mr-1" />
                  <span>PERSISTENT STORAGE ONLINE</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Institutional governance, role-based access control, security audit logging, and AI diagnostic parameters.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentView('reports')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Risk Center</span>
            </button>
            <button
              onClick={loadAdminData}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </GlassCard>

      {/* 2. Admin Metric Quadrant */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase">Total Users</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{overview?.totalUsers || 0}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {overview?.studentCount} Students • {overview?.teacherCount} Faculty
          </p>
        </GlassCard>

        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase">Total Courses</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{overview?.courseCount || 0}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Active curriculum modules</p>
        </GlassCard>

        <GlassCard className="p-5 bg-rose-50/70 border-rose-200">
          <div className="flex items-center justify-between text-xs text-rose-700 mb-1">
            <span className="text-[10px] font-bold uppercase">At-Risk Students</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700">{overview?.atRiskStudentsCount || 0}</div>
          <p className="text-[11px] text-rose-600 mt-0.5">Automated AI flags</p>
        </GlassCard>

        <GlassCard className="p-5 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="text-[10px] font-bold uppercase">Security Events</span>
            <History className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{overview?.auditLogsCount || auditLogs.length}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Immutable audit trails</p>
        </GlassCard>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'overview' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Institutional Overview
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'users' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Manage Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'courses' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Curriculum Catalog ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'audit' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Security Audit Logs ({auditLogs.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'settings' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          System & AI Parameters
        </button>
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="p-6 bg-white/95 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center justify-between">
              <span>Recent User Registrations</span>
              <span className="text-[11px] text-blue-600 font-semibold">{users.length} total</span>
            </h3>
            <div className="space-y-2.5">
              {users.slice(0, 5).map((u) => (
                <div key={u.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-lg object-cover" />
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <p className="font-bold text-slate-900">{u.name}</p>
                        {u.status === 'SUSPENDED' && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-rose-100 text-rose-700 font-bold">SUSPENDED</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : u.role === 'TEACHER' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6 bg-white/95 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">
              System Infrastructure & Policy Status
            </h3>
            <div className="space-y-3 text-xs text-slate-600">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                <span className="font-semibold text-emerald-900">Persistent Disk Storage</span>
                <span className="text-emerald-700 font-bold">./data/karka_db.json (Active)</span>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                <span className="font-semibold text-blue-900">At-Risk Attendance Threshold</span>
                <span className="text-blue-700 font-bold">&lt; {systemSettings?.atRiskAttendanceThreshold || 75}%</span>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                <span className="font-semibold text-blue-900">At-Risk Academic Score Threshold</span>
                <span className="text-blue-700 font-bold">&lt; {systemSettings?.atRiskScoreThreshold || 50}%</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="font-semibold text-slate-800">Public User Self-Registration</span>
                <span className={`font-bold ${systemSettings?.allowPublicRegistration ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {systemSettings?.allowPublicRegistration ? 'Enabled' : 'Restricted'}
                </span>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Tab: Users Management */}
      {activeTab === 'users' && (
        <GlassCard className="p-6 bg-white/95 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user by name or email..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>

            <div className="flex items-center space-x-1.5">
              {(['ALL', 'STUDENT', 'TEACHER', 'ADMIN'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setUserRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    userRoleFilter === r ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}

              <button
                id="btn-admin-add-user"
                onClick={() => setIsAddUserOpen(true)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center space-x-1 ml-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 font-bold text-slate-900 flex items-center space-x-2.5">
                      <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-lg object-cover" />
                      <span>{u.name}</span>
                    </td>
                    <td className="p-3.5 text-slate-600">{u.email}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : u.role === 'TEACHER' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.status === 'SUSPENDED' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {u.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500">{u.department || 'General'}</td>
                    <td className="p-3.5 text-right space-x-1">
                      {u.role !== 'ADMIN' && (
                        <>
                          <button
                            onClick={() => handleToggleUserStatus(u)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              u.status === 'SUSPENDED' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-amber-600 hover:bg-amber-50'
                            }`}
                            title={u.status === 'SUSPENDED' ? 'Reactivate account' : 'Suspend account'}
                          >
                            {u.status === 'SUSPENDED' ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setResetUserTarget(u)}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Reset password"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                            title="Delete user"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Tab: Courses Management */}
      {activeTab === 'courses' && (
        <GlassCard className="p-6 bg-white/95 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Curriculum Catalog ({courses.length} Courses)
            </h3>
            <button
              onClick={() => setIsAddCourseOpen(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Course to Catalog</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start space-x-3.5">
                <img src={c.thumbnail} alt={c.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">
                      {c.code}
                    </span>
                    <span className="text-xs font-bold text-slate-900 truncate">{c.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">Instructor: {c.teacherName}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{c.syllabus.length} Syllabus Modules • {c.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Tab: Security Audit Logs */}
      {activeTab === 'audit' && (
        <GlassCard className="p-6 bg-white/95 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search audit trail by action, actor, details..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>

            <div className="flex items-center space-x-1.5 overflow-x-auto">
              {['ALL', 'AUTH', 'ACADEMIC', 'ADMIN', 'SYSTEM', 'SECURITY'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setAuditCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    auditCategoryFilter === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Action Event</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Actor</th>
                  <th className="p-3.5">Details</th>
                  <th className="p-3.5">Client IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAuditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 text-slate-400 text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">
                      <span className="font-mono text-[11px] px-2 py-0.5 bg-slate-100 rounded text-slate-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.category === 'SECURITY' ? 'bg-rose-100 text-rose-800' :
                        log.category === 'AUTH' ? 'bg-purple-100 text-purple-800' :
                        log.category === 'ACADEMIC' ? 'bg-blue-100 text-blue-800' :
                        log.category === 'ADMIN' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {log.category}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-700 font-medium">{log.actorName}</td>
                    <td className="p-3.5 text-slate-600 max-w-xs truncate" title={log.details}>
                      {log.details}
                    </td>
                    <td className="p-3.5 text-slate-400 font-mono text-[10px]">{log.ip || '127.0.0.1'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Tab: System & AI Parameters */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {settingsSavedMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>{settingsSavedMsg}</span>
            </div>
          )}

          <GlassCard className="p-6 bg-white/95 space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-blue-600" />
                <span>AI Diagnostic Thresholds & Early Warning Parameters</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Customize aggregate risk calculation formulas applied across student submissions and exams.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="block text-xs font-bold text-slate-900">
                    Attendance Risk Cutoff Percentage
                  </label>
                  <p className="text-slate-500 text-[11px]">
                    Students falling below this threshold trigger automated academic warnings.
                  </p>
                  <div className="flex items-center space-x-3">
                    <input
                      type="range"
                      min="50"
                      max="90"
                      value={attThreshold}
                      onChange={(e) => setAttThreshold(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                    <span className="text-base font-black text-blue-600 w-12">{attThreshold}%</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="block text-xs font-bold text-slate-900">
                    Academic Score Risk Cutoff Percentage
                  </label>
                  <p className="text-slate-500 text-[11px]">
                    Exam or assignment averages below this mark trigger AI study plan interventions.
                  </p>
                  <div className="flex items-center space-x-3">
                    <input
                      type="range"
                      min="30"
                      max="75"
                      value={scoreThreshold}
                      onChange={(e) => setScoreThreshold(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                    <span className="text-base font-black text-blue-600 w-12">{scoreThreshold}%</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Institution Name</label>
                  <input
                    type="text"
                    value={instName}
                    onChange={(e) => setInstName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Institution Domain</label>
                  <input
                    type="text"
                    value={instDomain}
                    onChange={(e) => setInstDomain(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Student Registration Join Code *
                  </label>
                  <input
                    type="text"
                    value={studentJoinCode}
                    onChange={(e) => setStudentJoinCode(e.target.value)}
                    placeholder="e.g. STUDENT-2026"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl uppercase font-mono text-blue-700 font-bold"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Students must provide this access code during self-registration.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Faculty / Teacher Authorization Code *
                  </label>
                  <input
                    type="text"
                    value={teacherJoinCode}
                    onChange={(e) => setTeacherJoinCode(e.target.value)}
                    placeholder="e.g. FACULTY-2026"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl uppercase font-mono text-blue-700 font-bold"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Faculty members must provide this authorization key to register.</p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-800">Public User Self-Registration</div>
                  <div className="text-[11px] text-slate-500">Allow students and teachers to create new accounts via auth modal.</div>
                </div>
                <input
                  type="checkbox"
                  checked={allowPublicReg}
                  onChange={(e) => setAllowPublicReg(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Configuration to Disk</span>
                </button>
              </div>
            </form>
          </GlassCard>

          {/* Database Maintenance Actions */}
          <GlassCard className="p-6 bg-slate-50/90 border border-slate-200 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center space-x-1.5">
              <Database className="w-4 h-4 text-blue-600" />
              <span>Database Maintenance & Baseline Recovery</span>
            </h4>
            <p className="text-xs text-slate-500">
              All records (Users, Courses, Attendance, Assignments, Submissions, Grades, and Logs) persist safely to disk at <code className="text-slate-800 font-mono bg-slate-200 px-1 py-0.5 rounded">./data/karka_db.json</code>.
            </p>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={handleResetDatabase}
                className="px-4 py-2 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl shadow-sm transition-colors"
              >
                Restore University Baseline Dataset
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Modal: Admin Password Reset for User */}
      {resetUserTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-sm">
            <GlassCard className="p-6 bg-white shadow-2xl relative">
              <h3 className="text-sm font-bold text-slate-900 mb-1">Reset Password for {resetUserTarget.name}</h3>
              <p className="text-xs text-slate-500 mb-4">{resetUserTarget.email}</p>

              <form onSubmit={handleAdminResetPassword} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                  <input
                    type="text"
                    required
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setResetUserTarget(null)}
                    className="px-3 py-1.5 text-xs text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl"
                  >
                    Set Password
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        </div>
      )}

      {/* Modal: Add User */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md">
            <GlassCard className="p-6 bg-white shadow-2xl relative">
              <h3 className="text-base font-bold text-slate-900 mb-1">Add Academic Member to Institution</h3>
              <p className="text-xs text-slate-500 mb-4">Register a new student, teacher, or staff administrator.</p>

              <form onSubmit={handleCreateUser} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="e.g. Priyadharshini K."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Institutional Email *</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="priya.k@karka.edu"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role *</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  >
                    <option value="STUDENT">🎓 Student</option>
                    <option value="TEACHER">👩‍🏫 Teacher / Faculty</option>
                    <option value="ADMIN">🛡️ Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department / Major</label>
                  <input
                    type="text"
                    value={newUserDept}
                    onChange={(e) => setNewUserDept(e.target.value)}
                    placeholder={newUserRole === 'TEACHER' ? 'e.g. Computer Science & AI' : 'e.g. Undergraduate Computer Science'}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Password *</label>
                  <input
                    type="text"
                    required
                    value={newUserPass}
                    onChange={(e) => setNewUserPass(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAddUserOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl"
                  >
                    Create Member
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        </div>
      )}

      {/* Modal: Add Course */}
      {isAddCourseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md">
            <GlassCard className="p-6 bg-white shadow-2xl relative">
              <h3 className="text-base font-bold text-slate-900 mb-1">Add Course to University Catalog</h3>
              <p className="text-xs text-slate-500 mb-4">Define course code, category, and assign instructor.</p>

              <form onSubmit={handleCreateCourse} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    placeholder="e.g. CS-450"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    placeholder="e.g. Advanced Distributed Consensus"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newCourseCategory}
                    onChange={(e) => setNewCourseCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option>Computer Science</option>
                    <option>Artificial Intelligence</option>
                    <option>Mathematics</option>
                    <option>Data Science</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Instructor</label>
                  <select
                    value={newCourseTeacher}
                    onChange={(e) => setNewCourseTeacher(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {users.filter(u => u.role === 'TEACHER').map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.department})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={newCourseDesc}
                    onChange={(e) => setNewCourseDesc(e.target.value)}
                    placeholder="Course objectives..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAddCourseOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl"
                  >
                    Save Course
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};
