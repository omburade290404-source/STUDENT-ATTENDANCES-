
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  BookOpen, 
  Users, 
  Save,
  Check,
  Search,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  Clock
} from 'lucide-react';
import { Student, Subject, AttendanceRecord, ViewType } from '../types';

interface AttendanceProps {
  students: Student[];
  subjects: Subject[];
  attendance: AttendanceRecord[];
  onNavigate: (view: ViewType) => void;
  onSave: (record: AttendanceRecord) => void;
}

const ACADEMIC_YEARS = ['All', '1st Year', '2nd Year', '3rd Year', 'Final Year'];

const Attendance: React.FC<AttendanceProps> = ({ students, subjects, attendance, onNavigate, onSave }) => {
  const getTodayDateString = () => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [selectedYear, setSelectedYear] = useState('3rd Year');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [presentIds, setPresentIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [today, setToday] = useState(getTodayDateString());
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. Automatic Date Update: Watch the clock to ensure "Today" stays current
  useEffect(() => {
    const interval = setInterval(() => {
      const currentToday = getTodayDateString();
      if (currentToday !== today) {
        setToday(currentToday);
        // If user was on the old "today", automatically move them to the new day
        if (selectedDate === today) {
          setSelectedDate(currentToday);
        }
      }
    }, 60000); 
    return () => clearInterval(interval);
  }, [today, selectedDate]);

  // Generate a range of dates for the horizontal strip (e.g., last 14 days and next 3 days)
  const dateStrip = useMemo(() => {
    const dates = [];
    const base = new Date();
    for (let i = -14; i <= 3; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, [today]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter(s => selectedYear === 'All' || s.year === selectedYear);
  }, [subjects, selectedYear]);

  useEffect(() => {
    if (filteredSubjects.length > 0) {
      if (!filteredSubjects.find(s => s.id === selectedSubjectId)) {
        setSelectedSubjectId(filteredSubjects[0].id);
      }
    } else {
      setSelectedSubjectId('');
    }
  }, [filteredSubjects, selectedSubjectId]);

  useEffect(() => {
    if (!selectedSubjectId) {
      setPresentIds(new Set());
      return;
    }
    const existing = attendance.find(r => r.date === selectedDate && r.subjectId === selectedSubjectId);
    if (existing) {
      setPresentIds(new Set(existing.presentStudentIds));
    } else {
      setPresentIds(new Set());
    }
    setIsSaved(false);
  }, [selectedDate, selectedSubjectId, attendance]);

  const toggleStudent = (id: string) => {
    const next = new Set(presentIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPresentIds(next);
    setIsSaved(false);
  };

  const markAll = (status: boolean) => {
    const targetStudents = students.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                            s.rollNumber.toLowerCase().includes(search.toLowerCase());
      const matchesYear = selectedYear === 'All' || s.year === selectedYear;
      return matchesSearch && matchesYear;
    });

    const next = new Set(presentIds);
    if (status) {
      targetStudents.forEach(s => next.add(s.id));
    } else {
      targetStudents.forEach(s => next.delete(s.id));
    }
    setPresentIds(next);
    setIsSaved(false);
  };

  const handleSave = () => {
    if (!selectedSubjectId) return;
    const record: AttendanceRecord = {
      id: `${selectedDate}_${selectedSubjectId}`,
      date: selectedDate,
      subjectId: selectedSubjectId,
      presentStudentIds: Array.from(presentIds)
    };
    onSave(record);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const displayStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.rollNumber.toLowerCase().includes(search.toLowerCase());
    const matchesYear = selectedYear === 'All' || s.year === selectedYear;
    return matchesSearch && matchesYear;
  }).sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true }));

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    return { dayName, dayNum };
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="p-4 bg-white border-b border-slate-100 sticky top-0 z-10 space-y-4 shadow-sm">
        
        {/* Header & Academic Year Selection */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {ACADEMIC_YEARS.map(year => {
              const isActive = selectedYear === year;
              return (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`flex-shrink-0 px-4 py-2 rounded-2xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
                    isActive 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>
          <button 
            onClick={() => setSelectedDate(today)}
            className={`p-2 rounded-xl transition-all ${selectedDate === today ? 'bg-blue-50 text-blue-600 opacity-50 cursor-default' : 'bg-blue-600 text-white shadow-lg shadow-blue-200 active:scale-90'}`}
          >
            <Clock size={18} />
          </button>
        </div>

        {/* Manual Date Selection Strip */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Date</span>
            <input 
              type="date" 
              className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100 outline-none"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
            />
          </div>
          <div 
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto no-scrollbar py-2 px-1"
          >
            {dateStrip.map(dateStr => {
              const { dayName, dayNum } = formatDate(dateStr);
              const isSelected = selectedDate === dateStr;
              const isToday = today === dateStr;
              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`flex-shrink-0 w-12 h-16 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-90 border ${
                    isSelected 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100 scale-105 z-10' 
                    : isToday
                      ? 'bg-blue-50 border-blue-200 text-blue-600'
                      : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  <span className={`text-[8px] font-black uppercase tracking-tighter ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                    {dayName}
                  </span>
                  <span className="text-sm font-bold">{dayNum}</span>
                  {isToday && !isSelected && (
                    <div className="w-1 h-1 bg-blue-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subject Picker */}
        <div className="relative">
          <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <select 
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/10 appearance-none disabled:opacity-50"
            value={selectedSubjectId}
            onChange={e => setSelectedSubjectId(e.target.value)}
            disabled={filteredSubjects.length === 0}
          >
            {filteredSubjects.length > 0 ? (
              filteredSubjects.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))
            ) : (
              <option value="">No Subjects Configured</option>
            )}
          </select>
        </div>

        {filteredSubjects.length > 0 && (
          <>
            <div className="flex justify-between items-center px-1">
              <div className="flex gap-2">
                <button 
                  onClick={() => markAll(true)}
                  className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-2 rounded-xl active:scale-95 border border-blue-100"
                >
                  All Present
                </button>
                <button 
                  onClick={() => markAll(false)}
                  className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-3 py-2 rounded-xl active:scale-95 border border-slate-200"
                >
                  All Absent
                </button>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Marked</span>
                <span className="text-sm font-black text-blue-600">
                  {presentIds.size} / {displayStudents.length}
                </span>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder={`Search ${selectedYear.toLowerCase()} students...`}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-44 space-y-3 no-scrollbar">
        {filteredSubjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-6 text-orange-400">
              <BookOpen size={40} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Subjects for {selectedYear}</h3>
            <p className="text-sm text-slate-500 mt-2 px-8 max-w-xs mx-auto text-center font-medium">
              Please register subjects for the selected year in the Subjects section.
            </p>
            <button 
              onClick={() => onNavigate('subjects')}
              className="mt-8 bg-blue-600 text-white px-8 py-3.5 rounded-[1.25rem] font-bold flex items-center gap-2 shadow-xl shadow-blue-500/20 active:scale-95 transition-all"
            >
              <PlusCircle size={20} />
              Configure Subjects
            </button>
          </div>
        ) : (
          displayStudents.map(student => {
            const isPresent = presentIds.has(student.id);
            return (
              <button 
                key={student.id} 
                onClick={() => toggleStudent(student.id)}
                className={`w-full p-4 rounded-[1.5rem] flex items-center justify-between transition-all duration-300 border ${
                  isPresent 
                    ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200/50 translate-y-[-2px]' 
                    : 'bg-white border-slate-100 shadow-sm hover:border-blue-100'
                } active:scale-[0.97] group`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                    isPresent 
                      ? 'bg-white/20 text-white rotate-12 scale-110' 
                      : 'bg-slate-100 text-slate-400'
                  }`}>
                    {student.rollNumber.slice(-2)}
                  </div>
                  <div className="text-left">
                    <p className={`font-bold text-sm leading-tight transition-colors ${isPresent ? 'text-white' : 'text-slate-800'}`}>
                      {student.name}
                    </p>
                    <p className={`text-[10px] font-bold uppercase tracking-tighter transition-colors ${isPresent ? 'text-blue-100' : 'text-slate-400'}`}>
                      {student.rollNumber}
                    </p>
                  </div>
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isPresent ? 'bg-white scale-110 shadow-xl' : 'bg-slate-50 group-hover:bg-slate-100'
                }`}>
                  {isPresent ? (
                    <Check size={18} className="text-blue-600 stroke-[3.5px]" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-slate-200" />
                  )}
                </div>
              </button>
            );
          })
        )}

        {filteredSubjects.length > 0 && displayStudents.length === 0 && (
          <div className="text-center py-24 flex flex-col items-center">
            <Users size={48} className="mb-4 text-slate-200" />
            <p className="font-bold text-slate-300 uppercase tracking-widest text-xs">No matching students found</p>
          </div>
        )}
      </div>

      {/* Floating Save Button */}
      {filteredSubjects.length > 0 && (
        <div className="p-4 bg-white/70 backdrop-blur-2xl border-t border-slate-100 fixed bottom-[72px] left-0 right-0 max-w-md mx-auto z-20">
          <button 
            onClick={handleSave}
            disabled={!selectedSubjectId}
            className={`w-full py-5 rounded-[2.2rem] flex items-center justify-center gap-3 font-black text-sm tracking-widest shadow-2xl transition-all duration-300 transform ${
              !selectedSubjectId ? 'bg-slate-200 text-slate-400' : 
              isSaved ? 'bg-emerald-500 text-white scale-[1.02] shadow-emerald-500/30' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-blue-600/30'
            }`}
          >
            {isSaved ? (
              <>
                <CheckCircle2 size={24} className="animate-bounce" />
                SAVED SUCCESSFULLY
              </>
            ) : (
              <>
                <Save size={20} />
                CONFIRM ATTENDANCE
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default Attendance;
