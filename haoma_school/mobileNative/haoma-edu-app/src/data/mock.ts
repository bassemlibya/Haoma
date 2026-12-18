import type { AttendanceData, ClassInfo, Child, FeesData, HomeData, Message, Period, ResultsData } from './types';

export const children: Child[] = [
  { id: 'c1', name: 'أحمد', grade: '11 ث' },
  { id: 'c2', name: 'سارة', grade: '8' }
];

export const home: HomeData = {
  greeting: 'صباح الخير، أم أحمد',
  dateLabel: 'الخميس 17 ديسمبر 2026',
  today: { status: 'present', arrival: '07:52', period: { title: 'الحصة 3 · اللغة العربية', time: '09:20', teacher: 'أ. سالم' } },
  stats: { attendance: 96, average: 88, due: 450 },
  announcements: [
    { id: 'a1', title: 'بدء الامتحانات النصفية', sub: 'الأحد 10 يناير 2027 · 09:00' },
    { id: 'a2', title: 'اجتماع أولياء الأمور', sub: 'الخميس 24 ديسمبر · قاعة المدرسة' }
  ]
};

const P = (id: string, label: string, start: string, end: string, subject: string, teacher: string): Period => ({ id, label, start, end, subject, teacher });
const base: Period[] = [
  P('1', 'الحصة 1', '08:00', '08:40', 'الرياضيات', 'أ. هدى'),
  P('2', 'الحصة 2', '08:40', '09:20', 'الفيزياء', 'أ. مصطفى'),
  P('3', 'الحصة 3', '09:20', '10:00', 'اللغة العربية', 'أ. سالم'),
  { id: 'b', label: 'استراحة', start: '10:00', end: '10:15', isBreak: true },
  P('4', 'الحصة 4', '10:15', '10:55', 'اللغة الإنجليزية', 'أ. نادية'),
  P('5', 'الحصة 5', '10:55', '11:35', 'الكيمياء', 'أ. سعاد'),
  P('6', 'الحصة 6', '11:35', '12:15', 'الأحياء', 'أ. ليلى')
];
export const timetable: Record<number, Period[]> = { 0: base, 1: base, 2: base, 3: base, 4: base };

export const attendance: AttendanceData = {
  year: 2026, month: 11,
  days: { 1: 'present', 2: 'present', 3: 'late', 6: 'present', 7: 'present', 8: 'absent', 9: 'present', 10: 'present', 13: 'present', 14: 'late', 15: 'present', 16: 'present', 17: 'present' },
  totals: { present: 12, late: 2, absent: 1 },
  lastAbsence: { label: 'غياب يوم الثلاثاء 8 ديسمبر', note: 'لم يُرفق عذر · أرسل عذراً للمدرسة' }
};

export const results: ResultsData = {
  next: { subject: 'القرآن الكريم', when: 'الأحد 10-01-2027 · 09:00' },
  exams: [
    { id: 'e1', weekday: 'الأحد', day: '10', subject: 'القرآن الكريم', time: '09:00 - 10:00' },
    { id: 'e2', weekday: 'الإثنين', day: '11', subject: 'اللغة العربية', time: '09:00 - 11:00' },
    { id: 'e3', weekday: 'الثلاثاء', day: '12', subject: 'الرياضيات', time: '09:00 - 11:00' }
  ],
  grades: [{ subject: 'الرياضيات', score: 92 }, { subject: 'اللغة العربية', score: 90 }, { subject: 'الفيزياء', score: 85 }, { subject: 'اللغة الإنجليزية', score: 78 }]
};

export const fees: FeesData = {
  currency: 'د.ل', total: 1800, paid: 1350, due: 450,
  installments: [
    { id: 'i1', name: 'القسط الأول', dueLabel: 'سبتمبر', status: 'paid' },
    { id: 'i2', name: 'القسط الثاني', dueLabel: 'أكتوبر', status: 'paid' },
    { id: 'i3', name: 'القسط الثالث', dueLabel: '25 ديسمبر', status: 'due' },
    { id: 'i4', name: 'القسط الرابع', dueLabel: '25 يناير', status: 'upcoming' }
  ]
};

export const messages: Message[] = [
  { id: 'm1', kind: 'announcement', initial: 'إ', from: 'إدارة المدرسة', body: 'اجتماع أولياء الأمور الخميس 24 ديسمبر الساعة 09:40', time: '09:40', unread: 2, viaWhatsApp: true, color: '#7b2fc4' },
  { id: 'm2', kind: 'message', initial: 'ه', from: 'أ. هدى · الرياضيات', body: 'تم تسليم واجب الأسبوع. يرجى المتابعة مع أحمد.', time: 'أمس', unread: 0, viaWhatsApp: false, color: '#b45309' },
  { id: 'm3', kind: 'alert', initial: 'ح', from: 'الحسابات', body: 'تذكير بموعد القسط الثالث في 25 ديسمبر', time: 'الأحد', unread: 1, viaWhatsApp: true, color: '#0e7490' },
  { id: 'm4', kind: 'message', initial: 'م', from: 'أ. مصطفى · الفيزياء', body: 'نتيجة الاختبار القصير متاحة الآن في النتائج.', time: 'السبت', unread: 0, viaWhatsApp: false, color: '#1d4fd8' }
];

export const teacherClass: ClassInfo = {
  id: 'k11', title: '11 ث', subject: 'الفيزياء', period: 'الحصة 3 · 09:20',
  students: ['عبدالله سالم', 'محمد إبراهيم', 'فهد خالد', 'يوسف عمر', 'رامي حسن', 'كريم ناصر', 'سعد منصور'].map((name, i) => ({ id: `s${i + 1}`, name }))
};
