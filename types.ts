
export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  year: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  year: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  subjectId: string;
  presentStudentIds: string[]; // List of student IDs who are present
}

export type ViewType = 'dashboard' | 'students' | 'subjects' | 'attendance' | 'reports';

export interface AppState {
  students: Student[];
  subjects: Subject[];
  trashedStudents: Student[];
  trashedSubjects: Subject[];
  attendance: AttendanceRecord[];
  adminName: string;
}
