
import { Student, Subject } from './types';

export const INITIAL_SUBJECTS: Subject[] = [
  { id: '1', name: 'Computer Networks', code: 'CN', year: '3rd Year' },
  { id: '2', name: 'Computer Architecture', code: 'CA', year: '3rd Year' },
  { id: '3', name: 'CMOS Design', code: 'CMOS', year: '3rd Year' },
  { id: '4', name: 'Personality Development', code: 'PD', year: '3rd Year' },
  { id: '5', name: 'Engineering Economics', code: 'EFE', year: '3rd Year' },
  { id: '6', name: 'CN Practical', code: 'CN-P', year: '3rd Year' },
  { id: '7', name: 'Python Practical', code: 'PY-P', year: '3rd Year' },
  { id: '8', name: 'EDC Practical', code: 'EDC-P', year: '2nd Year' },
  { id: '9', name: 'Mini-Project', code: 'MP', year: '3rd Year' },
];

/**
 * Pre-populated 3rd Year students list.
 * Roll numbers follow the 21ENTC prefix sequence.
 */
const RAW_STUDENT_NAMES = [
  "Kasturi Bhoyar", "Vedshree Bhurchandi", "Shravani Chalse", "Shreeja Gandratwar",
  "Vidhi Gulkar", "Nivedita Ingole", "Tiya Jadhav", "Shweta kacharde",
  "Bhumika khode", "Ritu Nagose", "Ketaki Naik", "Renuka Nilajkar",
  "Dhanshree Pusadkar", "Kushi Rapartiwar", "Siddhi Rathod", "Tejal Wankhede",
  "Aman Bhagat", "Vedant Bhusari", "Om Burade", "Ayush Dey",
  "Shubham Dudhe", "Yugant Fulzele", "Rohan Gabhane", "Om Hinge",
  "Rohan Kalbande", "Omkar Pawar", "Sahil Rathod", "Praful Ravekar",
  "Swami Sarage", "Om Tathe", "Sahil Thakare", "Prasad turak", "Amey Katyarmal"
];

export const INITIAL_STUDENTS: Student[] = RAW_STUDENT_NAMES.map((name, index) => {
  const rollSuffix = String(index + 1).padStart(2, '0');
  return {
    id: `STU_INIT_${index}`,
    name: name,
    rollNumber: `21ENTC${rollSuffix}`,
    year: '3rd Year'
  };
});
