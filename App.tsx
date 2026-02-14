
import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Users, 
  BookOpen, 
  CheckSquare, 
  BarChart3, 
  Settings,
  X,
  UserCircle,
  Trash2,
  AlertTriangle,
  RotateCw,
  Share2,
  Download,
  CheckCircle
} from 'lucide-react';
import { AppState, ViewType, Student, Subject } from './types';
import { loadState, saveState } from './store';

// --- Screens ---
import Dashboard from './screens/Dashboard';
import Students from './screens/Students';
import Subjects from './screens/Subjects';
import Attendance from './screens/Attendance';
import Reports from './screens/Reports';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(loadState());
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempAdminName, setTempAdminName] = useState(state.adminName);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Persistence & URL Import Detection
  useEffect(() => {
    // 1. Check for shared data in URL
    const params = new URLSearchParams(window.location.search);
    const sharedData = params.get('import');
    
    if (sharedData) {
      try {
        const decoded = JSON.parse(decodeURIComponent(atob(sharedData)));
        // Basic validation
        if (decoded.students && decoded.attendance && decoded.subjects) {
          const confirmImport = window.confirm(
            "WORKSPACE DETECTED!\n\nSomeone shared their ENTC Attendance data with you. Do you want to import it?\n\nWARNING: This will replace your current local records."
          );
          if (confirmImport) {
            setState(decoded);
            saveState(decoded);
            alert("Data synced successfully!");
          }
        }
      } catch (e) {
        console.error("Failed to parse shared data", e);
      } finally {
        // Clean URL after handling
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    if (!isInitialized) {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (isInitialized) {
      saveState(state);
    }
  }, [state, isInitialized]);

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState(prev => {
      const next = updater({ ...prev });
      
      // Automatic Trash Logic for Students
      if (next.students !== prev.students && next.students.length < prev.students.length) {
        const removed = prev.students.filter(ps => !next.students.find(ns => ns.id === ps.id));
        if (removed.length > 0) {
          next.trashedStudents = [...next.trashedStudents, ...removed];
        }
      }

      // Automatic Trash Logic for Subjects
      if (next.subjects !== prev.subjects && next.subjects.length < prev.subjects.length) {
        const removed = prev.subjects.filter(ps => !next.subjects.find(ns => ns.id === ps.id));
        if (removed.length > 0) {
          next.trashedSubjects = [...next.trashedSubjects, ...removed];
        }
      }

      return next;
    });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const handleShareWorkspace = async () => {
    setIsSharing(true);
    try {
      // Serialize state to base64
      const jsonString = JSON.stringify(state);
      const encodedData = btoa(encodeURIComponent(jsonString));
      const shareUrl = `${window.location.origin}${window.location.pathname}?import=${encodedData}`;

      if (navigator.share) {
        await navigator.share({
          title: 'JDIET ENTC Attendance Data',
          text: `Shared Attendance Workspace from ${state.adminName}`,
          url: shareUrl,
        });
      } else {
        // Fallback to clipboard
        await navigator.clipboard.writeText(shareUrl);
        alert("Sync link copied to clipboard! Share it with other faculty members.");
      }
    } catch (err) {
      console.error('Sharing failed', err);
    } finally {
      setIsSharing(false);
    }
  };

  const handleClearAttendance = () => {
    const confirm1 = window.confirm("Are you sure you want to clear ALL attendance records? This action is permanent.");
    if (confirm1) {
      const confirm2 = window.confirm("FINAL WARNING: This will delete the entire attendance history. Proceed?");
      if (confirm2) {
        updateState(prev => ({ ...prev, attendance: [] }));
        alert("Records cleared.");
      }
    }
  };

  const handleRestoreStudent = (student: Student) => {
    updateState(prev => ({
      ...prev,
      trashedStudents: prev.trashedStudents.filter(s => s.id !== student.id),
      students: [...prev.students, student]
    }));
  };

  const handlePermanentDeleteStudent = (id: string) => {
    if (confirm("Permanently delete this student and their historical records?")) {
      updateState(prev => ({
        ...prev,
        trashedStudents: prev.trashedStudents.filter(s => s.id !== id),
        attendance: prev.attendance.map(record => ({
          ...record,
          presentStudentIds: record.presentStudentIds.filter(sid => sid !== id)
        }))
      }));
    }
  };

  const handleRestoreSubject = (subject: Subject) => {
    updateState(prev => ({
      ...prev,
      trashedSubjects: prev.trashedSubjects.filter(s => s.id !== subject.id),
      subjects: [...prev.subjects, subject]
    }));
  };

  const handlePermanentDeleteSubject = (id: string) => {
    if (confirm("Permanently delete this subject and all its attendance records?")) {
      updateState(prev => ({
        ...prev,
        trashedSubjects: prev.trashedSubjects.filter(s => s.id !== id),
        attendance: prev.attendance.filter(record => record.subjectId !== id)
      }));
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard state={state} onNavigate={setActiveView} />;
      case 'students': return (
        <Students 
          students={state.students} 
          trashedStudents={state.trashedStudents}
          onUpdate={(newList) => updateState(prev => ({ ...prev, students: newList }))}
          onRestore={handleRestoreStudent}
          onPermanentDelete={handlePermanentDeleteStudent}
          onEmptyTrash={() => {
            if(confirm("Empty student bin?")) updateState(prev => ({ ...prev, trashedStudents: [] }));
          }}
        />
      );
      case 'subjects': return (
        <Subjects 
          subjects={state.subjects} 
          trashedSubjects={state.trashedSubjects}
          onUpdate={(newList) => updateState(prev => ({ ...prev, subjects: newList }))}
          onRestore={handleRestoreSubject}
          onPermanentDelete={handlePermanentDeleteSubject}
          onEmptyTrash={() => {
            if(confirm("Empty subject bin?")) updateState(prev => ({ ...prev, trashedSubjects: [] }));
          }}
        />
      );
      case 'attendance': return (
        <Attendance 
          students={state.students} 
          subjects={state.subjects} 
          attendance={state.attendance}
          onNavigate={setActiveView}
          onSave={(record) => updateState(prev => ({
            ...prev,
            attendance: [record, ...prev.attendance.filter(r => r.id !== record.id)]
          }))}
        />
      );
      case 'reports': return <Reports state={state} onClearAttendance={handleClearAttendance} />;
      default: return <Dashboard state={state} onNavigate={setActiveView} />;
    }
  };

  const navItems: { view: ViewType; icon: React.ReactNode; label: string }[] = [
    { view: 'dashboard', icon: <Home size={22} />, label: 'Home' },
    { view: 'students', icon: <Users size={22} />, label: 'Students' },
    { view: 'subjects', icon: <BookOpen size={22} />, label: 'Subjects' },
    { view: 'attendance', icon: <CheckSquare size={22} />, label: 'Attendance' },
    { view: 'reports', icon: <BarChart3 size={22} />, label: 'Reports' },
  ];

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 relative overflow-hidden">
      {/* Top Header */}
      <header className="bg-white px-4 pt-4 pb-4 flex justify-between items-center border-b border-slate-100 sticky top-0 z-30 safe-top shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">J</div>
          <h1 className="font-bold text-slate-800 text-lg tracking-tight">JDIET ENTC</h1>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={handleRefresh}
            className={`p-2 text-slate-400 hover:text-blue-600 transition-all ${isRefreshing ? 'animate-spin text-blue-600' : ''}`}
            title="Refresh App"
          >
            <RotateCw size={20} />
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative bg-slate-50">
        {renderView()}
      </main>

      {/* Navigation Bar */}
      <nav className="bg-white border-t border-slate-100 flex justify-around items-center px-2 py-3 pb-8 sticky bottom-0 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.03)] safe-bottom">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => setActiveView(item.view)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${
              activeView === item.view ? 'text-blue-600 scale-110' : 'text-slate-400 opacity-60'
            }`}
          >
            {item.icon}
            <span className={`text-[9px] font-bold uppercase tracking-widest ${activeView === item.view ? 'opacity-100' : 'opacity-80'}`}>
              {item.label}
            </span>
            {activeView === item.view && (
              <div className="w-1 h-1 bg-blue-600 rounded-full mt-0.5 animate-pulse" />
            )}
          </button>
        ))}
      </nav>

      {/* Settings Panel */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white w-full rounded-[2.5rem] p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800">Settings</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-500">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="flex flex-col items-center py-4">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-3">
                  <UserCircle size={48} />
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">In-Charge Profile</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Administrator Name</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:border-blue-500 transition-all outline-none"
                  value={tempAdminName}
                  onChange={(e) => setTempAdminName(e.target.value)}
                />
              </div>

              <button 
                onClick={() => {
                  updateState(prev => ({ ...prev, adminName: tempAdminName }));
                  setIsSettingsOpen(false);
                }}
                className="w-full bg-blue-600 text-white font-bold py-5 rounded-[1.5rem] shadow-xl hover:bg-blue-700 transition-all active:scale-95"
              >
                Save Profile
              </button>

              {/* Data Sharing Section */}
              <div className="pt-6 border-t border-slate-100">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-4 flex items-center gap-2">
                  <Share2 size={14} />
                  Collaboration
                </h4>
                <button 
                  onClick={handleShareWorkspace}
                  disabled={isSharing}
                  className={`w-full bg-blue-50 text-blue-600 border border-blue-100 font-bold py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm ${isSharing ? 'opacity-50' : ''}`}
                >
                  {isSharing ? <RotateCw size={18} className="animate-spin" /> : <Share2 size={18} />}
                  Share Workspace Link
                </button>
                <p className="text-[9px] text-slate-400 mt-2 text-center px-4 leading-tight font-medium">
                  Generates a special link containing all students, subjects, and records to share with colleagues.
                </p>
              </div>

              {/* Danger Zone */}
              <div className="pt-6 border-t border-slate-100">
                <h4 className="text-[10px] font-bold text-red-500 uppercase tracking-widest ml-1 mb-4 flex items-center gap-2">
                  <AlertTriangle size={14} />
                  Danger Zone
                </h4>
                
                <button 
                  onClick={handleClearAttendance}
                  className="w-full bg-red-50 text-red-600 border border-red-100 font-bold py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm"
                >
                  <Trash2 size={18} />
                  Clear All Attendance Records
                </button>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-wider mb-2">Developed by OM. R. BURADE</p>
                <p className="text-[10px] text-center text-slate-300 font-mono mt-1">JDIET ENTC Department</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
