const STUDY_DAYS_KEY = 'escapeless-study-days';
const STREAK_SHIELDS_KEY = 'escapeless-streak-shields';
const PERSONAL_GOAL_KEY = 'escapeless-personal-goal';
const LAST_CELEBRATED_DAY_KEY = 'escapeless-streak-celebrated-day';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Calendar day in Vietnam time (UTC+7), e.g. "2026-12-08". */
export function getTodayVnKey(offsetDays = 0): string {
  const ms = Date.now() + 7 * 3600 * 1000 + offsetDays * 86400 * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

/** Current hour (0-23) in Vietnam time (UTC+7). */
export function getCurrentVnHour(): number {
  const ms = Date.now() + 7 * 3600 * 1000;
  return new Date(ms).getUTCHours();
}

function parseVnDayUtcMs(dayKey: string): number {
  const [y, m, d] = dayKey.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

function formatUtcMsToKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Returns the Monday YYYY-MM-DD key for the week containing `dayKey`. */
export function getVnWeekStartKey(dayKey: string): string {
  const ms = parseVnDayUtcMs(dayKey);
  const dow = new Date(ms).getUTCDay(); // 0=Sun, 1=Mon, ... 6=Sat
  const diffFromMon = dow === 0 ? 6 : dow - 1;
  return formatUtcMsToKey(ms - diffFromMon * 86400 * 1000);
}

export function readStudyDays(): string[] {
  try {
    const raw = localStorage.getItem(STUDY_DAYS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((d): d is string => typeof d === 'string' && DATE_RE.test(d))
      : [];
  } catch {
    return [];
  }
}

export function writeStudyDays(days: string[]): void {
  try {
    const clean = Array.from(
      new Set(days.filter((d) => typeof d === 'string' && DATE_RE.test(d)))
    )
      .sort()
      .slice(-1500);
    localStorage.setItem(STUDY_DAYS_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage errors
  }
}

export function recordStudyToday(): string[] {
  const today = getTodayVnKey(0);
  const existing = readStudyDays();
  if (existing.includes(today)) return existing;
  const next = [...existing, today].slice(-1500);
  writeStudyDays(next);
  return next;
}

export function readShieldDates(): string[] {
  try {
    const raw = localStorage.getItem(STREAK_SHIELDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((d): d is string => typeof d === 'string' && DATE_RE.test(d))
      : [];
  } catch {
    return [];
  }
}

export function writeShieldDates(dates: string[]): void {
  try {
    const clean = Array.from(
      new Set(dates.filter((d) => typeof d === 'string' && DATE_RE.test(d)))
    )
      .sort()
      .slice(-200);
    localStorage.setItem(STREAK_SHIELDS_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage errors
  }
}

export function hasShieldAvailableForWeek(shieldDates: string[], refDayKey = getTodayVnKey(0)): boolean {
  const weekStart = getVnWeekStartKey(refDayKey);
  return !shieldDates.some((d) => getVnWeekStartKey(d) === weekStart);
}

/**
 * Automatically applies the free 1x/week Streak Shield to yesterday if:
 * 1) Learner had an active streak ending the day before yesterday (-2),
 * 2) Missed yesterday (-1), and
 * 3) Hasn't used a Streak Shield in yesterday's Mon–Sun week.
 */
export function maybeAutoProtectYesterday(
  studyDays: string[],
  currentShields: string[] = readShieldDates()
): { shields: string[]; autoApplied: boolean; protectedDay: string | null } {
  const yesterday = getTodayVnKey(-1);
  const dayBeforeYesterday = getTodayVnKey(-2);
  const studySet = new Set(studyDays);
  const shieldSet = new Set(currentShields);

  if (studySet.has(yesterday) || shieldSet.has(yesterday)) {
    return { shields: currentShields, autoApplied: false, protectedDay: null };
  }

  const hadActiveStreakBeforeYesterday =
    studySet.has(dayBeforeYesterday) || shieldSet.has(dayBeforeYesterday);
  if (!hadActiveStreakBeforeYesterday) {
    return { shields: currentShields, autoApplied: false, protectedDay: null };
  }

  if (!hasShieldAvailableForWeek(currentShields, yesterday)) {
    return { shields: currentShields, autoApplied: false, protectedDay: null };
  }

  const next = Array.from(new Set([...currentShields, yesterday])).sort().slice(-200);
  writeShieldDates(next);
  return { shields: next, autoApplied: true, protectedDay: yesterday };
}

export function getStreakStats(
  days: string[],
  shieldDates: string[] = readShieldDates()
): {
  streak: number;
  studiedToday: boolean;
  shieldUsedForYesterday: boolean;
  shieldAvailableThisWeek: boolean;
} {
  const studySet = new Set(days);
  const shieldSet = new Set(shieldDates);
  const today = getTodayVnKey(0);
  const yesterday = getTodayVnKey(-1);
  const studiedToday = studySet.has(today);
  const shieldUsedForYesterday = shieldSet.has(yesterday) && !studySet.has(yesterday);
  const shieldAvailableThisWeek = hasShieldAvailableForWeek(shieldDates, today);

  const isCovered = (key: string) => studySet.has(key) || shieldSet.has(key);

  // Streak counts consecutive covered days ending today, or ending yesterday if today isn't done yet.
  let offset = studiedToday ? 0 : isCovered(yesterday) ? -1 : 1;
  if (offset === 1) {
    return {
      streak: 0,
      studiedToday: false,
      shieldUsedForYesterday,
      shieldAvailableThisWeek,
    };
  }

  let streak = 0;
  while (isCovered(getTodayVnKey(offset))) {
    // Only count actual study days toward the flame number, while shields bridge a single missed day.
    if (studySet.has(getTodayVnKey(offset))) {
      streak += 1;
    }
    offset -= 1;
  }
  return {
    streak,
    studiedToday,
    shieldUsedForYesterday,
    shieldAvailableThisWeek,
  };
}

export type WeekDayStatus = 'done' | 'shield' | 'today' | 'missed' | 'upcoming';

export interface WeekCalendarDay {
  dateKey: string;
  dayIndex: number; // 0 = Mon .. 6 = Sun
  labelVi: string;
  labelEn: string;
  status: WeekDayStatus;
}

const VI_DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const EN_DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function getWeekCalendarDays(
  studyDays: string[],
  shieldDates: string[] = readShieldDates()
): WeekCalendarDay[] {
  const today = getTodayVnKey(0);
  const weekStartKey = getVnWeekStartKey(today);
  const weekStartMs = parseVnDayUtcMs(weekStartKey);
  const studySet = new Set(studyDays);
  const shieldSet = new Set(shieldDates);

  const result: WeekCalendarDay[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dateKey = formatUtcMsToKey(weekStartMs + i * 86400 * 1000);
    let status: WeekDayStatus;
    if (studySet.has(dateKey)) {
      status = 'done';
    } else if (shieldSet.has(dateKey)) {
      status = 'shield';
    } else if (dateKey === today) {
      status = 'today';
    } else if (dateKey < today) {
      status = 'missed';
    } else {
      status = 'upcoming';
    }
    result.push({
      dateKey,
      dayIndex: i,
      labelVi: VI_DAY_LABELS[i],
      labelEn: EN_DAY_LABELS[i],
      status,
    });
  }
  return result;
}

const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365];

export interface StreakMilestoneInfo {
  target: number;
  previousTarget: number;
  remaining: number;
  progressPct: number;
  isExactMilestone: boolean;
}

export function getNextStreakMilestone(streak: number): StreakMilestoneInfo {
  const safe = Math.max(0, Math.floor(streak));
  const isExactMilestone = STREAK_MILESTONES.includes(safe);
  const nextTarget =
    STREAK_MILESTONES.find((m) => m > safe) ?? Math.ceil((safe + 1) / 100) * 100;
  let prevTarget = 0;
  for (const m of STREAK_MILESTONES) {
    if (m <= safe) prevTarget = m;
  }
  const span = Math.max(1, nextTarget - prevTarget);
  const filled = Math.max(0, safe - prevTarget);
  const progressPct = Math.min(100, Math.round((filled / span) * 100));
  return {
    target: nextTarget,
    previousTarget: prevTarget,
    remaining: Math.max(0, nextTarget - safe),
    progressPct,
    isExactMilestone,
  };
}

export function readPersonalGoal(): string {
  try {
    return (localStorage.getItem(PERSONAL_GOAL_KEY) || '').trim().slice(0, 140);
  } catch {
    return '';
  }
}

export function writePersonalGoal(goal: string): string {
  const clean = goal.trim().slice(0, 140);
  try {
    if (clean) {
      localStorage.setItem(PERSONAL_GOAL_KEY, clean);
    } else {
      localStorage.removeItem(PERSONAL_GOAL_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function hasCelebratedToday(): boolean {
  try {
    return localStorage.getItem(LAST_CELEBRATED_DAY_KEY) === getTodayVnKey(0);
  } catch {
    return false;
  }
}

export function markCelebratedToday(): void {
  try {
    localStorage.setItem(LAST_CELEBRATED_DAY_KEY, getTodayVnKey(0));
  } catch {
    // ignore storage errors
  }
}

/**
 * Plays a short, pleasant 3-note chime (C5 -> E5 -> G5) via Web Audio API
 * when the learner locks in their daily streak. Fails silently if autoplay is blocked.
 */
export function playStreakChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.32);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.35);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // ignore Web Audio errors
  }
}
