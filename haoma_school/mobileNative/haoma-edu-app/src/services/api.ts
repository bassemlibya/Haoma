// Data layer. With EXPO_PUBLIC_API_URL unset the app runs on built-in sample data (demo mode).
// Set it to your HAOMA EDU backend to switch every call to real HTTP requests.
import * as mock from '../data/mock';
import type { AttendanceData, AttendanceMark, Child, ClassInfo, FeesData, HomeData, Message, Period, ResultsData, Role } from '../data/types';

const BASE = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
const wait = <T,>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(v), ms));
let token: string | null = null;

async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message || 'تعذّر إتمام الطلب');
  return data as T;
}

export type Session = { token: string; name: string; role: Role; children: Child[] };

export const api = {
  login: (username: string, password: string, role: Role): Promise<Session> =>
    BASE
      ? http<Session>('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password, role }) }).then((s) => { token = s.token; return s; })
      : wait({ token: 'demo', name: role === 'parent' ? 'أم أحمد' : 'أ. مصطفى', role, children: mock.children }, 500),
  getHome: (childId: string): Promise<HomeData> => (BASE ? http(`/api/parent/children/${childId}/home`) : wait(mock.home)),
  getTimetable: (childId: string, day: number): Promise<Period[]> => (BASE ? http(`/api/parent/children/${childId}/timetable?day=${day}`) : wait(mock.timetable[day] ?? [])),
  getAttendance: (childId: string, month: string): Promise<AttendanceData> => (BASE ? http(`/api/parent/children/${childId}/attendance?month=${month}`) : wait(mock.attendance)),
  getResults: (childId: string): Promise<ResultsData> => (BASE ? http(`/api/parent/children/${childId}/results`) : wait(mock.results)),
  getFees: (childId: string): Promise<FeesData> => (BASE ? http(`/api/parent/children/${childId}/fees`) : wait(mock.fees)),
  startPayment: (installmentId: string): Promise<{ url?: string; message: string }> =>
    BASE ? http('/api/parent/payments', { method: 'POST', body: JSON.stringify({ installmentId }) }) : wait({ message: 'وضع تجريبي: سيتم ربط بوابة الدفع التي تعتمدها المدرسة.' }),
  getMessages: (): Promise<Message[]> => (BASE ? http('/api/messages') : wait(mock.messages)),
  getRoster: (): Promise<ClassInfo> => (BASE ? http('/api/teacher/current-class') : wait(mock.teacherClass)),
  saveAttendance: (classId: string, marks: Record<string, AttendanceMark>): Promise<{ saved: number }> =>
    BASE ? http(`/api/teacher/classes/${classId}/attendance`, { method: 'POST', body: JSON.stringify({ marks }) }) : wait({ saved: Object.keys(marks).length }, 400)
};
