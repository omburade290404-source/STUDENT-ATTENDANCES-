
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { AppState } from '../types';

interface CalendarProps {
  state: AppState;
}

const Calendar: React.FC<CalendarProps> = ({ state }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(new Date().toISOString().split('T')[0]);

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    
    // Padding for start of month
    const startDay = date.getDay();
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }
    
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    
    return days;
  }, [currentMonth]);

  const attendanceOnSelectedDate = useMemo(() => {
    return state.attendance.filter(r => r.date === selectedDateStr);
  }, [state.attendance, selectedDateStr]);

  const changeMonth = (offset: number) => {
    const next = new Date(currentMonth);
    next.setMonth(next.getMonth() + offset);
    setCurrentMonth(next);
  };

  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col h-full bg-slate-50 pb-24 animate-in fade-in duration-300">
      <div className="p-6 bg-white border-b border-slate-100 space-y-6 shadow-sm rounded-b-[2rem]">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Attendance History</h2>
          <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
            <CalendarIcon size={24} />
          </div>
        </div>

        {/* Calendar Widget */}
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl">
            <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white rounded-xl transition-colors text-slate-400">
              <ChevronLeft size={20} />
            </button>
            <span className="font-black text-xs uppercase tracking-widest text-slate-600">{monthName}</span>
            <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white rounded-xl transition-colors text-slate-400">
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
              <div key={d} className="text-center text-[10px] font-black text-slate-300 py-1">{d}</div>
            ))}
            {daysInMonth.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} />;
              
              const dateStr = day.toISOString().split('T')[0];
              const isSelected = selectedDateStr === dateStr;
              const hasData = state.attendance.some(r => r.date === dateStr);
              
              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDateStr(dateStr)}
                  className={`relative h-11 w-full rounded-2xl flex items-center justify-center text-xs font-bold transition-all active:scale-90 ${
                    isSelected 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 z-10' 
                    : hasData 
                      ? 'bg-blue-50 text-blue-600 border border-blue-100' 
                      : 'bg-white text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {day.getDate()}
                  {hasData && !isSelected && (
                    <div className="absolute bottom-1.5 w-1 h-1 bg-blue-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
          Records for {new Date(selectedDateStr).toLocaleDateString('default', { day: 'numeric', month: 'short', year: 'numeric' })}
        </h3>

        {attendanceOnSelectedDate.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-100 rounded-[2rem] p-12 text-center">
            <Clock className="mx-auto text-slate-200 mb-3" size={40} />
            <p className="text-slate-400 text-xs font-bold uppercase tracking-tight">No attendance logged</p>
          </div>
        ) : (
          <div className="space-y-3">
            {attendanceOnSelectedDate.map(record => {
              const subject = state.subjects.find(s => s.id === record.subjectId);
              const presentCount = record.presentStudentIds.length;
              const totalCount = state.students.filter(s => s.year === subject?.year || subject?.year === 'All').length || state.students.length;
              const percentage = Math.round((presentCount / totalCount) * 100);

              return (
                <div key={record.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                      <TrendingUp size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-800 leading-none mb-1">{subject?.name || 'Unknown'}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{subject?.code}</span>
                        <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase">{subject?.year}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${percentage >= 75 ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
                      {percentage >= 75 ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                      <span className="text-[10px] font-black">{percentage}%</span>
                    </div>
                    <span className="text-[9px] text-slate-300 font-bold uppercase">{presentCount} Present</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Calendar;
