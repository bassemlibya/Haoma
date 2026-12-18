export type Role = 'parent' | 'teacher';
export type Child = { id: string; name: string; grade: string };
export type DayStatus = 'present' | 'absent' | 'late';
export type Period = { id: string; label: string; start: string; end: string; subject?: string; teacher?: string; isBreak?: boolean };
export type HomeData = {
  greeting: string; dateLabel: string;
  today: { status: DayStatus | null; arrival?: string; period?: { title: string; time: string; teacher: string } };
  stats: { attendance: number; average: number; due: number };
  announcements: { id: string; title: string; sub: string }[];
};
export type AttendanceData = { year: number; month: number; days: Record<number, DayStatus>; totals: { present: number; late: number; absent: number }; lastAbsence?: { label: string; note: string } };
export type ResultsData = {
  next: { subject: string; when: string };
  exams: { id: string; weekday: string; day: string; subject: string; time: string }[];
  grades: { subject: string; score: number }[];
};
export type FeesData = {
  currency: string; total: number; paid: number; due: number;
  installments: { id: string; name: string; dueLabel: string; status: 'paid' | 'due' | 'upcoming' }[];
};
export type Message = { id: string; kind: 'message' | 'announcement' | 'alert'; initial: string; from: string; body: string; time: string; unread: number; viaWhatsApp: boolean; color: string };
export type Student = { id: string; name: string };
export type AttendanceMark = 'present' | 'late' | 'absent';
export type ClassInfo = { id: string; title: string; subject: string; period: string; students: Student[] };
