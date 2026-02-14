
import React, { useMemo } from 'react';
import { 
  Download, 
  Filter,
  FileSpreadsheet,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { AppState } from '../types';
import * as XLSX from 'xlsx';

interface ReportsProps {
  state: AppState;
  onClearAttendance: () => void;
}

const Reports: React.FC<ReportsProps> = ({ state, onClearAttendance }) => {
  // Calculate analytics
  const analytics = useMemo(() => {
    const studentSummary = state.students.map(student => {
      const studentAttendance = state.attendance.filter(r => r.presentStudentIds.includes(student.id));
      const totalClassesForYear = state.attendance.length;
      const percentage = totalClassesForYear > 0 
        ? Math.round((studentAttendance.length / totalClassesForYear) * 100) 
        : 0;
      
      return {
        ...student,
        presentCount: studentAttendance.length,
        totalClasses: totalClassesForYear,
        percentage
      };
    }).sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));

    return { studentSummary };
  }, [state]);

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    // 1. Student Summary Sheet
    const summaryData = analytics.studentSummary.map(s => ({
      'Roll No': s.rollNumber,
      'Student Name': s.name,
      'Year': s.year,
      'Total Sessions Held': s.totalClasses,
      'Sessions Attended': s.presentCount,
      'Attendance %': `${s.percentage}%`
    }));
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Overall_Summary');

    // 2. Individual Subject Sheets
    state.subjects.forEach(subject => {
      const subjectRecords = state.attendance
        .filter(r => r.subjectId === subject.id)
        .sort((a, b) => a.date.localeCompare(b.date));

      if (subjectRecords.length > 0) {
        const subjectSheetData = state.students
          .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber))
          .map(student => {
            const row: any = {
              'Roll No': student.rollNumber,
              'Student Name': student.name,
            };

            let attendedCount = 0;
            subjectRecords.forEach(record => {
              const isPresent = record.presentStudentIds.includes(student.id);
              row[record.date] = isPresent ? 'P' : 'A';
              if (isPresent) attendedCount++;
            });

            row['Total Present'] = attendedCount;
            row['Total Sessions'] = subjectRecords.length;
            row['Subject %'] = `${Math.round((attendedCount / subjectRecords.length) * 100)}%`;

            return row;
          });

        const wsSubject = XLSX.utils.json_to_sheet(subjectSheetData);
        const safeName = (subject.code || subject.name)
          .replace(/[\\?*:[\]/]/g, '')
          .substring(0, 31);
        
        XLSX.utils.book_append_sheet(wb, wsSubject, safeName);
      }
    });

    // 3. Master Log
    const masterData = state.attendance.flatMap(record => {
      const subject = state.subjects.find(s => s.id === record.subjectId);
      return state.students.map(student => ({
        'Date': record.date,
        'Subject': subject?.name || 'Unknown',
        'Subject Code': subject?.code || '',
        'Roll No': student.rollNumber,
        'Student Name': student.name,
        'Status': record.presentStudentIds.includes(student.id) ? 'P' : 'A'
      }));
    });
    const wsMaster = XLSX.utils.json_to_sheet(masterData);
    XLSX.utils.book_append_sheet(wb, wsMaster, 'All_Records_Log');

    // Finalize and Download with REQUIRED filename format
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    XLSX.writeFile(wb, `JDIET_ENTC_[${dateStr}]_Attendance.xlsx`);
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold text-slate-800">Reports</h2>
        <button 
          onClick={exportToExcel}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 hover:bg-blue-700 active:scale-95 transition-all"
        >
          <FileSpreadsheet size={18} />
          <span className="text-sm font-semibold">Export All</span>
        </button>
      </div>

      {/* Quick Overview */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-bold uppercase mb-1">Overall Avg</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-slate-800">
              {state.students.length > 0 ? Math.round(analytics.studentSummary.reduce((a, b) => a + b.percentage, 0) / state.students.length) : 0}%
            </span>
            <span className="text-[10px] text-emerald-500 font-bold pb-1 flex items-center">
              Target 75%
            </span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-bold uppercase mb-1">Total Classes</p>
          <span className="text-2xl font-bold text-slate-800">{state.attendance.length}</span>
        </div>
      </div>

      {/* Student List Summary */}
      <section className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-bold text-slate-800">Class Performance</h3>
          <div className="flex items-center gap-1 text-slate-400">
            <Filter size={14} />
            <span className="text-[10px] font-bold uppercase">Summary View</span>
          </div>
        </div>

        <div className="space-y-2 max-h-[350px] overflow-y-auto no-scrollbar pr-1 pb-4">
          {analytics.studentSummary.map(student => (
            <div key={student.id} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[10px] ${student.percentage >= 75 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {student.rollNumber.slice(-2)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700 leading-tight">{student.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">{student.rollNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className={`text-xs font-bold block ${student.percentage >= 75 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {student.percentage}%
                  </span>
                  <p className="text-[9px] text-slate-400 font-medium">{student.presentCount}/{student.totalClasses}</p>
                </div>
                <div className="w-1.5 h-8 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`w-full transition-all duration-1000 ${student.percentage >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`} 
                    style={{ height: `${student.percentage}%`, marginTop: `${100 - student.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
          
          {state.students.length === 0 && (
            <div className="text-center py-10 opacity-30 italic">No student data available</div>
          )}
        </div>
      </section>

      {/* Prominent Export Button */}
      <section className="bg-slate-800 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center gap-4 mb-5">
          <div className="p-3 bg-blue-500/20 rounded-xl">
            <FileSpreadsheet size={28} className="text-blue-400" />
          </div>
          <div>
            <h4 className="font-bold text-lg">Full Excel Export</h4>
            <p className="text-xs text-slate-400">Generates comprehensive subject-wise reports</p>
          </div>
        </div>
        <button 
          onClick={exportToExcel}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
        >
          <Download size={20} />
          Download .XLSX Report
        </button>
        <p className="text-[10px] text-center mt-3 text-slate-500 font-medium uppercase tracking-widest">Automatic filename: JDIET_ENTC_[Date]_Attendance.xlsx</p>
      </section>

      {/* Data Management Section - Clear Option */}
      <section className="bg-white rounded-2xl p-6 border border-red-100 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-50 rounded-lg text-red-500">
            <Trash2 size={20} />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-800">Clear Records</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Management Utility</p>
          </div>
        </div>
        
        <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
          Need to reset for a new semester? Clearing records will delete all logged attendance entries but keep your student and subject lists intact.
        </p>

        <button 
          onClick={onClearAttendance}
          className="w-full bg-white border border-red-200 text-red-600 py-3 rounded-xl text-xs font-black uppercase tracking-[0.15em] hover:bg-red-50 transition-colors flex items-center justify-center gap-2 active:scale-95"
        >
          <AlertCircle size={14} />
          Wipe Attendance Data
        </button>
      </section>
    </div>
  );
};

export default Reports;
