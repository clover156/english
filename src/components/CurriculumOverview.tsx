import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookMarked,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  Flame,
  Headphones,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { CefrStage, LanguageMode, LessonDay, VocabItem, WeekSyllabusItem } from '../types/curriculum';
import { PlacementResult } from '../data/placementTest';
import {
  TOTAL_PUBLISHED_LESSONS,
  getFirstLessonIdForWeek,
  getLessonId,
  parseLessonId,
} from '../data/curriculum';
import { ErrorBankEntry } from '../lib/firebase';
import { getWeekTheme } from './LessonIllustration';
import { getWeekScene, SceneAsset } from '../utils/practiceBuilders';
import { speakText } from '../utils/speech';
import { VOCAB_POS_META, formatPosBadge, resolveVocabPos } from '../utils/vocabPos';
import { InteractiveText } from './InteractiveText';
import { HabitKickstartCard } from './HabitKickstartCard';
import { ExtraListeningSection } from './ExtraListeningSection';
import {
  buildHandsFreePlaylistFromLesson,
  HandsFreeReflexModal,
} from './HandsFreeReflexModal';
import { ConfettiBurst } from './ConfettiBurst';
import { WeekCalendarDay } from '../utils/streak';
import { ReminderPreferences, formatReminderHour } from '../utils/reminders';
import { MotivationVision } from '../data/motivationVisions';
import {
  pickCheer,
  playMiniFanfare,
  playSoftTick,
  playSuccessPop,
  smoothScrollToElement,
} from '../utils/feedbackFx';

interface CurriculumOverviewProps {
  lessons: LessonDay[];
  loadingWeek?: boolean;
  onEnsureWeekLoaded?: (weekNumber: number) => void;
  syllabus: WeekSyllabusItem[];
  cefrStages: CefrStage[];
  selectedLessonId: string;
  languageMode: LanguageMode;
  showIpa: boolean;
  completedIds: string[];
  isLessonUnlocked: (lesson: LessonDay) => boolean;
  onOpenLesson: (id: string, options?: { quickMode?: boolean }) => void;
  user: User | null;
  syncingCloud: boolean;
  onSignIn: () => void;
  placementResult: PlacementResult | null;
  onOpenPlacement: () => void;
  onOpenCheckpoint?: () => void;
  earnedBadgeCount?: number;
  onOpenCoaching: () => void;
  errorBankEntries?: ErrorBankEntry[];
  streak?: number;
  studiedToday?: boolean;
  shieldAvailableThisWeek?: boolean;
  shieldUsedForYesterday?: boolean;
  weekCalendar?: WeekCalendarDay[];
  personalGoal?: string;
  onSavePersonalGoal?: (goal: string) => void;
  reminderPrefs?: ReminderPreferences;
  onOpenReminderModal?: () => void;
  activeVision?: MotivationVision;
  onOpenMotivationModal?: () => void;
  onOpenStreakModal?: () => void;
  autoExpandKickstart?: boolean;
  onCompleteKickstart?: (lessonId: string) => void;
  onCompleteQuickReview?: () => void;
}

interface MicroReviewCard {
  item: VocabItem;
  weekNumber: number;
  dayNumber: number;
}

type OverviewTab = 'weeks' | 'quick' | 'extra';

