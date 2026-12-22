import { LanguageMode } from '../types/curriculum';

const REMINDER_PREFS_KEY = 'escapeless-reminder-prefs';

export interface ReminderPreferences {
  enabled: boolean;
  /** Hour of day in Vietnam time (0–23), default 20 (20:00). */
  hour: number;
  pushEnabled: boolean;
  pushEndpoint: string | null;
  updatedAt: number;
}

export const DEFAULT_REMINDER_PREFS: ReminderPreferences = {
  enabled: false,
  hour: 20,
  pushEnabled: false,
  pushEndpoint: null,
  updatedAt: 0,
};

export function sanitizeReminderHour(hour: number): number {
  if (!Number.isFinite(hour)) return 20;
  return Math.max(0, Math.min(23, Math.floor(hour)));
}

export function formatReminderHour(hour: number): string {
  const safe = sanitizeReminderHour(hour);
  return `${String(safe).padStart(2, '0')}:00`;
}

export function readReminderPrefs(): ReminderPreferences {
  try {
    const raw = localStorage.getItem(REMINDER_PREFS_KEY);
    if (!raw) return DEFAULT_REMINDER_PREFS;
    const parsed = JSON.parse(raw) as Partial<ReminderPreferences>;
    return {
      enabled: Boolean(parsed.enabled),
      hour: sanitizeReminderHour(typeof parsed.hour === 'number' ? parsed.hour : 20),
      pushEnabled: Boolean(parsed.pushEnabled),
      pushEndpoint: typeof parsed.pushEndpoint === 'string' ? parsed.pushEndpoint : null,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return DEFAULT_REMINDER_PREFS;
  }
}

export function writeReminderPrefs(prefs: ReminderPreferences): ReminderPreferences {
  const clean: ReminderPreferences = {
    enabled: Boolean(prefs.enabled),
    hour: sanitizeReminderHour(prefs.hour),
    pushEnabled: Boolean(prefs.pushEnabled),
    pushEndpoint: prefs.pushEndpoint || null,
    updatedAt: prefs.updatedAt || Date.now(),
  };
  try {
    localStorage.setItem(REMINDER_PREFS_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export type PushSupportStatus =
  | 'supported'
  | 'ios_install_required'
  | 'denied'
  | 'unsupported';

export function getPushSupportStatus(): PushSupportStatus {
  if (typeof window === 'undefined') return 'unsupported';
  if (isIosDevice() && !isStandalonePwa()) {
    return 'ios_install_required';
  }
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    return 'unsupported';
  }
  if (Notification.permission === 'denied') {
    return 'denied';
  }
  return 'supported';
}

export function getVapidPublicKey(): string {
  try {
    const key = (import.meta.env?.VITE_VAPID_PUBLIC_KEY as string | undefined) || '';
    return key.trim();
  } catch {
    return '';
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export interface SerializedPushSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

function serializeSubscription(sub: PushSubscription): SerializedPushSubscription | null {
  const json = sub.toJSON();
  const endpoint = json.endpoint || '';
  const p256dh = json.keys?.p256dh || '';
  const auth = json.keys?.auth || '';
  if (!endpoint || !p256dh || !auth) return null;
  return { endpoint, p256dh, auth };
}

export async function subscribeWebPush(): Promise<{
  ok: boolean;
  mode: 'web_push' | 'local_only' | 'denied' | 'ios_install_required' | 'unsupported';
  subscription: SerializedPushSubscription | null;
  error?: string;
}> {
  const status = getPushSupportStatus();
  if (status === 'ios_install_required' || status === 'unsupported' || status === 'denied') {
    return { ok: false, mode: status, subscription: null };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { ok: false, mode: 'denied', subscription: null };
    }

    const vapidKey = getVapidPublicKey();
    if (!vapidKey || !('PushManager' in window)) {
      return { ok: true, mode: 'local_only', subscription: null };
    }

    const registration = await navigator.serviceWorker.ready;
    const existing = await registration.pushManager.getSubscription();
    if (existing) {
      return {
        ok: true,
        mode: 'web_push',
        subscription: serializeSubscription(existing),
      };
    }

    const applicationServerKey = urlBase64ToUint8Array(vapidKey);
    const created = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
    });
    return {
      ok: true,
      mode: 'web_push',
      subscription: serializeSubscription(created),
    };
  } catch (err) {
    return {
      ok: true,
      mode: 'local_only',
      subscription: null,
      error: err instanceof Error ? err.message : 'push_subscribe_failed',
    };
  }
}

export async function unsubscribeWebPush(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const existing = await registration?.pushManager?.getSubscription();
    if (existing) {
      await existing.unsubscribe();
    }
  } catch {
    // ignore unsubscribe errors
  }
}

export async function showTestReminderNotification(
  languageMode: LanguageMode,
  streak: number
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  try {
    if (Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return false;
    }
    if (Notification.permission !== 'granted') return false;

    const title =
      languageMode === 'en'
        ? streak > 0
          ? `Your ${streak}-day streak is calling!`
          : '60 seconds to beat the couch?'
        : streak > 0
          ? `Chuỗi ${streak} ngày đang kêu cứu nè!`
          : 'Bỏ 60 giây ra chinh phục tiếng Anh nào!';
    const body =
      languageMode === 'en'
        ? 'Pause scrolling for 60s — tap 3 quick words and keep the fire blazing!'
        : 'Tạm dừng lướt mạng 60 giây nha — vô chạm 3 từ giữ lửa cái rẹt kẻo mai tiếc hùi hụi!';

    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'escapeless-daily-test',
          data: { url: '/' },
        });
        return true;
      }
    }

    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: 'escapeless-daily-test',
    });
    return true;
  } catch {
    return false;
  }
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatIcsLocalDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(date.getHours())}${pad(date.getMinutes())}00`
  );
}

/**
 * Generates and downloads a repeating daily RFC 5545 calendar event (.ics)
 * that triggers an on-device popup reminder every day on iOS & Android
 * with zero server or internet dependency.
 */
export function downloadDailyReminderIcs(
  hour: number,
  languageMode: LanguageMode,
  personalGoal?: string
): void {
  const safeHour = sanitizeReminderHour(hour);
  const start = new Date();
  start.setHours(safeHour, 0, 0, 0);
  if (start.getTime() < Date.now()) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + 15 * 60 * 1000);
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://escapeless.english';

  const summary =
    languageMode === 'en'
      ? 'Escapeless English — 60s to beat laziness'
      : 'Escapeless English — 60 giây thắng cơn lười';
  const goalLine = personalGoal?.trim()
    ? languageMode === 'en'
      ? `Your goal: ${personalGoal.trim()}`
      : `Mục tiêu của bạn: ${personalGoal.trim()}`
    : '';
  const description = [
    languageMode === 'en'
      ? 'Pause scrolling for 60 seconds — tap 3 words and lock in today’s streak!'
      : 'Tạm ngưng lướt mạng 60 giây nha! Vô chạm 3 từ giữ chuỗi kẻo lương cao & vé du học chạy mất đó!',
    goalLine,
    siteUrl,
  ]
    .filter(Boolean)
    .join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Escapeless English//Daily Habit Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:escapeless-daily-${safeHour}@escapeless.english`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${formatIcsLocalDateTime(start)}`,
    `DTEND:${formatIcsLocalDateTime(end)}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${siteUrl}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `escapeless-english-nhac-hoc-${String(safeHour).padStart(2, '0')}h.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
