
import React from 'react';
import { 
  Users, 
  BookOpen, 
  CheckSquare, 
  Clock,
  ChevronRight,
  TrendingUp,
  Code,
  FileBarChart
} from 'lucide-react';
import { AppState, ViewType } from '../types';

interface DashboardProps {
  state: AppState;
  onNavigate: (view: ViewType) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate }) => {
  const recentAttendance = [...state.attendance]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const appIcons = [
    { 
      label: 'Students', 
      icon: <Users size={28} />, 
      view: 'students' as ViewType, 
      color: 'bg-blue-600', 
      gradient: 'from-blue-500 to-blue-700' 
    },
    { 
      label: 'Subjects', 
      icon: <BookOpen size={28} />, 
      view: 'subjects' as ViewType, 
      color: 'bg-emerald-600', 
      gradient: 'from-emerald-500 to-emerald-700' 
    },
    { 
      label: 'Take Attendance', 
      icon: <CheckSquare size={28} />, 
      view: 'attendance' as ViewType, 
      color: 'bg-indigo-600', 
      gradient: 'from-indigo-500 to-indigo-700' 
    },
    { 
      label: 'Reports', 
      icon: <FileBarChart size={28} />, 
      view: 'reports' as ViewType, 
      color: 'bg-orange-600', 
      gradient: 'from-orange-500 to-orange-700' 
    },
  ];

  return (
    <div className="p-6 space-y-8 pb-32 no-scrollbar animate-in fade-in duration-500">
      {/* Profile Section */}
      <section className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Hi, {state.adminName}</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">ENTC Department</p>
        </div>
      </section>

      {/* Stats Summary - Pill Style */}
      <section className="flex gap-4 overflow-x-auto no-scrollbar py-2">
        <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-50 flex items-center gap-3 flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-xs font-bold text-slate-600">{state.students.length} Registered</span>
        </div>
        <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-50 flex items-center gap-3 flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-bold text-slate-600">{state.subjects.length} Subjects</span>
        </div>
        <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-50 flex items-center gap-3 flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-orange-500" />
          <span className="text-xs font-bold text-slate-600">{state.attendance.length} Logs</span>
        </div>
      </section>

      {/* Main App Grid - The "Mobile Icon Application" view */}
      <section>
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-1">Quick Launch</h3>
        <div className="grid grid-cols-2 gap-4">
          {appIcons.map((app) => (
            <button
              key={app.label}
              onClick={() => onNavigate(app.view)}
              className="active-press flex flex-col items-center gap-3 bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 transition-all hover:shadow-md"
            >
              <div className={`w-16 h-16 rounded-[1.4rem] bg-gradient-to-br ${app.gradient} text-white flex items-center justify-center app-icon-shadow`}>
                {app.icon}
              </div>
              <span className="text-xs font-bold text-slate-700 tracking-tight text-center">{app.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Active Record Prompt */}
      <section>
        <button 
          onClick={() => onNavigate('attendance')}
          className="active-press w-full bg-slate-900 text-white p-5 rounded-[2rem] shadow-xl flex items-center justify-between group overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-blue-600 p-2 rounded-xl">
              <CheckSquare size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-sm">Take Attendance</p>
              <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Mark Present Today</p>
            </div>
          </div>
          <ChevronRight className="group-hover:translate-x-1 transition-transform opacity-50" />
        </button>
      </section>

      {/* Recent Activity */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Recent Activity</h3>
          <button onClick={() => onNavigate('reports')} className="text-[10px] text-blue-600 font-black uppercase tracking-widest">Reports</button>
        </div>
        
        {recentAttendance.length === 0 ? (
          <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-[2rem] p-10 text-center">
            <Clock className="mx-auto text-slate-300 mb-3" size={32} />
            <p className="text-slate-400 text-xs font-bold uppercase tracking-tight">No records found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentAttendance.map(record => {
              const subject = state.subjects.find(s => s.id === record.subjectId);
              return (
                <div key={record.id} className="bg-white p-4 rounded-3xl border border-slate-100 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                      <TrendingUp size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-800 leading-none mb-1">{subject?.name || 'Unknown'}</p>
                      <p className="text-[10px] text-slate-400 font-mono tracking-tighter">{record.date}</p>
                    </div>
                  </div>
                  <div className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                    <span className="text-[10px] font-black text-emerald-600">
                      {record.presentStudentIds.length} P
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Branding Footer */}
      <section className="pt-6 pb-4 flex flex-col items-center justify-center opacity-30">
        <div className="flex items-center gap-2 mb-1">
          <Code size={14} className="text-slate-400" />
          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">System Designer</p>
        </div>
        <p className="text-xs font-bold text-slate-600">OM. R. BURADE</p>
      </section>
    </div>
  );
};

export default Dashboard;
