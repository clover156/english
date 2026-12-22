import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Users,
  Mic,
  Volume2,
  Sparkles,
  Trash2,
  BookMarked,
  CalendarClock,
  Copy,
  Check,
  MessageSquareHeart,
  Star,
} from 'lucide-react';
import {
  CEFR_STAGES,
  TOTAL_PUBLISHED_LESSONS,
  WEEK_SYLLABUS,
  getFirstLessonIdForWeek,
  getLessonId,
  getLessonMetaById,
  parseLessonId,
} from '../data/curriculum';
import {
  AdminLearnerCursor,
  AdminLearnerStats,
  AdminLearnerSummary,
  AdminLessonProgressItem,
  CloudLearningState,
  CoachingRequestRecord,
  CoachingRequestStatus,
  ErrorBankCategory,
  ErrorBankEntry,
  LearnerRecordingItem,
  LessonReviewDifficulty,
  LessonReviewRecord,
  LessonReviewStatus,
  LessonReviewTag,
  fetchCoachingRequestsAdmin,
  fetchLearnerErrorBank,
  fetchLearnerLessonProgressAdmin,
  fetchLearnerRecordingsAdmin,
  fetchLearnerStatsAdmin,
  fetchLearnersPageAdmin,
  fetchLearningStateCloud,
  fetchLessonReviewsAdmin,
  getRecordingDownloadUrl,
  saveLearnerErrorBankAdmin,
  setLearnerStartWeekAdmin,
  tuneFeedbackWithAi,
  updateCoachingRequestStatusAdmin,
  updateLessonReviewStatusAdmin,
  vnTodayKey,
} from '../lib/firebase';
import { getStreakStats } from '../utils/streak';
import { speakText } from '../utils/speech';
import { LanguageMode } from '../types/curriculum';

const ADMIN_PAGE_SIZE = 50;

interface AdminDashboardProps {
  adminEmail: string;
  languageMode: LanguageMode;
}

type AdminTab = 'learners' | 'coaching' | 'reviews';
type ProgressFilter = 'all' | 'not_started' | 'in_progress' | 'week1_done' | 'inactive_7d';
type LearnerSortKey = 'last_studied_desc' | 'inactive_first' | 'progress_desc' | 'updated_desc';
type CoachingFilter = 'all' | CoachingRequestStatus;
type ReviewStatusFilter = 'all' | LessonReviewStatus;
type ReviewRatingFilter = 'all' | 'low' | 'high';

