import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, XCircle, Clock, AlertTriangle, Filter, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { AttendanceRecord, Course } from '../types';

interface AttendanceHeatMapProps {
  records: AttendanceRecord[];
  courses?: Course[];
  studentName?: string;
  className?: string;
  showCourseFilter?: boolean;
}

export const AttendanceHeatMap: React.FC<AttendanceHeatMapProps> = ({
  records = [],
  courses = [],
  studentName,
  className = '',
  showCourseFilter = true
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<number>(1); // 0 = Jan, 1 = Feb, etc. Default Feb 2026
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    status: 'PRESENT' | 'ABSENT' | 'LEAVE' | 'NONE';
    records: AttendanceRecord[];
  } | null>(null);

  // Filter records by selected course
  const filteredRecords = useMemo(() => {
    if (selectedCourseId === 'ALL') {
      return records;
    }
    return records.filter(r => r.courseId === selectedCourseId);
  }, [records, selectedCourseId]);

  // Aggregate statistics
  const stats = useMemo(() => {
    const total = filteredRecords.length;
    const presentCount = filteredRecords.filter(r => r.present).length;
    const absentCount = total - presentCount;
    const percentage = total > 0 ? Math.round((presentCount / total) * 100) : 100;

    // Calculate streak
    const sortedDates = Array.from(new Set(filteredRecords.map(r => r.date))).sort().reverse();
    let currentStreak = 0;
    for (const d of sortedDates) {
      const dayRecs = filteredRecords.filter(r => r.date === d);
      const allPresent = dayRecs.every(r => r.present);
      if (allPresent && dayRecs.length > 0) {
        currentStreak++;
      } else {
        break;
      }
    }

    return {
      total,
      presentCount,
      absentCount,
      percentage,
      currentStreak
    };
  }, [filteredRecords]);

  // Generate calendar days for the selected month/year
  const monthData = useMemo(() => {
    const firstDay = new Date(selectedYear, selectedMonth, 1);
    const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
    const totalDays = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

    const monthName = firstDay.toLocaleString('default', { month: 'long' });

    // Build day cells
    const days: Array<{
      dayNumber: number;
      dateStr: string;
      isCurrentMonth: boolean;
      status: 'PRESENT' | 'ABSENT' | 'LEAVE' | 'NONE';
      records: AttendanceRecord[];
      presentCount: number;
      totalCount: number;
    }> = [];

    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayRecs = filteredRecords.filter(r => r.date === dateStr);

      let status: 'PRESENT' | 'ABSENT' | 'LEAVE' | 'NONE' = 'NONE';
      let pCount = 0;

      if (dayRecs.length > 0) {
        pCount = dayRecs.filter(r => r.present).length;
        if (pCount === dayRecs.length) {
          status = 'PRESENT';
        } else if (pCount > 0) {
          status = 'LEAVE'; // partial or leave note
        } else {
          // check if note mentions leave
          const hasLeaveNote = dayRecs.some(r => r.note?.toLowerCase().includes('leave') || r.note?.toLowerCase().includes('medical'));
          status = hasLeaveNote ? 'LEAVE' : 'ABSENT';
        }
      }

      days.push({
        dayNumber: i,
        dateStr,
        isCurrentMonth: true,
        status,
        records: dayRecs,
        presentCount: pCount,
        totalCount: dayRecs.length
      });
    }

    return {
      monthName,
      startingDayOfWeek,
      days
    };
  }, [selectedYear, selectedMonth, filteredRecords]);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(y => y - 1);
    } else {
      setSelectedMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(y => y + 1);
    } else {
      setSelectedMonth(m => m + 1);
    }
  };

  const getCellColor = (status: 'PRESENT' | 'ABSENT' | 'LEAVE' | 'NONE', isWeekend: boolean) => {
    if (status === 'PRESENT') {
      return 'bg-emerald-500 text-white shadow-xs hover:bg-emerald-600';
    }
    if (status === 'LEAVE') {
      return 'bg-amber-400 text-slate-900 font-medium hover:bg-amber-500';
    }
    if (status === 'ABSENT') {
      return 'bg-rose-500 text-white shadow-xs hover:bg-rose-600';
    }
    if (isWeekend) {
      return 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 border border-dashed border-slate-200 dark:border-slate-800';
    }
    return 'bg-slate-50 dark:bg-slate-800/20 text-slate-400 border border-slate-200/60 dark:border-slate-800/60 hover:border-slate-300';
  };

  return (
    <div id="attendance-heatmap-card" className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs ${className}`}>
      {/* Header with Title and Course Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white text-lg">
              Attendance Heat Map
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {studentName ? `Visual daily attendance matrix for ${studentName}` : 'Visual daily class engagement & attendance records'}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {showCourseFilter && courses.length > 0 && (
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                id="attendance-course-filter"
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="ALL">All Enrolled Courses</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name.length > 25 ? `${c.name.slice(0, 25)}...` : c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Month Navigator */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold px-2 text-slate-800 dark:text-slate-200 min-w-28 text-center">
              {monthData.monthName} {selectedYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Attendance Rate</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className={`text-2xl font-bold ${stats.percentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {stats.percentage}%
            </span>
            <span className="text-[11px] text-slate-400">
              {stats.percentage >= 75 ? '(Normal)' : '(At Risk < 75%)'}
            </span>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Classes Attended</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{stats.presentCount}</span>
            <span className="text-xs text-slate-400">/ {stats.total} logged</span>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Absences / Leaves</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-2xl font-bold ${stats.absentCount > 4 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
              {stats.absentCount}
            </span>
            <span className="text-xs text-slate-400">sessions</span>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Active Streak</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.currentStreak}</span>
            <span className="text-xs text-slate-400">consecutive days</span>
          </div>
        </div>
      </div>

      {/* Heat Map Calendar Grid */}
      <div className="space-y-2">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider py-1">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Matrix Cells */}
        <div className="grid grid-cols-7 gap-2">
          {/* Empty cells before month start */}
          {Array.from({ length: monthData.startingDayOfWeek }).map((_, idx) => (
            <div
              key={`empty-start-${idx}`}
              className="h-16 rounded-xl bg-slate-50/40 dark:bg-slate-900/20 border border-dashed border-slate-100 dark:border-slate-800/40"
            />
          ))}

          {/* Actual Month Days */}
          {monthData.days.map((day) => {
            const dayOfWeek = new Date(selectedYear, selectedMonth, day.dayNumber).getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const colorClass = getCellColor(day.status, isWeekend);

            return (
              <div
                key={day.dateStr}
                onMouseEnter={() => setHoveredDay({
                  date: day.dateStr,
                  status: day.status,
                  records: day.records
                })}
                onMouseLeave={() => setHoveredDay(null)}
                className={`relative h-16 rounded-xl p-2 flex flex-col justify-between transition-all duration-200 cursor-pointer ${colorClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{day.dayNumber}</span>
                  {day.status === 'PRESENT' && <CheckCircle2 className="w-3.5 h-3.5 opacity-90" />}
                  {day.status === 'ABSENT' && <XCircle className="w-3.5 h-3.5 opacity-90" />}
                  {day.status === 'LEAVE' && <AlertTriangle className="w-3.5 h-3.5 opacity-90" />}
                </div>

                <div className="text-[10px] font-medium leading-tight truncate">
                  {day.status === 'PRESENT' && 'Present'}
                  {day.status === 'ABSENT' && 'Absent'}
                  {day.status === 'LEAVE' && 'Leave / Part'}
                  {day.status === 'NONE' && (isWeekend ? 'Weekend' : 'No Class')}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hover Info Tooltip Box */}
      {hoveredDay && (
        <div className="mt-4 p-3 bg-slate-900 text-white rounded-xl text-xs space-y-1 animate-in fade-in duration-150">
          <div className="font-semibold flex items-center justify-between">
            <span>Date: {hoveredDay.date}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-bold ${
              hoveredDay.status === 'PRESENT' ? 'bg-emerald-500/20 text-emerald-300' :
              hoveredDay.status === 'ABSENT' ? 'bg-rose-500/20 text-rose-300' :
              hoveredDay.status === 'LEAVE' ? 'bg-amber-500/20 text-amber-300' :
              'bg-slate-700 text-slate-300'
            }`}>
              {hoveredDay.status}
            </span>
          </div>
          {hoveredDay.records.length > 0 ? (
            <div className="space-y-1 pt-1">
              {hoveredDay.records.map((r, i) => {
                const c = courses.find(cr => cr.id === r.courseId);
                return (
                  <div key={i} className="text-slate-300 flex items-center justify-between">
                    <span>{c ? `${c.code}: ${c.name}` : (r.courseName || `Course ${r.courseId}`)}</span>
                    <span className="text-slate-400 italic text-[11px]">{r.note || (r.present ? 'Present' : 'Absent')}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-400 italic">No scheduled class sessions recorded for this day.</p>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block" />
            <span>Present (100%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-amber-400 inline-block" />
            <span>Approved Leave / Partial</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-rose-500 inline-block" />
            <span>Unexcused Absence</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 inline-block" />
            <span>Off-Day / Weekend</span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <Info className="w-3.5 h-3.5" />
          <span>Minimum threshold required for university exams: 75%</span>
        </div>
      </div>
    </div>
  );
};
