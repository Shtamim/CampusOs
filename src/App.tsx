import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { AuthComponent } from './components/AuthComponent';
import type {
  BoardTask,
  CampusState,
  Course,
  DeadlineEvent,
  DeadlineStatus,
  FieldDef,
  Flashcard,
  GradeItem,
  Note,
  PageId,
  ResourceItem,
  ThemeMode,
  TimetableEntry,
} from './types';
import {
  COURSE_COLORS,
  DAYS_OF_WEEK,
  NAV_ITEMS,
  STORAGE_KEY,
  applyTheme,
  createDefaultState,
  getCourseOptions,
  normalizeState,
  todayIso,
  uid,
} from './utils/campus';
import {
  loadCloudState,
  saveCloudState,
  subscribeCloudState,
} from './utils/CloudState';
import { Logo } from './components/Logo';
import { ConfirmModal, ModalForm } from './components/UiPrimitives';
import { CommandPalette, type PaletteCommand } from './components/CommandPalette';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { DeadlinesPage } from './pages/DeadlinesPage';
import { WorkloadPage } from './pages/WorkloadPage';
import { NotesPage } from './pages/NotesPage';
import { PlannerPage } from './pages/PlannerPage';
import { BoardPage } from './pages/BoardPage';
import { GradesPage } from './pages/GradesPage';
import { AttendancePage } from './pages/AttendancePage';
import { CardsPage } from './pages/CardsPage';
import { TimetablePage } from './pages/TimetablePage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ToolsPage } from './pages/ToolsPage';
import { SettingsPage } from './pages/SettingsPage';

interface ActiveModal {
  title: string;
  fields: FieldDef[];
  initialValues: Record<string, unknown>;
  onSave: (values: Record<string, unknown>) => void;
}

