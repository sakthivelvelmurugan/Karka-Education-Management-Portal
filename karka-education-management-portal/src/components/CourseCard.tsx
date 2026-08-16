import React from 'react';
import { BookOpen, Star, Clock, User, ArrowRight, CheckCircle2, Award, Calendar } from 'lucide-react';
import { Course } from '../types';
import { GlassCard } from './GlassCard';

interface CourseCardProps {
  course: Course;
  isEnrolled?: boolean;
  onViewDetails: (course: Course) => void;
  onEnroll?: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isEnrolled = false,
  onViewDetails,
  onEnroll
}) => {
  return (
    <GlassCard className="flex flex-col h-full overflow-hidden group">
      {/* Thumbnail Container */}
      <div className="relative h-44 w-full overflow-hidden">
        <img
          src={course.thumbnail}
          alt={course.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
        
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center space-x-1.5">
          <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-white/90 backdrop-blur-md text-blue-700 shadow-sm border border-white/50">
            {course.code}
          </span>
          <span className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-slate-900/80 backdrop-blur-md text-white">
            {course.category}
          </span>
        </div>

        {/* Level badge */}
        <div className="absolute bottom-3 left-3 flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-600/90 text-white backdrop-blur-sm">
            {course.level}
          </span>
          <span className="text-[11px] text-white/90 font-medium flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {course.duration}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs text-slate-500">
            <span className="flex items-center">
              <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
              {course.teacherName}
            </span>
            <span className="flex items-center font-bold text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
              {course.rating.toFixed(1)} ({course.totalReviews})
            </span>
          </div>

          <h3 className="font-bold text-slate-800 text-base mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
            {course.name}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
            {course.description}
          </p>
        </div>

        {/* Action Row */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => onViewDetails(course)}
            className="text-xs font-semibold text-slate-600 hover:text-blue-600 flex items-center space-x-1 transition-colors"
          >
            <span>Syllabus & Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {isEnrolled ? (
            <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              Enrolled
            </span>
          ) : (
            onEnroll && (
              <button
                onClick={() => onEnroll(course)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-500/20 hover:-translate-y-0.5 transition-all"
              >
                Enroll Now
              </button>
            )
          )}
        </div>
      </div>
    </GlassCard>
  );
};
