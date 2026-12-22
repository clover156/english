import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, User } from 'firebase/auth';
import {
  arrayRemove,
  arrayUnion,
  average,
  collection,
  count,
  doc,
  documentId,
  DocumentData,
  getAggregateFromServer,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  QueryConstraint,
  QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { LanguageMode } from '../types/curriculum';
import type { NaturalVoiceId } from '../utils/speech';
import type { EarnedBadge, SavedVocabWord } from '../utils/learningState';

const app = initializeApp(firebaseConfig);

function createResilientFirestore() {
  try {
    return initializeFirestore(
      app,
      { experimentalAutoDetectLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createResilientFirestore();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Detects embedded in-app browsers (Zalo, Facebook, Messenger, Instagram, TikTok, Line)
 * where Google strictly blocks OAuth sign-in with `403 disallowed_useragent`.
 */
export function isInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|BytedanceWebview|Musical_ly|; wv\)/i.test(ua);
}

export const ADMIN_EMAILS = [
  'hello.escapeless@gmail.com',
  'vothithuthao15677@gmail.com',
];

export function isAdminUser(user: User | null): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return ADMIN_EMAILS.includes(user.email.toLowerCase());
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup Firestore connectivity validation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore is currently unreachable or not yet initialized for this project.');
    }
  }
}
testConnection();

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const ALLOWED_VOICES: NaturalVoiceId[] = ['Kore', 'Zephyr', 'Puck', 'Charon'];
const ALLOWED_LANGS: LanguageMode[] = ['bilingual', 'vi', 'en'];

/** Hard cap on completed lessons stored per learner (roadmap has ~4,172 lessons). */
export const MAX_COMPLETED_LESSONS = 4500;
/** Mirrors the completedCount bound enforced by firestore.rules on /users/{uid}. */
const MAX_COMPLETED_COUNT = 4200;
/** Single summary document holding every completed lesson ID for one learner. */
const PROGRESS_SUMMARY_DOC = 'summary';

function sanitizeDisplayName(name: string | null | undefined): string {
  const trimmed = (name || 'Learner').trim().slice(0, 100);
  return trimmed.length > 0 ? trimmed : 'Learner';
}

function sanitizeVoice(voice: NaturalVoiceId): NaturalVoiceId {
  return ALLOWED_VOICES.includes(voice) ? voice : 'Kore';
}

function sanitizeLanguage(lang: LanguageMode): LanguageMode {
  return ALLOWED_LANGS.includes(lang) ? lang : 'bilingual';
}

function sanitizeLessonId(id: string): string {
  const clean = id.trim().slice(0, 40);
  return ID_PATTERN.test(clean) ? clean : 'a0-w1-d1';
}

function isValidLessonIdValue(id: unknown): id is string {
  return typeof id === 'string' && id.length >= 1 && id.length <= 40 && ID_PATTERN.test(id);
}

/**
 * Cleans a list of completed lesson IDs: drops invalid entries (instead of
 * rewriting them to a default lesson), removes duplicates and caps the size.
 */
export function normalizeCompletedIds(ids: readonly unknown[]): string[] {
  const seen = new Set<string>();
  for (const raw of ids) {
    if (typeof raw !== 'string') continue;
    const id = raw.trim();
    if (isValidLessonIdValue(id)) seen.add(id);
    if (seen.size >= MAX_COMPLETED_LESSONS) break;
  }
  return Array.from(seen);
}

function clampCompletedCount(n: number): number {
  return Math.max(0, Math.min(MAX_COMPLETED_COUNT, Math.round(n)));
}

function progressSummaryRef(uid: string) {
  return doc(db, 'users', uid, 'progress', PROGRESS_SUMMARY_DOC);
}

/**
 * Reads every legacy per-lesson document (/users/{uid}/lessonProgress/*) in
 * pages, with no upper limit. Used only once per learner to migrate into the
 * single summary document.
 */
async function loadLegacyCompletedIds(uid: string, ownerQuery: boolean): Promise<string[]> {
  const PAGE = 500;
  const ids: string[] = [];
  let cursor: QueryDocumentSnapshot<DocumentData> | null = null;

  // Safety bound: 20 pages * 500 = 10,000 documents.
  // NOTE: Do NOT pair `where('userId', '==', uid)` with explicit `orderBy(documentId())`,
  // because Firestore requires a composite index for equality + __name__ ordering.
  for (let page = 0; page < 20; page += 1) {
    const constraints: QueryConstraint[] = [
      ...(ownerQuery ? [where('userId', '==', uid)] : [orderBy(documentId())]),
      ...(cursor ? [startAfter(cursor)] : []),
      limit(PAGE),
    ];
    const snap = await getDocs(query(collection(db, 'users', uid, 'lessonProgress'), ...constraints));
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d.completed === true && isValidLessonIdValue(d.lessonId)) ids.push(d.lessonId);
    });
    if (snap.size < PAGE) break;
    cursor = snap.docs[snap.docs.length - 1];
  }
  return normalizeCompletedIds(ids);
}

export interface CloudUserProgress {
  completedIds: string[];
  currentLessonId: string;
  languageMode: LanguageMode;
  preferredVoice: NaturalVoiceId;
  recommendedWeek: number | null;
  placementScore: number | null;
}

/**
 * Ensures the learner's /users/{uid} profile exists, then loads all completed
 * lessons from the single /users/{uid}/progress/summary document (1 read).
 *
 * Local (device) progress is MERGED with cloud progress — never overwritten:
 * any lesson completed on this device but missing in the cloud is uploaded.
 * Learners who still have only legacy per-lesson documents are migrated once.
 */