interface ActiveConfirm {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

type SyncStatus = 'loading' | 'signedOut' | 'synced' | 'saving' | 'error';

const SAVE_DEBOUNCE_MS = 800;

function getHashPage(): PageId {
  const hash = window.location.hash.slice(1) as PageId;
  return NAV_ITEMS.some((item) => item.id === hash) ? hash : 'dashboard';
}

export default function App() {
  // App data now lives in Firestore (users/{uid}/data/appState).
  // It starts as defaults and is replaced by the cloud copy after login.
  const [state, setState] = useState<CampusState>(() => createDefaultState());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('loading');
  const [page, setPage] = useState<PageId>(() => getHashPage());
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<ActiveModal | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ActiveConfirm | null>(null);

  // Cloud sync refs
  const uidRef = useRef<string | null>(null);
  const hydratedRef = useRef(false); // true once cloud data has been loaded
  const lastJsonRef = useRef(''); // JSON of the last state known to be in the cloud
  const pendingRef = useRef<{ json: string; state: CampusState } | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const authRunRef = useRef(0); // guards against overlapping login/logout runs

  // Toast state
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Focus timer state
  const [timerLength, setTimerLength] = useState(1500);
  const [timerSeconds, setTimerSeconds] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);
  const [studyCourseId, setStudyCourseId] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2200);
  }, []);

  // Pure updater: cloud persistence happens in the effect below
  const updateState = useCallback((updater: (prev: CampusState) => CampusState) => {
    setState((prev) => updater(prev));
  }, []);

  /* ---------------------------- Cloud sync ---------------------------- */

  // Writes the latest pending state to Firestore right now.
  const flushNow = useCallback(async () => {
    const pending = pendingRef.current;
    const currentUid = uidRef.current;
    if (!pending || !currentUid) return;
    pendingRef.current = null;
    // Mark as "in cloud" before the write so our own snapshot echo is ignored
    lastJsonRef.current = pending.json;
    try {
      await saveCloudState(currentUid, pending.state);
      const stillPending = () => pendingRef.current !== null;
      setSyncStatus(stillPending() ? 'saving' : 'synced');
    } catch (err) {
      console.error('Cloud save failed', err);
      lastJsonRef.current = ''; // forces a retry on the next change
      setSyncStatus('error');
    }
  }, []);

  // Login / logout: load the user's cloud data and subscribe to live updates
  useEffect(() => {
    if (!auth) {
      setSyncStatus('error');
      return;
    }

    let unsubscribeSnapshot: (() => void) | undefined;

    const offAuth = onAuthStateChanged(auth, async (user) => {
      const runId = ++authRunRef.current;
      unsubscribeSnapshot?.();
      unsubscribeSnapshot = undefined;
      hydratedRef.current = false;
      pendingRef.current = null;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);

      if (!user) {
        uidRef.current = null;
        lastJsonRef.current = '';
        setState(createDefaultState()); // nothing of the old user stays on screen
        setSyncStatus('signedOut');
        return;
      }

      uidRef.current = user.uid;
      setSyncStatus('loading');

      try {
        let cloud = await loadCloudState(user.uid);
        if (runId !== authRunRef.current) return; // a newer login/logout took over

        // One-time migration of data previously kept only in this browser
        if (!cloud) {
          const legacy = localStorage.getItem(STORAGE_KEY);
          if (legacy) {
            try {
              cloud = JSON.parse(legacy);
              await saveCloudState(user.uid, normalizeState(cloud));
              localStorage.removeItem(STORAGE_KEY);
            } catch (migrationError) {
              console.error('Local data migration failed', migrationError);
              cloud = null;
            }
          }
        }
        if (runId !== authRunRef.current) return;

        const next = cloud ? normalizeState(cloud) : createDefaultState();
        lastJsonRef.current = JSON.stringify(next);
        setState(next);
        hydratedRef.current = true;
        setSyncStatus('synced');

        // Live updates from the user's other devices
        unsubscribeSnapshot = subscribeCloudState(
          user.uid,
          (remote) => {
            if (!remote || runId !== authRunRef.current) return;
            const incoming = normalizeState(remote);
            const json = JSON.stringify(incoming);
            if (json === lastJsonRef.current) return; // nothing new
            lastJsonRef.current = json;
            setState(incoming);
          },
          (err) => {
            console.error('Cloud sync error', err);
            setSyncStatus('error');
          },
        );
      } catch (err) {
        console.error('Could not load cloud data', err);
        setSyncStatus('error');
      }
    });

    return () => {
      offAuth();
      unsubscribeSnapshot?.();
    };
  }, []);

  // Save changes (debounced) once cloud data has been loaded
  useEffect(() => {
    if (!hydratedRef.current || !uidRef.current) return;
    const json = JSON.stringify(state);
    if (json === lastJsonRef.current) return;

    pendingRef.current = { json, state };
    setSyncStatus('saving');
    saveTimerRef.current = window.setTimeout(() => {
      void flushNow();
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [state, flushNow]);

  // Save immediately when the tab is hidden or closed so no edit is lost
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') {
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        void flushNow();
      }
    };
    const onPageHide = () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      void flushNow();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [flushNow]);

  /* -------------------------------------------------------------------- */

  useEffect(() => {
    applyTheme(state.cfg);
  }, [state.cfg]);

  useEffect(() => {
    const onHashChange = () => {
      setPage(getHashPage());
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: PageId) => {
    window.location.hash = target;
    setPage(target);
    setMenuOpen(false);
  }, []);

  // Keyboard shortcuts (Ctrl/Cmd + K, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setModalConfig(null);
        setConfirmConfig(null);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Focus timer tick (only decrements)
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Focus timer completion (runs once when it hits zero)
  useEffect(() => {
    if (!timerRunning || timerSeconds > 0) return;
    setTimerRunning(false);
    const minsCompleted = Math.round(timerLength / 60);
    if (minsCompleted >= 25) {
      updateState((s) => ({
        ...s,
        sessions: [
          ...s.sessions,
          { date: todayIso(), min: minsCompleted, courseId: studyCourseId },
        ],
      }));
    }
    showToast('Session complete — nice work');
    setTimerSeconds(timerLength);
  }, [timerSeconds, timerRunning, timerLength, studyCourseId, updateState, showToast]);

  const courseOpts = useMemo(() => getCourseOptions(state.courses), [state.courses]);

  // Field definitions
  const courseFields: FieldDef[] = useMemo(
    () => [
      { key: 'code', label: 'Course code', required: true },
      { key: 'name', label: 'Name', required: true },
      { key: 'credits', label: 'Credits', type: 'number' },
      { key: 'teacher', label: 'Teacher' },
      {
        key: 'color',
        label: 'Colour',
        type: 'select',
        options: COURSE_COLORS.map((c) => [c, c]),
      },
    ],
    [],
  );

  const eventFields: FieldDef[] = useMemo(
    () => [
      { key: 'title', label: 'Title', required: true },
      { key: 'courseId', label: 'Course', type: 'select', options: courseOpts },
      {
        key: 'type',
        label: 'Type',
        type: 'select',
        options: ['assignment', 'exam', 'quiz', 'lab', 'presentation'].map((x) => [x, x]),
      },
      { key: 'date', label: 'Due date', type: 'date', required: true },
      {
        key: 'priority',
        label: 'Priority',
        type: 'select',
        options: ['high', 'medium', 'low'].map((x) => [x, x]),
      },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: ['todo', 'doing', 'done'].map((x) => [x, x]),
      },
    ],
    [courseOpts],
  );

  const noteFields: FieldDef[] = useMemo(
    () => [
      { key: 'title', label: 'Title', required: true },
      { key: 'courseId', label: 'Course', type: 'select', options: courseOpts },
      {
        key: 'body',
        label: 'Body (Markdown: ### heading, **bold**, - list, `code`)',
        type: 'textarea',
      },
      { key: 'tags', label: 'Tags (comma separated)' },
    ],
    [courseOpts],
  );

  const gradeFields: FieldDef[] = useMemo(
    () => [
      { key: 'courseId', label: 'Course', type: 'select', options: courseOpts },
      { key: 'title', label: 'Component (quiz, midterm…)', required: true },
      { key: 'score', label: 'Marks obtained', type: 'number', required: true },
      { key: 'out', label: 'Out of', type: 'number', required: true },
      { key: 'w', label: 'Weight (% of final grade)', type: 'number', required: true },
    ],
    [courseOpts],
  );

  const cardFields: FieldDef[] = useMemo(
    () => [
      { key: 'courseId', label: 'Course', type: 'select', options: courseOpts },
      { key: 'q', label: 'Question', required: true },
      { key: 'a', label: 'Answer', required: true },
    ],
    [courseOpts],
  );

  const taskFields: FieldDef[] = useMemo(
    () => [
      { key: 'title', label: 'Task', required: true },
      { key: 'courseId', label: 'Course / project', type: 'select', options: courseOpts },
      { key: 'due', label: 'Due', type: 'date' },
    ],
    [courseOpts],
  );

  const timetableFields: FieldDef[] = useMemo(
    () => [
      { key: 'courseId', label: 'Course', type: 'select', options: courseOpts },
      {
        key: 'day',
        label: 'Day',
        type: 'select',
        options: DAYS_OF_WEEK.map((d, i) => [i, d]),
      },
      { key: 'start', label: 'Start', type: 'time', required: true },
      { key: 'end', label: 'End', type: 'time' },
      { key: 'room', label: 'Room' },
    ],
    [courseOpts],
  );

  const resourceFields: FieldDef[] = useMemo(
    () => [
      { key: 'title', label: 'Title', required: true },
      { key: 'url', label: 'Link (https://…)' },
      { key: 'courseId', label: 'Course', type: 'select', options: courseOpts },
      {
        key: 'kind',
        label: 'Kind',
        type: 'select',
        options: ['book', 'lecture', 'past paper', 'link'].map((x) => [x, x]),
      },
    ],
    [courseOpts],
  );

  // CRUD Modal Launchers
  const openAddCourse = useCallback(() => {
    setModalConfig({
      title: 'Add',
      fields: courseFields,
      initialValues: {
        color: COURSE_COLORS[state.courses.length % COURSE_COLORS.length],
        credits: 3,
      },
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          courses: [...s.courses, { id: uid(), ...(vals as Omit<Course, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [courseFields, state.courses.length, updateState, showToast]);

  const openEditCourse = useCallback(
    (course: Course) => {
      setModalConfig({
        title: 'Edit course',
        fields: courseFields,
        initialValues: { ...course },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            courses: s.courses.map((c) => (c.id === course.id ? { ...c, ...vals } : c)),
          }));
          showToast('Saved');
        },
      });
    },
    [courseFields, updateState, showToast],
  );

  const confirmDeleteCourse = useCallback(
    (course: Course) => {
      setConfirmConfig({
        title: 'Delete course',
        message: `Delete ${course.code} (${course.name})?`,
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            courses: s.courses.filter((c) => c.id !== course.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const openAddEvent = useCallback(() => {
    setModalConfig({
      title: 'Add',
      fields: eventFields,
      initialValues: {
        type: 'assignment',
        priority: 'medium',
        status: 'todo',
        date: todayIso(),
      },
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          events: [...s.events, { id: uid(), ...(vals as Omit<DeadlineEvent, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [eventFields, updateState, showToast]);

  const openEditEvent = useCallback(
    (ev: DeadlineEvent) => {
      setModalConfig({
        title: 'Edit deadline',
        fields: eventFields,
        initialValues: { ...ev },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            events: s.events.map((item) => (item.id === ev.id ? { ...item, ...vals } : item)),
          }));
          showToast('Saved');
        },
      });
    },
    [eventFields, updateState, showToast],
  );

  const confirmDeleteEvent = useCallback(
    (ev: DeadlineEvent) => {
      setConfirmConfig({
        title: 'Delete deadline',
        message: `Delete "${ev.title}"?`,
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            events: s.events.filter((item) => item.id !== ev.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const toggleEventStatus = useCallback(
    (id: string) => {
      updateState((s) => ({
        ...s,
        events: s.events.map((ev) =>
          ev.id === id ? { ...ev, status: ev.status === 'done' ? 'todo' : 'done' } : ev,
        ),
      }));
    },
    [updateState],
  );

  const openAddNote = useCallback(() => {
    setModalConfig({
      title: 'New note',
      fields: noteFields,
      initialValues: {},
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          notes: [...s.notes, { id: uid(), ...(vals as Omit<Note, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [noteFields, updateState, showToast]);

  const openEditNote = useCallback(
    (note: Note) => {
      setModalConfig({
        title: 'Edit note',
        fields: noteFields,
        initialValues: { ...note },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            notes: s.notes.map((n) => (n.id === note.id ? { ...n, ...vals } : n)),
          }));
          showToast('Saved');
        },
      });
    },
    [noteFields, updateState, showToast],
  );

  const confirmDeleteNote = useCallback(
    (note: Note) => {
      setConfirmConfig({
        title: 'Delete note',
        message: `Delete "${note.title}"?`,
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            notes: s.notes.filter((n) => n.id !== note.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const toggleNotePin = useCallback(
    (id: string) => {
      updateState((s) => ({
        ...s,
        notes: s.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
      }));
    },
    [updateState],
  );

  const openAddTask = useCallback(() => {
    setModalConfig({
      title: 'Add',
      fields: taskFields,
      initialValues: {},
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          tasks: [...s.tasks, { id: uid(), ...(vals as Omit<BoardTask, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [taskFields, updateState, showToast]);

  const openEditTask = useCallback(
    (task: BoardTask) => {
      setModalConfig({
        title: 'Edit task',
        fields: taskFields,
        initialValues: { ...task },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            tasks: s.tasks.map((t) => (t.id === task.id ? { ...t, ...vals } : t)),
          }));
          showToast('Saved');
        },
      });
    },
    [taskFields, updateState, showToast],
  );

  const confirmDeleteTask = useCallback(
    (task: BoardTask) => {
      setConfirmConfig({
        title: 'Remove task',
        message: `Remove "${task.title}"?`,
        confirmLabel: 'Remove',
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            tasks: s.tasks.filter((t) => t.id !== task.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const moveTask = useCallback(
    (taskId: string, status: DeadlineStatus) => {
      updateState((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, s: status } : t)),
      }));
    },
    [updateState],
  );

  const openAddGrade = useCallback(() => {
    setModalConfig({
      title: 'Add',
      fields: gradeFields,
      initialValues: {},
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          grades: [...s.grades, { id: uid(), ...(vals as Omit<GradeItem, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [gradeFields, updateState, showToast]);

  const openEditGrade = useCallback(
    (grade: GradeItem) => {
      setModalConfig({
        title: 'Edit marks',
        fields: gradeFields,
        initialValues: { ...grade },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            grades: s.grades.map((g) => (g.id === grade.id ? { ...g, ...vals } : g)),
          }));
          showToast('Saved');
        },
      });
    },
    [gradeFields, updateState, showToast],
  );

  const confirmDeleteGrade = useCallback(
    (grade: GradeItem) => {
      setConfirmConfig({
        title: 'Delete marks',
        message: `Delete "${grade.title}"?`,
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            grades: s.grades.filter((g) => g.id !== grade.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const openAddCard = useCallback(() => {
    setModalConfig({
      title: 'Add',
      fields: cardFields,
      initialValues: {},
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          cards: [...s.cards, { id: uid(), ...(vals as Omit<Flashcard, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [cardFields, updateState, showToast]);

  const openEditCard = useCallback(
    (card: Flashcard) => {
      setModalConfig({
        title: 'Edit card',
        fields: cardFields,
        initialValues: { ...card },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            cards: s.cards.map((c) => (c.id === card.id ? { ...c, ...vals } : c)),
          }));
          showToast('Saved');
        },
      });
    },
    [cardFields, updateState, showToast],
  );

  const confirmDeleteCard = useCallback(
    (card: Flashcard) => {
      setConfirmConfig({
        title: 'Delete card',
        message: 'Delete this flashcard?',
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            cards: s.cards.filter((c) => c.id !== card.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const openAddClass = useCallback(() => {
    setModalConfig({
      title: 'Add',
      fields: timetableFields,
      initialValues: { day: new Date().getDay() },
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          timetable: [...s.timetable, { id: uid(), ...(vals as Omit<TimetableEntry, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [timetableFields, updateState, showToast]);

  const openEditClass = useCallback(
    (entry: TimetableEntry) => {
      setModalConfig({
        title: 'Edit class',
        fields: timetableFields,
        initialValues: { ...entry },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            timetable: s.timetable.map((t) => (t.id === entry.id ? { ...t, ...vals } : t)),
          }));
          showToast('Saved');
        },
      });
    },
    [timetableFields, updateState, showToast],
  );

  const confirmDeleteClass = useCallback(
    (entry: TimetableEntry) => {
      setConfirmConfig({
        title: 'Delete class',
        message: 'Delete this class from your timetable?',
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            timetable: s.timetable.filter((t) => t.id !== entry.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const openAddResource = useCallback(() => {
    setModalConfig({
      title: 'Add',
      fields: resourceFields,
      initialValues: {},
      onSave: (vals) => {
        updateState((s) => ({
          ...s,
          res: [...s.res, { id: uid(), ...(vals as Omit<ResourceItem, 'id'>) }],
        }));
        showToast('Saved');
      },
    });
  }, [resourceFields, updateState, showToast]);

  const openEditResource = useCallback(
    (resource: ResourceItem) => {
      setModalConfig({
        title: 'Edit resource',
        fields: resourceFields,
        initialValues: { ...resource },
        onSave: (vals) => {
          updateState((s) => ({
            ...s,
            res: s.res.map((r) => (r.id === resource.id ? { ...r, ...vals } : r)),
          }));
          showToast('Saved');
        },
      });
    },
    [resourceFields, updateState, showToast],
  );

  const confirmDeleteResource = useCallback(
    (resource: ResourceItem) => {
      setConfirmConfig({
        title: 'Delete resource',
        message: `Delete "${resource.title}"?`,
        onConfirm: () => {
          updateState((s) => ({
            ...s,
            res: s.res.filter((r) => r.id !== resource.id),
          }));
          setConfirmConfig(null);
          showToast('Deleted');
        },
      });
    },
    [updateState, showToast],
  );

  const openEditAttendance = useCallback(
    (course: Course) => {
      const current = state.att[course.id] || { a: 0, t: 0 };
      setModalConfig({
        title: 'Edit attendance',
        fields: [
          { key: 'a', label: 'Classes attended', type: 'number' },
          { key: 't', label: 'Total classes', type: 'number' },
        ],
        initialValues: { ...current },
        onSave: (vals) => {
          const t = Math.max(0, Number(vals.t) || 0);
          const a = Math.min(Math.max(0, Number(vals.a) || 0), t);
          updateState((s) => ({
            ...s,
            att: { ...s.att, [course.id]: { a, t } },
          }));
          showToast('Saved');
        },
      });
    },
    [state.att, updateState, showToast],
  );

  const paletteCommands: PaletteCommand[] = useMemo(
    () => [
      ...NAV_ITEMS.map((item) => ({
        label: `Go to ${item.label}`,
        run: () => navigate(item.id),
      })),
      { label: 'Add deadline', run: openAddEvent },
      { label: 'New note', run: openAddNote },
      { label: 'Add task', run: openAddTask },
      { label: 'Add course', run: openAddCourse },
      { label: 'Add flashcard', run: openAddCard },
    ],
    [navigate, openAddEvent, openAddNote, openAddTask, openAddCourse, openAddCard],
  );

  const formattedToday = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    [],
  );

  const syncLabel: Record<SyncStatus, string> = {
    loading: 'Loading…',
    signedOut: '',
    synced: '☁ Saved to cloud',
    saving: '☁ Saving…',
    error: '⚠ Sync problem',
  };

  /* ------------------------ Loading / sign-in gates ------------------------ */

  if (syncStatus === 'loading') {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ color: 'var(--mu)' }}
      >
        Loading your data…
      </div>
    );
  }

  if (syncStatus === 'signedOut') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-4 text-center">
        <Logo />
        <p style={{ color: 'var(--mu)' }}>
          Sign in to load your courses, deadlines and notes from any device.
        </p>
        <AuthComponent />
      </div>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-[232px_1fr]">
      {/* Mobile drawer backdrop */}
      {menuOpen ? (
        <div
          className="fixed inset-0 z-10 bg-black/40 md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar navigation */}
      <nav
        aria-label="Main"
        className={`fixed md:sticky top-0 left-0 z-20 h-screen w-[250px] md:w-auto px-3 py-[18px] border-r flex flex-col gap-0.5 overflow-y-auto transition-transform duration-200 ${
          menuOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full md:translate-x-0'
        }`}
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
      >
        <Logo />
        {NAV_ITEMS.map((item) => {
          const active = page === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.id);
              }}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] font-medium transition-colors whitespace-nowrap"
              style={
                active
                  ? { backgroundColor: 'var(--ac2)', color: 'var(--ac)' }
                  : { color: 'var(--mu)' }
              }
            >
              <span className="w-[18px] text-center font-normal" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Main workspace */}
      <main className="px-3.5 md:px-8 pt-5 pb-20 max-w-[1180px] w-full">
        <header className="flex items-center gap-2.5 mb-5">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
            className="md:hidden px-3 py-2 rounded-[10px] font-semibold border"
            style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
          >
            ☰
          </button>

          <span className="text-[0.88rem] truncate" style={{ color: 'var(--mu)' }}>
            {formattedToday}
          </span>

          <div className="flex-1" />

          {/* Cloud sync indicator */}
          <span
            className="hidden sm:inline text-[0.78rem] whitespace-nowrap"
            style={{ color: syncStatus === 'error' ? 'crimson' : 'var(--mu)' }}
            role="status"
            aria-live="polite"
          >
            {syncLabel[syncStatus]}
          </span>

          {/* Auth buttons */}
          <AuthComponent />

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="px-3.5 py-2 rounded-[10px] font-semibold border transition-colors hover:border-[var(--ac)] whitespace-nowrap shrink-0 flex items-center gap-2"
            style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
          >
            <span>Search</span>
            <kbd
              className="hidden sm:inline-block font-mono text-[0.72rem] px-1.5 py-0.5 rounded-[5px] border"
              style={{ borderColor: 'var(--bd)', color: 'var(--mu)' }}
            >
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={openAddEvent}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Quick add
          </button>
        </header>

        {page === 'dashboard' && (
          <DashboardPage
            state={state}
            onNavigate={navigate}
            onToggleEvent={toggleEventStatus}
            onEditEvent={openEditEvent}
            onDeleteEvent={confirmDeleteEvent}
          />
        )}

        {page === 'courses' && (
          <CoursesPage
            state={state}
            onAddCourse={openAddCourse}
            onEditCourse={openEditCourse}
            onDeleteCourse={confirmDeleteCourse}
          />
        )}

        {page === 'deadlines' && (
          <DeadlinesPage
            state={state}
            onAddEvent={openAddEvent}
            onEditEvent={openEditEvent}
            onDeleteEvent={confirmDeleteEvent}
            onToggleEvent={toggleEventStatus}
          />
        )}

        {page === 'workload' && <WorkloadPage state={state} />}

        {page === 'notes' && (
          <NotesPage
            state={state}
            onAddNote={openAddNote}
            onEditNote={openEditNote}
            onDeleteNote={confirmDeleteNote}
            onTogglePin={toggleNotePin}
          />
        )}

        {page === 'planner' && (
          <PlannerPage
            state={state}
            timerSeconds={timerSeconds}
            timerLength={timerLength}
            timerRunning={timerRunning}
            studyCourseId={studyCourseId}
            onChangeCourse={setStudyCourseId}
            onSetDuration={(mins) => {
              setTimerRunning(false);
              setTimerLength(mins * 60);
              setTimerSeconds(mins * 60);
            }}
            onToggleRun={() => setTimerRunning((r) => !r)}
            onReset={() => {
              setTimerRunning(false);
              setTimerSeconds(timerLength);
            }}
          />
        )}

        {page === 'board' && (
          <BoardPage
            state={state}
            onAddTask={openAddTask}
            onEditTask={openEditTask}
            onDeleteTask={confirmDeleteTask}
            onMoveTask={moveTask}
          />
        )}

        {page === 'grades' && (
          <GradesPage
            state={state}
            onAddGrade={openAddGrade}
            onEditGrade={openEditGrade}
            onDeleteGrade={confirmDeleteGrade}
          />
        )}

        {page === 'attendance' && (
          <AttendancePage
            state={state}
            onChangeRequired={(req) =>
              updateState((s) => ({ ...s, cfg: { ...s.cfg, req } }))
            }
            onMarkPresent={(courseId) =>
              updateState((s) => {
                const curr = s.att[courseId] || { a: 0, t: 0 };
                return {
                  ...s,
                  att: { ...s.att, [courseId]: { a: curr.a + 1, t: curr.t + 1 } },
                };
              })
            }
            onMarkAbsent={(courseId) =>
              updateState((s) => {
                const curr = s.att[courseId] || { a: 0, t: 0 };
                return {
                  ...s,
                  att: { ...s.att, [courseId]: { a: curr.a, t: curr.t + 1 } },
                };
              })
            }
            onUndo={(courseId) =>
              updateState((s) => {
                const curr = s.att[courseId] || { a: 0, t: 0 };
                const t = Math.max(0, curr.t - 1);
                const a = Math.min(curr.a, t);
                return {
                  ...s,
                  att: { ...s.att, [courseId]: { a, t } },
                };
              })
            }
            onEditAttendance={openEditAttendance}
          />
        )}

        {page === 'cards' && (
          <CardsPage
            state={state}
            onAddCard={openAddCard}
            onEditCard={openEditCard}
            onDeleteCard={confirmDeleteCard}
          />
        )}

        {page === 'timetable' && (
          <TimetablePage
            state={state}
            onAddClass={openAddClass}
            onEditClass={openEditClass}
            onDeleteClass={confirmDeleteClass}
          />
        )}

        {page === 'resources' && (
          <ResourcesPage
            state={state}
            onAddResource={openAddResource}
            onEditResource={openEditResource}
            onDeleteResource={confirmDeleteResource}
          />
        )}

        {page === 'tools' && <ToolsPage />}

        {page === 'settings' && (
          <SettingsPage
            state={state}
            onChangeHue={(h) => updateState((s) => ({ ...s, cfg: { ...s.cfg, h } }))}
            onChangeTheme={(t: ThemeMode) =>
              updateState((s) => ({ ...s, cfg: { ...s.cfg, t } }))
            }
            onExportJson={() => {
              const link = document.createElement('a');
              link.href = URL.createObjectURL(
                new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }),
              );
              link.download = 'campusos-backup.json';
              link.click();
              URL.revokeObjectURL(link.href);
            }}
            onImportJson={async (file) => {
              try {
                const parsed = JSON.parse(await file.text());
                setState(normalizeState(parsed)); // synced to the cloud by the save effect
                showToast('Imported backup');
              } catch {
                showToast('That file is not valid JSON');
              }
            }}
            onRequestReset={() =>
              setConfirmConfig({
                title: 'Erase all data?',
                message:
                  'This will remove all saved courses, deadlines, notes, grades, and settings from your account on every device.',
                confirmLabel: 'Reset',
                onConfirm: () => {
                  localStorage.removeItem(STORAGE_KEY); // clears any leftover old browser data
                  setState(createDefaultState()); // the save effect writes the empty state to the cloud
                  setConfirmConfig(null);
                  showToast('Reset complete');
                },
              })
            }
          />
        )}
      </main>

      {modalConfig ? (
        <ModalForm
          title={modalConfig.title}
          fields={modalConfig.fields}
          initialValues={modalConfig.initialValues}
          onClose={() => setModalConfig(null)}
          onSave={(vals) => {
            modalConfig.onSave(vals);
            setModalConfig(null);
          }}
        />
      ) : null}

      {confirmConfig ? (
        <ConfirmModal
          title={confirmConfig.title}
          message={confirmConfig.message}
          confirmLabel={confirmConfig.confirmLabel}
          onCancel={() => setConfirmConfig(null)}
          onConfirm={confirmConfig.onConfirm}
        />
      ) : null}

      {paletteOpen ? (
        <CommandPalette commands={paletteCommands} onClose={() => setPaletteOpen(false)} />
      ) : null}

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-xl z-40 pointer-events-none transition-opacity duration-200 ${
          toastVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundColor: 'var(--tx)', color: 'var(--bg)' }}
      >
        {toastMsg}
      </div>
    </div>
  );
}