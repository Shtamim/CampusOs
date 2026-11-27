import type { CampusState, Course, DeadlineEvent, GradeItem, PageId } from '../types';

export const STORAGE_KEY = 'campusos_v2';
export const COURSE_COLORS = ['#7c5cff', '#17a2b8', '#e0457b', '#e0902b', '#2da66b', '#4f7cff'];
export const ACCENT_HUES = [262, 200, 340, 32, 150, 215, 0];
export const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const RESISTOR_COLORS = [
  { name: 'black', hex: '#1c1917' },
  { name: 'brown', hex: '#78350f' },
  { name: 'red', hex: '#dc2626' },
  { name: 'orange', hex: '#ea580c' },
  { name: 'yellow', hex: '#eab308' },
  { name: 'green', hex: '#16a34a' },
  { name: 'blue', hex: '#2563eb' },
  { name: 'violet', hex: '#7c3aed' },
  { name: 'grey', hex: '#6b7280' },
  { name: 'white', hex: '#f8fafc' },
];

export const NAV_ITEMS: Array<{ id: PageId; icon: string; label: string }> = [
  { id: 'dashboard', icon: '⌂', label: 'Overview' },
  { id: 'courses', icon: '▤', label: 'Courses' },
  { id: 'deadlines', icon: '◷', label: 'Deadlines' },
  { id: 'workload', icon: '▥', label: 'Workload' },
  { id: 'notes', icon: '▧', label: 'Notes' },
  { id: 'planner', icon: '◔', label: 'Study planner' },
  { id: 'board', icon: '▦', label: 'Task board' },
  { id: 'grades', icon: '∑', label: 'Grades' },
  { id: 'attendance', icon: '✓', label: 'Attendance' },
  { id: 'cards', icon: '▣', label: 'Flashcards' },
  { id: 'timetable', icon: '▥', label: 'Timetable' },
  { id: 'resources', icon: '↗', label: 'Resources' },
  { id: 'tools', icon: 'Ω', label: 'Eng. tools' },
  { id: 'settings', icon: '⚙', label: 'Settings' },
];

