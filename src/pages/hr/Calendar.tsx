import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { leavesApi } from '../../api/leaves';
import { MONTHS } from '../../utils/constants';
import { formatDate, getDaysInMonth, getFirstDayOfMonth, isToday, isDateInRange } from '../../utils/date';
import type { LeaveRequest } from '../../types';

export default function HRCalendar() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedLeaves, setSelectedLeaves] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    loadLeaves();
  }, [currentMonth, currentYear]);

  const loadLeaves = async () => {
    setLoading(true);
    const data = await leavesApi.list({ status: 'approved' });
    const monthLeaves = data.filter(l => {
      const start = new Date(l.start_date);
      const end = new Date(l.end_date);
      return (start.getMonth() === currentMonth && start.getFullYear() === currentYear) ||
             (end.getMonth() === currentMonth && end.getFullYear() === currentYear) ||
             (start.getMonth() < currentMonth && end.getMonth() > currentMonth);
    });
    setLeaves(monthLeaves);
    setLoading(false);
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const getLeavesForDate = (date: Date) => {
    return leaves.filter(l => isDateInRange(date, l.start_date, l.end_date));
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setSelectedLeaves(getLeavesForDate(date));
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);

  const LEAVE_COLORS: Record<string, string> = {
    Annual: 'bg-blue-500',
    Sick: 'bg-red-500',
    Emergency: 'bg-amber-500',
    Maternity: 'bg-pink-500',
    Paternity: 'bg-emerald-500',
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Leave Calendar</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {MONTHS[currentMonth]} {currentYear}
            </h2>
            <div className="flex items-center gap-2">
              <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronLeft size={20} className="text-gray-600" />
              </button>
              <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronRight size={20} className="text-gray-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-semibold text-gray-500 py-2">
                {day}
              </div>
            ))}

            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const date = new Date(currentYear, currentMonth, day);
              const dayLeaves = getLeavesForDate(date);
              const isSelected = selectedDate?.toDateString() === date.toDateString();

              return (
                <button
                  key={day}
                  onClick={() => handleDateClick(date)}
                  className={`aspect-square p-1 rounded-lg text-sm flex flex-col items-center justify-center relative transition-colors ${
                    isToday(date) ? 'bg-blue-600 text-white' : isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <span className={isToday(date) ? 'font-semibold' : ''}>{day}</span>
                  {dayLeaves.length > 0 && (
                    <div className="flex gap-0.5 mt-1">
                      {dayLeaves.slice(0, 3).map((l, idx) => (
                        <div key={idx} className={`w-1.5 h-1.5 rounded-full ${LEAVE_COLORS[l.leave_type]}`} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {selectedDate ? formatDate(selectedDate.toISOString().split('T')[0]) : 'Select a date'}
          </h3>

          {selectedLeaves.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No employees on leave</p>
          ) : (
            <div className="space-y-3">
              {selectedLeaves.map(leave => (
                <div key={leave.id} className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-3 h-3 rounded-full ${LEAVE_COLORS[leave.leave_type]}`} />
                    <span className="text-sm font-medium text-gray-900">{leave.employee}</span>
                  </div>
                  <p className="text-xs text-gray-500 ml-5">{leave.leave_type} Leave</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
