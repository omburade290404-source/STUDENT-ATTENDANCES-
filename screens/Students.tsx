
import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Edit2, 
  X,
  UserPlus,
  Trash2,
  RotateCcw,
  UserX,
  History,
  Info
} from 'lucide-react';
import { Student } from '../types';

interface StudentsProps {
  students: Student[];
  trashedStudents: Student[];
  onUpdate: (students: Student[]) => void;
  onRestore: (student: Student) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyTrash: () => void;
}

const ACADEMIC_YEARS = ['All', '1st Year', '2nd Year', '3rd Year', 'Final Year'];

const Students: React.FC<StudentsProps> = ({ 
  students, 
  trashedStudents, 
  onUpdate, 
  onRestore,
  onPermanentDelete,
  onEmptyTrash
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');
  const [search, setSearch] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({ name: '', rollNumber: '', year: '3rd Year' });

  const currentList = activeTab === 'active' ? students : trashedStudents;

  const filteredStudents = useMemo(() => {
    return currentList.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                            s.rollNumber.toLowerCase().includes(search.toLowerCase());
      const matchesYear = selectedYear === 'All' || s.year === selectedYear;
      return matchesSearch && matchesYear;
    }).sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: 'base' }));
  }, [currentList, search, selectedYear]);

  const getYearCount = (year: string) => {
    if (year === 'All') return currentList.length;
    return currentList.filter(s => s.year === year).length;
  };

  const handleAddEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedRoll = formData.rollNumber.trim().toUpperCase();
    if (!formData.name || !normalizedRoll) return;

    if (editingStudent) {
      // Check if the new roll number is taken by another student
      if (students.some(s => s.rollNumber === normalizedRoll && s.id !== editingStudent.id)) {
        alert("This roll number is already assigned to another student.");
        return;
      }
      onUpdate(students.map(s => s.id === editingStudent.id ? { 
        ...editingStudent, 
        name: formData.name, 
        rollNumber: normalizedRoll,
        year: formData.year 
      } : s));
    } else {
      if (students.some(s => s.rollNumber === normalizedRoll)) {
        alert("Roll number already exists in active registry.");
        return;
      }
      const newStudent: Student = {
        id: `STU_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: formData.name,
        rollNumber: normalizedRoll,
        year: formData.year
      };
      onUpdate([...students, newStudent]);
    }
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
    setFormData({ name: '', rollNumber: '', year: '3rd Year' });
  };

  const openEdit = (s: Student) => {
    setEditingStudent(s);
    setFormData({ name: s.name, rollNumber: s.rollNumber, year: s.year });
    setIsModalOpen(true);
  };

  const handleMoveToTrash = (id: string) => {
    onUpdate(students.filter(s => s.id !== id));
  };

  return (
    <div className="p-0 relative h-full flex flex-col">
      {/* Navigation Tabs */}
      <div className="flex bg-white border-b border-slate-100 sticky top-0 z-20">
        <button 
          onClick={() => setActiveTab('active')}
          className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'active' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400'}`}
        >
          Active Students ({students.length})
        </button>
        <button 
          onClick={() => setActiveTab('trash')}
          className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'trash' ? 'text-red-600 border-b-2 border-red-600' : 'text-slate-400'}`}
        >
          Trash Bin ({trashedStudents.length})
        </button>
      </div>

      {/* Header Context */}
      <div className="p-4 bg-white border-b border-slate-100 space-y-4 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <h2 className={`text-2xl font-bold ${activeTab === 'trash' ? 'text-red-600' : 'text-slate-800'}`}>
              {activeTab === 'trash' ? 'Trash Bin' : 'Students'}
            </h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
              {activeTab === 'trash' ? 'Items pending permanent removal' : 'Active Department Registry'}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {activeTab === 'active' ? (
              <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2.5 rounded-xl shadow-lg hover:bg-blue-700 transition-all flex items-center gap-2 active:scale-95">
                <UserPlus size={18} />
                <span className="text-sm font-bold">Register</span>
              </button>
            ) : trashedStudents.length > 0 && (
              <button onClick={onEmptyTrash} className="bg-red-50 text-red-600 px-4 py-2.5 rounded-xl border border-red-100 hover:bg-red-100 transition-all flex items-center gap-2 active:scale-95 shadow-sm">
                <Trash2 size={18} />
                <span className="text-sm font-bold">Clear All Bin</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Scroll */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {ACADEMIC_YEARS.map(year => {
            const isActive = selectedYear === year;
            const count = getYearCount(year);
            return (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`flex-shrink-0 px-4 py-2 rounded-2xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
                  isActive 
                  ? `${activeTab === 'trash' ? 'bg-red-600 border-red-600' : 'bg-blue-600 border-blue-600'} text-white shadow-lg` 
                  : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                {year} <span className="ml-1 opacity-60">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder={`Search ${activeTab === 'trash' ? 'bin items' : 'students'}...`}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Records List */}
      <div className="p-4 space-y-4 flex-1 overflow-y-auto no-scrollbar pb-32">
        {activeTab === 'trash' && filteredStudents.length > 0 && (
          <div className="bg-amber-50 p-4 rounded-2xl flex items-start gap-3 border border-amber-100 shadow-sm">
            <Info className="text-amber-500 flex-shrink-0" size={18} />
            <p className="text-[10px] text-amber-800 font-bold leading-relaxed">
              Permanent deletion will remove these students and their attendance history from all future Excel reports.
            </p>
          </div>
        )}

        {filteredStudents.map(student => (
          <div 
            key={student.id} 
            className={`bg-white p-5 rounded-[2rem] border shadow-sm flex items-center justify-between group transition-all duration-200 ${activeTab === 'trash' ? 'border-red-50 bg-red-50/5' : 'border-slate-100 hover:border-blue-100'}`}
          >
            <div className="flex items-center gap-4 flex-1">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-sm shadow-inner transition-transform group-hover:scale-105 ${activeTab === 'trash' ? 'bg-red-100 text-red-500' : 'bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600'}`}>
                {student.rollNumber.slice(-2)}
              </div>
              <div className="flex flex-col">
                <p className={`font-bold leading-tight ${activeTab === 'trash' ? 'text-slate-500' : 'text-slate-800'}`}>{student.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{student.rollNumber}</span>
                  <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${activeTab === 'trash' ? 'bg-red-50 text-red-400' : 'bg-blue-50 text-blue-500'}`}>{student.year}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1 opacity-100 group-hover:opacity-100 transition-opacity">
              {activeTab === 'active' ? (
                <>
                  <button onClick={() => openEdit(student)} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all active:scale-90" title="Edit Profile">
                    <Edit2 size={20} />
                  </button>
                  <button onClick={() => handleMoveToTrash(student.id)} className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90" title="Send to Trash">
                    <Trash2 size={20} />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => onRestore(student)} className="p-3 text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all active:scale-90" title="Restore Record">
                    <RotateCcw size={20} />
                  </button>
                  <button onClick={() => onPermanentDelete(student.id)} className="p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90" title="Delete Permanently">
                    <UserX size={20} />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}

        {filteredStudents.length === 0 && (
          <div className="text-center py-24 opacity-30 flex flex-col items-center">
            {activeTab === 'trash' ? <History size={48} className="mb-2 text-slate-300" /> : <Users size={48} className="mb-2 text-slate-300" />}
            <p className="font-bold text-sm uppercase tracking-widest text-slate-400 text-center px-8">
              {activeTab === 'trash' ? 'No items in trash' : 'No students found'}
            </p>
          </div>
        )}
      </div>

      {/* Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                  {editingStudent ? <Edit2 size={24} /> : <UserPlus size={24} />}
                </div>
                <h3 className="text-xl font-bold text-slate-800">{editingStudent ? 'Edit Profile' : 'Enroll Student'}</h3>
              </div>
              <button onClick={closeModal} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200 transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddEdit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Full Name</label>
                <input autoFocus required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:border-blue-500 transition-all outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Roll Number</label>
                <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm uppercase focus:border-blue-500 transition-all outline-none" placeholder="e.g. 21ENTC01" value={formData.rollNumber} onChange={e => setFormData({...formData, rollNumber: e.target.value})} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Year of Study</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm appearance-none outline-none" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})}>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="Final Year">Final Year</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-5 rounded-[1.5rem] shadow-xl shadow-blue-500/30 active:scale-95 transition-all mt-4">
                {editingStudent ? 'Save Profile' : 'Confirm Registration'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
