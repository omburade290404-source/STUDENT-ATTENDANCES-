
import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  Plus, 
  X,
  Edit2, 
  Trash2,
  RotateCcw,
  Info
} from 'lucide-react';
import { Subject } from '../types';

interface SubjectsProps {
  subjects: Subject[];
  trashedSubjects: Subject[];
  onUpdate: (subjects: Subject[]) => void;
  onRestore: (subject: Subject) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyTrash: () => void;
}

const ACADEMIC_YEARS = ['All', '1st Year', '2nd Year', '3rd Year', 'Final Year'];

const Subjects: React.FC<SubjectsProps> = ({ 
  subjects, 
  trashedSubjects, 
  onUpdate, 
  onRestore,
  onPermanentDelete,
  onEmptyTrash
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');
  const [selectedYear, setSelectedYear] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [formData, setFormData] = useState({ name: '', code: '', year: '3rd Year' });

  const currentList = activeTab === 'active' ? subjects : trashedSubjects;

  const isCodeTaken = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return false;
    return subjects.some(s => 
      s.code.toUpperCase() === normalized && 
      (editingSubject ? s.id !== editingSubject.id : true)
    );
  };

  const handleAddEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedCode = formData.code.trim().toUpperCase();
    if (!formData.name || !normalizedCode) return;

    if (isCodeTaken(normalizedCode)) {
      alert(`Subject code "${normalizedCode}" is already in use.`);
      return;
    }

    if (editingSubject) {
      onUpdate(subjects.map(s => s.id === editingSubject.id ? { ...editingSubject, ...formData, code: normalizedCode } : s));
    } else {
      const newSubject: Subject = {
        id: `SUB_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...formData,
        code: normalizedCode
      };
      onUpdate([...subjects, newSubject]);
    }
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSubject(null);
    setFormData({ name: '', code: '', year: '3rd Year' });
  };

  const openEdit = (s: Subject) => {
    setEditingSubject(s);
    setFormData({ name: s.name, code: s.code, year: s.year });
    setIsModalOpen(true);
  };

  const filteredSubjects = useMemo(() => {
    return currentList.filter(s => 
      selectedYear === 'All' || s.year === selectedYear
    ).sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));
  }, [currentList, selectedYear]);

  const getYearCount = (year: string) => {
    if (year === 'All') return currentList.length;
    return currentList.filter(s => s.year === year).length;
  };

  return (
    <div className="p-0 flex flex-col h-full bg-slate-50">
      {/* Tab Header */}
      <div className="flex bg-white border-b border-slate-100 sticky top-0 z-20">
        <button 
          onClick={() => setActiveTab('active')}
          className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'active' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400'}`}
        >
          Active Curriculum ({subjects.length})
        </button>
        <button 
          onClick={() => setActiveTab('trash')}
          className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'trash' ? 'text-red-600 border-b-2 border-red-600' : 'text-slate-400'}`}
        >
          Trash Bin ({trashedSubjects.length})
        </button>
      </div>

      {/* Header Section */}
      <div className="p-4 bg-white border-b border-slate-100 space-y-4 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <h2 className={`text-2xl font-bold ${activeTab === 'trash' ? 'text-red-600' : 'text-slate-800'}`}>
              {activeTab === 'trash' ? 'Trash Bin' : 'Subjects'}
            </h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
              {activeTab === 'trash' ? 'Subjects awaiting restoration' : 'Curriculum Management'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === 'active' ? (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-lg hover:bg-emerald-700 transition-all flex items-center gap-2 active:scale-95"
              >
                <Plus size={18} />
                <span className="text-sm font-bold">Add</span>
              </button>
            ) : trashedSubjects.length > 0 && (
              <button 
                onClick={onEmptyTrash}
                className="bg-red-50 text-red-600 px-4 py-2.5 rounded-xl border border-red-100 hover:bg-red-100 transition-all flex items-center gap-2 active:scale-95 shadow-sm"
              >
                <Trash2 size={18} />
                <span className="text-sm font-bold">Clear All Bin</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Row */}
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
                  ? `${activeTab === 'trash' ? 'bg-red-600 border-red-600' : 'bg-emerald-600 border-emerald-600'} text-white shadow-lg` 
                  : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                {year} <span className={`ml-1 opacity-60`}>({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* List Container */}
      <div className="p-4 grid grid-cols-1 gap-4 overflow-y-auto no-scrollbar pb-24">
        {activeTab === 'trash' && filteredSubjects.length > 0 && (
          <div className="bg-amber-50 p-4 rounded-2xl flex items-start gap-3 border border-amber-100 mb-2 shadow-sm">
            <Info className="text-amber-500 flex-shrink-0" size={18} />
            <p className="text-[10px] text-amber-800 font-bold leading-relaxed">
              Permanent deletion will remove these subjects and all their historical logs from all future Excel reports.
            </p>
          </div>
        )}

        {filteredSubjects.map(subject => (
          <div key={subject.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group animate-in zoom-in-95">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner ${activeTab === 'trash' ? 'bg-red-100 text-red-500' : 'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600'}`}>
                {subject.code.slice(0, 3)}
              </div>
              <div className="flex flex-col">
                <p className="font-bold leading-tight text-slate-800">{subject.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">{subject.code}</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter ${activeTab === 'trash' ? 'bg-red-50 text-red-400' : 'bg-emerald-50 text-emerald-600'}`}>
                    {subject.year}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1 opacity-100 group-hover:opacity-100 transition-opacity">
              {activeTab === 'active' ? (
                <>
                  <button 
                    onClick={() => openEdit(subject)}
                    className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all active:scale-90"
                    title="Edit Details"
                  >
                    <Edit2 size={20} />
                  </button>
                  <button 
                    onClick={() => onUpdate(subjects.filter(s => s.id !== subject.id))}
                    className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all active:scale-90"
                    title="Send to Trash"
                  >
                    <Trash2 size={20} />
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => onRestore(subject)}
                    className="p-3 text-emerald-500 hover:bg-emerald-50 rounded-2xl transition-all active:scale-90"
                    title="Restore"
                  >
                    <RotateCcw size={20} />
                  </button>
                  <button 
                    onClick={() => onPermanentDelete(subject.id)}
                    className="p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90"
                    title="Delete Permanently"
                  >
                    <Trash2 size={20} />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}

        {filteredSubjects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 opacity-30">
            {activeTab === 'trash' ? <Trash2 size={48} className="text-slate-200 mb-2" /> : <BookOpen size={48} className="text-slate-200 mb-2" />}
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">
              {activeTab === 'trash' ? 'Trash is clear' : 'No subjects found'}
            </p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="bg-white w-full max-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                  <BookOpen size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">{editingSubject ? 'Edit Subject' : 'Add Subject'}</h3>
              </div>
              <button onClick={closeModal} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddEdit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Subject Name</label>
                <input autoFocus required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:border-emerald-500 outline-none transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Subject Code</label>
                <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm uppercase focus:border-emerald-500 outline-none transition-all" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Year</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm appearance-none outline-none" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})}>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="Final Year">Final Year</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-5 rounded-[1.5rem] shadow-xl shadow-emerald-500/30 active:scale-95 transition-all">
                {editingSubject ? 'Update Subject' : 'Register Subject'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subjects;