export function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function toIsoDate(d: Date | string | number): string {
  const date = new Date(d);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function futureIso(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return toIsoDate(d);
}

export function dayDiff(dateStr: string): number {
  return Math.round(
    (new Date(`${dateStr}T00:00`).getTime() - new Date(`${todayIso()}T00:00`).getTime()) / 864e5,
  );
}

export function dueLabel(dateStr: string): string {
  const n = dayDiff(dateStr);
  if (n < 0) return `${-n}d overdue`;
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return `In ${n} days`;
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return '';
  return new Date(`${dateStr}T12:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function createDefaultState(): CampusState {
  return {
    courses: [
      { id: 'c1', code: 'ICE 213', name: 'Data Structures', credits: 3, teacher: '', color: COURSE_COLORS[0] },
      { id: 'c2', code: 'ICE 215', name: 'Electrical Circuits', credits: 3, teacher: '', color: COURSE_COLORS[1] },
      { id: 'c3', code: 'MAT 221', name: 'Numerical Analysis', credits: 3, teacher: '', color: COURSE_COLORS[3] },
    ],
    events: [
      { id: 'e1', title: 'DSA Assignment 02', courseId: 'c1', type: 'assignment', date: futureIso(2), status: 'todo', priority: 'high' },
      { id: 'e2', title: 'Circuits lab report', courseId: 'c2', type: 'lab', date: futureIso(4), status: 'doing', priority: 'medium' },
      { id: 'e3', title: 'Numerical quiz', courseId: 'c3', type: 'quiz', date: futureIso(6), status: 'todo', priority: 'medium' },
    ],
    notes: [
      {
        id: 'n1',
        title: 'Stack basics',
        courseId: 'c1',
        body: '### LIFO\n- **push** and **pop** are `O(1)`\n- Used in recursion, undo, parsing',
        tags: ['dsa'],
        pinned: true,
      },
    ],
    grades: [],
    sessions: [],
    cards: [],
    tasks: [],
    timetable: [],
    res: [],
    att: {},
    cfg: { h: 262, t: 'auto', req: 75 },
  };
}

export function normalizeState(raw: unknown): CampusState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') return fallback;

  const data = raw as Record<string, unknown>;
  const legacyAtt = data.attendance && typeof data.attendance === 'object' ? data.attendance : {};
  const rawAtt =
    data.att && typeof data.att === 'object' && !Array.isArray(data.att)
      ? (data.att as Record<string, { a?: number; t?: number; attended?: number; total?: number }>)
      : (legacyAtt as Record<string, { a?: number; t?: number; attended?: number; total?: number }>);

  const normalizedAtt: CampusState['att'] = {};
  for (const courseId of Object.keys(rawAtt)) {
    const rec = rawAtt[courseId];
    if (rec && typeof rec === 'object') {
      const a = rec.attended !== undefined ? Number(rec.attended) : Number(rec.a ?? 0);
      const t = rec.total !== undefined ? Number(rec.total) : Number(rec.t ?? 0);
      normalizedAtt[courseId] = { a: Number.isFinite(a) ? a : 0, t: Number.isFinite(t) ? t : 0 };
    }
  }

  const rawCfg = (data.cfg && typeof data.cfg === 'object' ? data.cfg : {}) as Partial<CampusState['cfg']>;
  const rawEvents = Array.isArray(data.events) ? (data.events as Array<Record<string, unknown>>) : fallback.events;
  const events: DeadlineEvent[] = rawEvents.map((ev) => ({
    id: String(ev.id ?? uid()),
    title: String(ev.title ?? ''),
    courseId: String(ev.courseId ?? ''),
    type: String(ev.type ?? 'assignment'),
    date: String(ev.date ?? todayIso()),
    status: (ev.status === 'in progress' ? 'doing' : ev.status || 'todo') as DeadlineEvent['status'],
    priority: (ev.priority || 'medium') as DeadlineEvent['priority'],
  }));

  const rawGrades = Array.isArray(data.grades) ? (data.grades as GradeItem[]) : [];
  const rawSessions = Array.isArray(data.sessions) ? (data.sessions as CampusState['sessions']) : [];

  return {
    courses: Array.isArray(data.courses) ? (data.courses as Course[]) : fallback.courses,
    events,
    notes: Array.isArray(data.notes) ? (data.notes as CampusState['notes']) : fallback.notes,
    grades: rawGrades.filter((g) => g && Number(g.w) > 0 && Number(g.out) > 0),
    sessions: rawSessions.filter((s) => s && Number(s.min) > 0 && Boolean(s.date)),
    cards: Array.isArray(data.cards) ? (data.cards as CampusState['cards']) : [],
    tasks: Array.isArray(data.tasks) ? (data.tasks as CampusState['tasks']) : [],
    timetable: Array.isArray(data.timetable) ? (data.timetable as CampusState['timetable']) : [],
    res: Array.isArray(data.res) ? (data.res as CampusState['res']) : [],
    att: normalizedAtt,
    cfg: {
      h: typeof rawCfg.h === 'number' ? rawCfg.h : 262,
      t: rawCfg.t === 'light' || rawCfg.t === 'dark' || rawCfg.t === 'auto' ? rawCfg.t : 'auto',
      req: typeof rawCfg.req === 'number' ? Math.min(99, Math.max(1, rawCfg.req)) : 75,
    },
  };
}

export function loadState(): CampusState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('campusos_v1');
    if (raw) {
      return normalizeState(JSON.parse(raw));
    }
  } catch {
    // Fall back to default seed state if stored JSON is corrupt
  }
  return createDefaultState();
}

export function saveState(state: CampusState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function applyTheme(cfg: CampusState['cfg']): void {
  const root = document.documentElement;
  root.style.setProperty('--h', String(cfg.h));
  if (cfg.t === 'auto') {
    root.removeAttribute('data-t');
  } else {
    root.dataset.t = cfg.t;
  }
}

export function getCourseById(courses: Course[], id?: string): Course | undefined {
  return courses.find((c) => c.id === id);
}

export function getCourseCode(courses: Course[], id?: string): string {
  return getCourseById(courses, id)?.code || 'General';
}

export function getCourseColor(courses: Course[], id?: string): string {
  return getCourseById(courses, id)?.color || '#999999';
}

export function getCourseOptions(courses: Course[]): Array<[string, string]> {
  return [['', 'General'], ...courses.map((c): [string, string] => [c.id, `${c.code} · ${c.name}`])];
}

export function getActiveDeadlines(events: DeadlineEvent[]): DeadlineEvent[] {
  return events
    .filter((e) => e.status !== 'done')
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getStudiedMinutes(sessions: CampusState['sessions'], days: number): number {
  return sessions.filter((s) => dayDiff(s.date) > -days).reduce((sum, s) => sum + s.min, 0);
}

export function formatEngineeringUnit(n: number, unit: string): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs >= 1e6) return `${+(n / 1e6).toFixed(4)} M${unit}`;
  if (abs >= 1e3) return `${+(n / 1e3).toFixed(4)} k${unit}`;
  return `${+n.toFixed(4)} ${unit}`;
}

export function weightedAverage(grades: GradeItem[]): { p: number; w: number } | null {
  const totalWeight = grades.reduce((sum, g) => sum + g.w, 0);
  if (!totalWeight) return null;
  const weightedSum = grades.reduce((sum, g) => sum + (g.score / g.out) * g.w, 0);
  return { p: (weightedSum / totalWeight) * 100, w: totalWeight };
}

const GRADE_POINTS: Array<[number, number]> = [
  [90, 4],
  [85, 3.75],
  [80, 3.5],
  [75, 3.25],
  [70, 3],
  [65, 2.75],
  [60, 2.5],
  [55, 2.25],
  [50, 2],
  [0, 0],
];

export function gradePointOf(percent: number): number {
  return GRADE_POINTS.find(([threshold]) => percent >= threshold)?.[1] ?? 0;
}
