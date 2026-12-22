import webpush from 'web-push';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

declare const Netlify:
  | { env: { get(name: string): string | undefined } }
  | undefined;

interface ScheduledConfig {
  schedule: string;
}

function getEnv(name: string): string {
  return (
    (typeof Netlify !== 'undefined' ? Netlify.env.get(name) : undefined) ||
    process.env[name] ||
    ''
  ).trim();
}

function getVnNowParts(): { todayKey: string; hour: number } {
  const vnDate = new Date(Date.now() + 7 * 3600 * 1000);
  return {
    todayKey: vnDate.toISOString().slice(0, 10),
    hour: vnDate.getUTCHours(),
  };
}

function computeSimpleStreak(studyDays: string[]): number {
  const set = new Set(studyDays);
  const offsetKey = (offsetDays: number) =>
    new Date(Date.now() + 7 * 3600 * 1000 + offsetDays * 86400 * 1000).toISOString().slice(0, 10);
  const today = offsetKey(0);
  const yesterday = offsetKey(-1);
  let offset = set.has(today) ? 0 : set.has(yesterday) ? -1 : 1;
  if (offset === 1) return 0;
  let streak = 0;
  while (set.has(offsetKey(offset))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}

function getAdminFirestore() {
  const rawServiceAccount = getEnv('FIREBASE_SERVICE_ACCOUNT_JSON');
  if (!rawServiceAccount) return null;

  if (getApps().length === 0) {
    const parsed = JSON.parse(rawServiceAccount);
    initializeApp({ credential: cert(parsed) });
  }
  return getFirestore();
}

export default async (): Promise<Response> => {
  const vapidPublicKey = getEnv('VAPID_PUBLIC_KEY') || getEnv('VITE_VAPID_PUBLIC_KEY');
  const vapidPrivateKey = getEnv('VAPID_PRIVATE_KEY');
  const vapidSubject = getEnv('VAPID_SUBJECT') || 'mailto:hello.escapeless@gmail.com';

  if (!vapidPublicKey || !vapidPrivateKey) {
    return Response.json({ ok: true, skipped: true, reason: 'VAPID_NOT_CONFIGURED' });
  }

  let db;
  try {
    db = getAdminFirestore();
  } catch (err) {
    console.error('Firebase Admin init failed in daily-reminders:', err);
    return Response.json({ ok: false, reason: 'FIREBASE_ADMIN_INIT_FAILED' }, { status: 500 });
  }

  if (!db) {
    return Response.json({ ok: true, skipped: true, reason: 'FIREBASE_ADMIN_NOT_CONFIGURED' });
  }

  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

  const { todayKey, hour } = getVnNowParts();
  let sent = 0;
  let skippedStudied = 0;
  let expiredCleaned = 0;

  try {
    const snap = await db
      .collectionGroup('progress')
      .where('pushEnabled', '==', true)
      .where('hour', '==', hour)
      .limit(400)
      .get();

    for (const docSnap of snap.docs) {
      if (docSnap.id !== 'reminder') continue;
      const d = docSnap.data();
      const userId = typeof d.userId === 'string' ? d.userId : '';
      const endpoint = typeof d.endpoint === 'string' ? d.endpoint : '';
      const p256dh = typeof d.p256dh === 'string' ? d.p256dh : '';
      const auth = typeof d.auth === 'string' ? d.auth : '';
      const languageMode = d.languageMode === 'en' ? 'en' : 'vi';

      if (!userId || !endpoint || !p256dh || !auth) continue;

      // Skip if the learner already locked in today's streak
      const learningSnap = await db
        .doc(`users/${userId}/progress/learningState`)
        .get()
        .catch(() => null);
      const studyDays = Array.isArray(learningSnap?.data()?.studyDays)
        ? (learningSnap?.data()?.studyDays as string[])
        : [];
      if (studyDays.includes(todayKey)) {
        skippedStudied += 1;
        continue;
      }

      const streak = computeSimpleStreak(studyDays);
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
          ? 'Pause scrolling for 60s — tap 3 words and keep your momentum blazing!'
          : 'Tạm dừng lướt mạng 60 giây thôi — vô chạm 3 từ giữ lửa cái rẹt kẻo mai tiếc hùi hụi nha!';

      try {
        await webpush.sendNotification(
          {
            endpoint,
            keys: { p256dh, auth },
          },
          JSON.stringify({
            title,
            body,
            url: '/',
            tag: `escapeless-daily-${todayKey}`,
          })
        );
        sent += 1;
      } catch (pushErr: unknown) {
        const statusCode =
          typeof (pushErr as { statusCode?: unknown })?.statusCode === 'number'
            ? (pushErr as { statusCode: number }).statusCode
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          // Subscription expired or uninstalled — disable cleanly
          await docSnap.ref
            .update({ pushEnabled: false, endpoint: '', p256dh: '', auth: '' })
            .catch(() => {});
          expiredCleaned += 1;
        }
      }
    }

    return Response.json({
      ok: true,
      vnHour: hour,
      todayKey,
      sent,
      skippedStudied,
      expiredCleaned,
    });
  } catch (err) {
    console.error('daily-reminders execution error:', err);
    return Response.json({ ok: false, reason: 'DISPATCH_ERROR' }, { status: 500 });
  }
};

export const config: ScheduledConfig = {
  schedule: '0 * * * *',
};