export const CurriculumOverview: React.FC<CurriculumOverviewProps> = ({
  lessons,
  loadingWeek = false,
  onEnsureWeekLoaded,
  syllabus,
  cefrStages,
  selectedLessonId,
  languageMode,
  showIpa,
  completedIds,
  isLessonUnlocked,
  onOpenLesson,
  user,
  syncingCloud,
  onSignIn,
  placementResult,
  onOpenPlacement,
  onOpenCheckpoint,
  earnedBadgeCount = 0,
  errorBankEntries = [],
  streak = 0,
  studiedToday = false,
  shieldAvailableThisWeek = true,
  shieldUsedForYesterday = false,
  weekCalendar = [],
  personalGoal = '',
  onSavePersonalGoal,
  reminderPrefs,
  onOpenReminderModal,
  activeVision,
  onOpenMotivationModal,
  onOpenStreakModal,
  autoExpandKickstart = false,
  onCompleteKickstart,
  onCompleteQuickReview,
}) => {
  const publishedWeeks = useMemo(
    () => syllabus.filter((w) => w.status === 'published'),
    [syllabus]
  );
  const upcomingA1Weeks = useMemo(
    () => syllabus.filter((w) => w.status === 'upcoming'),
    [syllabus]
  );
  const upcomingCefrStages = useMemo(
    () => cefrStages.filter((s) => s.publishedWeekCount === 0),
    [cefrStages]
  );

  const initialWeek = useMemo(() => {
    if (
      placementResult &&
      publishedWeeks.some((w) => w.weekNumber === placementResult.recommendedWeek)
    ) {
      return placementResult.recommendedWeek;
    }
    const parsed = parseLessonId(selectedLessonId);
    if (parsed && publishedWeeks.some((w) => w.weekNumber === parsed.weekNumber)) {
      return parsed.weekNumber;
    }
    return 1;
  }, [placementResult, publishedWeeks, selectedLessonId]);

  const [overviewTab, setOverviewTab] = useState<OverviewTab>(
    autoExpandKickstart ? 'quick' : 'weeks'
  );
  const [selectedWeek, setSelectedWeek] = useState<number>(initialWeek);
  const [showWeekCatalog, setShowWeekCatalog] = useState<boolean>(false);
  const [showCefrTable, setShowCefrTable] = useState<boolean>(false);
  const [weekFilter, setWeekFilter] = useState<
    'all' | 'a0' | 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2' | 'checkpoint'
  >('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [jumpWeekInput, setJumpWeekInput] = useState<string>('');
  const [visibleLimit, setVisibleLimit] = useState<number>(8);
  const [showUpcoming, setShowUpcoming] = useState<boolean>(false);

  // Interactive 4-word Quick Micro-Review state
  const [reviewIdx, setReviewIdx] = useState<number>(0);
  const [reviewRevealed, setReviewRevealed] = useState<boolean>(false);
  const [reviewPeekVi, setReviewPeekVi] = useState<boolean>(false);
  const [reviewFinished, setReviewFinished] = useState<boolean>(false);
  const [reviewConfetti, setReviewConfetti] = useState<boolean>(false);
  const [handsFreeOpen, setHandsFreeOpen] = useState<boolean>(false);

  const tabsAnchorRef = useRef<HTMLDivElement | null>(null);
  const confettiTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (autoExpandKickstart) {
      setOverviewTab('quick');
    }
  }, [autoExpandKickstart]);

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const parsed = parseLessonId(selectedLessonId);
    if (parsed && publishedWeeks.some((w) => w.weekNumber === parsed.weekNumber)) {
      setSelectedWeek(parsed.weekNumber);
    }
  }, [selectedLessonId, publishedWeeks]);

  useEffect(() => {
    onEnsureWeekLoaded?.(selectedWeek);
  }, [selectedWeek, onEnsureWeekLoaded]);

  useEffect(() => {
    setVisibleLimit(8);
  }, [weekFilter, searchQuery]);

  const maxPublishedWeek = useMemo(
    () => publishedWeeks.reduce((max, w) => (w.weekNumber > max ? w.weekNumber : max), 1),
    [publishedWeeks]
  );

  const handleJumpToWeek = (weekNum: number, scrollToDays = true) => {
    const clamped = Math.max(1, Math.min(maxPublishedWeek, Math.round(weekNum)));
    setSelectedWeek(clamped);
    onEnsureWeekLoaded?.(clamped);
    playSoftTick();
    if (scrollToDays) {
      setOverviewTab('weeks');
      window.requestAnimationFrame(() => {
        smoothScrollToElement(document.getElementById('week-days-panel'));
      });
    }
  };

  useEffect(() => {
    if (
      placementResult &&
      publishedWeeks.some((w) => w.weekNumber === placementResult.recommendedWeek)
    ) {
      setSelectedWeek(placementResult.recommendedWeek);
    }
  }, [placementResult, publishedWeeks]);

  const CHECKPOINT_WEEKS = useMemo(
    () =>
      new Set([
        9, 12, 19, 25, 31, 36, 46, 56, 66, 76, 86, 96, 106, 116, 126, 136, 146, 156, 166, 176,
        186, 196, 206, 216, 226, 236, 246, 256, 266, 276, 286, 296, 306, 316, 326, 336, 346,
        356, 366, 376, 386, 396, 406, 416, 421, 431, 441, 451, 461, 471, 481, 491, 501, 511,
        521, 531, 541, 551, 561, 571, 581, 591, 595, 596,
      ]),
    []
  );

  const filteredWeeks = useMemo(() => {
    let base = publishedWeeks;
    if (weekFilter === 'a0') base = publishedWeeks.filter((w) => w.weekNumber <= 12);
    else if (weekFilter === 'a1')
      base = publishedWeeks.filter((w) => w.weekNumber >= 13 && w.weekNumber <= 36);
    else if (weekFilter === 'a2')
      base = publishedWeeks.filter((w) => w.weekNumber >= 37 && w.weekNumber <= 86);
    else if (weekFilter === 'b1')
      base = publishedWeeks.filter((w) => w.weekNumber >= 87 && w.weekNumber <= 176);
    else if (weekFilter === 'b2')
      base = publishedWeeks.filter((w) => w.weekNumber >= 177 && w.weekNumber <= 286);
    else if (weekFilter === 'c1')
      base = publishedWeeks.filter((w) => w.weekNumber >= 287 && w.weekNumber <= 421);
    else if (weekFilter === 'c2')
      base = publishedWeeks.filter((w) => w.weekNumber >= 422 && w.weekNumber <= 596);
    else if (weekFilter === 'checkpoint') {
      base = publishedWeeks.filter(
        (w) =>
          CHECKPOINT_WEEKS.has(w.weekNumber) ||
          w.title.en.includes('Checkpoint') ||
          w.title.en.includes('Graduation')
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    const numeric = Number(q.replace(/^(tuần|tuan|week|w)\s*/i, ''));
    return base.filter((w) => {
      if (Number.isInteger(numeric) && numeric > 0 && w.weekNumber === numeric) return true;
      return (
        w.title.vi.toLowerCase().includes(q) ||
        w.title.en.toLowerCase().includes(q) ||
        w.focus.vi.toLowerCase().includes(q) ||
        w.focus.en.toLowerCase().includes(q) ||
        w.level.toLowerCase().includes(q)
      );
    });
  }, [publishedWeeks, weekFilter, searchQuery, CHECKPOINT_WEEKS]);

  const displayedWeeks = useMemo(() => {
    if (searchQuery.trim()) return filteredWeeks;
    return filteredWeeks.slice(0, visibleLimit);
  }, [filteredWeeks, searchQuery, visibleLimit]);

  const weekSceneMap = useMemo(() => {
    const map: Record<number, SceneAsset> = {};
    const recentKeys: Array<SceneAsset['key']> = [];
    for (const w of publishedWeeks) {
      const avoid = new Set<SceneAsset['key']>(recentKeys);
      const scene = getWeekScene(w, avoid);
      map[w.weekNumber] = scene;
      recentKeys.push(scene.key);
      if (recentKeys.length > 3) recentKeys.shift();
    }
    return map;
  }, [publishedWeeks]);

  const selectedWeekMeta =
    publishedWeeks.find((w) => w.weekNumber === selectedWeek) || publishedWeeks[0];

  const activeWeekLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.weekNumber === selectedWeek)
        .sort((a, b) => a.dayNumber - b.dayNumber),
    [lessons, selectedWeek]
  );

  const completedInActiveWeek = useMemo(() => {
    let count = 0;
    for (let d = 1; d <= 7; d += 1) {
      if (completedIds.includes(getLessonId(selectedWeek, d))) count += 1;
    }
    return count;
  }, [completedIds, selectedWeek]);

  const weekProgressMap = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const id of completedIds) {
      const parsed = parseLessonId(id);
      if (parsed) {
        counts[parsed.weekNumber] = (counts[parsed.weekNumber] || 0) + 1;
      }
    }
    return counts;
  }, [completedIds]);

  const nextActiveLesson = useMemo(() => {
    const inSelected = activeWeekLessons.find(
      (l) => isLessonUnlocked(l) && !completedIds.includes(l.id)
    );
    if (inSelected) return inSelected;
    if (activeWeekLessons.length > 0) return activeWeekLessons[0];
    return lessons[0];
  }, [activeWeekLessons, isLessonUnlocked, completedIds, lessons]);

  const handsFreePlaylist = useMemo(() => {
    if (!nextActiveLesson) return [];
    return buildHandsFreePlaylistFromLesson(nextActiveLesson);
  }, [nextActiveLesson]);

  const reviewDeck = useMemo<MicroReviewCard[]>(() => {
    const candidateLessons: LessonDay[] = [];
    const seenIds = new Set<string>();
    const pushLesson = (l?: LessonDay) => {
      if (l && !seenIds.has(l.id)) {
        seenIds.add(l.id);
        candidateLessons.push(l);
      }
    };

    for (let i = completedIds.length - 1; i >= Math.max(0, completedIds.length - 3); i -= 1) {
      pushLesson(lessons.find((l) => l.id === completedIds[i]));
    }
    pushLesson(lessons.find((l) => l.id === selectedLessonId));
    pushLesson(nextActiveLesson);
    lessons.slice(0, 4).forEach((l) => pushLesson(l));

    const deck: MicroReviewCard[] = [];
    const seenWords = new Set<string>();
    for (const l of candidateLessons) {
      for (const item of l.vocab) {
        const key = item.word.trim().toLowerCase();
        if (!seenWords.has(key)) {
          seenWords.add(key);
          deck.push({ item, weekNumber: l.weekNumber, dayNumber: l.dayNumber });
          if (deck.length >= 4) return deck;
        }
      }
    }
    return deck;
  }, [completedIds, lessons, selectedLessonId, nextActiveLesson]);

  const activeReviewCard = reviewDeck[reviewIdx % Math.max(1, reviewDeck.length)] || null;

  const isEn = languageMode === 'en';
  const firstName = user?.displayName?.split(' ')[0] || 'bạn';
  const totalPublishedLessons = TOTAL_PUBLISHED_LESSONS;
  const weeklyPercent = Math.min(100, Math.round((completedInActiveWeek / 7) * 100));
  const nextLessonCode = nextActiveLesson
    ? isEn
      ? `W${nextActiveLesson.weekNumber}·D${nextActiveLesson.dayNumber}`
      : `T${nextActiveLesson.weekNumber}·N${nextActiveLesson.dayNumber}`
    : 'W1·D1';

  const handleAdvanceReview = () => {
    setReviewPeekVi(false);
    if (reviewIdx + 1 >= reviewDeck.length) {
      setReviewFinished(true);
      setReviewRevealed(false);
      playMiniFanfare();
      setReviewConfetti(true);
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = window.setTimeout(() => setReviewConfetti(false), 2400);
      onCompleteQuickReview?.();
    } else {
      const nextIdx = reviewIdx + 1;
      setReviewIdx(nextIdx);
      setReviewRevealed(false);
      playSuccessPop();
      const nextCard = reviewDeck[nextIdx];
      if (nextCard) {
        window.setTimeout(() => {
          speakText(nextCard.item.word, { rate: 1.0, speaker: 'A' });
        }, 120);
      }
    }
  };

  const handleRestartReview = () => {
    playSoftTick();
    setReviewIdx(0);
    setReviewRevealed(false);
    setReviewPeekVi(false);
    setReviewFinished(false);
    const first = reviewDeck[0];
    if (first) {
      window.setTimeout(() => speakText(first.item.word, { rate: 1.0, speaker: 'A' }), 120);
    }
  };

  const switchOverviewTab = (next: OverviewTab, scroll = false) => {
    playSoftTick();
    setOverviewTab(next);
    if (scroll) {
      window.requestAnimationFrame(() => smoothScrollToElement(tabsAnchorRef.current));
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-8">
      <ConfettiBurst active={reviewConfetti} durationMs={2200} />

      {/* 1. FOCAL TODAY HERO + COMPACT STREAK CARD (Single calm entry point) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Today's Lesson Primary Action */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#00897B] dark:text-emerald-400">
              <span className="font-mono tabular-nums uppercase tracking-wider">
                {nextLessonCode}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span>{nextActiveLesson?.level || 'A0'}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                {isEn
                  ? `${nextActiveLesson?.durationMinutes || 20} min`
                  : `${nextActiveLesson?.durationMinutes || 20} phút`}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white leading-tight tracking-tight">
              {nextActiveLesson
                ? isEn
                  ? nextActiveLesson.title.en
                  : nextActiveLesson.title.vi
                : isEn
                  ? 'Real listening, real speaking'
                  : 'Nghe thật, nói thật từng ngày'}
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
              {nextActiveLesson
                ? isEn
                  ? nextActiveLesson.subtitle.en
                  : nextActiveLesson.subtitle.vi
                : isEn
                  ? 'CEFR A0–C2 · US AI voices & real-life role-play.'
                  : 'Lộ trình CEFR A0–C2 · Giọng Mỹ AI & đóng vai thực tế.'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {nextActiveLesson && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playSoftTick();
                      onOpenLesson(nextActiveLesson.id);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-xs"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>{isEn ? 'Start today’s lesson' : 'Vào bài hôm nay'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSoftTick();
                      onOpenLesson(nextActiveLesson.id, { quickMode: true });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#18181B] dark:text-slate-100 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <Zap className="w-4 h-4 text-[#00897B] dark:text-emerald-400 shrink-0" />
                    <span>{isEn ? '5-min mode' : 'Bản nhanh 5p'}</span>
                  </button>

                  {handsFreePlaylist.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playSoftTick();
                        setHandsFreeOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-3 text-sm font-semibold text-[#00796B] dark:text-emerald-300 bg-[#F0FDFA] dark:bg-emerald-950/50 hover:bg-[#CCFBF1] dark:hover:bg-emerald-900/50 border border-[#99F6E4] dark:border-emerald-800/80 rounded-xl transition-colors whitespace-nowrap shrink-0"
                    >
                      <Headphones className="w-4 h-4 shrink-0" />
                      <span>{isEn ? 'Hands-Free' : 'Rảnh tay'}</span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Quiet utility links — single clean row, zero button clutter */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <button
                type="button"
                onClick={onOpenPlacement}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400 shrink-0" />
                <span>
                  {placementResult
                    ? isEn
                      ? `Placed W${placementResult.recommendedWeek}`
                      : `Gợi ý Tuần ${placementResult.recommendedWeek}`
                    : isEn
                      ? 'Placement test (3m)'
                      : 'Test đầu vào (3p)'}
                </span>
              </button>

              {onOpenCheckpoint && (
                <button
                  type="button"
                  onClick={onOpenCheckpoint}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
                >
                  <Award className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400 shrink-0" />
                  <span>
                    {isEn
                      ? `Checkpoint${earnedBadgeCount > 0 ? ` (${earnedBadgeCount})` : ''}`
                      : `Thi Checkpoint${earnedBadgeCount > 0 ? ` (${earnedBadgeCount})` : ''}`}
                  </span>
                </button>
              )}

              {onOpenReminderModal && (
                <button
                  type="button"
                  onClick={onOpenReminderModal}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
                >
                  <Bell className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {reminderPrefs?.enabled
                      ? isEn
                        ? `Daily ${formatReminderHour(reminderPrefs.hour)}`
                        : `Nhắc ${formatReminderHour(reminderPrefs.hour)}`
                      : isEn
                        ? 'Set reminder'
                        : 'Đặt giờ nhắc'}
                  </span>
                </button>
              )}

              {onOpenMotivationModal && (
                <button
                  type="button"
                  onClick={onOpenMotivationModal}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
                >
                  <Target className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate max-w-[140px]">
                    {personalGoal
                      ? personalGoal
                      : activeVision
                        ? isEn
                          ? activeVision.labelEn
                          : activeVision.labelVi
                        : isEn
                          ? 'My goal'
                          : 'Mục tiêu'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: ONE Unified Streak & Weekly Progress Card */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Streak Row */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenStreakModal?.()}
                className="inline-flex items-center gap-2 text-left group"
              >
                <span className="w-9 h-9 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-800/80 inline-flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4 text-[#D97706] fill-[#F59E0B]/20" />
                </span>
                <div>
                  <div className="text-base font-bold text-[#18181B] dark:text-white tabular-nums group-hover:text-[#00897B] transition-colors">
                    {isEn ? `${streak}-day streak` : `Chuỗi ${streak} ngày`}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {studiedToday
                      ? isEn
                        ? 'Locked in today ✓'
                        : 'Đã giữ nhịp hôm nay ✓'
                      : isEn
                        ? '60s warm-up counts today'
                        : 'Khởi động 60s là giữ chuỗi'}
                  </div>
                </div>
              </button>

              {!studiedToday && (
                <button
                  type="button"
                  onClick={() => switchOverviewTab('quick', true)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#B45309] dark:text-amber-300 bg-[#FFFBEB] dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-800/80 hover:border-amber-400 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  {isEn ? '60s warm-up →' : 'Giữ chuỗi 60s →'}
                </button>
              )}
            </div>

            {/* Compact 7-day Calendar Strip (if available) */}
            {weekCalendar.length > 0 && (
              <div className="grid grid-cols-7 gap-1.5">
                {weekCalendar.map((d) => {
                  const isDone = d.status === 'done';
                  const isToday = d.status === 'today';
                  const isShield = d.status === 'shield';
                  return (
                    <div
                      key={d.dateKey}
                      className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${
                        isDone
                          ? 'bg-[#E0F2F1] dark:bg-emerald-950/60 text-[#00796B] dark:text-emerald-300'
                          : isShield
                            ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                            : isToday
                              ? 'bg-slate-100 dark:bg-slate-800 text-[#18181B] dark:text-white ring-1 ring-[#00897B]/50'
                              : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      <span>{isEn ? d.labelEn.slice(0, 2) : d.labelVi}</span>
                      <span className="mt-0.5 text-[10px]">
                        {isDone ? '✓' : isShield ? '★' : isToday ? '•' : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Active Week Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {isEn ? `Week ${selectedWeek}` : `Tuần ${selectedWeek}`}
                </span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  <strong className="text-[#00897B] dark:text-emerald-400">
                    {completedInActiveWeek}/7
                  </strong>{' '}
                  · {isEn ? `Total ${completedIds.length}` : `Tổng ${completedIds.length}/${totalPublishedLessons.toLocaleString()}`}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#00897B] rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(weeklyPercent, completedInActiveWeek > 0 ? 12 : 0)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quiet Cloud Sync Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
            {user ? (
              <span className="text-slate-500 dark:text-slate-400 truncate">
                {syncingCloud
                  ? isEn
                    ? `Syncing ${firstName}…`
                    : `Đang đồng bộ ${firstName}…`
                  : isEn
                    ? `Cloud synced · ${firstName}`
                    : `Đã đồng bộ · ${firstName}`}
              </span>
            ) : (
              <>
                <span className="text-slate-600 dark:text-slate-300 truncate">
                  {completedIds.length > 0
                    ? isEn
                      ? `${completedIds.length} done locally · Back up free`
                      : `Đã xong ${completedIds.length} bài · Sao lưu kẻo mất`
                    : isEn
                      ? 'Save across devices'
                      : 'Lưu tiến độ mọi máy'}
                </span>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="font-semibold text-[#00897B] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                >
                  {isEn ? 'Sign in →' : 'Đăng nhập Google →'}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. CLEAN 3-TAB SEGMENTED WORKSPACE */}
      <div ref={tabsAnchorRef} className="scroll-mt-24">
        <div
          role="tablist"
          aria-label={isEn ? 'Study sections' : 'Khu vực học tập'}
          className="inline-flex w-full sm:w-auto items-center p-1 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={overviewTab === 'weeks'}
            onClick={() => switchOverviewTab('weeks')}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
              overviewTab === 'weeks'
                ? 'bg-white dark:bg-slate-900 text-[#00897B] dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Weekly Path' : 'Lộ trình tuần'}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={overviewTab === 'quick'}
            onClick={() => switchOverviewTab('quick')}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
              overviewTab === 'quick'
                ? 'bg-white dark:bg-slate-900 text-[#00897B] dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Quick Warm-up' : 'Ôn nhanh'}</span>
            {errorBankEntries.length > 0 && (
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                ({errorBankEntries.length})
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={overviewTab === 'extra'}
            onClick={() => switchOverviewTab('extra')}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
              overviewTab === 'extra'
                ? 'bg-white dark:bg-slate-900 text-[#00897B] dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Headphones className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Extra Listening' : 'Nghe thêm'}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: WEEKLY PATH (Active Week's 7 Days FIRST + Collapsible 596-Week Catalog + Collapsible CEFR Table) */}
      {overviewTab === 'weeks' && (
        <div key="tab-weeks" className="animate-card-enter space-y-6">
          {/* Active Week Header + 7 Daily Lesson Cards */}
          {(() => {
            const nextReadyLesson =
              activeWeekLessons.find((l) => isLessonUnlocked(l) && !completedIds.includes(l.id)) ||
              activeWeekLessons.find((l) => isLessonUnlocked(l)) ||
              activeWeekLessons[0];

            return (
              <section id="week-days-panel" className="scroll-mt-24 space-y-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={selectedWeek <= 1}
                            onClick={() => handleJumpToWeek(selectedWeek - 1, false)}
                            aria-label={isEn ? 'Previous week' : 'Tuần trước'}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#00897B] hover:text-[#00897B] disabled:opacity-35 transition-colors"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={selectedWeek >= maxPublishedWeek}
                            onClick={() => handleJumpToWeek(selectedWeek + 1, false)}
                            aria-label={isEn ? 'Next week' : 'Tuần sau'}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#00897B] hover:text-[#00897B] disabled:opacity-35 transition-colors"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        <span className="font-bold text-[#00897B] dark:text-emerald-400">
                          {selectedWeekMeta.level}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {completedInActiveWeek}/7 {isEn ? 'days done' : 'ngày đã xong'}
                        </span>
                      </div>

                      <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white leading-snug">
                        {isEn
                          ? `Week ${selectedWeekMeta.weekNumber}: ${selectedWeekMeta.title.en}`
                          : `Tuần ${selectedWeekMeta.weekNumber}: ${selectedWeekMeta.title.vi}`}
                      </h2>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {isEn ? selectedWeekMeta.focus.en : selectedWeekMeta.focus.vi}
                      </p>
                    </div>

                    {/* Quick Week Selector Dropdown + Browse Catalog Toggle */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        aria-label={isEn ? 'Switch week' : 'Đổi nhanh tuần học'}
                        value={selectedWeek}
                        onChange={(e) => handleJumpToWeek(Number(e.target.value), false)}
                        className="h-10 max-w-[210px] px-3 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#00897B]"
                      >
                        {cefrStages
                          .filter((s) => s.publishedWeekCount > 0)
                          .map((stage) => (
                            <optgroup
                              key={stage.id}
                              label={`${stage.code} (${isEn ? `W${stage.weekStart}–${stage.weekEnd}` : `T${stage.weekStart}–${stage.weekEnd}`})`}
                            >
                              {publishedWeeks
                                .filter(
                                  (w) =>
                                    w.weekNumber >= stage.weekStart &&
                                    w.weekNumber <= stage.weekEnd
                                )
                                .map((w) => (
                                  <option key={w.weekNumber} value={w.weekNumber}>
                                    {isEn
                                      ? `W${w.weekNumber} · ${w.title.en}`
                                      : `Tuần ${w.weekNumber} · ${w.title.vi}`}
                                  </option>
                                ))}
                            </optgroup>
                          ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          playSoftTick();
                          setShowWeekCatalog((v) => !v);
                        }}
                        className="h-10 inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-[#00796B] dark:text-emerald-300 bg-[#F0FDFA] dark:bg-emerald-950/50 border border-[#99F6E4] dark:border-emerald-800 hover:bg-[#CCFBF1] rounded-xl transition-colors whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Browse all weeks' : 'Tìm tuần khác'}</span>
                        {showWeekCatalog ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 7 Clean Day Cards */}
                {activeWeekLessons.length === 0 && loadingWeek ? (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-[#00897B]" />
                    <span>
                      {isEn
                        ? `Loading Week ${selectedWeek} lessons…`
                        : `Đang tải 7 ngày học của Tuần ${selectedWeek}…`}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeWeekLessons.map((lesson) => {
                      const unlocked = isLessonUnlocked(lesson);
                      const completed = completedIds.includes(lesson.id);
                      const isNext = unlocked && !completed && nextReadyLesson?.id === lesson.id;

                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            if (unlocked) {
                              playSoftTick();
                              onOpenLesson(lesson.id);
                            }
                          }}
                          className={`group text-left rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                            isNext
                              ? 'bg-[#F0FDFA]/70 dark:bg-emerald-950/30 border-2 border-[#00897B] shadow-sm hover:shadow-md'
                              : completed
                                ? 'bg-white dark:bg-slate-900 border-[#99F6E4] dark:border-emerald-800/80 hover:border-[#00897B]'
                                : unlocked
                                  ? 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-[#00897B]'
                                  : 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800/60 opacity-65 cursor-not-allowed'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span
                                className={`font-mono tabular-nums font-bold ${
                                  isNext || completed
                                    ? 'text-[#00897B] dark:text-emerald-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {isEn ? `Day 0${lesson.dayNumber}` : `Ngày 0${lesson.dayNumber}`}
                              </span>

                              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
                                <span className="font-mono tabular-nums">
                                  {lesson.durationMinutes}p
                                </span>
                                <span aria-hidden="true">·</span>
                                {completed ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#00897B] dark:text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {isEn ? 'Done' : 'Xong'}
                                  </span>
                                ) : isNext ? (
                                  <span className="font-bold text-[#00796B] dark:text-emerald-300">
                                    {isEn ? 'Up next' : 'Tiếp theo'}
                                  </span>
                                ) : !unlocked ? (
                                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                                ) : (
                                  <span>{isEn ? 'Open' : 'Sẵn sàng'}</span>
                                )}
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-[#18181B] dark:text-white leading-snug group-hover:text-[#00897B] dark:group-hover:text-emerald-400 transition-colors">
                              {isEn ? lesson.title.en : lesson.title.vi}
                            </h3>

                            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {isEn ? lesson.subtitle.en : lesson.subtitle.vi}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold">
                            <span
                              className={
                                isNext
                                  ? 'text-[#00897B] dark:text-emerald-400'
                                  : completed
                                    ? 'text-slate-600 dark:text-slate-300'
                                    : unlocked
                                      ? 'text-slate-700 dark:text-slate-200'
                                      : 'text-slate-400'
                              }
                            >
                              {completed
                                ? isEn
                                  ? 'Review'
                                  : 'Ôn lại'
                                : isNext
                                  ? isEn
                                    ? 'Study now'
                                    : 'Học ngay'
                                  : unlocked
                                    ? isEn
                                      ? 'Open lesson'
                                      : 'Mở bài'
                                    : isEn
                                      ? `Finish Day ${lesson.dayNumber - 1}`
                                      : `Xong Ngày ${lesson.dayNumber - 1}`}
                            </span>
                            {unlocked && (
                              <ArrowRight className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400 transition-transform group-hover:translate-x-0.5" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })()}

          {/* Collapsible 596-Week Visual Catalog */}
          {showWeekCatalog && (
            <section className="animate-card-enter bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-white">
                  {isEn
                    ? `All Weeks (W1 – W${publishedWeeks.length})`
                    : `Kho lộ trình (Tuần 1 – ${publishedWeeks.length})`}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowWeekCatalog(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                >
                  {isEn ? 'Collapse' : 'Thu gọn'}
                </button>
              </div>

              {/* Clean Stage Filter Bar */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all' as const, vi: 'Tất cả', en: 'All' },
                  { id: 'a0' as const, vi: 'A0', en: 'A0' },
                  { id: 'a1' as const, vi: 'A1', en: 'A1' },
                  { id: 'a2' as const, vi: 'A2', en: 'A2' },
                  { id: 'b1' as const, vi: 'B1', en: 'B1' },
                  { id: 'b2' as const, vi: 'B2', en: 'B2' },
                  { id: 'c1' as const, vi: 'C1', en: 'C1' },
                  { id: 'c2' as const, vi: 'C2', en: 'C2' },
                  { id: 'checkpoint' as const, vi: 'Checkpoint', en: 'Checkpoint' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playSoftTick();
                      setWeekFilter(tab.id);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                      weekFilter === tab.id
                        ? 'bg-[#00897B] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? tab.en : tab.vi}
                  </button>
                ))}
              </div>

              {/* Search + Jump Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Search topic or week (e.g. meeting, travel, 12)…'
                        : 'Tìm chủ đề hoặc số tuần (vd: họp, du lịch, 12)…'
                    }
                    className="w-full pl-9 pr-8 py-2.5 text-xs bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#00897B]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleaned = jumpWeekInput.replace(/[^\d]/g, '');
                    const num = Number.parseInt(cleaned, 10);
                    if (Number.isFinite(num) && num >= 1) {
                      handleJumpToWeek(num, true);
                      setJumpWeekInput('');
                      setShowWeekCatalog(false);
                    }
                  }}
                  className="sm:col-span-4 flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    value={jumpWeekInput}
                    onChange={(e) => setJumpWeekInput(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder={
                      isEn ? `Jump (1–${maxPublishedWeek})` : `Nhảy tuần (1–${maxPublishedWeek})`
                    }
                    className="w-full px-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#00897B]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl whitespace-nowrap shrink-0 transition-colors"
                  >
                    {isEn ? 'Go' : 'Mở'}
                  </button>
                </form>
              </div>

              {displayedWeeks.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'No matching weeks found.'
                    : 'Không tìm thấy tuần phù hợp. Bạn thử từ khóa khác nhé.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {displayedWeeks.map((week) => {
                    const doneCount = weekProgressMap[week.weekNumber] || 0;
                    const isSelected = week.weekNumber === selectedWeek;
                    const isRecommended = placementResult?.recommendedWeek === week.weekNumber;
                    const theme = getWeekTheme(week.weekNumber);
                    const firstLessonId = getFirstLessonIdForWeek(week.weekNumber);
                    const matchedScene = weekSceneMap[week.weekNumber];
                    const cardPhoto = matchedScene?.src || `/assets/lessons/${theme.key}.jpg`;
                    let nextDayId = firstLessonId;
                    for (let d = 1; d <= 7; d += 1) {
                      const candidateId = getLessonId(week.weekNumber, d);
                      if (!completedIds.includes(candidateId)) {
                        nextDayId = candidateId;
                        break;
                      }
                    }

                    return (
                      <div
                        key={week.weekNumber}
                        onClick={() => {
                          handleJumpToWeek(week.weekNumber, true);
                          setShowWeekCatalog(false);
                        }}
                        className={`group cursor-pointer bg-white dark:bg-slate-950/40 rounded-2xl border overflow-hidden transition-all hover:shadow-sm ${
                          isSelected
                            ? 'border-[#00897B] ring-1 ring-[#00897B]/30'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-stretch">
                          <div className="w-24 sm:w-28 shrink-0 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <img
                              src={cardPhoto}
                              alt={isEn ? week.title.en : week.title.vi}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                const img = e.currentTarget;
                                const fallback = `/assets/lessons/${theme.key}.jpg`;
                                if (!img.src.endsWith(fallback)) img.src = fallback;
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                          </div>

                          <div className="p-4 flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                <span className="text-[#00897B] dark:text-emerald-400">
                                  {isEn ? `Week ${week.weekNumber}` : `Tuần ${week.weekNumber}`} ·{' '}
                                  <span className="text-slate-400">{week.level}</span>
                                </span>
                                {isRecommended && (
                                  <span className="text-[#00897B] dark:text-emerald-400">
                                    {isEn ? 'Suggested' : 'Gợi ý'}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold text-[#18181B] dark:text-white truncate">
                                {isEn ? week.title.en : week.title.vi}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                                {isEn ? week.focus.en : week.focus.vi}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {doneCount}/7
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedWeek(week.weekNumber);
                                  onOpenLesson(nextDayId);
                                }}
                                className="inline-flex items-center gap-1 font-semibold text-[#00897B] dark:text-emerald-400 hover:underline"
                              >
                                <span>{isEn ? 'Study' : 'Vào học'}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {!searchQuery.trim() && filteredWeeks.length > displayedWeeks.length && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 12)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] rounded-xl transition-colors"
                  >
                    {isEn
                      ? `Show more (${displayedWeeks.length}/${filteredWeeks.length})`
                      : `Xem thêm (${displayedWeeks.length}/${filteredWeeks.length})`}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Collapsible 6-Stage CEFR Overview Accordion (Zero clutter by default) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => {
                playSoftTick();
                setShowCefrTable((v) => !v);
              }}
              aria-expanded={showCefrTable}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Compass className="w-4 h-4 text-[#00897B] dark:text-emerald-400 shrink-0" />
                <span className="text-sm font-bold text-[#18181B] dark:text-white truncate">
                  {isEn ? 'Full CEFR Roadmap (A0 → C2 · 596 weeks)' : 'Bảng tổng quan 6 chặng CEFR (A0 → C2)'}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                <span>{showCefrTable ? (isEn ? 'Hide' : 'Thu gọn') : isEn ? 'View' : 'Xem'}</span>
                {showCefrTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {showCefrTable && (
              <div className="border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-5 font-semibold whitespace-nowrap">
                        {isEn ? 'Stage' : 'Giai đoạn'}
                      </th>
                      <th className="py-3 px-5 font-semibold whitespace-nowrap">
                        {isEn ? 'Hours' : 'Giờ chuẩn'}
                      </th>
                      <th className="py-3 px-5 font-semibold whitespace-nowrap">
                        {isEn ? 'Weeks' : 'Số tuần'}
                      </th>
                      <th className="py-3 px-5 font-semibold hidden md:table-cell whitespace-nowrap">
                        {isEn ? 'Duration' : 'Thời gian'}
                      </th>
                      <th className="py-3 px-5 font-semibold text-right whitespace-nowrap">
                        {isEn ? 'Status' : 'Tình trạng'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cefrStages.map((stage) => {
                      const isLive = stage.publishedWeekCount > 0;
                      return (
                        <tr
                          key={stage.id}
                          className={
                            isLive
                              ? 'bg-[#ECFDF5]/30 dark:bg-emerald-950/15'
                              : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                          }
                        >
                          <td className="py-3 px-5 whitespace-nowrap">
                            <div className="font-semibold text-[#18181B] dark:text-white">
                              {stage.code}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {isEn
                                ? `W${stage.weekStart}–${stage.weekEnd}`
                                : `Tuần ${stage.weekStart}–${stage.weekEnd}`}
                            </div>
                          </td>
                          <td className="py-3 px-5 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {stage.cefrHours}
                          </td>
                          <td className="py-3 px-5 font-mono tabular-nums text-xs font-semibold text-[#18181B] dark:text-white whitespace-nowrap">
                            {stage.totalWeeks}
                          </td>
                          <td className="py-3 px-5 text-xs text-slate-600 dark:text-slate-400 hidden md:table-cell whitespace-nowrap">
                            {isEn ? stage.durationText.en : stage.durationText.vi}
                          </td>
                          <td className="py-3 px-5 text-right whitespace-nowrap">
                            {isLive ? (
                              <span className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
                                {stage.publishedWeekCount}/{stage.totalWeeks}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">
                                {isEn ? 'Soon' : 'Sắp mở'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {(upcomingA1Weeks.length > 0 || upcomingCefrStages.length > 0) && (
                  <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => setShowUpcoming((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                    >
                      <span>
                        {isEn
                          ? `Upcoming (${upcomingA1Weeks.length + upcomingCefrStages.length})`
                          : `Chặng sắp ra mắt (${upcomingA1Weeks.length + upcomingCefrStages.length})`}
                      </span>
                      {showUpcoming ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {showUpcoming && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {upcomingCefrStages.map((stage) => (
                          <div
                            key={stage.id}
                            className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-0.5"
                          >
                            <div className="font-semibold text-[#18181B] dark:text-white">
                              {stage.code} · {stage.totalWeeks} {isEn ? 'wks' : 'tuần'}
                            </div>
                            <div className="text-slate-500 dark:text-slate-400">
                              {isEn ? stage.summary.en : stage.summary.vi}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: QUICK WARM-UP, 2-MIN REVIEW & PERSONAL ERROR BANK */}
      {overviewTab === 'quick' && (
        <div key="tab-quick" className="animate-card-enter space-y-6">
          {nextActiveLesson && reminderPrefs && (
            <HabitKickstartCard
              languageMode={languageMode}
              showIpa={showIpa}
              activeLesson={nextActiveLesson}
              streak={streak}
              studiedToday={studiedToday}
              shieldAvailableThisWeek={shieldAvailableThisWeek}
              shieldUsedForYesterday={shieldUsedForYesterday}
              weekCalendar={weekCalendar}
              personalGoal={personalGoal}
              onSavePersonalGoal={(g) => onSavePersonalGoal?.(g)}
              reminderPrefs={reminderPrefs}
              onOpenReminderModal={() => onOpenReminderModal?.()}
              activeVision={activeVision}
              onOpenMotivationModal={() => onOpenMotivationModal?.()}
              onOpenLesson={onOpenLesson}
              onCompleteKickstart={(id) => onCompleteKickstart?.(id)}
              autoExpandKickstart={autoExpandKickstart}
            />
          )}

          {/* 4-Word Quick Micro-Review (Smooth auto-flow + audio + celebration) */}
          {activeReviewCard && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 text-base sm:text-lg font-bold text-[#18181B] dark:text-white">
                  <Zap className="w-4 h-4 text-[#00897B] dark:text-emerald-400 shrink-0" />
                  <span>
                    {isEn
                      ? `2-Min Word Review (${reviewDeck.length} words)`
                      : `Ôn nhanh 2 phút (${reviewDeck.length} từ)`}
                  </span>
                </h2>
                {!reviewFinished && (
                  <span className="text-xs font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400">
                    {reviewIdx + 1} / {reviewDeck.length}
                  </span>
                )}
              </div>

              <div
                key={reviewFinished ? 'done' : `rev-${reviewIdx}`}
                className="animate-card-enter border border-slate-200 dark:border-slate-800 rounded-2xl p-5 bg-[#FCFCFD] dark:bg-slate-950/50 space-y-4"
              >
                {reviewFinished ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-1">
                    <div className="flex items-start gap-3">
                      <span className="w-9 h-9 rounded-xl bg-[#E0F2F1] dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </span>
                      <div className="space-y-0.5">
                        <div className="text-base font-bold text-[#18181B] dark:text-white">
                          {pickCheer(isEn, reviewDeck.length)}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {isEn
                            ? 'Today’s warm-up is locked in!'
                            : 'Đã hoàn thành 4 từ ôn nhanh và tính nhịp học hôm nay!'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleRestartReview}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Again' : 'Ôn lại'}</span>
                      </button>
                      {nextActiveLesson && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(nextActiveLesson.id, { quickMode: true })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors"
                        >
                          <span>{isEn ? `5-min lesson (${nextLessonCode})` : `Bài nhanh 5p (${nextLessonCode})`}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white tracking-tight">
                            <InteractiveText text={activeReviewCard.item.word} />
                          </div>
                          {(() => {
                            const posCode = resolveVocabPos(activeReviewCard.item);
                            return (
                              <span
                                className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border ${VOCAB_POS_META[posCode].badgeClass}`}
                              >
                                {formatPosBadge(posCode, languageMode)}
                              </span>
                            );
                          })()}
                        </div>

                        {reviewRevealed && (
                          <div className="animate-pop-in space-y-1 pt-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              {showIpa && (
                                <span className="text-sm font-mono font-medium text-[#00897B] dark:text-emerald-400">
                                  {activeReviewCard.item.ipa}
                                </span>
                              )}
                              {languageMode !== 'en' ? (
                                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                  {activeReviewCard.item.meaningVi}
                                </span>
                              ) : reviewPeekVi ? (
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                  {activeReviewCard.item.meaningVi}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setReviewPeekVi(true)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-slate-500 hover:text-[#00897B] bg-slate-100 dark:bg-slate-800 rounded-md"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>VI hint</span>
                                </button>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                <InteractiveText text={activeReviewCard.item.exampleEn} />
                              </p>
                              {activeReviewCard.item.exampleEn && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    speakText(activeReviewCard.item.exampleEn, { rate: 1.0, speaker: 'A' })
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-[#00796B] dark:text-emerald-300 bg-[#E0F2F1] dark:bg-emerald-950/60 rounded-md whitespace-nowrap"
                                >
                                  <Volume2 className="w-3 h-3" />
                                  <span>{isEn ? 'Example' : 'Nghe câu'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => speakText(activeReviewCard.item.word, { rate: 1.0, speaker: 'A' })}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] rounded-xl transition-colors whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="w-4 h-4 text-[#00897B]" />
                        <span>{isEn ? 'Listen' : 'Nghe'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-end pt-1">
                      {!reviewRevealed ? (
                        <button
                          type="button"
                          onClick={() => {
                            playSoftTick();
                            setReviewRevealed(true);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Reveal meaning' : 'Hiện nghĩa & phiên âm'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleAdvanceReview}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors whitespace-nowrap"
                        >
                          <span>
                            {reviewIdx + 1 >= reviewDeck.length
                              ? isEn
                                ? 'Finish & Celebrate'
                                : 'Hoàn thành ôn nhanh'
                              : isEn
                                ? 'Next word'
                                : 'Từ tiếp theo'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {/* Personal Error Bank */}
          {user && errorBankEntries.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-[#00897B]" />
                <h2 className="text-base font-bold text-[#18181B] dark:text-white">
                  {isEn
                    ? `Personal Error Bank (${errorBankEntries.length})`
                    : `Sổ tay lỗi cá nhân (${errorBankEntries.length})`}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {errorBankEntries.map((eb) => {
                  const ebLesson = lessons.find((l) => l.id === eb.lessonId);
                  return (
                    <div
                      key={eb.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenLesson(eb.lessonId)}
                          className="font-mono font-semibold text-[#00897B] dark:text-emerald-400 hover:underline"
                        >
                          {ebLesson
                            ? isEn
                              ? `W${ebLesson.weekNumber}·D${ebLesson.dayNumber}`
                              : `T${ebLesson.weekNumber}·N${ebLesson.dayNumber}`
                            : eb.lessonId}
                        </button>
                        <span className="text-slate-400">
                          {eb.day} · {eb.category}
                        </span>
                      </div>
                      {eb.learnerMistake && (
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          <span className="text-[#B91C1C] dark:text-rose-400 font-medium">
                            {eb.learnerMistake}
                          </span>
                        </div>
                      )}
                      {eb.correctedEn && (
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#18181B] dark:text-white">
                          <span>→ {eb.correctedEn}</span>
                          <button
                            type="button"
                            onClick={() => speakText(eb.correctedEn, { rate: 1.0 })}
                            className="p-1 text-[#00897B] bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] rounded-md shrink-0"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: EXTRA LISTENING (Story Listening & Hands-Free Reflex) */}
      {overviewTab === 'extra' && (
        <div key="tab-extra" className="animate-card-enter">
          <ExtraListeningSection
            activeLesson={nextActiveLesson}
            languageMode={languageMode}
            onCompleteAudioActivity={(activityId) => onCompleteKickstart?.(activityId)}
          />
        </div>
      )}

      {handsFreeOpen && nextActiveLesson && handsFreePlaylist.length > 0 && (
        <HandsFreeReflexModal
          items={handsFreePlaylist}
          sourceLabel={
            isEn
              ? `W${nextActiveLesson.weekNumber}·D${nextActiveLesson.dayNumber} · ${nextActiveLesson.title.en}`
              : `T${nextActiveLesson.weekNumber}·N${nextActiveLesson.dayNumber} · ${nextActiveLesson.title.vi}`
          }
          languageMode={languageMode}
          onClose={() => setHandsFreeOpen(false)}
          onCompleteSession={() => onCompleteKickstart?.(`handsfree-${nextActiveLesson.id}`)}
        />
      )}
    </div>
  );
};
