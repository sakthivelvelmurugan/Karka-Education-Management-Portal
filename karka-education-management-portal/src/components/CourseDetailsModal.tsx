import React, { useState } from 'react';
import {
  X,
  Star,
  Clock,
  User,
  BookOpen,
  Calendar,
  MapPin,
  CheckCircle2,
  Users,
  Award,
  ChevronRight,
  ChevronDown,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Course } from '../types';
import { GlassCard } from './GlassCard';

interface CourseDetailsModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  isEnrolled?: boolean;
  onEnroll?: (course: Course) => void;
}

export const CourseDetailsModal: React.FC<CourseDetailsModalProps> = ({
  course,
  isOpen,
  onClose,
  isEnrolled = false,
  onEnroll
}) => {
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);

  if (!isOpen || !course) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col">
        <GlassCard className="p-0 bg-white/95 relative overflow-hidden flex flex-col max-h-[90vh] shadow-2xl border border-slate-200/90">
          {/* Header Banner */}
          <div className="relative h-48 sm:h-56 w-full flex-shrink-0">
            <img
              src={course.thumbnail}
              alt={course.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
            
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-4 right-4 text-white">
              <div className="flex items-center space-x-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-600 text-white">
                  {course.code}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-white/20 backdrop-blur-md text-white">
                  {course.category}
                </span>
                <span className="text-xs font-medium text-amber-300 flex items-center ml-auto">
                  <Star className="w-3.5 h-3.5 fill-amber-300 mr-1" />
                  {course.rating.toFixed(1)} ({course.totalReviews} student reviews)
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-bold leading-tight">
                {course.name}
              </h2>
            </div>
          </div>

          {/* Scrollable Modal Body */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
            {/* Quick Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <p className="text-[10px] uppercase font-bold text-slate-400">Duration</p>
                <p className="text-xs font-bold text-slate-800 flex items-center mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600 mr-1" />
                  {course.duration}
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <p className="text-[10px] uppercase font-bold text-slate-400">Level</p>
                <p className="text-xs font-bold text-slate-800 flex items-center mt-0.5">
                  <Award className="w-3.5 h-3.5 text-blue-600 mr-1" />
                  {course.level}
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <p className="text-[10px] uppercase font-bold text-slate-400">Instructor</p>
                <p className="text-xs font-bold text-slate-800 flex items-center mt-0.5 truncate">
                  <User className="w-3.5 h-3.5 text-blue-600 mr-1 flex-shrink-0" />
                  {course.teacherName}
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <p className="text-[10px] uppercase font-bold text-slate-400">Class Size</p>
                <p className="text-xs font-bold text-slate-800 flex items-center mt-0.5">
                  <Users className="w-3.5 h-3.5 text-blue-600 mr-1" />
                  {course.enrolledCount || 18} / {course.maxSeats} Seats
                </p>
              </div>
            </div>

            {/* Overview Description */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Course Overview
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {course.description}
              </p>
            </div>

            {/* Lecture Schedule */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center">
                <Calendar className="w-4 h-4 text-blue-600 mr-1.5" />
                Lecture Schedule & Venue
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {course.schedule.map((slot, idx) => (
                  <div key={idx} className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{slot.day}</span>
                    <span className="text-blue-700 font-medium">{slot.time}</span>
                    <span className="px-2 py-0.5 bg-white rounded-md text-[11px] font-medium text-slate-600 border border-blue-200/60 flex items-center">
                      <MapPin className="w-3 h-3 text-slate-400 mr-1" />
                      {slot.room}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Syllabus Accordion */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
                  <BookOpen className="w-4 h-4 text-blue-600 mr-1.5" />
                  Curriculum & Syllabus Modules
                </h4>
                <span className="text-[11px] text-slate-500">{course.syllabus.length} Modules</span>
              </div>

              <div className="space-y-2">
                {course.syllabus.map((item) => {
                  const isExpanded = expandedWeek === item.week;
                  return (
                    <div
                      key={item.week}
                      className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50 transition-all"
                    >
                      <button
                        onClick={() => setExpandedWeek(isExpanded ? null : item.week)}
                        className="w-full p-3.5 text-left flex items-center justify-between hover:bg-slate-100/70 transition-colors focus:outline-none"
                      >
                        <div className="flex items-center space-x-2.5">
                          <span className="w-6 h-6 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                            {item.week}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{item.title}</p>
                            <p className="text-[11px] text-slate-500">{item.duration}</p>
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="p-3.5 pt-0 bg-white border-t border-slate-100 text-xs text-slate-600 space-y-2 animate-in fade-in duration-150">
                          <p className="text-slate-500 italic text-[11px] mt-2">{item.description}</p>
                          <div className="space-y-1.5 mt-2">
                            {item.lessons.map((lesson, lIdx) => (
                              <div key={lIdx} className="flex items-center space-x-2 text-slate-700">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                <span>{lesson}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Bottom Actions */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Full institutional syllabus accreditation</span>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-all"
              >
                Close
              </button>
              {isEnrolled ? (
                <span className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
                  Currently Enrolled
                </span>
              ) : (
                onEnroll && (
                  <button
                    onClick={() => {
                      onEnroll(course);
                      onClose();
                    }}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all"
                  >
                    Confirm Enrollment
                  </button>
                )
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
