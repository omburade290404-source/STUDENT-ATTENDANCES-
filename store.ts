
import { AppState } from './types';
import { INITIAL_STUDENTS, INITIAL_SUBJECTS } from './constants';

const STORAGE_KEY = 'jdiet_entc_data';

export const loadState = (): AppState => {
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (serializedState === null) {
      return {
        students: INITIAL_STUDENTS,
        subjects: INITIAL_SUBJECTS,
        trashedStudents: [],
        trashedSubjects: [],
        attendance: [],
        adminName: 'Admin'
      };
    }
    const parsed = JSON.parse(serializedState);
    return {
      students: parsed.students || [],
      subjects: parsed.subjects || [],
      trashedStudents: parsed.trashedStudents || [],
      trashedSubjects: parsed.trashedSubjects || [],
      attendance: parsed.attendance || [],
      adminName: parsed.adminName || 'Admin'
    };
  } catch (err) {
    return {
      students: INITIAL_STUDENTS,
      subjects: INITIAL_SUBJECTS,
      trashedStudents: [],
      trashedSubjects: [],
      attendance: [],
      adminName: 'Admin'
    };
  }
};

export const saveState = (state: AppState) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serializedState);
  } catch (err) {
    console.error("Could not save state", err);
  }
};