function formatDateTime(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatTimeOnly(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

interface LastStudySummary {
  date: Date | null;
  lessonId: string | null;
  isLegacyEstimate: boolean;
  daysAgo: number | null;
  relativeLabel: string;
  tone: 'today' | 'recent' | 'stale' | 'never';
}

function getEffectiveLastStudyDate(
  learner: AdminLearnerSummary,
  detailItems?: AdminLessonProgressItem[],
  recordings?: LearnerRecordingItem[]
): { date: Date | null; lessonId: string | null; isLegacyEstimate: boolean } {
  const candidates: Array<{ date: Date; lessonId: string | null; legacy: boolean }> = [];

  if (learner.lastStudiedAt) {
    candidates.push({
      date: learner.lastStudiedAt,
      lessonId: learner.lastStudiedLessonId,
      legacy: false,
    });
  }

  if (recordings && recordings.length > 0 && recordings[0].updatedAtMs > 0) {
    candidates.push({
      date: new Date(recordings[0].updatedAtMs),
      lessonId: recordings[0].lessonId,
      legacy: false,
    });
  }

  const summaryDate = detailItems?.[0]?.updatedAt || null;
  if (summaryDate) {
    candidates.push({
      date: summaryDate,
      lessonId: learner.lastStudiedLessonId || detailItems?.[detailItems.length - 1]?.lessonId || null,
      legacy: false,
    });
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.date.getTime() - a.date.getTime());
    return {
      date: candidates[0].date,
      lessonId: candidates[0].lessonId || learner.lastStudiedLessonId,
      isLegacyEstimate: false,
    };
  }

  // Fallback for historical accounts created before lastStudiedAt tracking existed
  if (learner.completedCount > 0 && learner.updatedAt) {
    return {
      date: learner.updatedAt,
      lessonId: learner.currentLessonId,
      isLegacyEstimate: true,
    };
  }

  return { date: null, lessonId: null, isLegacyEstimate: false };
}

function buildLastStudySummary(
  learner: AdminLearnerSummary,
  languageMode: LanguageMode,
  detailItems?: AdminLessonProgressItem[],
  recordings?: LearnerRecordingItem[]
): LastStudySummary {
  const { date, lessonId, isLegacyEstimate } = getEffectiveLastStudyDate(
    learner,
    detailItems,
    recordings
  );
  if (!date) {
    return {
      date: null,
      lessonId: null,
      isLegacyEstimate: false,
      daysAgo: null,
      relativeLabel: languageMode === 'en' ? 'Not studied yet' : 'Chưa làm bài',
      tone: 'never',
    };
  }

  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - date.getTime());
  const diffMin = Math.floor(diffMs / 60000);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const calDaysAgo = Math.max(0, Math.round((startOfToday - startOfDate) / 86400000));

  if (diffMin < 1) {
    return {
      date,
      lessonId,
      isLegacyEstimate,
      daysAgo: 0,
      relativeLabel: languageMode === 'en' ? 'Just now' : 'Vừa xong',
      tone: 'today',
    };
  }
  if (diffMin < 60 && calDaysAgo === 0) {
    return {
      date,
      lessonId,
      isLegacyEstimate,
      daysAgo: 0,
      relativeLabel: languageMode === 'en' ? `${diffMin}m ago` : `${diffMin} phút trước`,
      tone: 'today',
    };
  }
  if (calDaysAgo === 0) {
    return {
      date,
      lessonId,
      isLegacyEstimate,
      daysAgo: 0,
      relativeLabel:
        languageMode === 'en'
          ? `Today · ${formatTimeOnly(date)}`
          : `Hôm nay · ${formatTimeOnly(date)}`,
      tone: 'today',
    };
  }
  if (calDaysAgo === 1) {
    return {
      date,
      lessonId,
      isLegacyEstimate,
      daysAgo: 1,
      relativeLabel:
        languageMode === 'en'
          ? `Yesterday · ${formatTimeOnly(date)}`
          : `Hôm qua · ${formatTimeOnly(date)}`,
      tone: 'recent',
    };
  }
  if (calDaysAgo < 7) {
    return {
      date,
      lessonId,
      isLegacyEstimate,
      daysAgo: calDaysAgo,
      relativeLabel:
        languageMode === 'en' ? `${calDaysAgo}d ago` : `${calDaysAgo} ngày trước`,
      tone: 'recent',
    };
  }
  return {
    date,
    lessonId,
    isLegacyEstimate,
    daysAgo: calDaysAgo,
    relativeLabel:
      languageMode === 'en' ? `${calDaysAgo}d ago` : `${calDaysAgo} ngày trước`,
    tone: 'stale',
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const COACHING_STATUS_STYLES: Record<CoachingRequestStatus, { vi: string; en: string; cls: string }> = {
  pending: {
    vi: 'Chờ liên hệ',
    en: 'Pending',
    cls: 'bg-[#FFFBEB] dark:bg-amber-950/50 border-[#FDE68A] dark:border-amber-800 text-[#92400E] dark:text-amber-300',
  },
  contacted: {
    vi: 'Đã nhắn lại',
    en: 'Contacted',
    cls: 'bg-[#EFF6FF] dark:bg-blue-950/50 border-[#BFDBFE] dark:border-blue-800 text-[#1D4ED8] dark:text-blue-300',
  },
  scheduled: {
    vi: 'Đã chốt lịch',
    en: 'Scheduled',
    cls: 'bg-[#ECFDF5] dark:bg-emerald-950/50 border-[#A7F3D0] dark:border-emerald-800 text-[#047857] dark:text-emerald-300',
  },
  archived: {
    vi: 'Đã lưu trữ',
    en: 'Archived',
    cls: 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400',
  },
};

const REVIEW_STATUS_LABELS: Record<LessonReviewStatus, { vi: string; en: string }> = {
  new: { vi: 'Mới nhận', en: 'New' },
  reviewed: { vi: 'Đã xem', en: 'Reviewed' },
  resolved: { vi: 'Đã chỉnh bài', en: 'Adjusted' },
};

const REVIEW_DIFF_LABELS: Record<LessonReviewDifficulty, { vi: string; en: string }> = {
  too_easy: { vi: 'Hơi dễ', en: 'Too easy' },
  just_right: { vi: 'Vừa sức', en: 'Just right' },
  too_hard: { vi: 'Hơi khó', en: 'Too hard' },
};

const REVIEW_TAG_LABELS: Record<LessonReviewTag, { vi: string; en: string }> = {
  audio: { vi: 'Giọng đọc / Audio', en: 'Audio' },
  vocab: { vi: 'Từ vựng & ví dụ', en: 'Vocab' },
  pronunciation: { vi: 'Chỉnh phát âm', en: 'Pronunciation' },
  exercises: { vi: 'Bài tập thực hành', en: 'Drills' },
  pace: { vi: 'Thời lượng bài', en: 'Length' },
  typo_bug: { vi: 'Lỗi chữ / Giao diện', en: 'Typo / UI' },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ adminEmail, languageMode }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('learners');

  const [learners, setLearners] = useState<AdminLearnerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<AdminLearnerCursor | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [serverStats, setServerStats] = useState<AdminLearnerStats | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<ProgressFilter>('all');
  const [sortBy, setSortBy] = useState<LearnerSortKey>('last_studied_desc');

  const [coachingRequests, setCoachingRequests] = useState<CoachingRequestRecord[]>([]);
  const [loadingCoaching, setLoadingCoaching] = useState(true);
  const [coachingFilter, setCoachingFilter] = useState<CoachingFilter>('all');
  const [coachingNoteDraft, setCoachingNoteDraft] = useState<Record<string, string>>({});
  const [savingReqId, setSavingReqId] = useState<string | null>(null);
  const [copiedContactId, setCopiedContactId] = useState<string | null>(null);

  const [lessonReviews, setLessonReviews] = useState<LessonReviewRecord[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewStatusFilter, setReviewStatusFilter] = useState<ReviewStatusFilter>('all');
  const [reviewRatingFilter, setReviewRatingFilter] = useState<ReviewRatingFilter>('all');
  const [reviewSearchQuery, setReviewSearchQuery] = useState('');
  const [reviewNoteDraft, setReviewNoteDraft] = useState<Record<string, string>>({});
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);

  const [expandedUid, setExpandedUid] = useState<string | null>(null);
  const [detailsByUid, setDetailsByUid] = useState<Record<string, AdminLessonProgressItem[]>>({});
  const [recordingsByUid, setRecordingsByUid] = useState<Record<string, LearnerRecordingItem[]>>({});
  const [learningStateByUid, setLearningStateByUid] = useState<Record<string, CloudLearningState>>({});
  const [recordingUrls, setRecordingUrls] = useState<Record<string, string>>({});
  const [loadingRecPath, setLoadingRecPath] = useState<string | null>(null);
  const [loadingDetailUid, setLoadingDetailUid] = useState<string | null>(null);
  const [weekDraftByUid, setWeekDraftByUid] = useState<Record<string, number>>({});
  const [savingWeekUid, setSavingWeekUid] = useState<string | null>(null);
  const [savedWeekUid, setSavedWeekUid] = useState<string | null>(null);

  const [errorBankByUid, setErrorBankByUid] = useState<Record<string, ErrorBankEntry[]>>({});
  const [ebLessonId, setEbLessonId] = useState<string>('a0-w1-d1');
  const [ebCategory, setEbCategory] = useState<ErrorBankCategory>('pronunciation');
  const [ebDraftNote, setEbDraftNote] = useState<string>('');
  const [ebMistake, setEbMistake] = useState<string>('');
  const [ebCorrected, setEbCorrected] = useState<string>('');
  const [ebExplainVi, setEbExplainVi] = useState<string>('');
  const [ebExplainEn, setEbExplainEn] = useState<string>('');
  const [tuningAi, setTuningAi] = useState<boolean>(false);
  const [savingEb, setSavingEb] = useState<boolean>(false);
  const [ebError, setEbError] = useState<string | null>(null);

  const publishedWeeks = useMemo(
    () => WEEK_SYLLABUS.filter((w) => w.status === 'published'),
    []
  );
  const totalPublishedLessons = TOTAL_PUBLISHED_LESSONS;

  const ebParsed = parseLessonId(ebLessonId) || { weekNumber: 1, dayNumber: 1 };

  const loadErrorText =
    languageMode === 'en'
      ? 'Could not load learner records. Please make sure you are signed in with a verified admin Gmail.'
      : 'Không thể tải danh sách học viên lúc này. Hãy đảm bảo bạn đang đăng nhập bằng tài khoản Gmail admin đã xác minh.';

  const loadCoachingRequests = useCallback(async () => {
    setLoadingCoaching(true);
    try {
      const list = await fetchCoachingRequestsAdmin(100);
      setCoachingRequests(list);
      setCoachingNoteDraft((prev) => {
        const next = { ...prev };
        for (const r of list) {
          if (next[r.id] === undefined) next[r.id] = r.adminNote;
        }
        return next;
      });
    } catch (err) {
      console.error('Admin coaching requests fetch error:', err);
    } finally {
      setLoadingCoaching(false);
    }
  }, []);

  const loadLearners = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    setDetailsByUid({});
    setExpandedUid(null);

    const statsPromise = fetchLearnerStatsAdmin()
      .then((stats) => setServerStats(stats))
      .catch((err) => {
        console.error('Admin stats error:', err);
        setServerStats(null);
      });

    try {
      const page = await fetchLearnersPageAdmin({ pageSize: ADMIN_PAGE_SIZE });
      setLearners(page.learners);
      setNextCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      console.error('Admin fetch error:', err);
      setErrorMsg(loadErrorText);
    } finally {
      setLoading(false);
    }
    await statsPromise;
  }, [loadErrorText]);

  const loadLessonReviews = useCallback(async () => {
    setLoadingReviews(true);
    try {
      const list = await fetchLessonReviewsAdmin(150);
      setLessonReviews(list);
      setReviewNoteDraft((prev) => {
        const next = { ...prev };
        for (const r of list) {
          if (next[r.id] === undefined) next[r.id] = r.adminNote;
        }
        return next;
      });
    } catch (err) {
      console.error('Admin lesson reviews fetch error:', err);
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  const handleRefreshAll = () => {
    void loadLearners();
    void loadCoachingRequests();
    void loadLessonReviews();
  };

  const loadMoreLearners = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    setErrorMsg(null);
    try {
      const page = await fetchLearnersPageAdmin({ pageSize: ADMIN_PAGE_SIZE, cursor: nextCursor });
      setLearners((prev) => {
        const seen = new Set(prev.map((l) => l.userId));
        return [...prev, ...page.learners.filter((l) => !seen.has(l.userId))];
      });
      setNextCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      console.error('Admin load-more error:', err);
      setErrorMsg(loadErrorText);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    void loadLearners();
    void loadCoachingRequests();
    void loadLessonReviews();
  }, [loadLearners, loadCoachingRequests, loadLessonReviews]);

  const handleUpdateReviewStatus = async (
    review: LessonReviewRecord,
    nextStatus: LessonReviewStatus
  ) => {
    setSavingReviewId(review.id);
    setErrorMsg(null);
    const note = reviewNoteDraft[review.id] ?? review.adminNote;
    try {
      await updateLessonReviewStatusAdmin({
        reviewId: review.id,
        status: nextStatus,
        adminNote: note,
      });
      setLessonReviews((prev) =>
        prev.map((item) =>
          item.id === review.id
            ? { ...item, status: nextStatus, adminNote: note, updatedAt: new Date() }
            : item
        )
      );
    } catch (err) {
      console.error('Failed to update lesson review status:', err);
      setErrorMsg(
        languageMode === 'en'
          ? 'Could not update review status right now.'
          : 'Chưa cập nhật được trạng thái đánh giá tài liệu lúc này.'
      );
    } finally {
      setSavingReviewId(null);
    }
  };

  const handleUpdateCoachingStatus = async (
    req: CoachingRequestRecord,
    nextStatus: CoachingRequestStatus
  ) => {
    setSavingReqId(req.id);
    setErrorMsg(null);
    const note = coachingNoteDraft[req.id] ?? req.adminNote;
    try {
      await updateCoachingRequestStatusAdmin({
        requestId: req.id,
        status: nextStatus,
        adminNote: note,
      });
      setCoachingRequests((prev) =>
        prev.map((item) =>
          item.id === req.id
            ? { ...item, status: nextStatus, adminNote: note, updatedAt: new Date() }
            : item
        )
      );
    } catch (err) {
      console.error('Failed to update coaching request status:', err);
      setErrorMsg(
        languageMode === 'en'
          ? 'Could not update request status right now.'
          : 'Chưa cập nhật được trạng thái yêu cầu kèm 1-1 lúc này.'
      );
    } finally {
      setSavingReqId(null);
    }
  };

  const toggleExpandLearner = async (uid: string) => {
    if (expandedUid === uid) {
      setExpandedUid(null);
      return;
    }
    setExpandedUid(uid);
    const targetLearner = learners.find((l) => l.userId === uid);
    if (targetLearner) {
      setEbLessonId(targetLearner.currentLessonId);
    }
    setEbDraftNote('');
    setEbMistake('');
    setEbCorrected('');
    setEbExplainVi('');
    setEbExplainEn('');

    if (detailsByUid[uid]) return;

    setLoadingDetailUid(uid);
    try {
      const [items, recs, eb, lState] = await Promise.all([
        fetchLearnerLessonProgressAdmin(uid),
        fetchLearnerRecordingsAdmin(uid),
        fetchLearnerErrorBank(uid),
        fetchLearningStateCloud(uid),
      ]);
      setDetailsByUid((prev) => ({ ...prev, [uid]: items }));
      setRecordingsByUid((prev) => ({ ...prev, [uid]: recs }));
      setErrorBankByUid((prev) => ({ ...prev, [uid]: eb }));
      setLearningStateByUid((prev) => ({ ...prev, [uid]: lState }));
    } catch (err) {
      console.error('Failed to load learner progress detail:', err);
    } finally {
      setLoadingDetailUid(null);
    }
  };

  const handleLoadRecordingUrl = async (path: string) => {
    if (recordingUrls[path] || loadingRecPath === path) return;
    setLoadingRecPath(path);
    try {
      const url = await getRecordingDownloadUrl(path);
      setRecordingUrls((prev) => ({ ...prev, [path]: url }));
    } catch (err) {
      console.error('Failed to load recording URL:', err);
    } finally {
      setLoadingRecPath(null);
    }
  };

  const handleAssignStartWeek = async (learner: AdminLearnerSummary) => {
    const targetWeek = weekDraftByUid[learner.userId] ?? learner.recommendedWeek ?? 1;
    const startLessonId = getFirstLessonIdForWeek(targetWeek);

    setSavingWeekUid(learner.userId);
    setSavedWeekUid(null);
    setErrorMsg(null);
    try {
      await setLearnerStartWeekAdmin({
        uid: learner.userId,
        weekNumber: targetWeek,
        startLessonId,
      });
      setLearners((prev) =>
        prev.map((l) =>
          l.userId === learner.userId
            ? { ...l, recommendedWeek: targetWeek, currentLessonId: startLessonId, updatedAt: new Date() }
            : l
        )
      );
      setSavedWeekUid(learner.userId);
    } catch (err) {
      console.error('Failed to assign start week:', err);
      setErrorMsg(
        languageMode === 'en'
          ? 'Could not update starting week right now. Make sure Firestore rules are deployed.'
          : 'Chưa lưu được tuần bắt đầu lúc này. Hãy đảm bảo đã deploy firestore.rules mới nhất.'
      );
    } finally {
      setSavingWeekUid(null);
    }
  };

  const handleAiTuneFeedback = async () => {
    if ((!ebDraftNote.trim() && !ebMistake.trim()) || tuningAi) return;
    setTuningAi(true);
    setEbError(null);
    const lesson = getLessonMetaById(ebLessonId);
    try {
      const tuned = await tuneFeedbackWithAi({
        draftNote: ebDraftNote,
        learnerMistake: ebMistake,
        lessonTitle: `Week ${lesson.weekNumber} Day ${lesson.dayNumber}: ${lesson.weekTitleEn}`,
        category: ebCategory,
      });
      setEbCategory(tuned.category);
      if (tuned.learnerMistake) setEbMistake(tuned.learnerMistake);
      if (tuned.correctedEn) setEbCorrected(tuned.correctedEn);
      if (tuned.explanationVi) setEbExplainVi(tuned.explanationVi);
      if (tuned.explanationEn) setEbExplainEn(tuned.explanationEn);
    } catch (err) {
      setEbError(
        err instanceof Error
          ? err.message
          : 'Không gọi được trợ lý AI lúc này.'
      );
    } finally {
      setTuningAi(false);
    }
  };

  const handleSaveErrorBankEntry = async (uid: string) => {
    if ((!ebMistake.trim() && !ebCorrected.trim() && !ebExplainVi.trim()) || savingEb) return;
    setSavingEb(true);
    setErrorMsg(null);
    const newEntry: ErrorBankEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      lessonId: ebLessonId,
      day: vnTodayKey(),
      category: ebCategory,
      learnerMistake: ebMistake.trim() || ebDraftNote.trim(),
      correctedEn: ebCorrected.trim(),
      explanationVi: ebExplainVi.trim(),
      explanationEn: ebExplainEn.trim(),
      createdAtMs: Date.now(),
    };
    const nextList = [newEntry, ...(errorBankByUid[uid] || [])];
    try {
      await saveLearnerErrorBankAdmin(uid, nextList);
      setErrorBankByUid((prev) => ({ ...prev, [uid]: nextList }));
      setEbDraftNote('');
      setEbMistake('');
      setEbCorrected('');
      setEbExplainVi('');
      setEbExplainEn('');
    } catch (err) {
      console.error('Failed to save Error Bank:', err);
      setErrorMsg('Chưa lưu được vào Error Bank lúc này.');
    } finally {
      setSavingEb(false);
    }
  };

  const handleDeleteErrorBankEntry = async (uid: string, entryId: string) => {
    const nextList = (errorBankByUid[uid] || []).filter((e) => e.id !== entryId);
    try {
      await saveLearnerErrorBankAdmin(uid, nextList);
      setErrorBankByUid((prev) => ({ ...prev, [uid]: nextList }));
    } catch (err) {
      console.error('Failed to delete Error Bank entry:', err);
    }
  };

  const filteredLearners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = learners.filter((learner) => {
      if (filter === 'not_started' && learner.completedCount > 0) return false;
      if (filter === 'in_progress' && (learner.completedCount < 1 || learner.completedCount >= 7))
        return false;
      if (filter === 'week1_done' && learner.completedCount < 7) return false;
      if (filter === 'inactive_7d') {
        const lastInfo = buildLastStudySummary(
          learner,
          languageMode,
          detailsByUid[learner.userId],
          recordingsByUid[learner.userId]
        );
        if (lastInfo.tone !== 'stale' && lastInfo.tone !== 'never') return false;
      }

      if (!q) return true;
      return (
        learner.displayName.toLowerCase().includes(q) ||
        (learner.email && learner.email.toLowerCase().includes(q)) ||
        learner.currentLessonId.toLowerCase().includes(q) ||
        (learner.lastStudiedLessonId && learner.lastStudiedLessonId.toLowerCase().includes(q))
      );
    });

    const getStudyMs = (l: AdminLearnerSummary): number => {
      const info = getEffectiveLastStudyDate(l, detailsByUid[l.userId], recordingsByUid[l.userId]);
      return info.date ? info.date.getTime() : 0;
    };

    return [...list].sort((a, b) => {
      if (sortBy === 'last_studied_desc') {
        const diff = getStudyMs(b) - getStudyMs(a);
        if (diff !== 0) return diff;
        return (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0);
      }
      if (sortBy === 'inactive_first') {
        const msA = getStudyMs(a);
        const msB = getStudyMs(b);
        if (msA === 0 && msB !== 0) return -1;
        if (msB === 0 && msA !== 0) return 1;
        return msA - msB;
      }
      if (sortBy === 'progress_desc') {
        const diff = b.completedCount - a.completedCount;
        if (diff !== 0) return diff;
        return getStudyMs(b) - getStudyMs(a);
      }
      return (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0);
    });
  }, [learners, searchQuery, filter, sortBy, languageMode, detailsByUid, recordingsByUid]);

  const pendingCoachingCount = useMemo(
    () => coachingRequests.filter((r) => r.status === 'pending').length,
    [coachingRequests]
  );

  const filteredCoachingRequests = useMemo(() => {
    if (coachingFilter === 'all') return coachingRequests;
    return coachingRequests.filter((r) => r.status === coachingFilter);
  }, [coachingRequests, coachingFilter]);

  const newReviewsCount = useMemo(
    () => lessonReviews.filter((r) => r.status === 'new').length,
    [lessonReviews]
  );

  const avgReviewRating = useMemo(() => {
    if (lessonReviews.length === 0) return 0;
    return lessonReviews.reduce((sum, r) => sum + r.rating, 0) / lessonReviews.length;
  }, [lessonReviews]);

  const justRightReviewRatio = useMemo(() => {
    if (lessonReviews.length === 0) return 0;
    const countRight = lessonReviews.filter((r) => r.difficulty === 'just_right').length;
    return Math.round((countRight / lessonReviews.length) * 100);
  }, [lessonReviews]);

  const lowRatingReviewsCount = useMemo(
    () => lessonReviews.filter((r) => r.rating <= 3).length,
    [lessonReviews]
  );

  const filteredReviews = useMemo(() => {
    const q = reviewSearchQuery.trim().toLowerCase();
    return lessonReviews.filter((rev) => {
      if (reviewStatusFilter !== 'all' && rev.status !== reviewStatusFilter) return false;
      if (reviewRatingFilter === 'low' && rev.rating > 3) return false;
      if (reviewRatingFilter === 'high' && rev.rating < 4) return false;
      if (!q) return true;
      return (
        rev.lessonTitle.toLowerCase().includes(q) ||
        rev.lessonId.toLowerCase().includes(q) ||
        rev.learnerName.toLowerCase().includes(q) ||
        (rev.learnerEmail && rev.learnerEmail.toLowerCase().includes(q)) ||
        rev.comment.toLowerCase().includes(q) ||
        `tuần ${rev.weekNumber}`.includes(q) ||
        `week ${rev.weekNumber}`.includes(q)
      );
    });
  }, [lessonReviews, reviewStatusFilter, reviewRatingFilter, reviewSearchQuery]);

  const handleExportReviewsCsv = () => {
    const headers = [
      'Tuần',
      'Ngày',
      'Mã bài',
      'Tên bài học',
      'Học viên',
      'Email',
      'Số sao',
      'Độ khó',
      'Mục góp ý',
      'Nhận xét chi tiết',
      'Trạng thái Admin',
      'Ghi chú Admin',
      'Thời gian cập nhật',
    ];
    const rows = filteredReviews.map((r) => [
      r.weekNumber,
      r.dayNumber,
      r.lessonId,
      r.lessonTitle,
      r.learnerName,
      r.learnerEmail || '',
      r.rating,
      REVIEW_DIFF_LABELS[r.difficulty].vi,
      r.tags.map((t) => REVIEW_TAG_LABELS[t].vi).join('; '),
      r.comment,
      REVIEW_STATUS_LABELS[r.status].vi,
      r.adminNote,
      formatDateTime(r.updatedAt || r.createdAt),
    ]);
    const csvContent =
      '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `escapeless-danh-gia-tai-lieu-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const loadedCount = learners.length;
  const totalLearners = serverStats?.totalLearners ?? loadedCount;
  const activeLearners =
    serverStats?.startedLearners ?? learners.filter((l) => l.completedCount >= 1).length;
  const completedOnePlusWeeks =
    serverStats?.weekOnePlusLearners ?? learners.filter((l) => l.completedCount >= 7).length;
  const avgCompleted =
    serverStats?.avgCompleted ??
    (loadedCount > 0 ? learners.reduce((sum, l) => sum + l.completedCount, 0) / loadedCount : 0);

  const handleExportCsv = () => {
    const headers = [
      'Tên học viên',
      'Gmail',
      'Đầu vào (Tuần gợi ý)',
      'Điểm test đầu vào',
      'Số bài đã xong',
      'Đang học bài',
      'Làm bài gần nhất',
      'Bài làm gần nhất',
      'Ngày tham gia',
      'Cập nhật tài khoản',
    ];
    const rows = filteredLearners.map((l) => {
      const lesson = getLessonMetaById(l.currentLessonId);
      const lastStudy = getEffectiveLastStudyDate(
        l,
        detailsByUid[l.userId],
        recordingsByUid[l.userId]
      );
      const lastLesson = lastStudy.lessonId ? getLessonMetaById(lastStudy.lessonId) : null;
      return [
        l.displayName,
        l.email || '',
        l.recommendedWeek ? `Tuần ${l.recommendedWeek}` : 'Chưa làm test',
        typeof l.placementScore === 'number' ? `${l.placementScore}/12` : '',
        l.completedCount,
        `Tuần ${lesson.weekNumber} · Ngày ${lesson.dayNumber} — ${lesson.weekTitleVi}`,
        lastStudy.date ? formatDateTime(lastStudy.date) : 'Chưa làm bài',
        lastLesson ? `W${lastLesson.weekNumber}·D${lastLesson.dayNumber}` : '',
        formatDateTime(l.createdAt),
        formatDateTime(l.updatedAt),
      ];
    });

    const csvContent =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `escapeless-hoc-vien-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            ESCAPELESS · {languageMode === 'en' ? 'Admin Dashboard' : 'Quản trị học viên'} ·{' '}
            <span className="font-mono text-slate-700 dark:text-slate-200">{adminEmail}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {languageMode === 'en' ? 'Learner Directory & 1-on-1 Inbox' : 'Quản trị Học viên & Kèm 1-1'}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={loading || loadingCoaching || loadingReviews}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading || loadingCoaching || loadingReviews ? 'animate-spin' : ''}`}
            />
            <span>{languageMode === 'en' ? 'Refresh' : 'Làm mới'}</span>
          </button>

          {activeTab === 'learners' && (
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredLearners.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] disabled:bg-slate-300 dark:disabled:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{languageMode === 'en' ? 'Export CSV' : 'Xuất CSV'}</span>
            </button>
          )}

          {activeTab === 'reviews' && (
            <button
              type="button"
              onClick={handleExportReviewsCsv}
              disabled={filteredReviews.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] disabled:bg-slate-300 dark:disabled:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{languageMode === 'en' ? 'Export Reviews CSV' : 'Xuất CSV đánh giá'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary Tab Bar: Learners vs. 1-on-1 Coaching Requests vs. Material Reviews */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab('learners')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'learners'
              ? 'bg-[#18181B] dark:bg-white text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>{languageMode === 'en' ? `Learners (${totalLearners})` : `Học viên (${totalLearners})`}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('coaching')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'coaching'
              ? 'bg-[#18181B] dark:bg-white text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <CalendarClock className="w-4 h-4 shrink-0" />
          <span>
            {languageMode === 'en' ? '1-on-1 Requests' : 'Yêu cầu kèm 1-1'}
          </span>
          {pendingCoachingCount > 0 && (
            <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold rounded-md bg-[#10A37F] text-white">
              {pendingCoachingCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'reviews'
              ? 'bg-[#18181B] dark:bg-white text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <MessageSquareHeart className="w-4 h-4 shrink-0" />
          <span>
            {languageMode === 'en' ? 'Material Reviews' : 'Đánh giá tài liệu'}
          </span>
          {newReviewsCount > 0 && (
            <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold rounded-md bg-amber-500 text-white">
              {newReviewsCount}
            </span>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 text-xs text-[#991B1B] dark:text-rose-200 bg-[#FEF2F2] dark:bg-rose-950/50 border border-[#FECACA] dark:border-rose-800 rounded-xl p-4">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 2: 1-ON-1 COACHING REQUESTS INBOX */}
      {activeTab === 'coaching' && (
        <section className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-600 dark:text-slate-300">
              {languageMode === 'en'
                ? `${coachingRequests.length} total requests · ${pendingCoachingCount} pending`
                : `Tổng ${coachingRequests.length} yêu cầu · ${pendingCoachingCount} đang chờ liên hệ`}
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(
                [
                  { id: 'all', vi: 'Tất cả', en: 'All' },
                  { id: 'pending', vi: 'Chờ liên hệ', en: 'Pending' },
                  { id: 'contacted', vi: 'Đã nhắn lại', en: 'Contacted' },
                  { id: 'scheduled', vi: 'Đã chốt lịch', en: 'Scheduled' },
                  { id: 'archived', vi: 'Lưu trữ', en: 'Archived' },
                ] as { id: CoachingFilter; vi: string; en: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCoachingFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    coachingFilter === tab.id
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {languageMode === 'en' ? tab.en : tab.vi}
                </button>
              ))}
            </div>
          </div>

          {loadingCoaching ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-[#10A37F]" />
              <span>
                {languageMode === 'en'
                  ? 'Loading 1-on-1 coaching requests…'
                  : 'Đang tải danh sách yêu cầu kèm 1-1…'}
              </span>
            </div>
          ) : filteredCoachingRequests.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-2">
              <CalendarClock className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {languageMode === 'en'
                  ? 'No 1-on-1 requests in this view yet'
                  : 'Chưa có yêu cầu kèm 1-1 nào trong mục này'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en'
                  ? 'Whenever a signed-in learner submits the 1-on-1 form, it appears here immediately.'
                  : 'Ngay khi học viên bấm gửi form đăng ký kèm 1-1, thông tin sẽ xuất hiện trực tiếp tại đây.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCoachingRequests.map((req) => {
                const st = COACHING_STATUS_STYLES[req.status];

                return (
                  <div
                    key={req.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {req.learnerName}
                          </h3>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border ${st.cls}`}
                          >
                            {languageMode === 'en' ? st.en : st.vi}
                          </span>
                          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            · {req.completedCount} {languageMode === 'en' ? 'lessons done' : 'bài đã xong'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-mono font-semibold text-[#047857] dark:text-emerald-400">
                            {req.contact}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(req.contact);
                              setCopiedContactId(req.id);
                              window.setTimeout(() => setCopiedContactId(null), 1500);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-md"
                          >
                            {copiedContactId === req.id ? (
                              <Check className="w-3 h-3 text-[#10A37F]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedContactId === req.id ? 'Đã chép' : 'Chép'}</span>
                          </button>
                          <span className="text-slate-400">·</span>
                          <span>{formatDateTime(req.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3">
                        <div className="text-slate-500 dark:text-slate-400 font-medium mb-1">
                          {languageMode === 'en' ? 'Preferred Schedule' : 'Khung giờ mong muốn'}
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {req.schedule || '—'}
                        </div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3">
                        <div className="text-slate-500 dark:text-slate-400 font-medium mb-1">
                          {languageMode === 'en' ? 'Focus / Speaking Goal' : 'Điểm muốn được sửa kỹ'}
                        </div>
                        <div className="text-slate-800 dark:text-slate-200 leading-relaxed">
                          {req.trickySounds || '—'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        maxLength={500}
                        value={coachingNoteDraft[req.id] ?? req.adminNote}
                        onChange={(e) =>
                          setCoachingNoteDraft((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder={
                          languageMode === 'en'
                            ? 'Internal admin note (e.g. confirmed Sat 9:00 AM via Google Meet)…'
                            : 'Ghi chú nội bộ của Admin (vd: đã chốt Thứ 7 9h sáng qua Google Meet)…'
                        }
                        className="flex-1 min-w-[220px] px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#10A37F]"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['pending', 'contacted', 'scheduled', 'archived'] as CoachingRequestStatus[]).map(
                          (statusOption) => (
                            <button
                              key={statusOption}
                              type="button"
                              disabled={savingReqId === req.id}
                              onClick={() => handleUpdateCoachingStatus(req, statusOption)}
                              className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                                req.status === statusOption
                                  ? 'bg-[#18181B] dark:bg-white text-white dark:text-slate-950 border-transparent'
                                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {languageMode === 'en'
                                ? COACHING_STATUS_STYLES[statusOption].en
                                : COACHING_STATUS_STYLES[statusOption].vi}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: POST-LESSON MATERIAL REVIEWS & FEEDBACK */}
      {activeTab === 'reviews' && (
        <section className="space-y-4">
          {/* 4-Column Quality Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Total Reviews' : 'Tổng đánh giá'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {lessonReviews.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? `${newReviewsCount} unread new` : `${newReviewsCount} góp ý mới chưa xem`}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Average Score' : 'Điểm trung bình'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
                {lessonReviews.length > 0 ? `${avgReviewRating.toFixed(1)} / 5` : '—'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'across all rated lessons' : 'trên toàn bộ bài đã đánh giá'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? '“Just Right” Pace' : 'Tỷ lệ vừa sức'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-[#047857] dark:text-emerald-400">
                {lessonReviews.length > 0 ? `${justRightReviewRatio}%` : '—'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'learners say level fits well' : 'học viên thấy độ khó hợp lý'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Needs Attention (≤ 3★)' : 'Cần chú ý (≤ 3 sao)'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">
                {lowRatingReviewsCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'priority lessons to refine' : 'bài ưu tiên xem để tinh chỉnh'}
              </div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={reviewSearchQuery}
                onChange={(e) => setReviewSearchQuery(e.target.value)}
                placeholder={
                  languageMode === 'en'
                    ? 'Search by week, lesson, learner, or comment…'
                    : 'Tìm theo tuần, tên bài, học viên hoặc nội dung góp ý…'
                }
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#10A37F]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {(
                  [
                    { id: 'all', vi: 'Tất cả', en: 'All' },
                    { id: 'new', vi: 'Mới nhận', en: 'New' },
                    { id: 'reviewed', vi: 'Đã xem', en: 'Reviewed' },
                    { id: 'resolved', vi: 'Đã chỉnh bài', en: 'Adjusted' },
                  ] as { id: ReviewStatusFilter; vi: string; en: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReviewStatusFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      reviewStatusFilter === tab.id
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {languageMode === 'en' ? tab.en : tab.vi}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {(
                  [
                    { id: 'all', vi: 'Mọi sao', en: 'All ★' },
                    { id: 'low', vi: '≤ 3 sao', en: '≤ 3★' },
                    { id: 'high', vi: '4–5 sao', en: '4–5★' },
                  ] as { id: ReviewRatingFilter; vi: string; en: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReviewRatingFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      reviewRatingFilter === tab.id
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {languageMode === 'en' ? tab.en : tab.vi}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loadingReviews ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-[#10A37F]" />
              <span>
                {languageMode === 'en'
                  ? 'Loading lesson material reviews…'
                  : 'Đang tải danh sách đánh giá tài liệu…'}
              </span>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-2">
              <MessageSquareHeart className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {languageMode === 'en'
                  ? 'No material reviews in this filter yet'
                  : 'Chưa có đánh giá tài liệu nào trong bộ lọc này'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en'
                  ? 'As soon as learners rate a lesson at the bottom of the page, their feedback appears here.'
                  : 'Ngay khi học viên chấm sao và gửi góp ý ở cuối mỗi bài học, nội dung sẽ hiện trực tiếp tại đây.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((rev) => {
                const diffLabel = REVIEW_DIFF_LABELS[rev.difficulty];
                const statusLabel = REVIEW_STATUS_LABELS[rev.status];

                return (
                  <div
                    key={rev.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-[#00897B] dark:text-emerald-400">
                            {languageMode === 'en'
                              ? `Week ${rev.weekNumber} · Day ${rev.dayNumber}`
                              : `Tuần ${rev.weekNumber} · Ngày ${rev.dayNumber}`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{rev.lessonId}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              rev.status === 'new'
                                ? 'text-amber-600 dark:text-amber-400'
                                : rev.status === 'resolved'
                                  ? 'text-[#047857] dark:text-emerald-400'
                                  : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {languageMode === 'en' ? statusLabel.en : statusLabel.vi}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {rev.lessonTitle || rev.lessonId}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            {rev.learnerName}
                          </span>
                          {rev.learnerEmail && (
                            <>
                              <span aria-hidden="true" className="text-slate-400">·</span>
                              <span className="font-mono text-slate-500 dark:text-slate-400">
                                {rev.learnerEmail}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true" className="text-slate-400">·</span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {formatDateTime(rev.updatedAt || rev.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:items-end gap-1 shrink-0">
                        <div className="inline-flex items-center gap-1 text-amber-500">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= rev.rating
                                  ? 'fill-current'
                                  : 'text-slate-200 dark:text-slate-700'
                              }`}
                            />
                          ))}
                          <span className="ml-1 text-xs font-mono font-bold text-slate-800 dark:text-slate-100">
                            {rev.rating}/5
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          <span
                            className={`font-semibold ${
                              rev.difficulty === 'too_hard'
                                ? 'text-rose-600 dark:text-rose-400'
                                : rev.difficulty === 'too_easy'
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : 'text-[#047857] dark:text-emerald-400'
                            }`}
                          >
                            {languageMode === 'en' ? diffLabel.en : diffLabel.vi}
                          </span>
                          {rev.tags.length > 0 && (
                            <span>
                              {' · '}
                              {rev.tags
                                .map((t) =>
                                  languageMode === 'en'
                                    ? REVIEW_TAG_LABELS[t].en
                                    : REVIEW_TAG_LABELS[t].vi
                                )
                                .join(' · ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {rev.comment && (
                      <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        “{rev.comment}”
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        maxLength={500}
                        value={reviewNoteDraft[rev.id] ?? rev.adminNote}
                        onChange={(e) =>
                          setReviewNoteDraft((prev) => ({ ...prev, [rev.id]: e.target.value }))
                        }
                        placeholder={
                          languageMode === 'en'
                            ? 'Admin note (e.g. simplified pattern 2, re-checked IPA)…'
                            : 'Ghi chú chỉnh sửa của Admin (vd: đã bổ sung ví dụ dễ hơn ở mục 03)…'
                        }
                        className="flex-1 min-w-[220px] px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#10A37F]"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['new', 'reviewed', 'resolved'] as LessonReviewStatus[]).map(
                          (statusOption) => (
                            <button
                              key={statusOption}
                              type="button"
                              disabled={savingReviewId === rev.id}
                              onClick={() => handleUpdateReviewStatus(rev, statusOption)}
                              className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                                rev.status === statusOption
                                  ? 'bg-[#18181B] dark:bg-white text-white dark:text-slate-950 border-transparent'
                                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {languageMode === 'en'
                                ? REVIEW_STATUS_LABELS[statusOption].en
                                : REVIEW_STATUS_LABELS[statusOption].vi}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 1: LEARNER DIRECTORY & PROGRESS */}
      {activeTab === 'learners' && (
        <>
          {/* 4-Column KPI Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Total Learners' : 'Tổng học viên'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {totalLearners}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'registered via Gmail' : 'tài khoản đã đăng ký'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Started Learning' : 'Đã bắt đầu học'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {activeLearners}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'completed ≥ 1 lesson' : 'hoàn thành từ 1 bài trở lên'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Completed 1+ Week' : 'Xong từ 1 tuần trở lên'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-[#047857] dark:text-emerald-400">
                {completedOnePlusWeeks}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'completed 7+ lessons' : 'đạt từ 7 bài trở lên'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Avg. Lessons Done' : 'Trung bình bài đã xong'}
              </div>
              <div className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {avgCompleted.toFixed(1)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en'
                  ? `out of ${totalPublishedLessons.toLocaleString()} live lessons`
                  : `trên tổng ${totalPublishedLessons.toLocaleString()} bài đang mở`}
              </div>
            </div>
          </section>

          {/* Search & Filter Controls */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  languageMode === 'en'
                    ? 'Search by learner name or Gmail…'
                    : 'Tìm theo tên học viên hoặc Gmail…'
                }
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:border-[#10A37F]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {[
                  { id: 'all' as ProgressFilter, vi: 'Tất cả', en: 'All' },
                  { id: 'not_started' as ProgressFilter, vi: 'Mới vào (0)', en: 'New (0)' },
                  { id: 'in_progress' as ProgressFilter, vi: 'Đang học (1–6)', en: 'Active (1–6)' },
                  { id: 'week1_done' as ProgressFilter, vi: 'Đạt 1+ tuần (7+)', en: '1+ Week (7+)' },
                  { id: 'inactive_7d' as ProgressFilter, vi: 'Nghỉ ≥ 7 ngày', en: 'Inactive 7d+' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      filter === tab.id
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {languageMode === 'en' ? tab.en : tab.vi}
                  </button>
                ))}
              </div>

              <select
                aria-label={languageMode === 'en' ? 'Sort learners' : 'Sắp xếp học viên'}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as LearnerSortKey)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#10A37F]"
              >
                <option value="last_studied_desc">
                  {languageMode === 'en' ? 'Sort: Last Studied' : 'Xếp: Làm bài gần nhất'}
                </option>
                <option value="inactive_first">
                  {languageMode === 'en' ? 'Sort: Longest Inactive' : 'Xếp: Lâu chưa học nhất'}
                </option>
                <option value="progress_desc">
                  {languageMode === 'en' ? 'Sort: Most Progress' : 'Xếp: Tiến độ cao nhất'}
                </option>
                <option value="updated_desc">
                  {languageMode === 'en' ? 'Sort: Account Activity' : 'Xếp: Hoạt động tài khoản'}
                </option>
              </select>
            </div>
          </section>

          {/* Learner Directory Table */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {loading ? (
              <div className="p-12 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-[#10A37F]" />
                <span>
                  {languageMode === 'en' ? 'Loading learners…' : 'Đang tải danh sách học viên…'}
                </span>
              </div>
            ) : filteredLearners.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <Users className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {learners.length === 0
                    ? languageMode === 'en'
                      ? 'No learners registered yet'
                      : 'Chưa có học viên nào đăng ký'
                    : languageMode === 'en'
                      ? 'No learners match your search'
                      : 'Không tìm thấy học viên phù hợp với bộ lọc'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {learners.length === 0
                    ? languageMode === 'en'
                      ? 'As soon as learners sign in with Google, their name, email, and progress appear here.'
                      : 'Ngay khi học viên đăng nhập bằng Google, tên, email và tiến độ từng bài sẽ tự động hiển thị ở đây.'
                    : languageMode === 'en'
                      ? 'Try clearing your search or switching the filter tab.'
                      : 'Thử xóa từ khóa tìm kiếm hoặc chọn tab Tất cả nhé.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-5 font-semibold">
                        {languageMode === 'en' ? 'Learner' : 'Học viên'}
                      </th>
                      <th className="py-3 px-5 font-semibold">
                        {languageMode === 'en' ? 'Placement' : 'Đầu vào'}
                      </th>
                      <th className="py-3 px-5 font-semibold">
                        {languageMode === 'en' ? 'Current Lesson' : 'Bài đang học'}
                      </th>
                      <th className="py-3 px-5 font-semibold w-44">
                        {languageMode === 'en' ? 'Overall Progress' : 'Tổng tiến độ'}
                      </th>
                      <th className="py-3 px-5 font-semibold whitespace-nowrap">
                        {languageMode === 'en' ? 'Last Studied' : 'Làm bài gần nhất'}
                      </th>
                      <th className="py-3 px-5 font-semibold w-24 text-right">
                        {languageMode === 'en' ? 'Details' : 'Chi tiết'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredLearners.map((learner) => {
                      const currentLesson = getLessonMetaById(learner.currentLessonId);
                      const pct = Math.min(
                        100,
                        Math.round((learner.completedCount / totalPublishedLessons) * 100)
                      );
                      const isExpanded = expandedUid === learner.userId;
                      const detailItems = detailsByUid[learner.userId];
                      const completedSet = new Set(
                        (detailItems || []).filter((i) => i.completed).map((i) => i.lessonId)
                      );
                      const completedWeekCounts: Record<number, number> = {};
                      completedSet.forEach((id) => {
                        const parsed = parseLessonId(id);
                        if (parsed) {
                          completedWeekCounts[parsed.weekNumber] =
                            (completedWeekCounts[parsed.weekNumber] || 0) + 1;
                        }
                      });
                      const activeWeekNumbers = Array.from(
                        new Set([
                          ...Object.keys(completedWeekCounts).map(Number),
                          currentLesson.weekNumber,
                        ])
                      ).sort((a, b) => a - b);

                      const completedLessonsList = Array.from(completedSet)
                        .map((id) => getLessonMetaById(id))
                        .sort((a, b) => a.weekNumber - b.weekNumber || a.dayNumber - b.dayNumber);

                      const lastStudy = buildLastStudySummary(
                        learner,
                        languageMode,
                        detailItems,
                        recordingsByUid[learner.userId]
                      );
                      const lastStudyLessonMeta = lastStudy.lessonId
                        ? getLessonMetaById(lastStudy.lessonId)
                        : null;
                      const learnerLearningState = learningStateByUid[learner.userId];
                      const streakStats = learnerLearningState
                        ? getStreakStats(learnerLearningState.studyDays)
                        : null;

                      const recencyToneCls =
                        lastStudy.tone === 'today'
                          ? 'text-[#047857] dark:text-emerald-400'
                          : lastStudy.tone === 'recent'
                            ? 'text-slate-700 dark:text-slate-200'
                            : lastStudy.tone === 'stale'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-400 dark:text-slate-500';

                      const recencyDotCls =
                        lastStudy.tone === 'today'
                          ? 'bg-[#10A37F]'
                          : lastStudy.tone === 'recent'
                            ? 'bg-sky-500'
                            : lastStudy.tone === 'stale'
                              ? 'bg-amber-500'
                              : 'bg-slate-300 dark:bg-slate-600';

                      return (
                        <React.Fragment key={learner.userId}>
                          <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="py-3.5 px-5">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {learner.displayName}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {learner.email || (
                                  <span className="italic text-slate-400">
                                    {languageMode === 'en'
                                      ? 'Email syncs on next login'
                                      : 'Gmail sẽ cập nhật ở lần đăng nhập tới'}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-5 whitespace-nowrap">
                              {learner.recommendedWeek ? (
                                <div>
                                  <div className="text-xs font-semibold text-[#047857] dark:text-emerald-400">
                                    {languageMode === 'en'
                                      ? `Week ${learner.recommendedWeek}`
                                      : `Tuần ${learner.recommendedWeek}`}
                                  </div>
                                  {typeof learner.placementScore === 'number' && (
                                    <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                      {learner.placementScore}/12
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">
                                  {languageMode === 'en' ? 'Not taken' : 'Chưa test'}
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-5">
                              <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {languageMode === 'en'
                                  ? `Week ${currentLesson.weekNumber} · Day ${currentLesson.dayNumber}`
                                  : `Tuần ${currentLesson.weekNumber} · Ngày ${currentLesson.dayNumber}`}
                              </div>
                              <div className="text-sm text-slate-800 dark:text-slate-200 font-medium">
                                {languageMode === 'en' ? currentLesson.weekTitleEn : currentLesson.weekTitleVi}
                              </div>
                            </td>

                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-2.5">
                                <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#10A37F] transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-xs font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                                  {learner.completedCount}/{totalPublishedLessons}
                                </span>
                              </div>
                            </td>

                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${recencyToneCls}`}>
                                <span className={`w-2 h-2 rounded-full shrink-0 ${recencyDotCls}`} />
                                <span>{lastStudy.relativeLabel}</span>
                              </div>
                              {lastStudy.date && (
                                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                                  {formatDateTime(lastStudy.date)}
                                  {lastStudyLessonMeta && (
                                    <span className="ml-1.5 text-slate-400 dark:text-slate-500">
                                      · W{lastStudyLessonMeta.weekNumber}·D{lastStudyLessonMeta.dayNumber}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => toggleExpandLearner(learner.userId)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D8A6B] dark:text-emerald-400 hover:underline whitespace-nowrap"
                              >
                                <span>
                                  {isExpanded
                                    ? languageMode === 'en'
                                      ? 'Hide'
                                      : 'Thu gọn'
                                    : languageMode === 'en'
                                      ? 'View'
                                      : 'Xem bài'}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-slate-50/70 dark:bg-slate-950/60">
                              <td colSpan={6} className="px-5 py-4">
                                <div className="space-y-4">
                                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                      <span>
                                        {languageMode === 'en' ? 'Last studied:' : 'Làm bài gần nhất:'}{' '}
                                        <strong className={`font-mono tabular-nums ${recencyToneCls}`}>
                                          {lastStudy.date
                                            ? `${formatDateTime(lastStudy.date)} (${lastStudy.relativeLabel})`
                                            : lastStudy.relativeLabel}
                                        </strong>
                                        {lastStudyLessonMeta && (
                                          <span className="ml-1.5 font-mono text-slate-600 dark:text-slate-300">
                                            · W{lastStudyLessonMeta.weekNumber}·D{lastStudyLessonMeta.dayNumber}
                                          </span>
                                        )}
                                      </span>
                                      {streakStats && (
                                        <span>
                                          {languageMode === 'en' ? 'Streak:' : 'Chuỗi học:'}{' '}
                                          <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                                            {streakStats.streak}{' '}
                                            {languageMode === 'en' ? 'days' : 'ngày'}
                                          </strong>
                                          {learnerLearningState && learnerLearningState.studyDays.length > 0 && (
                                            <span className="ml-1 text-slate-400">
                                              ({learnerLearningState.studyDays.length}{' '}
                                              {languageMode === 'en' ? 'total days' : 'ngày đã học'})
                                            </span>
                                          )}
                                        </span>
                                      )}
                                      <span>
                                        {languageMode === 'en' ? 'Joined:' : 'Ngày tham gia:'}{' '}
                                        <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                                          {formatDateTime(learner.createdAt)}
                                        </strong>
                                      </span>
                                    </div>
                                    <span>
                                      {languageMode === 'en' ? 'Voice:' : 'Giọng nghe:'}{' '}
                                      <strong className="text-slate-700 dark:text-slate-200">
                                        {learner.preferredVoice}
                                      </strong>{' '}
                                      · {languageMode === 'en' ? 'View:' : 'Hiển thị:'}{' '}
                                      <strong className="text-slate-700 dark:text-slate-200">
                                        {learner.languageMode}
                                      </strong>
                                    </span>
                                  </div>

                                  {/* Admin: Assign Starting Week */}
                                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                                    <div className="text-xs text-slate-600 dark:text-slate-300">
                                      <span className="font-semibold text-slate-800 dark:text-white">
                                        {languageMode === 'en' ? 'Assign Starting Week:' : 'Xếp tuần bắt đầu:'}
                                      </span>{' '}
                                      <span>
                                        {languageMode === 'en'
                                          ? 'Unlocks all weeks before the chosen week and opens Day 1.'
                                          : 'Mở khóa các tuần trước đó và đưa học viên tới Ngày 1 của tuần được chọn.'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <select
                                        value={weekDraftByUid[learner.userId] ?? learner.recommendedWeek ?? 1}
                                        onChange={(e) =>
                                          setWeekDraftByUid((prev) => ({
                                            ...prev,
                                            [learner.userId]: Number(e.target.value),
                                          }))
                                        }
                                        className="max-w-[260px] px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#10A37F]"
                                      >
                                        {publishedWeeks.map((w) => (
                                          <option key={w.weekNumber} value={w.weekNumber}>
                                            {languageMode === 'en'
                                              ? `W${w.weekNumber} · ${w.title.en}`
                                              : `T${w.weekNumber} · ${w.title.vi}`}
                                          </option>
                                        ))}
                                      </select>
                                      <button
                                        type="button"
                                        onClick={() => handleAssignStartWeek(learner)}
                                        disabled={savingWeekUid === learner.userId}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                                      >
                                        {savingWeekUid === learner.userId && (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        )}
                                        <span>{languageMode === 'en' ? 'Apply' : 'Lưu tuần'}</span>
                                      </button>
                                      {savedWeekUid === learner.userId && (
                                        <span className="text-xs font-semibold text-[#047857] dark:text-emerald-400">
                                          {languageMode === 'en' ? 'Saved' : 'Đã lưu'}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {loadingDetailUid === learner.userId ? (
                                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-2">
                                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#10A37F]" />
                                      <span>
                                        {languageMode === 'en'
                                          ? 'Loading completed lessons…'
                                          : 'Đang tải chi tiết từng bài…'}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="space-y-3">
                                      {/* Scalable 6-Stage CEFR Progress Strip (replaces 596-tile grid) */}
                                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                                        {CEFR_STAGES.map((stage) => {
                                          let stageDone = 0;
                                          for (let w = stage.weekStart; w <= stage.weekEnd; w += 1) {
                                            stageDone += completedWeekCounts[w] || 0;
                                          }
                                          const stageTotal = stage.totalWeeks * 7;
                                          return (
                                            <div
                                              key={stage.id}
                                              className={`px-3 py-2 rounded-xl border text-xs ${
                                                stageDone > 0
                                                  ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#065F46] dark:text-emerald-300'
                                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                                              }`}
                                            >
                                              <div className="font-semibold">{stage.code}</div>
                                              <div className="font-mono tabular-nums mt-0.5">
                                                {stageDone}/{stageTotal}
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>

                                      {/* Active / Completed Weeks Strip */}
                                      {activeWeekNumbers.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                          {activeWeekNumbers.slice(0, 40).map((weekNum) => {
                                            const weekDoneCount = completedWeekCounts[weekNum] || 0;
                                            const wMeta = publishedWeeks.find(
                                              (w) => w.weekNumber === weekNum
                                            );
                                            return (
                                              <div
                                                key={weekNum}
                                                title={
                                                  wMeta
                                                    ? `Tuần ${weekNum}: ${wMeta.title.vi} (${weekDoneCount}/7)`
                                                    : `Tuần ${weekNum} (${weekDoneCount}/7)`
                                                }
                                                className={`px-2.5 py-1 rounded-lg border font-mono tabular-nums text-xs ${
                                                  weekDoneCount === 7
                                                    ? 'bg-[#ECFDF5] dark:bg-emerald-950/60 border-[#10A37F] text-[#047857] dark:text-emerald-300 font-semibold'
                                                    : weekDoneCount > 0
                                                      ? 'bg-[#ECFDF5]/60 dark:bg-emerald-950/30 border-[#A7F3D0] dark:border-emerald-800 text-[#065F46] dark:text-emerald-300'
                                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                                                }`}
                                              >
                                                W{weekNum} · {weekDoneCount}/7
                                              </div>
                                            );
                                          })}
                                          {activeWeekNumbers.length > 40 && (
                                            <span className="px-2.5 py-1 text-xs text-slate-500 dark:text-slate-400">
                                              +{activeWeekNumbers.length - 40} tuần khác
                                            </span>
                                          )}
                                        </div>
                                      )}

                                      {completedLessonsList.length > 0 ? (
                                        <div className="space-y-1.5">
                                          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                            {languageMode === 'en'
                                              ? `Completed lessons (${completedLessonsList.length}):`
                                              : `Các bài đã hoàn thành (${completedLessonsList.length} bài):`}
                                          </div>
                                          <div className="flex flex-wrap gap-1.5">
                                            {completedLessonsList.slice(0, 35).map((lesson) => (
                                              <span
                                                key={lesson.id}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#A7F3D0] dark:border-emerald-800 text-[#065F46] dark:text-emerald-300 text-xs"
                                              >
                                                <CheckCircle2 className="w-3 h-3 text-[#10A37F] shrink-0" />
                                                <span className="font-mono tabular-nums">
                                                  W{lesson.weekNumber}·D{lesson.dayNumber}
                                                </span>
                                                <span className="truncate max-w-[180px]">
                                                  {lesson.weekTitleVi}
                                                </span>
                                              </span>
                                            ))}
                                            {completedLessonsList.length > 35 && (
                                              <span className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400">
                                                +{completedLessonsList.length - 35} bài khác
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                          {languageMode === 'en'
                                            ? 'No lessons completed yet.'
                                            : 'Học viên chưa đánh dấu hoàn thành bài nào.'}
                                        </div>
                                      )}

                                      {/* Daily Voice Recordings for Comparison */}
                                      {(recordingsByUid[learner.userId] || []).length > 0 && (
                                        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
                                          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                            <Mic className="w-3.5 h-3.5 text-[#10A37F]" />
                                            <span>
                                              {languageMode === 'en'
                                                ? `Daily voice recordings (${recordingsByUid[learner.userId].length}):`
                                                : `Bản thu âm đối chiếu theo ngày (${recordingsByUid[learner.userId].length}):`}
                                            </span>
                                          </div>
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {recordingsByUid[learner.userId].map((rec) => {
                                              const recLesson = getLessonMetaById(rec.lessonId);
                                              const playUrl = recordingUrls[rec.path];
                                              return (
                                                <div
                                                  key={`${rec.lessonId}-${rec.day}`}
                                                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 space-y-2"
                                                >
                                                  <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                                                      <span className="font-mono text-[#047857] dark:text-emerald-400">
                                                        W{recLesson.weekNumber}·D{recLesson.dayNumber}
                                                      </span>{' '}
                                                      · {rec.day} ({rec.durationSec}s)
                                                    </span>
                                                    {!playUrl && (
                                                      <button
                                                        type="button"
                                                        onClick={() => handleLoadRecordingUrl(rec.path)}
                                                        disabled={loadingRecPath === rec.path}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] rounded-lg whitespace-nowrap shrink-0"
                                                      >
                                                        {loadingRecPath === rec.path ? (
                                                          <Loader2 className="w-3 h-3 animate-spin" />
                                                        ) : (
                                                          <Volume2 className="w-3 h-3" />
                                                        )}
                                                        <span>{languageMode === 'en' ? 'Listen' : 'Nghe'}</span>
                                                      </button>
                                                    )}
                                                  </div>
                                                  {playUrl && (
                                                    <audio
                                                      key={playUrl}
                                                      controls
                                                      playsInline
                                                      preload="metadata"
                                                      src={playUrl}
                                                      className="w-full h-8"
                                                    />
                                                  )}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      )}

                                      {/* Error Bank & AI Feedback Assistant (2-step Week + Day selector) */}
                                      <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <div className="text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                                            <BookMarked className="w-3.5 h-3.5 text-[#10A37F]" />
                                            <span>
                                              {languageMode === 'en'
                                                ? `Learner Error Bank (${(errorBankByUid[learner.userId] || []).length})`
                                                : `Error Bank · Sổ tay lỗi của học viên (${(errorBankByUid[learner.userId] || []).length})`}
                                            </span>
                                          </div>
                                        </div>

                                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
                                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                            <select
                                              aria-label="Select week"
                                              value={ebParsed.weekNumber}
                                              onChange={(e) =>
                                                setEbLessonId(
                                                  getLessonId(Number(e.target.value), ebParsed.dayNumber)
                                                )
                                              }
                                              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                                            >
                                              {publishedWeeks.map((w) => (
                                                <option key={w.weekNumber} value={w.weekNumber}>
                                                  W{w.weekNumber} — {w.title.vi}
                                                </option>
                                              ))}
                                            </select>
                                            <select
                                              aria-label="Select day"
                                              value={ebParsed.dayNumber}
                                              onChange={(e) =>
                                                setEbLessonId(
                                                  getLessonId(ebParsed.weekNumber, Number(e.target.value))
                                                )
                                              }
                                              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                                            >
                                              {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => (
                                                <option key={dayNum} value={dayNum}>
                                                  {languageMode === 'en' ? `Day ${dayNum}` : `Ngày ${dayNum}`}
                                                </option>
                                              ))}
                                            </select>
                                            <select
                                              aria-label="Select category"
                                              value={ebCategory}
                                              onChange={(e) =>
                                                setEbCategory(e.target.value as ErrorBankCategory)
                                              }
                                              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                                            >
                                              <option value="pronunciation">Phát âm (Pronunciation)</option>
                                              <option value="grammar">Ngữ pháp (Grammar)</option>
                                              <option value="vocabulary">Từ vựng (Vocabulary)</option>
                                              <option value="fluency">Trôi chảy (Fluency)</option>
                                            </select>
                                          </div>

                                          <div className="flex flex-wrap items-center gap-2">
                                            <input
                                              type="text"
                                              value={ebDraftNote}
                                              onChange={(e) => setEbDraftNote(e.target.value)}
                                              placeholder="Ghi chú nhanh lỗi học viên (vd: quên âm cuối /m/ ở name, nói 'My name An' thiếu is)…"
                                              className="flex-1 min-w-[220px] px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#10A37F]"
                                            />
                                            <button
                                              type="button"
                                              onClick={handleAiTuneFeedback}
                                              disabled={tuningAi || (!ebDraftNote.trim() && !ebMistake.trim())}
                                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#A7F3D0] dark:border-emerald-800 hover:bg-[#D1FAE5] disabled:opacity-50 rounded-lg whitespace-nowrap"
                                            >
                                              {tuningAi ? (
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                              ) : (
                                                <Sparkles className="w-3.5 h-3.5" />
                                              )}
                                              <span>AI tinh chỉnh &amp; giải nghĩa</span>
                                            </button>
                                          </div>

                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            <input
                                              type="text"
                                              value={ebMistake}
                                              onChange={(e) => setEbMistake(e.target.value)}
                                              placeholder="Lỗi / câu học viên nói"
                                              className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                                            />
                                            <div className="flex items-center gap-1.5">
                                              <input
                                                type="text"
                                                value={ebCorrected}
                                                onChange={(e) => setEbCorrected(e.target.value)}
                                                placeholder="Câu tiếng Anh chuẩn tự nhiên"
                                                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                                              />
                                              {ebCorrected.trim() && (
                                                <button
                                                  type="button"
                                                  onClick={() => speakText(ebCorrected.trim(), { rate: 1.0 })}
                                                  title="Nghe thử câu chuẩn"
                                                  className="p-1.5 text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 rounded-lg hover:bg-[#D1FAE5]"
                                                >
                                                  <Volume2 className="w-3.5 h-3.5" />
                                                </button>
                                              )}
                                            </div>
                                          </div>

                                          <textarea
                                            rows={2}
                                            value={ebExplainVi}
                                            onChange={(e) => setEbExplainVi(e.target.value)}
                                            placeholder="Giải thích ngắn gọn & mẹo sửa cho học viên (Tiếng Việt)…"
                                            className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                                          />

                                          <div className="flex flex-wrap items-center justify-between gap-2">
                                            {ebError ? (
                                              <span className="text-xs text-[#991B1B] dark:text-rose-300">
                                                {ebError}
                                              </span>
                                            ) : (
                                              <span />
                                            )}
                                            <button
                                              type="button"
                                              onClick={() => handleSaveErrorBankEntry(learner.userId)}
                                              disabled={
                                                savingEb ||
                                                (!ebMistake.trim() && !ebCorrected.trim() && !ebExplainVi.trim())
                                              }
                                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] disabled:opacity-50 rounded-lg"
                                            >
                                              {savingEb && <Loader2 className="w-3 h-3 animate-spin" />}
                                              <span>Lưu vào Error Bank</span>
                                            </button>
                                          </div>
                                        </div>

                                        {(errorBankByUid[learner.userId] || []).length > 0 && (
                                          <div className="space-y-2">
                                            {errorBankByUid[learner.userId].map((eb) => {
                                              const ebLesson = getLessonMetaById(eb.lessonId);
                                              return (
                                                <div
                                                  key={eb.id}
                                                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs space-y-1"
                                                >
                                                  <div className="flex items-center justify-between gap-2">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                      <span className="font-mono font-semibold text-[#047857] dark:text-emerald-400">
                                                        W{ebLesson.weekNumber}·D{ebLesson.dayNumber}
                                                      </span>
                                                      <span className="text-slate-400">· {eb.day}</span>
                                                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs uppercase">
                                                        {eb.category}
                                                      </span>
                                                    </div>
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        handleDeleteErrorBankEntry(learner.userId, eb.id)
                                                      }
                                                      className="text-slate-400 hover:text-[#DC2626] p-1"
                                                      title="Xóa mục này"
                                                    >
                                                      <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                  </div>
                                                  {eb.learnerMistake && (
                                                    <div className="text-slate-600 dark:text-slate-300">
                                                      <span className="font-medium text-slate-500 dark:text-slate-400">
                                                        Điểm cần sửa:
                                                      </span>{' '}
                                                      <span className="text-[#B91C1C] dark:text-rose-400 font-medium">
                                                        {eb.learnerMistake}
                                                      </span>
                                                    </div>
                                                  )}
                                                  {eb.correctedEn && (
                                                    <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                                                      <span>→ {eb.correctedEn}</span>
                                                      <button
                                                        type="button"
                                                        onClick={() => speakText(eb.correctedEn, { rate: 1.0 })}
                                                        className="text-[#10A37F] hover:text-[#047857]"
                                                      >
                                                        <Volume2 className="w-3.5 h-3.5" />
                                                      </button>
                                                    </div>
                                                  )}
                                                  {eb.explanationVi && (
                                                    <div className="text-slate-600 dark:text-slate-300">
                                                      {eb.explanationVi}
                                                    </div>
                                                  )}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Pagination */}
          {!loading && learners.length > 0 && (
            <section className="flex flex-col items-center gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                {languageMode === 'en'
                  ? `Showing ${loadedCount} of ${totalLearners} learners (most recent activity first). Search, filters and CSV export apply to loaded learners.`
                  : `Đang hiển thị ${loadedCount}/${totalLearners} học viên (hoạt động gần nhất lên trước). Tìm kiếm, bộ lọc và xuất CSV áp dụng cho các học viên đã tải.`}
              </p>
              {hasMore && (
                <button
                  type="button"
                  onClick={loadMoreLearners}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap"
                >
                  {loadingMore ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#10A37F]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {languageMode === 'en'
                      ? `Load ${ADMIN_PAGE_SIZE} more`
                      : `Tải thêm ${ADMIN_PAGE_SIZE} học viên`}
                  </span>
                </button>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};
