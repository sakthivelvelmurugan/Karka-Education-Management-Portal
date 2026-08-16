import React, { useState, useEffect } from 'react';
import { Search, Filter, BookOpen, Star, Sparkles, SlidersHorizontal, Lock, Building, Play, ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { Course } from '../types';
import { api } from '../services/api';
import { GlassCard } from './GlassCard';
import { CourseCard } from './CourseCard';
import { CourseDetailsModal } from './CourseDetailsModal';
import { useAuth } from '../context/AuthContext';

interface CoursesPageProps {
  setCurrentView: (view: string) => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
}

const CATEGORIES = [
  'All',
  'Computer Science',
  'Artificial Intelligence',
  'Mathematics',
  'Data Science',
  'Cybersecurity',
  'Software Engineering'
];

export const CoursesPage: React.FC<CoursesPageProps> = ({
  setCurrentView,
  onOpenAuthModal
}) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const data = await api.getCourses({
        category: selectedCategory === 'All' ? undefined : selectedCategory,
        search: searchQuery || undefined
      });
      setCourses(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [selectedCategory, searchQuery]);

  const handleEnroll = async (course: Course) => {
    if (!user) {
      onOpenAuthModal('login');
      return;
    }
    try {
      await api.enrollCourse(course.id);
      alert(`Enrolled in ${course.name}!`);
      setCurrentView('student-dashboard');
    } catch (e: any) {
      alert(e.message || 'Enrollment failed');
    }
  };

  // Top rated spotlight courses
  const topRatedCourses = [...courses].sort((a, b) => b.rating - a.rating).slice(0, 2);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
          <Building className="w-3.5 h-3.5" />
          <span>{user?.institutionName || 'கற்க (Karka)'} Course Catalog</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Academic Course Catalog
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Explore comprehensive academic curricula with syllabi, weekly lecture schedules, and online enrollment.
        </p>
      </div>

      {/* Search & Category Filter Bar */}
      <GlassCard className="p-4 bg-white/90">
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="input-course-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by course name, code (e.g. CS-301), instructor, or syllabus topic..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                    : 'bg-slate-100 hover:bg-slate-200/70 text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Top Rated Spotlight Banner */}
      {selectedCategory === 'All' && !searchQuery && topRatedCourses.length > 0 && (
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Highest-Rated Academic Modules
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topRatedCourses.map((c) => (
              <GlassCard
                key={c.id}
                onClick={() => {
                  setSelectedCourse(c);
                  setIsModalOpen(true);
                }}
                className="p-4 flex items-center space-x-4 bg-gradient-to-r from-blue-50/50 to-white hover:border-blue-300"
              >
                <img
                  src={c.thumbnail}
                  alt={c.name}
                  className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">
                      {c.code}
                    </span>
                    <span className="text-xs font-bold text-amber-500 flex items-center">
                      <Star className="w-3 h-3 fill-amber-400 mr-1" />
                      {c.rating.toFixed(1)}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 truncate">{c.name}</h4>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">Instructor: {c.teacherName}</p>
                  <p className="text-[11px] text-blue-600 font-medium mt-1">
                    {c.syllabus.length} Weeks • {c.level}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Main Course Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800">
            Available Courses ({courses.length})
          </h2>
          <span className="text-xs text-slate-500">
            Filtered by: <strong className="text-blue-600">{selectedCategory}</strong>
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-slate-100 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <GlassCard className="p-12 text-center text-slate-500">
            <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-sm font-bold text-slate-700">No courses match your criteria</h3>
            <p className="text-xs text-slate-400 mt-1">Try clearing your search query or selecting another category.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl"
            >
              Reset Filters
            </button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onViewDetails={(c) => {
                  setSelectedCourse(c);
                  setIsModalOpen(true);
                }}
                onEnroll={handleEnroll}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <CourseDetailsModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEnroll={handleEnroll}
      />
    </div>
  );
};
