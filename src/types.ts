export type PageId =
  | 'dashboard'
  | 'courses'
  | 'deadlines'
  | 'workload'
  | 'notes'
  | 'planner'
  | 'board'
  | 'grades'
  | 'attendance'
  | 'cards'
  | 'timetable'
  | 'resources'
  | 'tools'
  | 'settings';

export type DeadlineStatus = 'todo' | 'doing' | 'done';
export type DeadlinePriority = 'high' | 'medium' | 'low';
export type DeadlineType = 'assignment' | 'exam' | 'quiz' | 'lab' | 'presentation';
export type ResourceKind = 'book' | 'lecture' | 'past paper' | 'link';
export type ThemeMode = 'auto' | 'light' | 'dark';

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  teacher?: string;
  color: string;
}

export interface DeadlineEvent {
  id: string;
  title: string;
  courseId: string;
  type: DeadlineType | string;
  date: string;
  status: DeadlineStatus;
  priority: DeadlinePriority;
}

export interface Note {
  id: string;
  title: string;
  courseId: string;
  body: string;
  tags?: string | string[];
  pinned?: boolean;
}

export interface GradeItem {
  id: string;
  courseId: string;
  title: string;
  score: number;
  out: number;
  w: number;
}

export interface StudySession {
  date: string;
  min: number;
  courseId: string;
}

export interface Flashcard {
  id: string;
  courseId: string;
  q: string;
  a: string;
}

export interface BoardTask {
  id: string;
  title: string;
  courseId: string;
  due?: string;
  s?: DeadlineStatus;
}

export interface TimetableEntry {
  id: string;
  courseId: string;
  day: number | string;
  start: string;
  end?: string;
  room?: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  url?: string;
  courseId: string;
  kind: ResourceKind | string;
}

export interface AttendanceRecord {
  a: number;
  t: number;
}

export interface CampusConfig {
  h: number;
  t: ThemeMode;
  req: number;
}

export interface CampusState {
  courses: Course[];
  events: DeadlineEvent[];
  notes: Note[];
  grades: GradeItem[];
  sessions: StudySession[];
  cards: Flashcard[];
  tasks: BoardTask[];
  timetable: TimetableEntry[];
  res: ResourceItem[];
  att: Record<string, AttendanceRecord>;
  cfg: CampusConfig;
}

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'time' | 'select' | 'textarea';
  required?: boolean;
  options?: Array<[string | number, string]>;
}