export async function syncOrCreateUserProgress(
  user: User,
  localFallback: {
    completedIds: string[];
    languageMode: LanguageMode;
    preferredVoice: NaturalVoiceId;
    currentLessonId: string;
    recommendedWeek?: number | null;
    placementScore?: number | null;
  }
): Promise<CloudUserProgress> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  const summaryRef = progressSummaryRef(uid);
  const localIds = normalizeCompletedIds(localFallback.completedIds);

  // Ensure the Firebase Auth ID token is ready before Firestore queries fire
  try {
    await user.getIdToken();
  } catch {
    // Proceed anyway; Firestore will attach cached token if available
  }

  let profileSnap;
  try {
    profileSnap = await getDoc(userRef);
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    const isTransient =
      msg.includes('offline') ||
      msg.includes('unavailable') ||
      msg.includes('network') ||
      msg.includes('deadline');
    if (isTransient) {
      await new Promise((r) => setTimeout(r, 600));
      try {
        profileSnap = await getDoc(userRef);
      } catch (retryError) {
        handleFirestoreError(retryError, OperationType.GET, userPath);
      }
    } else {
      handleFirestoreError(error, OperationType.GET, userPath);
    }
  }

  if (!profileSnap.exists()) {
    const initialLesson = sanitizeLessonId(localFallback.currentLessonId);
    const initialVoice = sanitizeVoice(localFallback.preferredVoice);
    const initialLang = sanitizeLanguage(localFallback.languageMode);
    const cleanEmail = user.email ? user.email.trim().slice(0, 254) : null;

    const safeWeek =
      typeof localFallback.recommendedWeek === 'number' &&
      localFallback.recommendedWeek >= 1 &&
      localFallback.recommendedWeek <= 596
        ? Math.round(localFallback.recommendedWeek)
        : null;
    const safeScore =
      typeof localFallback.placementScore === 'number' &&
      localFallback.placementScore >= 0 &&
      localFallback.placementScore <= 12
        ? Math.round(localFallback.placementScore)
        : null;

    const profilePayload = {
      userId: uid,
      displayName: sanitizeDisplayName(user.displayName),
      ...(cleanEmail ? { email: cleanEmail } : {}),
      preferredVoice: initialVoice,
      languageMode: initialLang,
      completedCount: clampCompletedCount(localIds.length),
      currentLessonId: initialLesson,
      ...(safeWeek !== null ? { recommendedWeek: safeWeek } : {}),
      ...(safeScore !== null ? { placementScore: safeScore } : {}),
      ...(localIds.length > 0
        ? {
            lastStudiedAt: serverTimestamp(),
            lastStudiedLessonId: sanitizeLessonId(localIds[localIds.length - 1]),
          }
        : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // Profile + full progress summary are created atomically in one batch.
    // If older deployed Firestore rules don't allow /progress/summary yet,
    // gracefully fall back to creating the core /users/{uid} profile doc.
    try {
      const batch = writeBatch(db);
      batch.set(userRef, profilePayload);
      batch.set(summaryRef, {
        userId: uid,
        completedIds: localIds,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch {
      try {
        await setDoc(userRef, profilePayload);
      } catch (fallbackError) {
        // Legacy rules compatibility: retry with core fields only (without optional email/placement fields)
        try {
          await setDoc(userRef, {
            userId: uid,
            displayName: sanitizeDisplayName(user.displayName),
            preferredVoice: initialVoice,
            languageMode: initialLang,
            completedCount: clampCompletedCount(localIds.length),
            currentLessonId: initialLesson,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          handleFirestoreError(fallbackError, OperationType.CREATE, userPath);
        }
      }
    }

    return {
      completedIds: localIds,
      currentLessonId: initialLesson,
      languageMode: initialLang,
      preferredVoice: initialVoice,
      recommendedWeek: safeWeek,
      placementScore: safeScore,
    };
  }

  const profileData = profileSnap.data();

  // Backfill verified email on existing learner profiles for Admin Dashboard visibility
  const cleanEmail = user.email ? user.email.trim().slice(0, 254) : null;
  if (cleanEmail && profileData.email !== cleanEmail) {
    try {
      await updateDoc(userRef, {
        email: cleanEmail,
        displayName: sanitizeDisplayName(user.displayName || profileData.displayName),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-blocking backfill; learner can still continue studying
    }
  }

  // 1 read: the whole completion list lives in a single summary document.
  let summarySnap: Awaited<ReturnType<typeof getDoc>> | null = null;
  let summaryReadable = true;
  try {
    summarySnap = await getDoc(summaryRef);
  } catch {
    summaryReadable = false;
  }

  let cloudIds: string[] = [];
  if (summarySnap && summarySnap.exists()) {
    const raw = (summarySnap.data() as Record<string, unknown>).completedIds;
    cloudIds = normalizeCompletedIds(Array.isArray(raw) ? raw : []);
  } else {
    // One-time migration from legacy per-lesson documents (non-fatal if empty/unindexed).
    try {
      cloudIds = await loadLegacyCompletedIds(uid, true);
    } catch {
      cloudIds = [];
    }
  }

  const cloudSet = new Set(cloudIds);
  const localOnly = localIds.filter((id) => !cloudSet.has(id));
  const merged = normalizeCompletedIds([...cloudIds, ...localOnly]);
  const storedCount =
    typeof profileData.completedCount === 'number' ? profileData.completedCount : -1;
  const mergedCount = clampCompletedCount(merged.length);

  if (summaryReadable && (!summarySnap?.exists() || localOnly.length > 0 || storedCount !== mergedCount)) {
    try {
      const batch = writeBatch(db);
      if (!summarySnap?.exists()) {
        batch.set(summaryRef, {
          userId: uid,
          completedIds: merged,
          updatedAt: serverTimestamp(),
        });
      } else if (localOnly.length > 0) {
        // arrayUnion keeps lessons completed concurrently on other devices.
        batch.update(summaryRef, {
          completedIds: arrayUnion(...localOnly),
          updatedAt: serverTimestamp(),
        });
      }
      if (storedCount !== mergedCount) {
        batch.update(userRef, {
          completedCount: mergedCount,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch {
      // If summary write failed due to legacy rules, still attempt updating profile count
      if (storedCount !== mergedCount) {
        try {
          await updateDoc(userRef, {
            completedCount: mergedCount,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-blocking: localStorage keeps progress safely on device
        }
      }
    }
  }

  // Backfill local placement result if the cloud profile doesn't have one yet
  let resolvedRecommendedWeek: number | null =
    typeof profileData.recommendedWeek === 'number' ? profileData.recommendedWeek : null;
  let resolvedPlacementScore: number | null =
    typeof profileData.placementScore === 'number' ? profileData.placementScore : null;
  if (
    resolvedRecommendedWeek === null &&
    typeof localFallback.recommendedWeek === 'number' &&
    localFallback.recommendedWeek >= 1 &&
    localFallback.recommendedWeek <= 596 &&
    typeof localFallback.placementScore === 'number' &&
    localFallback.placementScore >= 0 &&
    localFallback.placementScore <= 12
  ) {
    resolvedRecommendedWeek = Math.round(localFallback.recommendedWeek);
    resolvedPlacementScore = Math.round(localFallback.placementScore);
    try {
      await updateDoc(userRef, {
        recommendedWeek: resolvedRecommendedWeek,
        placementScore: resolvedPlacementScore,
        currentLessonId: sanitizeLessonId(
          typeof profileData.currentLessonId === 'string'
            ? profileData.currentLessonId
            : localFallback.currentLessonId
        ),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-blocking
    }
  }

  return {
    completedIds: merged,
    currentLessonId:
      typeof profileData.currentLessonId === 'string'
        ? profileData.currentLessonId
        : 'a0-w1-d1',
    languageMode: ALLOWED_LANGS.includes(profileData.languageMode)
      ? profileData.languageMode
      : localFallback.languageMode,
    preferredVoice: ALLOWED_VOICES.includes(profileData.preferredVoice)
      ? profileData.preferredVoice
      : localFallback.preferredVoice,
    recommendedWeek: resolvedRecommendedWeek,
    placementScore: resolvedPlacementScore,
  };
}

/**
 * Persists the learner's currently opened lesson ID to /users/{uid} so
 * switching between laptop and phone lands on the exact same lesson.
 */
export async function saveCurrentLessonCloud(uid: string, lessonId: string): Promise<void> {
  if (!isValidLessonIdValue(lessonId)) return;
  try {
    await updateDoc(doc(db, 'users', uid), {
      currentLessonId: sanitizeLessonId(lessonId),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Could not sync currentLessonId:', err);
  }
}

const lastStudySyncStamp = new Map<string, number>();
const STUDY_ACTIVITY_THROTTLE_MS = 2 * 60 * 1000; // Max 1 write per 2 min per (uid, lessonId)

/**
 * Records the learner's latest actual study/practice activity timestamp and lesson ID
 * on /users/{uid} (throttled client-side to keep Firestore write usage minimal).
 */
export async function recordLastStudyActivityCloud(
  uid: string,
  lessonId: string
): Promise<void> {
  const safeLessonId = sanitizeLessonId(lessonId);
  const key = `${uid}:${safeLessonId}`;
  const now = Date.now();
  const prev = lastStudySyncStamp.get(key) ?? 0;
  if (now - prev < STUDY_ACTIVITY_THROTTLE_MS) return;
  lastStudySyncStamp.set(key, now);

  try {
    await updateDoc(doc(db, 'users', uid), {
      lastStudiedAt: serverTimestamp(),
      lastStudiedLessonId: safeLessonId,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    // Non-blocking: never interrupt study flow if rules or network briefly reject
    console.warn('Could not record lastStudiedAt:', err);
  }
}

/**
 * Persists a single lesson completion toggle (atomic arrayUnion / arrayRemove on
 * the summary document) together with the learner profile summary.
 * Cost: 2 writes, 0 reads.
 */
export async function saveLessonCompletionCloud(params: {
  uid: string;
  lessonId: string;
  completed: boolean;
  totalCompletedCount: number;
  nextLessonId: string;
}): Promise<void> {
  const uid = params.uid;
  if (!isValidLessonIdValue(params.lessonId)) return;
  const lessonId = params.lessonId;
  const nextLessonId = sanitizeLessonId(params.nextLessonId);
  const summaryPath = `users/${uid}/progress/${PROGRESS_SUMMARY_DOC}`;

  const profileUpdate: Record<string, unknown> = {
    completedCount: clampCompletedCount(params.totalCompletedCount),
    currentLessonId: nextLessonId,
    updatedAt: serverTimestamp(),
  };
  if (params.completed) {
    profileUpdate.lastStudiedAt = serverTimestamp();
    profileUpdate.lastStudiedLessonId = lessonId;
    lastStudySyncStamp.set(`${uid}:${lessonId}`, Date.now());
  }

  try {
    const batch = writeBatch(db);
    batch.set(
      progressSummaryRef(uid),
      {
        userId: uid,
        completedIds: params.completed ? arrayUnion(lessonId) : arrayRemove(lessonId),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    batch.update(doc(db, 'users', uid), profileUpdate);
    await batch.commit();
  } catch (error) {
    // Fallback if older deployed rules don't include /progress/summary or lastStudiedAt yet
    try {
      await updateDoc(doc(db, 'users', uid), {
        completedCount: clampCompletedCount(params.totalCompletedCount),
        currentLessonId: nextLessonId,
        updatedAt: serverTimestamp(),
      });
    } catch {
      handleFirestoreError(error, OperationType.WRITE, summaryPath);
    }
  }
}

/**
 * Updates learner language / voice preference on /users/{uid}.
 */
export async function saveUserPreferencesCloud(params: {
  uid: string;
  languageMode: LanguageMode;
  preferredVoice: NaturalVoiceId;
}): Promise<void> {
  const userPath = `users/${params.uid}`;
  try {
    await updateDoc(doc(db, 'users', params.uid), {
      languageMode: sanitizeLanguage(params.languageMode),
      preferredVoice: sanitizeVoice(params.preferredVoice),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

/**
 * Saves learner's free placement test recommendation on /users/{uid}.
 */
export async function savePlacementResultCloud(params: {
  uid: string;
  recommendedWeek: number;
  placementScore: number;
  currentLessonId: string;
}): Promise<void> {
  const userPath = `users/${params.uid}`;
  const safeLessonId = sanitizeLessonId(params.currentLessonId);
  try {
    await updateDoc(doc(db, 'users', params.uid), {
      recommendedWeek: Math.max(1, Math.min(596, Math.round(params.recommendedWeek))),
      placementScore: Math.max(0, Math.min(12, Math.round(params.placementScore))),
      currentLessonId: safeLessonId,
      lastStudiedAt: serverTimestamp(),
      lastStudiedLessonId: safeLessonId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      await updateDoc(doc(db, 'users', params.uid), {
        recommendedWeek: Math.max(1, Math.min(596, Math.round(params.recommendedWeek))),
        placementScore: Math.max(0, Math.min(12, Math.round(params.placementScore))),
        currentLessonId: safeLessonId,
        updatedAt: serverTimestamp(),
      });
    } catch {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }
}

export interface AdminLearnerSummary {
  userId: string;
  displayName: string;
  email: string | null;
  completedCount: number;
  currentLessonId: string;
  recommendedWeek: number | null;
  placementScore: number | null;
  languageMode: LanguageMode;
  preferredVoice: NaturalVoiceId;
  lastStudiedAt: Date | null;
  lastStudiedLessonId: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface AdminLessonProgressItem {
  lessonId: string;
  completed: boolean;
  updatedAt: Date | null;
}

function toSafeDate(value: unknown): Date | null {
  if (!value || typeof value !== 'object') return null;
  if ('toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function toAdminLearner(docSnap: QueryDocumentSnapshot<DocumentData>): AdminLearnerSummary {
  const d = docSnap.data();
  return {
    userId: typeof d.userId === 'string' ? d.userId : docSnap.id,
    displayName: typeof d.displayName === 'string' ? d.displayName : 'Học viên',
    email: typeof d.email === 'string' ? d.email : null,
    completedCount: typeof d.completedCount === 'number' ? d.completedCount : 0,
    currentLessonId: typeof d.currentLessonId === 'string' ? d.currentLessonId : 'a0-w1-d1',
    recommendedWeek: typeof d.recommendedWeek === 'number' ? d.recommendedWeek : null,
    placementScore: typeof d.placementScore === 'number' ? d.placementScore : null,
    languageMode: ALLOWED_LANGS.includes(d.languageMode) ? d.languageMode : 'bilingual',
    preferredVoice: ALLOWED_VOICES.includes(d.preferredVoice) ? d.preferredVoice : 'Kore',
    lastStudiedAt: toSafeDate(d.lastStudiedAt),
    lastStudiedLessonId:
      typeof d.lastStudiedLessonId === 'string' && isValidLessonIdValue(d.lastStudiedLessonId)
        ? d.lastStudiedLessonId
        : null,
    createdAt: toSafeDate(d.createdAt),
    updatedAt: toSafeDate(d.updatedAt),
  };
}

/** Opaque cursor for admin pagination (last document of the previous page). */
export type AdminLearnerCursor = QueryDocumentSnapshot<DocumentData>;

export interface AdminLearnerPage {
  learners: AdminLearnerSummary[];
  nextCursor: AdminLearnerCursor | null;
  hasMore: boolean;
}

/**
 * Admin-only paginated query over /users, sorted on the server by most recent
 * activity (updatedAt desc). Pass the previous page's nextCursor to load more.
 */
export async function fetchLearnersPageAdmin(params: {
  pageSize?: number;
  cursor?: AdminLearnerCursor | null;
} = {}): Promise<AdminLearnerPage> {
  const pageSize = Math.max(1, Math.min(200, params.pageSize ?? 50));
  let snapshot;
  try {
    const q = query(
      collection(db, 'users'),
      orderBy('updatedAt', 'desc'),
      ...(params.cursor ? [startAfter(params.cursor)] : []),
      // Fetch one extra document to know whether another page exists.
      limit(pageSize + 1)
    );
    snapshot = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  const docs = snapshot.docs.slice(0, pageSize);
  return {
    learners: docs.map(toAdminLearner),
    nextCursor: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore: snapshot.docs.length > pageSize,
  };
}

export interface AdminLearnerStats {
  totalLearners: number;
  startedLearners: number;
  weekOnePlusLearners: number;
  avgCompleted: number;
}

/**
 * Admin-only server-side aggregates over ALL learners (not just loaded pages).
 * Aggregation queries cost ~1 read per 1,000 index entries.
 */
export async function fetchLearnerStatsAdmin(): Promise<AdminLearnerStats> {
  const users = collection(db, 'users');
  try {
    const [all, started, weekOne] = await Promise.all([
      getAggregateFromServer(users, {
        total: count(),
        avgCompleted: average('completedCount'),
      }),
      getAggregateFromServer(query(users, where('completedCount', '>=', 1)), { total: count() }),
      getAggregateFromServer(query(users, where('completedCount', '>=', 7)), { total: count() }),
    ]);
    return {
      totalLearners: all.data().total,
      startedLearners: started.data().total,
      weekOnePlusLearners: weekOne.data().total,
      avgCompleted: all.data().avgCompleted ?? 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

/**
 * Admin-only on-demand read of a learner's completed lessons.
 * Reads the single summary document (1 read); falls back to legacy
 * per-lesson documents for learners who have not signed in since migration.
 */
export async function fetchLearnerLessonProgressAdmin(
  userId: string
): Promise<AdminLessonProgressItem[]> {
  const summaryPath = `users/${userId}/progress/${PROGRESS_SUMMARY_DOC}`;
  try {
    const summarySnap = await getDoc(progressSummaryRef(userId));
    if (summarySnap.exists()) {
      const data = summarySnap.data();
      const updatedAt = toSafeDate(data.updatedAt);
      const ids = normalizeCompletedIds(Array.isArray(data.completedIds) ? data.completedIds : []);
      return ids.map((lessonId) => ({ lessonId, completed: true, updatedAt }));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, summaryPath);
  }

  try {
    const legacyIds = await loadLegacyCompletedIds(userId, false);
    return legacyIds.map((lessonId) => ({ lessonId, completed: true, updatedAt: null }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/lessonProgress`);
  }
}

export interface LearnerRecordingItem {
  lessonId: string;
  day: string;
  path: string;
  durationSec: number;
  updatedAtMs: number;
}

/** Calendar day in Vietnam time (UTC+7), e.g. "2026-12-07". */
export function vnTodayKey(): string {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      if (comma === -1) reject(new Error('Invalid audio data.'));
      else resolve(result.slice(comma + 1));
    };
    reader.onerror = () => reject(new Error('Unable to read audio data.'));
    reader.readAsDataURL(blob);
  });
}

function sniffAudioMimeType(bytes: Uint8Array, fallback: string): string {
  // MP4 / M4A container: bytes 4..7 === 'ftyp'
  if (
    bytes.length >= 8 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return 'audio/mp4';
  }
  // WebM / Matroska EBML header: 0x1A 0x45 0xDF 0xA3
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return 'audio/webm';
  }
  // Ogg container: 'OggS'
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x4f &&
    bytes[1] === 0x67 &&
    bytes[2] === 0x67 &&
    bytes[3] === 0x53
  ) {
    return 'audio/ogg';
  }
  // WAV container: 'RIFF'
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46
  ) {
    return 'audio/wav';
  }
  return fallback || 'audio/mp4';
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: sniffAudioMimeType(bytes, mimeType) });
}

/**
 * Uploads the learner's latest recording for today's date (`YYYY-MM-DD`) and
 * lesson directly into Firestore (`/users/{uid}/recordings/{lessonId}__{day}`),
 * so it works 100% free on Spark and Netlify Free without any server disk.
 * Re-recording on the same day overwrites that day's document; recording on a
 * different day creates a separate document so previous days remain intact.
 */
export async function uploadDailyLessonRecording(params: {
  uid: string;
  lessonId: string;
  blob: Blob;
  durationSec: number;
}): Promise<LearnerRecordingItem> {
  const lessonId = sanitizeLessonId(params.lessonId);
  const day = vnTodayKey();
  const recId = `${lessonId}__${day}`;
  const audioBase64 = await blobToBase64(params.blob);

  if (audioBase64.length > 700000) {
    throw new Error('Recording is too long for cloud sync.');
  }

  const safeDuration = Math.max(1, Math.min(180, Math.round(params.durationSec)));
  const mimeType = (params.blob.type || 'audio/webm').slice(0, 60);
  const cloudPath = `firestore:${params.uid}/${recId}`;

  const item: LearnerRecordingItem = {
    lessonId,
    day,
    path: cloudPath,
    durationSec: safeDuration,
    updatedAtMs: Date.now(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'users', params.uid, 'recordings', recId), {
    userId: params.uid,
    lessonId,
    day,
    mimeType,
    audioBase64,
    durationSec: safeDuration,
    updatedAt: serverTimestamp(),
  });
  batch.set(
    doc(db, 'users', params.uid, 'progress', 'recordings'),
    {
      userId: params.uid,
      items: {
        [recId]: item,
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  batch.update(doc(db, 'users', params.uid), {
    lastStudiedAt: serverTimestamp(),
    lastStudiedLessonId: lessonId,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    lastStudySyncStamp.set(`${params.uid}:${lessonId}`, Date.now());
  } catch {
    // Fallback if older deployed rules don't include lastStudiedAt yet
    const fallbackBatch = writeBatch(db);
    fallbackBatch.set(doc(db, 'users', params.uid, 'recordings', recId), {
      userId: params.uid,
      lessonId,
      day,
      mimeType,
      audioBase64,
      durationSec: safeDuration,
      updatedAt: serverTimestamp(),
    });
    fallbackBatch.set(
      doc(db, 'users', params.uid, 'progress', 'recordings'),
      {
        userId: params.uid,
        items: {
          [recId]: item,
        },
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await fallbackBatch.commit();
  }

  return item;
}

/**
 * Admin-only on-demand read of a learner's daily voice recordings index (1 read).
 */
export async function fetchLearnerRecordingsAdmin(
  userId: string
): Promise<LearnerRecordingItem[]> {
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'progress', 'recordings'));
    if (!snap.exists()) return [];
    const raw = snap.data().items;
    if (!raw || typeof raw !== 'object') return [];
    const list: LearnerRecordingItem[] = [];
    for (const val of Object.values(raw as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const v = val as Partial<LearnerRecordingItem>;
      if (typeof v.lessonId === 'string' && typeof v.day === 'string' && typeof v.path === 'string') {
        list.push({
          lessonId: v.lessonId,
          day: v.day,
          path: v.path,
          durationSec: typeof v.durationSec === 'number' ? v.durationSec : 0,
          updatedAtMs: typeof v.updatedAtMs === 'number' ? v.updatedAtMs : 0,
        });
      }
    }
    list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    return list;
  } catch {
    return [];
  }
}

/** Resolves a playable Blob URL for a stored recording (Firestore or legacy server path). */
export async function getRecordingDownloadUrl(recordingPath: string): Promise<string> {
  if (recordingPath.startsWith('firestore:')) {
    const rest = recordingPath.slice('firestore:'.length);
    const [uid, recId] = rest.split('/');
    if (!uid || !recId) throw new Error('Invalid recording reference.');
    const snap = await getDoc(doc(db, 'users', uid, 'recordings', recId));
    if (!snap.exists()) throw new Error('Recording not found.');
    const d = snap.data();
    if (typeof d.audioBase64 !== 'string') throw new Error('Invalid audio data.');
    const blob = base64ToBlob(d.audioBase64, typeof d.mimeType === 'string' ? d.mimeType : 'audio/webm');
    return URL.createObjectURL(blob);
  }

  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('Sign in required.');
  const token = await currentUser.getIdToken();
  const cleanPath = recordingPath.replace(/^\/+/, '');
  const res = await fetch(`/api/recordings/${cleanPath}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error(`Unable to load recording (${res.status}).`);
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

/**
 * Admin-only: sets the starting week (recommendedWeek + currentLessonId) for a learner.
 */
export async function setLearnerStartWeekAdmin(params: {
  uid: string;
  weekNumber: number;
  startLessonId: string;
}): Promise<void> {
  const safeWeek = Math.max(1, Math.min(596, Math.round(params.weekNumber)));
  const safeLessonId = sanitizeLessonId(params.startLessonId);
  try {
    await updateDoc(doc(db, 'users', params.uid), {
      recommendedWeek: safeWeek,
      currentLessonId: safeLessonId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${params.uid}`);
  }
}

export type ErrorBankCategory = 'pronunciation' | 'grammar' | 'vocabulary' | 'fluency';

export interface ErrorBankEntry {
  id: string;
  lessonId: string;
  day: string;
  category: ErrorBankCategory;
  learnerMistake: string;
  correctedEn: string;
  explanationVi: string;
  explanationEn: string;
  createdAtMs: number;
}

const VALID_ERROR_CATEGORIES: ErrorBankCategory[] = [
  'pronunciation',
  'grammar',
  'vocabulary',
  'fluency',
];

/**
 * Reads a learner's accumulated Error Bank (1 read from /users/{uid}/progress/errorBank).
 */
export async function fetchLearnerErrorBank(userId: string): Promise<ErrorBankEntry[]> {
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'progress', 'errorBank'));
    if (!snap.exists()) return [];
    const raw = snap.data().entries;
    if (!Array.isArray(raw)) return [];
    const items: ErrorBankEntry[] = [];
    for (const entry of raw) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Partial<ErrorBankEntry>;
      if (typeof e.id !== 'string' || typeof e.lessonId !== 'string') continue;
      items.push({
        id: e.id,
        lessonId: e.lessonId,
        day: typeof e.day === 'string' ? e.day : '',
        category:
          e.category && VALID_ERROR_CATEGORIES.includes(e.category) ? e.category : 'pronunciation',
        learnerMistake: typeof e.learnerMistake === 'string' ? e.learnerMistake : '',
        correctedEn: typeof e.correctedEn === 'string' ? e.correctedEn : '',
        explanationVi: typeof e.explanationVi === 'string' ? e.explanationVi : '',
        explanationEn: typeof e.explanationEn === 'string' ? e.explanationEn : '',
        createdAtMs: typeof e.createdAtMs === 'number' ? e.createdAtMs : 0,
      });
    }
    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items;
  } catch {
    return [];
  }
}

/**
 * Admin-only: saves the full updated Error Bank array for a learner (1 write).
 */
export async function saveLearnerErrorBankAdmin(
  userId: string,
  entries: ErrorBankEntry[]
): Promise<void> {
  const capped = entries.slice(0, 500);
  try {
    await setDoc(doc(db, 'users', userId, 'progress', 'errorBank'), {
      userId,
      entries: capped,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/progress/errorBank`);
  }
}

/**
 * Admin-only: calls Gemini AI on the backend to polish mistake, correction & explanation.
 */
export async function tuneFeedbackWithAi(params: {
  draftNote: string;
  learnerMistake: string;
  lessonTitle: string;
  category: ErrorBankCategory;
}): Promise<{
  category: ErrorBankCategory;
  learnerMistake: string;
  correctedEn: string;
  explanationVi: string;
  explanationEn: string;
}> {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('Sign in required.');
  const token = await currentUser.getIdToken();

  const res = await fetch('/api/admin/tune-feedback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  });

  const data = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'AI tuning failed.');
  }

  return {
    category:
      typeof data.category === 'string' &&
      VALID_ERROR_CATEGORIES.includes(data.category as ErrorBankCategory)
        ? (data.category as ErrorBankCategory)
        : params.category,
    learnerMistake: typeof data.learnerMistake === 'string' ? data.learnerMistake : '',
    correctedEn: typeof data.correctedEn === 'string' ? data.correctedEn : '',
    explanationVi: typeof data.explanationVi === 'string' ? data.explanationVi : '',
    explanationEn: typeof data.explanationEn === 'string' ? data.explanationEn : '',
  };
}

export interface CloudLearningState {
  studyDays: string[];
  savedWords: SavedVocabWord[];
  badges: EarnedBadge[];
}

/** Reads learner's synced streak, saved vocab notebook, and earned badges (1 read). */
export async function fetchLearningStateCloud(userId: string): Promise<CloudLearningState> {
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'progress', 'learningState'));
    if (!snap.exists()) {
      return { studyDays: [], savedWords: [], badges: [] };
    }
    const d = snap.data();
    return {
      studyDays: Array.isArray(d.studyDays)
        ? d.studyDays.filter((x): x is string => typeof x === 'string').slice(-1500)
        : [],
      savedWords: Array.isArray(d.savedWords) ? (d.savedWords as SavedVocabWord[]).slice(0, 1000) : [],
      badges: Array.isArray(d.badges) ? (d.badges as EarnedBadge[]).slice(0, 50) : [],
    };
  } catch {
    return { studyDays: [], savedWords: [], badges: [] };
  }
}

function sanitizeSavedWordsForFirestore(words: SavedVocabWord[]): SavedVocabWord[] {
  return words.slice(0, 1000).map((w) => {
    const clean: SavedVocabWord = {
      id: String(w.id || '').slice(0, 120),
      word: String(w.word || '').slice(0, 120),
      ipa: String(w.ipa || '').slice(0, 120),
      meaningVi: String(w.meaningVi || '').slice(0, 300),
      exampleEn: String(w.exampleEn || '').slice(0, 500),
      lessonId: String(w.lessonId || 'a0-w1-d1').slice(0, 40),
      weekNumber:
        typeof w.weekNumber === 'number' && Number.isFinite(w.weekNumber) ? w.weekNumber : 1,
      addedAt:
        typeof w.addedAt === 'number' && Number.isFinite(w.addedAt) ? w.addedAt : Date.now(),
      intervalDays:
        typeof w.intervalDays === 'number' && Number.isFinite(w.intervalDays)
          ? w.intervalDays
          : 0,
      nextReviewAt:
        typeof w.nextReviewAt === 'number' && Number.isFinite(w.nextReviewAt)
          ? w.nextReviewAt
          : Date.now(),
      reviewCount:
        typeof w.reviewCount === 'number' && Number.isFinite(w.reviewCount) ? w.reviewCount : 0,
      mastered: Boolean(w.mastered),
    };
    if (typeof w.exampleVi === 'string' && w.exampleVi.trim().length > 0) {
      clean.exampleVi = w.exampleVi.slice(0, 500);
    }
    return clean;
  });
}

function sanitizeBadgesForFirestore(badges: EarnedBadge[]): EarnedBadge[] {
  return badges.slice(0, 50).map((b) => ({
    id: String(b.id || '').slice(0, 80),
    code: String(b.code || '').slice(0, 40),
    titleVi: String(b.titleVi || '').slice(0, 200),
    titleEn: String(b.titleEn || '').slice(0, 200),
    weekNumber:
      typeof b.weekNumber === 'number' && Number.isFinite(b.weekNumber) ? b.weekNumber : 1,
    bestScore:
      typeof b.bestScore === 'number' && Number.isFinite(b.bestScore) ? b.bestScore : 0,
    total: typeof b.total === 'number' && Number.isFinite(b.total) ? b.total : 0,
    earnedAt:
      typeof b.earnedAt === 'number' && Number.isFinite(b.earnedAt) ? b.earnedAt : Date.now(),
  }));
}

/** Persists learner's streak, saved vocab notebook, and badges in 1 document (1 write). */
export async function saveLearningStateCloud(
  userId: string,
  state: CloudLearningState
): Promise<boolean> {
  try {
    await setDoc(doc(db, 'users', userId, 'progress', 'learningState'), {
      userId,
      studyDays: state.studyDays.filter((x) => typeof x === 'string').slice(-1500),
      savedWords: sanitizeSavedWordsForFirestore(state.savedWords),
      badges: sanitizeBadgesForFirestore(state.badges),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.error('Failed to sync learningState to Firestore:', err);
    return false;
  }
}

export interface LiveCloudSyncHandlers {
  onProfile?: (profile: {
    currentLessonId?: string;
    languageMode?: LanguageMode;
    preferredVoice?: NaturalVoiceId;
    recommendedWeek?: number | null;
    placementScore?: number | null;
  }) => void;
  onCompletedIds?: (completedIds: string[]) => void;
  onLearningState?: (state: CloudLearningState) => void;
  onErrorBank?: (entries: ErrorBankEntry[]) => void;
}

/**
 * Subscribes to real-time Firestore updates across devices (desktop <-> phone)
 * for profile/roadmap position, completed lessons, wordbook/SRS/streak, and Error Bank.
 */
export function subscribeToUserCloudSync(
  userId: string,
  handlers: LiveCloudSyncHandlers
): () => void {
  const unsubs: Array<() => void> = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'users', userId),
      (snap) => {
        if (!snap.exists() || snap.metadata.hasPendingWrites) return;
        const d = snap.data();
        handlers.onProfile?.({
          currentLessonId:
            typeof d.currentLessonId === 'string' ? d.currentLessonId : undefined,
          languageMode: ALLOWED_LANGS.includes(d.languageMode) ? d.languageMode : undefined,
          preferredVoice: ALLOWED_VOICES.includes(d.preferredVoice)
            ? d.preferredVoice
            : undefined,
          recommendedWeek:
            typeof d.recommendedWeek === 'number' ? d.recommendedWeek : null,
          placementScore: typeof d.placementScore === 'number' ? d.placementScore : null,
        });
      },
      (err) => {
        console.warn('Profile live sync listener error:', err.message);
      }
    )
  );

  unsubs.push(
    onSnapshot(
      progressSummaryRef(userId),
      (snap) => {
        if (!snap.exists() || snap.metadata.hasPendingWrites) return;
        const raw = (snap.data() as Record<string, unknown>).completedIds;
        handlers.onCompletedIds?.(normalizeCompletedIds(Array.isArray(raw) ? raw : []));
      },
      (err) => {
        console.warn('Progress summary live sync listener error:', err.message);
      }
    )
  );

  unsubs.push(
    onSnapshot(
      doc(db, 'users', userId, 'progress', 'learningState'),
      (snap) => {
        if (!snap.exists() || snap.metadata.hasPendingWrites) return;
        const d = snap.data();
        handlers.onLearningState?.({
          studyDays: Array.isArray(d.studyDays)
            ? d.studyDays.filter((x): x is string => typeof x === 'string').slice(-1500)
            : [],
          savedWords: Array.isArray(d.savedWords)
            ? (d.savedWords as SavedVocabWord[]).slice(0, 1000)
            : [],
          badges: Array.isArray(d.badges) ? (d.badges as EarnedBadge[]).slice(0, 50) : [],
        });
      },
      (err) => {
        console.warn('Learning state live sync listener error:', err.message);
      }
    )
  );

  unsubs.push(
    onSnapshot(
      doc(db, 'users', userId, 'progress', 'errorBank'),
      (snap) => {
        if (!snap.exists() || snap.metadata.hasPendingWrites) return;
        const raw = snap.data().entries;
        if (Array.isArray(raw)) {
          handlers.onErrorBank?.(raw as ErrorBankEntry[]);
        }
      },
      (err) => {
        console.warn('Error bank live sync listener error:', err.message);
      }
    )
  );

  return () => {
    for (const unsub of unsubs) {
      try {
        unsub();
      } catch {
        // ignore unsubscribe errors
      }
    }
  };
}

export type CoachingRequestStatus = 'pending' | 'contacted' | 'scheduled' | 'archived';

export interface CoachingRequestRecord {
  id: string;
  userId: string;
  learnerName: string;
  contact: string;
  schedule: string;
  trickySounds: string;
  completedCount: number;
  languageMode: LanguageMode;
  status: CoachingRequestStatus;
  adminNote: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  source?: 'firestore' | 'server';
}

const VALID_COACHING_STATUSES: CoachingRequestStatus[] = [
  'pending',
  'contacted',
  'scheduled',
  'archived',
];

/**
 * Saves a verified learner's 1-on-1 coaching request into /coachingRequests/{requestId}
 * so Admin sees it immediately in the Admin Dashboard inbox.
 */
export async function submitCoachingRequestCloud(params: {
  uid: string;
  learnerName: string;
  contact: string;
  schedule: string;
  trickySounds: string;
  completedCount: number;
  languageMode: LanguageMode;
}): Promise<string> {
  const safeName = params.learnerName.trim().slice(0, 100) || 'Learner';
  const safeContact = params.contact.trim().slice(0, 160);
  const safeSchedule = params.schedule.trim().slice(0, 100) || 'Linh hoạt (Admin gợi ý giờ)';
  const safeNotes = params.trickySounds.trim().slice(0, 500);
  const safeCount = clampCompletedCount(params.completedCount);
  const safeLang = sanitizeLanguage(params.languageMode);

  const randomPart = Math.random().toString(36).slice(2, 10);
  const requestId = `req_${Date.now()}_${randomPart}`;
  const reqPath = `coachingRequests/${requestId}`;

  try {
    await setDoc(doc(db, 'coachingRequests', requestId), {
      userId: params.uid,
      learnerName: safeName,
      contact: safeContact,
      schedule: safeSchedule,
      trickySounds: safeNotes,
      completedCount: safeCount,
      languageMode: safeLang,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, reqPath);
  }
}

/**
 * Frictionless direct 1-on-1 booking submission (works without Google Sign-In
 * and as an automatic resilient fallback if Firestore rules haven't been published yet).
 */
export async function submitCoachingRequestDirect(params: {
  uid?: string | null;
  learnerName: string;
  contact: string;
  schedule: string;
  trickySounds: string;
  completedCount: number;
  languageMode: LanguageMode;
}): Promise<string> {
  const res = await fetch('/api/coaching-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uid: params.uid || 'guest',
      learnerName: params.learnerName.trim().slice(0, 100),
      contact: params.contact.trim().slice(0, 160),
      schedule: params.schedule.trim().slice(0, 100),
      trickySounds: params.trickySounds.trim().slice(0, 500),
      completedCount: clampCompletedCount(params.completedCount),
      languageMode: sanitizeLanguage(params.languageMode),
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not submit request.');
  }
  return data.id || `srv_${Date.now()}`;
}

/**
 * Admin-only: fetches the latest 1-on-1 coaching booking requests from both Firestore
 * and the direct server inbox, merged newest-first.
 */
export async function fetchCoachingRequestsAdmin(maxRows = 100): Promise<CoachingRequestRecord[]> {
  const safeLimit = Math.max(1, Math.min(200, Math.round(maxRows)));
  const merged: CoachingRequestRecord[] = [];

  // 1. Firestore bookings (signed-in learners)
  try {
    const q = query(
      collection(db, 'coachingRequests'),
      orderBy('createdAt', 'desc'),
      limit(safeLimit)
    );
    const snap = await getDocs(q);
    for (const docSnap of snap.docs) {
      const d = docSnap.data();
      const rawStatus = typeof d.status === 'string' ? d.status : 'pending';
      merged.push({
        id: docSnap.id,
        userId: typeof d.userId === 'string' ? d.userId : '',
        learnerName: typeof d.learnerName === 'string' ? d.learnerName : 'Học viên',
        contact: typeof d.contact === 'string' ? d.contact : '',
        schedule: typeof d.schedule === 'string' ? d.schedule : '',
        trickySounds: typeof d.trickySounds === 'string' ? d.trickySounds : '',
        completedCount: typeof d.completedCount === 'number' ? d.completedCount : 0,
        languageMode: ALLOWED_LANGS.includes(d.languageMode) ? d.languageMode : 'bilingual',
        status: VALID_COACHING_STATUSES.includes(rawStatus as CoachingRequestStatus)
          ? (rawStatus as CoachingRequestStatus)
          : 'pending',
        adminNote: typeof d.adminNote === 'string' ? d.adminNote : '',
        createdAt: toSafeDate(d.createdAt),
        updatedAt: toSafeDate(d.updatedAt),
        source: 'firestore',
      });
    }
  } catch {
    // Firestore rules for /coachingRequests may not be published yet; server inbox still loads below
  }

  // 2. Direct server inbox bookings (guest + fallback submissions)
  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/admin/coaching-requests', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          items?: Array<{
            id: string;
            userId?: string;
            learnerName?: string;
            contact?: string;
            schedule?: string;
            trickySounds?: string;
            completedCount?: number;
            languageMode?: LanguageMode;
            status?: string;
            adminNote?: string;
            createdAtMs?: number;
            updatedAtMs?: number;
          }>;
        };
        for (const item of data.items || []) {
          const rawStatus = typeof item.status === 'string' ? item.status : 'pending';
          merged.push({
            id: item.id,
            userId: item.userId || 'guest',
            learnerName: item.learnerName || 'Học viên',
            contact: item.contact || '',
            schedule: item.schedule || '',
            trickySounds: item.trickySounds || '',
            completedCount: typeof item.completedCount === 'number' ? item.completedCount : 0,
            languageMode:
              item.languageMode && ALLOWED_LANGS.includes(item.languageMode)
                ? item.languageMode
                : 'bilingual',
            status: VALID_COACHING_STATUSES.includes(rawStatus as CoachingRequestStatus)
              ? (rawStatus as CoachingRequestStatus)
              : 'pending',
            adminNote: item.adminNote || '',
            createdAt: typeof item.createdAtMs === 'number' ? new Date(item.createdAtMs) : null,
            updatedAt: typeof item.updatedAtMs === 'number' ? new Date(item.updatedAtMs) : null,
            source: 'server',
          });
        }
      }
    }
  } catch {
    // Non-blocking
  }

  merged.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  return merged.slice(0, safeLimit);
}

/**
 * Admin-only: updates a 1-on-1 coaching request status and optional internal note.
 */
export async function updateCoachingRequestStatusAdmin(params: {
  requestId: string;
  status: CoachingRequestStatus;
  adminNote?: string;
}): Promise<void> {
  const safeStatus = VALID_COACHING_STATUSES.includes(params.status) ? params.status : 'pending';
  const safeNote = (params.adminNote ?? '').trim().slice(0, 500);

  if (params.requestId.startsWith('srv_')) {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Sign in required.');
    const token = await currentUser.getIdToken();
    const res = await fetch(
      `/api/admin/coaching-requests/${encodeURIComponent(params.requestId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: safeStatus, adminNote: safeNote }),
      }
    );
    if (!res.ok) {
      throw new Error('Could not update coaching request status.');
    }
    return;
  }

  const reqPath = `coachingRequests/${params.requestId}`;
  try {
    await updateDoc(doc(db, 'coachingRequests', params.requestId), {
      status: safeStatus,
      adminNote: safeNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, reqPath);
  }
}

// ---------------------------------------------------------------------------
// Post-Lesson Material Review & Learner Feedback (/lessonReviews/{reviewId})
// ---------------------------------------------------------------------------

export type LessonReviewDifficulty = 'too_easy' | 'just_right' | 'too_hard';
export type LessonReviewTag =
  | 'audio'
  | 'vocab'
  | 'pronunciation'
  | 'exercises'
  | 'pace'
  | 'typo_bug';
export type LessonReviewStatus = 'new' | 'reviewed' | 'resolved';

export interface LessonReviewRecord {
  id: string;
  userId: string;
  learnerName: string;
  learnerEmail?: string;
  lessonId: string;
  weekNumber: number;
  dayNumber: number;
  lessonTitle: string;
  rating: number;
  difficulty: LessonReviewDifficulty;
  tags: LessonReviewTag[];
  comment: string;
  languageMode: LanguageMode;
  status: LessonReviewStatus;
  adminNote: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  source?: 'firestore' | 'server';
}

const VALID_REVIEW_DIFFICULTIES: LessonReviewDifficulty[] = ['too_easy', 'just_right', 'too_hard'];
const VALID_REVIEW_TAGS: LessonReviewTag[] = [
  'audio',
  'vocab',
  'pronunciation',
  'exercises',
  'pace',
  'typo_bug',
];
const VALID_REVIEW_STATUSES: LessonReviewStatus[] = ['new', 'reviewed', 'resolved'];

function sanitizeReviewTags(tags: string[]): LessonReviewTag[] {
  const unique = new Set<LessonReviewTag>();
  for (const tag of tags) {
    if (VALID_REVIEW_TAGS.includes(tag as LessonReviewTag)) {
      unique.add(tag as LessonReviewTag);
    }
  }
  return Array.from(unique).slice(0, 6);
}

/**
 * Fetches a signed-in learner's existing review for a specific lesson (1 read).
 */
export async function fetchMyLessonReview(
  uid: string,
  lessonId: string
): Promise<LessonReviewRecord | null> {
  const safeLessonId = sanitizeLessonId(lessonId);
  const reviewId = `${uid}__${safeLessonId}`;
  try {
    const snap = await getDoc(doc(db, 'lessonReviews', reviewId));
    if (!snap.exists()) return null;
    const d = snap.data();
    const rawDiff = typeof d.difficulty === 'string' ? d.difficulty : 'just_right';
    const rawStatus = typeof d.status === 'string' ? d.status : 'new';
    return {
      id: snap.id,
      userId: typeof d.userId === 'string' ? d.userId : uid,
      learnerName: typeof d.learnerName === 'string' ? d.learnerName : 'Học viên',
      learnerEmail: typeof d.learnerEmail === 'string' ? d.learnerEmail : undefined,
      lessonId: typeof d.lessonId === 'string' ? d.lessonId : safeLessonId,
      weekNumber: typeof d.weekNumber === 'number' ? d.weekNumber : 1,
      dayNumber: typeof d.dayNumber === 'number' ? d.dayNumber : 1,
      lessonTitle: typeof d.lessonTitle === 'string' ? d.lessonTitle : '',
      rating: typeof d.rating === 'number' ? Math.max(1, Math.min(5, Math.round(d.rating))) : 5,
      difficulty: VALID_REVIEW_DIFFICULTIES.includes(rawDiff as LessonReviewDifficulty)
        ? (rawDiff as LessonReviewDifficulty)
        : 'just_right',
      tags: Array.isArray(d.tags) ? sanitizeReviewTags(d.tags) : [],
      comment: typeof d.comment === 'string' ? d.comment : '',
      languageMode: ALLOWED_LANGS.includes(d.languageMode) ? d.languageMode : 'bilingual',
      status: VALID_REVIEW_STATUSES.includes(rawStatus as LessonReviewStatus)
        ? (rawStatus as LessonReviewStatus)
        : 'new',
      adminNote: typeof d.adminNote === 'string' ? d.adminNote : '',
      createdAt: toSafeDate(d.createdAt),
      updatedAt: toSafeDate(d.updatedAt),
      source: 'firestore',
    };
  } catch {
    return null;
  }
}

/**
 * Creates or updates a signed-in learner's post-lesson material review in Firestore.
 */
export async function submitLessonReviewCloud(params: {
  uid: string;
  learnerName: string;
  learnerEmail?: string | null;
  lessonId: string;
  weekNumber: number;
  dayNumber: number;
  lessonTitle: string;
  rating: number;
  difficulty: LessonReviewDifficulty;
  tags: LessonReviewTag[];
  comment: string;
  languageMode: LanguageMode;
}): Promise<string> {
  const safeLessonId = sanitizeLessonId(params.lessonId);
  const reviewId = `${params.uid}__${safeLessonId}`;
  const reviewRef = doc(db, 'lessonReviews', reviewId);
  const safeName = params.learnerName.trim().slice(0, 100) || 'Learner';
  const safeEmail = (params.learnerEmail || '').trim().slice(0, 254);
  const safeTitle = params.lessonTitle.trim().slice(0, 160) || safeLessonId;
  const safeRating = Math.max(1, Math.min(5, Math.round(params.rating)));
  const safeDiff = VALID_REVIEW_DIFFICULTIES.includes(params.difficulty)
    ? params.difficulty
    : 'just_right';
  const safeTags = sanitizeReviewTags(params.tags);
  const safeComment = params.comment.trim().slice(0, 800);
  const safeLang = sanitizeLanguage(params.languageMode);
  const safeWeek = Math.max(1, Math.min(596, Math.round(params.weekNumber)));
  const safeDay = Math.max(1, Math.min(7, Math.round(params.dayNumber)));

  try {
    const existing = await getDoc(reviewRef);
    if (existing.exists()) {
      await updateDoc(reviewRef, {
        learnerName: safeName,
        rating: safeRating,
        difficulty: safeDiff,
        tags: safeTags,
        comment: safeComment,
        languageMode: safeLang,
        status: 'new',
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(reviewRef, {
        userId: params.uid,
        learnerName: safeName,
        ...(safeEmail ? { learnerEmail: safeEmail } : {}),
        lessonId: safeLessonId,
        weekNumber: safeWeek,
        dayNumber: safeDay,
        lessonTitle: safeTitle,
        rating: safeRating,
        difficulty: safeDiff,
        tags: safeTags,
        comment: safeComment,
        languageMode: safeLang,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return reviewId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lessonReviews/${reviewId}`);
  }
}

/**
 * Frictionless fallback review submission via /api/lesson-reviews
 * (works for guests or if Firestore rules haven't been re-published yet).
 */
export async function submitLessonReviewDirect(params: {
  uid?: string | null;
  learnerName: string;
  learnerEmail?: string | null;
  lessonId: string;
  weekNumber: number;
  dayNumber: number;
  lessonTitle: string;
  rating: number;
  difficulty: LessonReviewDifficulty;
  tags: LessonReviewTag[];
  comment: string;
  languageMode: LanguageMode;
}): Promise<string> {
  const res = await fetch('/api/lesson-reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uid: params.uid || 'guest',
      learnerName: params.learnerName.trim().slice(0, 100) || 'Học viên',
      learnerEmail: (params.learnerEmail || '').trim().slice(0, 254),
      lessonId: sanitizeLessonId(params.lessonId),
      weekNumber: Math.max(1, Math.min(596, Math.round(params.weekNumber))),
      dayNumber: Math.max(1, Math.min(7, Math.round(params.dayNumber))),
      lessonTitle: params.lessonTitle.trim().slice(0, 160),
      rating: Math.max(1, Math.min(5, Math.round(params.rating))),
      difficulty: VALID_REVIEW_DIFFICULTIES.includes(params.difficulty)
        ? params.difficulty
        : 'just_right',
      tags: sanitizeReviewTags(params.tags),
      comment: params.comment.trim().slice(0, 800),
      languageMode: sanitizeLanguage(params.languageMode),
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not submit lesson review.');
  }
  return data.id || `rev_${Date.now()}`;
}

/**
 * Admin-only: fetches the latest lesson material reviews from both Firestore
 * and the direct server inbox, merged newest-first.
 */
export async function fetchLessonReviewsAdmin(maxRows = 150): Promise<LessonReviewRecord[]> {
  const safeLimit = Math.max(1, Math.min(300, Math.round(maxRows)));
  const merged: LessonReviewRecord[] = [];

  try {
    const q = query(
      collection(db, 'lessonReviews'),
      orderBy('updatedAt', 'desc'),
      limit(safeLimit)
    );
    const snap = await getDocs(q);
    for (const docSnap of snap.docs) {
      const d = docSnap.data();
      const rawDiff = typeof d.difficulty === 'string' ? d.difficulty : 'just_right';
      const rawStatus = typeof d.status === 'string' ? d.status : 'new';
      merged.push({
        id: docSnap.id,
        userId: typeof d.userId === 'string' ? d.userId : '',
        learnerName: typeof d.learnerName === 'string' ? d.learnerName : 'Học viên',
        learnerEmail: typeof d.learnerEmail === 'string' ? d.learnerEmail : undefined,
        lessonId: typeof d.lessonId === 'string' ? d.lessonId : '',
        weekNumber: typeof d.weekNumber === 'number' ? d.weekNumber : 1,
        dayNumber: typeof d.dayNumber === 'number' ? d.dayNumber : 1,
        lessonTitle: typeof d.lessonTitle === 'string' ? d.lessonTitle : '',
        rating: typeof d.rating === 'number' ? Math.max(1, Math.min(5, Math.round(d.rating))) : 5,
        difficulty: VALID_REVIEW_DIFFICULTIES.includes(rawDiff as LessonReviewDifficulty)
          ? (rawDiff as LessonReviewDifficulty)
          : 'just_right',
        tags: Array.isArray(d.tags) ? sanitizeReviewTags(d.tags) : [],
        comment: typeof d.comment === 'string' ? d.comment : '',
        languageMode: ALLOWED_LANGS.includes(d.languageMode) ? d.languageMode : 'bilingual',
        status: VALID_REVIEW_STATUSES.includes(rawStatus as LessonReviewStatus)
          ? (rawStatus as LessonReviewStatus)
          : 'new',
        adminNote: typeof d.adminNote === 'string' ? d.adminNote : '',
        createdAt: toSafeDate(d.createdAt),
        updatedAt: toSafeDate(d.updatedAt),
        source: 'firestore',
      });
    }
  } catch {
    // Rules for /lessonReviews may not be published yet; server inbox still loads below
  }

  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/admin/lesson-reviews', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          items?: Array<{
            id: string;
            userId?: string;
            learnerName?: string;
            learnerEmail?: string;
            lessonId?: string;
            weekNumber?: number;
            dayNumber?: number;
            lessonTitle?: string;
            rating?: number;
            difficulty?: string;
            tags?: string[];
            comment?: string;
            languageMode?: LanguageMode;
            status?: string;
            adminNote?: string;
            createdAtMs?: number;
            updatedAtMs?: number;
          }>;
        };
        for (const item of data.items || []) {
          const rawDiff = typeof item.difficulty === 'string' ? item.difficulty : 'just_right';
          const rawStatus = typeof item.status === 'string' ? item.status : 'new';
          merged.push({
            id: item.id,
            userId: item.userId || 'guest',
            learnerName: item.learnerName || 'Học viên',
            learnerEmail: item.learnerEmail || undefined,
            lessonId: item.lessonId || '',
            weekNumber: typeof item.weekNumber === 'number' ? item.weekNumber : 1,
            dayNumber: typeof item.dayNumber === 'number' ? item.dayNumber : 1,
            lessonTitle: item.lessonTitle || '',
            rating:
              typeof item.rating === 'number'
                ? Math.max(1, Math.min(5, Math.round(item.rating)))
                : 5,
            difficulty: VALID_REVIEW_DIFFICULTIES.includes(rawDiff as LessonReviewDifficulty)
              ? (rawDiff as LessonReviewDifficulty)
              : 'just_right',
            tags: Array.isArray(item.tags) ? sanitizeReviewTags(item.tags) : [],
            comment: item.comment || '',
            languageMode:
              item.languageMode && ALLOWED_LANGS.includes(item.languageMode)
                ? item.languageMode
                : 'bilingual',
            status: VALID_REVIEW_STATUSES.includes(rawStatus as LessonReviewStatus)
              ? (rawStatus as LessonReviewStatus)
              : 'new',
            adminNote: item.adminNote || '',
            createdAt: typeof item.createdAtMs === 'number' ? new Date(item.createdAtMs) : null,
            updatedAt: typeof item.updatedAtMs === 'number' ? new Date(item.updatedAtMs) : null,
            source: 'server',
          });
        }
      }
    }
  } catch {
    // Non-blocking
  }

  merged.sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0));
  return merged.slice(0, safeLimit);
}

/**
 * Admin-only: updates a lesson review's triage status and optional internal note.
 */
export async function updateLessonReviewStatusAdmin(params: {
  reviewId: string;
  status: LessonReviewStatus;
  adminNote?: string;
}): Promise<void> {
  const safeStatus = VALID_REVIEW_STATUSES.includes(params.status) ? params.status : 'reviewed';
  const safeNote = (params.adminNote ?? '').trim().slice(0, 500);

  if (params.reviewId.startsWith('rev_')) {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Sign in required.');
    const token = await currentUser.getIdToken();
    const res = await fetch(
      `/api/admin/lesson-reviews/${encodeURIComponent(params.reviewId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: safeStatus, adminNote: safeNote }),
      }
    );
    if (!res.ok) {
      throw new Error('Could not update lesson review status.');
    }
    return;
  }

  const reviewPath = `lessonReviews/${params.reviewId}`;
  try {
    await updateDoc(doc(db, 'lessonReviews', params.reviewId), {
      status: safeStatus,
      adminNote: safeNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, reviewPath);
  }
}

export interface CloudReminderPreference {
  enabled: boolean;
  hour: number;
  pushEnabled: boolean;
  languageMode: LanguageMode;
  endpoint: string;
  p256dh: string;
  auth: string;
}

/**
 * Persists the learner's daily reminder hour & optional Web Push subscription
 * to /users/{uid}/progress/reminder so the scheduled push worker can notify them
 * when they haven't studied yet today. Fails gracefully if rules are not yet deployed.
 */
export async function saveReminderPreferenceCloud(params: {
  uid: string;
  enabled: boolean;
  hour: number;
  pushEnabled: boolean;
  languageMode: LanguageMode;
  subscription?: { endpoint: string; p256dh: string; auth: string } | null;
}): Promise<boolean> {
  const safeHour = Math.max(0, Math.min(23, Math.floor(params.hour)));
  const safeLang = sanitizeLanguage(params.languageMode);
  const endpoint = (params.subscription?.endpoint || '').trim().slice(0, 1000);
  const p256dh = (params.subscription?.p256dh || '').trim().slice(0, 200);
  const authKey = (params.subscription?.auth || '').trim().slice(0, 100);

  try {
    await setDoc(doc(db, 'users', params.uid, 'progress', 'reminder'), {
      userId: params.uid,
      enabled: Boolean(params.enabled),
      hour: safeHour,
      pushEnabled: Boolean(params.pushEnabled && endpoint && p256dh && authKey),
      languageMode: safeLang,
      endpoint,
      p256dh,
      auth: authKey,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    // Non-blocking fallback when offline or before rules update is published
    return false;
  }
}

export async function fetchReminderPreferenceCloud(
  uid: string
): Promise<CloudReminderPreference | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'progress', 'reminder'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      enabled: Boolean(d.enabled),
      hour: typeof d.hour === 'number' ? Math.max(0, Math.min(23, Math.floor(d.hour))) : 20,
      pushEnabled: Boolean(d.pushEnabled),
      languageMode: ALLOWED_LANGS.includes(d.languageMode) ? d.languageMode : 'bilingual',
      endpoint: typeof d.endpoint === 'string' ? d.endpoint : '',
      p256dh: typeof d.p256dh === 'string' ? d.p256dh : '',
      auth: typeof d.auth === 'string' ? d.auth : '',
    };
  } catch {
    return null;
  }
}
