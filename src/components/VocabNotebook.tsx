import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  Eye,
  Flame,
  Layers,
  LogIn,
  Mic,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import { ErrorBankCategory, ErrorBankEntry } from '../lib/firebase';
import { getLessonMetaById } from '../data/curriculum';
import {
  DAILY_SRS_CAP,
  EarnedBadge,
  SavedVocabWord,
  SrsRating,
  getNextIntervalLabel,
  getWordSrsStage,
  selectDailySrsQueue,
} from '../utils/learningState';
import { VOCAB_POS_META, formatPosBadge, resolveVocabPos } from '../utils/vocabPos';
import { speakText } from '../utils/speech';
import { InteractiveText } from './InteractiveText';

interface VocabNotebookProps {
  languageMode: LanguageMode;
  savedWords: SavedVocabWord[];
  badges: EarnedBadge[];
  streak: number;
  initialTab?: 'list' | 'srs' | 'errors' | 'badges';
  errorBankEntries?: ErrorBankEntry[];
  isSignedIn?: boolean;
  onSignIn?: () => void;
  onReviewWord: (wordId: string, rating: SrsRating) => void;
  onRemoveWord: (wordId: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenCheckpoint?: () => void;
}

const ERROR_CATEGORY_LABELS: Record<ErrorBankCategory, { vi: string; en: string }> = {
  pronunciation: { vi: 'Phát âm', en: 'Pronunciation' },
  grammar: { vi: 'Ngữ pháp', en: 'Grammar' },
  vocabulary: { vi: 'Từ vựng', en: 'Vocabulary' },
  fluency: { vi: 'Độ trôi chảy', en: 'Fluency' },
};

const ERROR_CATEGORIES: ErrorBankCategory[] = [
  'pronunciation',
  'grammar',
  'vocabulary',
  'fluency',
];

export const VocabNotebook: React.FC<VocabNotebookProps> = ({
  languageMode,
  savedWords,
  badges,
  streak,
  initialTab,
  errorBankEntries = [],
  isSignedIn = false,
  onSignIn,
  onReviewWord,
  onRemoveWord,
  onOpenLesson,
  onOpenCheckpoint,
}) => {
  const [tab, setTab] = useState<'list' | 'srs' | 'errors' | 'badges'>(initialTab || 'list');
  const [filter, setFilter] = useState<'all' | 'due' | 'lapsed' | 'mastered'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [errorFilter, setErrorFilter] = useState<'all' | ErrorBankCategory>('all');
  const [srsIdx, setSrsIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [revealedViIds, setRevealedViIds] = useState<Record<string, boolean>>({});
  const [srsPeekVi, setSrsPeekVi] = useState(false);
  const [requeuedIds, setRequeuedIds] = useState<string[]>([]);
  const [recallInput, setRecallInput] = useState('');
  const [sessionDoneCount, setSessionDoneCount] = useState(0);

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
      setFlipped(false);
      setRecallInput('');
    }
  }, [initialTab]);

  const now = Date.now();
  const dueWords = useMemo(
    () => savedWords.filter((w) => !w.nextReviewAt || w.nextReviewAt <= now),
    [savedWords, now]
  );
  const dailyDueQueue = useMemo(
    () => selectDailySrsQueue(savedWords, now, DAILY_SRS_CAP),
    [savedWords, now]
  );
  const lapsedWords = useMemo(
    () => savedWords.filter((w) => (w.lapseCount || 0) > 0),
    [savedWords]
  );
  const masteredCount = useMemo(
    () => savedWords.filter((w) => w.mastered || getWordSrsStage(w) >= 6).length,
    [savedWords]
  );

  const getWordPos = (w: SavedVocabWord) =>
    w.pos ||
    resolveVocabPos({
      word: w.word,
      meaningVi: w.meaningVi,
      exampleEn: w.exampleEn,
    });

  const filteredWords = useMemo(() => {
    const base =
      filter === 'due'
        ? dueWords
        : filter === 'lapsed'
          ? lapsedWords
          : filter === 'mastered'
            ? savedWords.filter((w) => w.mastered || getWordSrsStage(w) >= 6)
            : savedWords;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.meaningVi.toLowerCase().includes(q) ||
        (w.ipa && w.ipa.toLowerCase().includes(q)) ||
        (w.exampleEn && w.exampleEn.toLowerCase().includes(q))
    );
  }, [savedWords, dueWords, lapsedWords, filter, searchQuery]);

  const errorCountsByCategory = useMemo(() => {
    const counts: Record<ErrorBankCategory, number> = {
      pronunciation: 0,
      grammar: 0,
      vocabulary: 0,
      fluency: 0,
    };
    for (const entry of errorBankEntries) {
      if (entry.category in counts) {
        counts[entry.category] += 1;
      }
    }
    return counts;
  }, [errorBankEntries]);

  const filteredErrors = useMemo(() => {
    if (errorFilter === 'all') return errorBankEntries;
    return errorBankEntries.filter((eb) => eb.category === errorFilter);
  }, [errorBankEntries, errorFilter]);

  const latestError = errorBankEntries[0] || null;

  const isDueSession = dailyDueQueue.length > 0 || requeuedIds.length > 0;
  const srsDeck = useMemo(() => {
    if (dailyDueQueue.length > 0 || requeuedIds.length > 0) {
      const dueIdSet = new Set(dailyDueQueue.map((w) => w.id));
      const requeuedCards = requeuedIds
        .filter((id) => !dueIdSet.has(id))
        .map((id) => savedWords.find((w) => w.id === id))
        .filter((w): w is SavedVocabWord => Boolean(w));
      return [...dailyDueQueue, ...requeuedCards];
    }
    return savedWords;
  }, [dailyDueQueue, requeuedIds, savedWords]);

  const activeCard = srsDeck.length > 0 ? srsDeck[isDueSession ? 0 : srsIdx % srsDeck.length] : null;
  const activeStage = activeCard ? getWordSrsStage(activeCard) : 0;
  const activePos = activeCard ? getWordPos(activeCard) : null;
  const recallMode: 'audio' | 'type' | 'speak' =
    activeStage <= 1 ? 'audio' : activeStage <= 3 ? 'type' : 'speak';

  const normalizedRecall = recallInput.trim().toLowerCase().replace(/\s+/g, ' ');
  const normalizedTarget = activeCard
    ? activeCard.word.trim().toLowerCase().replace(/\s+/g, ' ')
    : '';
  const recallMatched = Boolean(normalizedRecall && normalizedRecall === normalizedTarget);

  const srsCurrentNumber = isDueSession
    ? sessionDoneCount + 1
    : srsDeck.length > 0
      ? (srsIdx % srsDeck.length) + 1
      : 0;
  const srsTotalDisplay = isDueSession
    ? Math.max(srsCurrentNumber, sessionDoneCount + srsDeck.length)
    : srsDeck.length;
  const srsProgressPct =
    srsTotalDisplay > 0 ? Math.min(100, Math.round((srsCurrentNumber / srsTotalDisplay) * 100)) : 0;

  const handleRate = (rating: SrsRating) => {
    if (!activeCard) return;
    onReviewWord(activeCard.id, rating);
    if (rating === 'again') {
      setRequeuedIds((prev) => [...prev.filter((id) => id !== activeCard.id), activeCard.id]);
    } else {
      setRequeuedIds((prev) => prev.filter((id) => id !== activeCard.id));
      if (isDueSession) {
        setSessionDoneCount((c) => c + 1);
      }
    }
    setFlipped(false);
    setSrsPeekVi(false);
    setRecallInput('');
    if (!isDueSession) {
      setSrsIdx((i) => (srsDeck.length > 1 ? (i + 1) % srsDeck.length : 0));
    }
  };

  const formatLessonLabel = (lessonId: string) => {
    const meta = getLessonMetaById(lessonId);
    return languageMode === 'en'
      ? `Week ${meta.weekNumber} · Day ${meta.dayNumber}`
      : `Tuần ${meta.weekNumber} · Ngày ${meta.dayNumber}`;
  };

  const langShort: 'vi' | 'en' = languageMode === 'en' ? 'en' : 'vi';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-[#0F766E] dark:text-emerald-400">
            {languageMode === 'en'
              ? 'Synced across Phone, iPad & Laptop'
              : 'Đồng bộ đám mây giữa Điện thoại, iPad & Máy tính'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
            {languageMode === 'en'
              ? 'Personal Wordbook & Error Bank'
              : 'Sổ từ vựng & Sổ lỗi cá nhân'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {languageMode === 'en'
              ? '7-stage spaced repetition (max 15 cards/day) plus your personal speaking fixes.'
              : 'Ôn cụm từ SRS 7 bậc (tối đa 15 thẻ/ngày) và luyện sửa lỗi phát âm từ bản thu của bạn.'}
          </p>
        </div>

        {/* Clean unboxed inline progress metadata */}
        <div className="flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 text-[#B45309] dark:text-amber-400 font-semibold tabular-nums">
            <Flame className="w-4 h-4 shrink-0" />
            <span>
              {streak} {languageMode === 'en' ? 'day streak' : 'ngày liên tiếp'}
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#047857] dark:text-emerald-400 font-semibold tabular-nums">
            <Award className="w-4 h-4 shrink-0" />
            <span>
              {badges.length} {languageMode === 'en' ? 'badges' : 'huy hiệu'}
            </span>
          </span>
        </div>
      </div>

      {/* 4-Card Study Overview Strip — Error Bank highlighted as focal priority */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Featured Sổ lỗi (Error Bank) */}
        <button
          type="button"
          onClick={() => setTab('errors')}
          className={`group text-left rounded-2xl p-4 sm:p-5 border transition-all ${
            tab === 'errors'
              ? 'bg-[#FFF7ED] dark:bg-amber-950/45 border-[#F97316] dark:border-amber-500 ring-1 ring-[#F97316]/25'
              : errorBankEntries.length > 0
                ? 'bg-[#FFFBEB] dark:bg-amber-950/30 border-[#FDBA74] dark:border-amber-700/70 hover:border-[#F97316] dark:hover:border-amber-500'
                : 'bg-[#FFFBEB]/60 dark:bg-amber-950/20 border-[#FDE68A] dark:border-amber-800/60 hover:border-[#F59E0B]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#C2410C] dark:text-amber-300">
              {languageMode === 'en' ? 'Priority · Error Bank' : 'Trọng tâm · Sổ lỗi'}
            </span>
            <AlertTriangle className="w-4 h-4 text-[#EA580C] dark:text-amber-400 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {errorBankEntries.length}
            </span>
            <span className="text-xs text-[#9A3412] dark:text-amber-300/90 font-medium">
              {languageMode === 'en' ? 'fixes' : 'điểm sửa'}
            </span>
          </div>
          <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] dark:text-amber-300 group-hover:translate-x-0.5 transition-transform">
            <span>
              {errorBankEntries.length > 0
                ? languageMode === 'en'
                  ? 'Drill corrections'
                  : 'Luyện sửa ngay'
                : languageMode === 'en'
                  ? 'View Error Bank'
                  : 'Mở Sổ lỗi'}
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </div>
        </button>

        {/* Card 2: SRS Due Today */}
        <button
          type="button"
          onClick={() => {
            setTab('srs');
            setFlipped(false);
            setSrsIdx(0);
          }}
          className={`group text-left rounded-2xl p-4 sm:p-5 border transition-all ${
            tab === 'srs'
              ? 'bg-[#ECFDF5] dark:bg-emerald-950/45 border-[#10A37F] dark:border-emerald-500 ring-1 ring-[#10A37F]/25'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#10A37F] dark:hover:border-emerald-600'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#0F766E] dark:text-emerald-400">
              {languageMode === 'en' ? 'SRS Due Today' : 'Thẻ SRS cần ôn'}
            </span>
            <Layers className="w-4 h-4 text-[#10A37F] dark:text-emerald-400 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {dueWords.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'cards' : 'thẻ'}
            </span>
          </div>
          <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#047857] dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform">
            <span>{languageMode === 'en' ? 'Flip flashcards' : 'Lật thẻ nhớ'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </div>
        </button>

        {/* Card 3: Saved Vocabulary */}
        <button
          type="button"
          onClick={() => setTab('list')}
          className={`group text-left rounded-2xl p-4 sm:p-5 border transition-all ${
            tab === 'list'
              ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-900 dark:border-slate-400'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'Saved Words' : 'Từ vựng đã lưu'}
            </span>
            <BookMarked className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {savedWords.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'words' : 'từ'}
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {masteredCount} {languageMode === 'en' ? 'mastered' : 'từ đã thuộc'}
          </div>
        </button>

        {/* Card 4: CEFR Badges */}
        <button
          type="button"
          onClick={() => setTab('badges')}
          className={`group text-left rounded-2xl p-4 sm:p-5 border transition-all ${
            tab === 'badges'
              ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-900 dark:border-slate-400'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'CEFR Badges' : 'Huy hiệu CEFR'}
            </span>
            <Award className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {badges.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'earned' : 'đạt được'}
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en' ? 'Checkpoints A0 → C2' : 'Mốc chuẩn A0 → C2'}
          </div>
        </button>
      </section>

      {/* Primary Segmented Tab Bar */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl">
          {[
            {
              id: 'list' as const,
              icon: BookMarked,
              vi: 'Danh sách từ',
              en: 'Saved Words',
              count: savedWords.length,
              highlight: false,
            },
            {
              id: 'srs' as const,
              icon: Layers,
              vi: 'Ôn lật thẻ SRS',
              en: 'SRS Flashcards',
              count: dueWords.length,
              highlight: false,
            },
            {
              id: 'errors' as const,
              icon: AlertTriangle,
              vi: 'Sổ lỗi · Error Bank',
              en: 'Error Bank',
              count: errorBankEntries.length,
              highlight: true,
            },
            {
              id: 'badges' as const,
              icon: Award,
              vi: 'Huy hiệu CEFR',
              en: 'CEFR Badges',
              count: badges.length,
              highlight: false,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setFlipped(false);
                  setSrsIdx(0);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? t.highlight
                      ? 'bg-[#C2410C] dark:bg-amber-500 text-white dark:text-slate-950 shadow-2xs'
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                    : t.highlight
                      ? 'text-[#C2410C] dark:text-amber-300 hover:bg-[#FFF7ED] dark:hover:bg-amber-950/40'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{languageMode === 'en' ? t.en : t.vi}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    active
                      ? t.highlight
                        ? 'text-white/90 dark:text-slate-900/90'
                        : 'text-slate-500 dark:text-slate-300'
                      : t.highlight
                        ? 'text-[#EA580C] dark:text-amber-400'
                        : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Saved Word List */}
      {tab === 'list' && (
        <div className="space-y-5">
          {/* Quick Error Bank Spotlight when learner has corrections waiting */}
          {latestError && (
            <div className="rounded-2xl bg-[#FFFBEB] dark:bg-amber-950/30 border border-[#FDBA74] dark:border-amber-700/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#C2410C] dark:text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {languageMode === 'en'
                      ? `Latest in your Error Bank (${errorBankEntries.length} total)`
                      : `Ghi chú mới nhất trong Sổ lỗi (${errorBankEntries.length} mục)`}
                  </span>
                  <span aria-hidden="true" className="text-amber-400 dark:text-amber-700">
                    ·
                  </span>
                  <span className="font-normal text-[#9A3412] dark:text-amber-300/80">
                    {formatLessonLabel(latestError.lessonId)}
                  </span>
                </div>
                {latestError.correctedEn ? (
                  <p className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {latestError.correctedEn}
                  </p>
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {latestError.learnerMistake}
                  </p>
                )}
                {(latestError.explanationVi || latestError.explanationEn) && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {languageMode === 'en'
                      ? latestError.explanationEn || latestError.explanationVi
                      : latestError.explanationVi || latestError.explanationEn}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {latestError.correctedEn && (
                  <button
                    type="button"
                    onClick={() => speakText(latestError.correctedEn, { rate: 1.0, speaker: 'A' })}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-white dark:bg-slate-900 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/60 border border-[#A7F3D0] dark:border-emerald-800 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{languageMode === 'en' ? 'Listen' : 'Nghe mẫu'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setTab('errors')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-slate-950 rounded-xl transition-colors whitespace-nowrap"
                >
                  <span>{languageMode === 'en' ? 'Open Error Bank' : 'Mở Sổ lỗi'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* Search + Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    languageMode === 'en'
                      ? 'Search words or meanings…'
                      : 'Tìm từ vựng hoặc nghĩa…'
                  }
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#10A37F]"
                />
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-x-auto">
                {[
                  { id: 'all' as const, vi: 'Tất cả', en: 'All', count: savedWords.length },
                  { id: 'due' as const, vi: 'Cần ôn', en: 'Due', count: dueWords.length },
                  { id: 'lapsed' as const, vi: 'Hay quên', en: 'Often missed', count: lapsedWords.length },
                  { id: 'mastered' as const, vi: 'Đã thuộc', en: 'Mastered', count: masteredCount },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      filter === f.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {languageMode === 'en' ? f.en : f.vi}{' '}
                    <span className="font-mono tabular-nums opacity-70">{f.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {savedWords.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTab('srs');
                  setFlipped(false);
                  setSrsIdx(0);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>{languageMode === 'en' ? 'Start SRS Review' : 'Ôn lật thẻ ngay'}</span>
              </button>
            )}
          </div>

          {filteredWords.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2.5">
              <BookMarked className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {searchQuery.trim()
                  ? languageMode === 'en'
                    ? 'No words match your search.'
                    : 'Không tìm thấy từ nào khớp với từ khóa.'
                  : languageMode === 'en'
                    ? 'No saved words here yet.'
                    : 'Chưa có từ nào trong mục này.'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                {languageMode === 'en'
                  ? 'Tap the Bookmark icon on any vocabulary card inside a lesson to build your personal review deck.'
                  : 'Khi học bài, bạn bấm nút Lưu (dấu trang) ở bất kỳ từ vựng nào để gom vào Sổ từ và ôn lật thẻ SRS mỗi ngày nhé.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredWords.map((w) => {
                const viOpen = Boolean(revealedViIds[w.id]);
                const posCode = getWordPos(w);
                const stage = getWordSrsStage(w);
                const lapses = w.lapseCount || 0;
                return (
                <article
                  key={w.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between gap-3.5 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                            <InteractiveText text={w.word} />
                          </h3>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded border leading-tight ${VOCAB_POS_META[posCode].badgeClass}`}
                          >
                            {formatPosBadge(posCode, languageMode)}
                          </span>
                          {stage >= 6 ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#047857] dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{languageMode === 'en' ? 'Mastered' : 'Đã thuộc'}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                              {languageMode === 'en' ? `S${stage}/6` : `Bậc ${stage}/6`}
                            </span>
                          )}
                          {lapses > 0 && (
                            <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {languageMode === 'en' ? `Missed ${lapses}×` : `Quên ${lapses} lần`}
                            </span>
                          )}
                        </div>
                        {w.ipa && (
                          <div className="text-xs font-mono text-[#0D8A6B] dark:text-emerald-400">
                            {w.ipa}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakText(w.word, { rate: 1.0, speaker: 'A' })}
                          aria-label={`Listen to ${w.word}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] dark:hover:bg-emerald-900/60 border border-[#A7F3D0] dark:border-emerald-800 rounded-xl transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{languageMode === 'en' ? 'Listen' : 'Nghe'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveWord(w.id)}
                          aria-label={`Remove ${w.word}`}
                          title={languageMode === 'en' ? 'Remove from wordbook' : 'Xóa khỏi sổ từ'}
                          className="p-2 text-slate-400 hover:text-[#DC2626] dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {languageMode === 'en' ? (
                      <div className="text-xs">
                        {viOpen ? (
                          <div className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
                            <span className="font-medium">{w.meaningVi}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRevealedViIds((prev) => ({ ...prev, [w.id]: false }));
                              }}
                              className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
                            >
                              Hide
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRevealedViIds((prev) => ({ ...prev, [w.id]: true }));
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 bg-slate-50 dark:bg-slate-800/60 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/40 border border-slate-200/80 dark:border-slate-700 rounded-lg transition-colors"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Show VI hint</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                        {w.meaningVi}
                      </p>
                    )}
                  </div>

                  {w.exampleEn && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 text-xs">
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                          “<InteractiveText text={w.exampleEn} />”
                        </p>
                        {(languageMode !== 'en' || viOpen) && w.exampleVi && (
                          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                            {w.exampleVi}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakText(w.exampleEn, { rate: 1.0, speaker: 'A' })}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#0F766E] dark:text-emerald-300 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/60 rounded-lg transition-colors whitespace-nowrap"
                        >
                          <Volume2 className="w-3 h-3 shrink-0" />
                          <span>{languageMode === 'en' ? 'Example' : 'Nghe câu'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenLesson(w.lessonId)}
                          className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#10A37F] dark:hover:text-emerald-400 hover:underline whitespace-nowrap"
                        >
                          {languageMode === 'en' ? `Week ${w.weekNumber}` : `Tuần ${w.weekNumber}`} →
                        </button>
                      </div>
                    </div>
                  )}
                </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 7-Stage SRS Flashcard Review */}
      {tab === 'srs' && (
        <div className="max-w-xl mx-auto space-y-5">
          {!activeCard ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2.5">
              <Layers className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {languageMode === 'en'
                  ? 'Save a few words from your lessons to start SRS flashcards!'
                  : 'Lưu vài từ trong bài học để bắt đầu ôn thẻ SRS 7 bậc.'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en'
                  ? 'Spaced intervals: 1d → 3d → 7d → 14d → 30d → 60d.'
                  : 'Lịch ôn giãn cách: 1 → 3 → 7 → 14 → 30 → 60 ngày.'}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span>
                    {isDueSession
                      ? languageMode === 'en'
                        ? `${srsDeck.length} due in today’s batch${
                            dueWords.length > DAILY_SRS_CAP
                              ? ` (capped at ${DAILY_SRS_CAP}/day)`
                              : ''
                          }`
                        : `Còn ${srsDeck.length} thẻ trong phiên hôm nay${
                            dueWords.length > DAILY_SRS_CAP
                              ? ` (giới hạn ${DAILY_SRS_CAP} thẻ/ngày)`
                              : ''
                          }`
                      : languageMode === 'en'
                        ? 'All caught up · Free practice'
                        : 'Đã hết thẻ đến hạn · Đang luyện tự do'}
                  </span>
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="text-[11px] font-semibold text-[#0F766E] dark:text-emerald-400">
                      {languageMode === 'en' ? `Stage ${activeStage}/6` : `Bậc ${activeStage}/6`}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {srsCurrentNumber}/{srsTotalDisplay}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#10A37F] rounded-full transition-all duration-200"
                    style={{ width: `${srsProgressPct}%` }}
                  />
                </div>
              </div>

              <div
                onClick={() => setFlipped((f) => !f)}
                className="cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#10A37F] dark:hover:border-emerald-500 rounded-2xl p-6 sm:p-8 min-h-[300px] flex flex-col items-center justify-center text-center gap-4 transition-colors shadow-xs"
              >
                {/* Stage-adaptive recall badge */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {recallMode === 'audio'
                      ? languageMode === 'en'
                        ? 'Listen & recall meaning'
                        : 'Bậc 0–1 · Nghe & nhớ nghĩa'
                      : recallMode === 'type'
                        ? languageMode === 'en'
                          ? 'Recall & type the English chunk'
                          : 'Bậc 2–3 · Nhớ & gõ cụm tiếng Anh'
                        : languageMode === 'en'
                          ? 'Speak a real sentence with this chunk'
                          : 'Bậc 4–6 · Đặt 1 câu nói thật với cụm này'}
                  </span>
                  {activePos && (
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border ${VOCAB_POS_META[activePos].badgeClass}`}
                    >
                      {formatPosBadge(activePos, languageMode)}
                    </span>
                  )}
                </div>

                {/* Front prompt depends on stage */}
                {recallMode === 'type' && !flipped ? (
                  <div className="w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
                    <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                      {activeCard.meaningVi}
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={recallInput}
                        onChange={(e) => setRecallInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            setFlipped(true);
                          }
                        }}
                        placeholder={(() => {
                          const masked = activeCard.word
                            .trim()
                            .split(/\s+/)
                            .filter(Boolean)
                            .map((w, wIdx) =>
                              Array.from(w)
                                .map((ch, cIdx) => {
                                  if (!/[A-Za-z0-9]/.test(ch)) return ch;
                                  return wIdx === 0 && cIdx === 0 ? ch : '_';
                                })
                                .join(' ')
                                .replace(/\s*(['’-])\s*/g, '$1')
                            )
                            .join('   ');
                          return languageMode === 'en'
                            ? `Type: ${masked}`
                            : `Gõ tiếng Anh: ${masked}`;
                        })()}
                        className={`flex-1 px-3.5 py-2.5 text-sm font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 border rounded-xl focus:outline-none ${
                          recallMatched
                            ? 'border-[#10A37F] bg-[#ECFDF5]/60 dark:bg-emerald-950/30'
                            : 'border-slate-200 dark:border-slate-700 focus:border-[#10A37F]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setFlipped(true)}
                        className="px-3.5 py-2.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors whitespace-nowrap"
                      >
                        {languageMode === 'en' ? 'Check' : 'Xem'}
                      </button>
                    </div>
                    {recallMatched && (
                      <p className="text-xs font-semibold text-[#047857] dark:text-emerald-400">
                        {languageMode === 'en' ? 'Exact match!' : 'Chuẩn xác!'}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {activeCard.word}
                    </div>
                    {activeCard.ipa && (
                      <div className="text-sm font-mono text-[#0D8A6B] dark:text-emerald-400">
                        {activeCard.ipa}
                      </div>
                    )}
                    {recallMode === 'speak' && !flipped && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                        {languageMode === 'en'
                          ? 'Say one real sentence aloud using this phrase, then tap to check.'
                          : 'Nói to 1 câu thật của bạn có dùng cụm này, rồi chạm thẻ để đối chiếu.'}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(activeCard.word, { rate: 1.0, speaker: 'A' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] dark:hover:bg-emerald-900/60 border border-[#A7F3D0] dark:border-emerald-800 rounded-xl transition-colors"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>{languageMode === 'en' ? 'Listen' : 'Nghe chuẩn'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(activeCard.word, { rate: 0.75, speaker: 'A' });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors font-mono"
                  >
                    0.75x
                  </button>
                </div>

                {flipped ? (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 w-full space-y-2.5">
                    {languageMode !== 'en' ? (
                      <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                        {activeCard.meaningVi}
                      </p>
                    ) : srsPeekVi ? (
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {activeCard.meaningVi}
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSrsPeekVi(true);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show Vietnamese hint</span>
                      </button>
                    )}
                    {activeCard.exampleEn && (
                      <div className="space-y-1.5">
                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                          “<InteractiveText text={activeCard.exampleEn} />”
                        </p>
                        {languageMode !== 'en' && activeCard.exampleVi && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {activeCard.exampleVi}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(activeCard.exampleEn, { rate: 1.0, speaker: 'A' });
                          }}
                          className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {languageMode === 'en' ? 'Listen to example' : 'Nghe câu ví dụ'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs font-medium text-slate-400 dark:text-slate-500 pt-1">
                    {languageMode === 'en'
                      ? 'Tap card to reveal answer & example'
                      : 'Chạm thẻ để xem đáp án và câu ví dụ'}
                  </p>
                )}
              </div>

              {flipped && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRate('again')}
                    className="py-2.5 px-2.5 text-xs font-semibold text-[#991B1B] dark:text-rose-200 bg-[#FEF2F2] dark:bg-rose-950/50 border border-[#FECACA] dark:border-rose-800 hover:bg-[#FEE2E2] dark:hover:bg-rose-950/80 rounded-xl transition-colors"
                  >
                    <div>{languageMode === 'en' ? 'Again' : 'Chưa nhớ'}</div>
                    <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                      {getNextIntervalLabel(activeCard, 'again', langShort)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="py-2.5 px-2.5 text-xs font-semibold text-[#92400E] dark:text-amber-200 bg-[#FFFBEB] dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-800 hover:bg-[#FEF3C7] dark:hover:bg-amber-950/80 rounded-xl transition-colors"
                  >
                    <div>{languageMode === 'en' ? 'Hard' : 'Hơi khó'}</div>
                    <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                      {getNextIntervalLabel(activeCard, 'hard', langShort)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="py-2.5 px-2.5 text-xs font-semibold text-[#0F766E] dark:text-teal-200 bg-[#F0FDFA] dark:bg-teal-950/50 border border-[#99F6E4] dark:border-teal-800 hover:bg-[#CCFBF1] dark:hover:bg-teal-950/80 rounded-xl transition-colors"
                  >
                    <div>{languageMode === 'en' ? 'Good' : 'Đã nhớ'}</div>
                    <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                      {getNextIntervalLabel(activeCard, 'good', langShort)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="py-2.5 px-2.5 text-xs font-semibold text-[#047857] dark:text-emerald-200 bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#A7F3D0] dark:border-emerald-800 hover:bg-[#D1FAE5] dark:hover:bg-emerald-950/80 rounded-xl transition-colors"
                  >
                    <div>{languageMode === 'en' ? 'Easy' : 'Nhớ rất tốt'}</div>
                    <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                      {getNextIntervalLabel(activeCard, 'easy', langShort)}
                    </div>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3: Personal Error Bank (Highlighted Hero Study Workspace) */}
      {tab === 'errors' && (
        <div className="space-y-5">
          {/* Explanatory Header Strip */}
          <div className="rounded-2xl bg-[#FFFBEB] dark:bg-amber-950/30 border border-[#FDBA74]/80 dark:border-amber-700/60 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] dark:text-amber-300">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {languageMode === 'en'
                    ? 'Your fastest path to natural English'
                    : 'Cách tiến bộ nhanh nhất: sửa đúng lỗi của chính mình'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {languageMode === 'en'
                  ? 'Personal Error Bank (From Your Voice Recordings)'
                  : 'Sổ lỗi cá nhân (Từ các bản thu âm Admin đã chấm)'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {languageMode === 'en'
                  ? 'Compare what tripped you up side-by-side with the natural version, tap Listen / 0.75x Slow, and repeat 3 times aloud until it sticks.'
                  : 'So sánh trực tiếp chỗ dễ vấp và câu chuẩn bản xứ, bấm Nghe chuẩn hoặc Chậm 0.75x rồi đọc theo 3 lần để miệng quen phản xạ mới.'}
              </p>
            </div>

            {isSignedIn && errorBankEntries.length > 0 && (
              <div className="text-right shrink-0">
                <div className="text-2xl font-mono tabular-nums font-bold text-[#C2410C] dark:text-amber-300">
                  {errorBankEntries.length}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {languageMode === 'en' ? 'logged corrections' : 'điểm cần luyện'}
                </div>
              </div>
            )}
          </div>

          {!isSignedIn ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 text-center space-y-4">
              <AlertTriangle className="w-9 h-9 text-[#EA580C] dark:text-amber-400 mx-auto" />
              <div className="space-y-1.5">
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {languageMode === 'en'
                    ? 'Sign in with Google to open your Personal Error Bank'
                    : 'Đăng nhập Google để xem Sổ lỗi cá nhân (Error Bank)'}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                  {languageMode === 'en'
                    ? 'When you record your voice at the end of any lesson, Admin listens and saves tailored pronunciation & grammar fixes right here with model audio.'
                    : 'Mỗi khi bạn thu âm nói ở cuối bài học, Admin sẽ nghe và lưu các lỗi phát âm, ngữ pháp cần chỉnh kèm câu mẫu chuẩn ngay tại đây.'}
                </p>
              </div>
              {onSignIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{languageMode === 'en' ? 'Sign in with Google' : 'Đăng nhập Google'}</span>
                </button>
              )}
            </div>
          ) : errorBankEntries.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="text-center space-y-2 max-w-lg mx-auto">
                <CheckCircle2 className="w-9 h-9 text-[#10A37F] mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {languageMode === 'en'
                    ? 'Your Error Bank is ready for your first recording'
                    : 'Sổ lỗi đã sẵn sàng đón bản thu âm đầu tiên của bạn'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {languageMode === 'en'
                    ? 'Here is how your personalized coaching loop works in 3 simple steps:'
                    : 'Sổ lỗi sẽ tự động cập nhật theo đúng 3 bước đơn giản sau:'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {[
                  {
                    step: '01',
                    icon: Mic,
                    titleVi: 'Thu âm cuối bài học',
                    titleEn: 'Record at lesson end',
                    descVi: 'Bấm thu âm 15–60 giây ở mục Tự nói & nghe lại trong bất kỳ bài học nào.',
                    descEn: 'Record a 15–60s speaking clip at the bottom of any daily lesson.',
                  },
                  {
                    step: '02',
                    icon: Sparkles,
                    titleVi: 'Admin nghe & ghi điểm sửa',
                    titleEn: 'Admin logs your exact fixes',
                    descVi: 'Admin nghe giọng thật của bạn và ghi rõ âm cuối, nhấn âm hoặc câu tự nhiên hơn.',
                    descEn: 'Admin listens and saves the exact sounds, stress, or phrasing to improve.',
                  },
                  {
                    step: '03',
                    icon: Volume2,
                    titleVi: 'Nghe mẫu & sửa dứt điểm',
                    titleEn: 'Listen & shadow until natural',
                    descVi: 'Mọi góp ý hiện ngay tại Sổ lỗi kèm nút Nghe chuẩn / 0.75x để bạn luyện lại bất cứ lúc nào.',
                    descEn: 'Every fix appears here with normal & 0.75x audio so you never repeat the same mistake.',
                  },
                ].map((item) => {
                  const StepIcon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#0F766E] dark:text-emerald-400">
                          {item.step}
                        </span>
                        <StepIcon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {languageMode === 'en' ? item.titleEn : item.titleVi}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {languageMode === 'en' ? item.descEn : item.descVi}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Interactive Category Filter Bar */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setErrorFilter('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    errorFilter === 'all'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {languageMode === 'en' ? 'All' : 'Tất cả'}{' '}
                  <span className="font-mono tabular-nums opacity-70">{errorBankEntries.length}</span>
                </button>
                {ERROR_CATEGORIES.map((catId) => {
                  const count = errorCountsByCategory[catId];
                  if (count === 0) return null;
                  const lbl = ERROR_CATEGORY_LABELS[catId];
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setErrorFilter(catId)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        errorFilter === catId
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {languageMode === 'en' ? lbl.en : lbl.vi}{' '}
                      <span className="font-mono tabular-nums opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Error Bank Before -> After Cards */}
              <div className="space-y-4">
                {filteredErrors.map((eb, idx) => {
                  const cat = ERROR_CATEGORY_LABELS[eb.category] || ERROR_CATEGORY_LABELS.pronunciation;
                  return (
                    <article
                      key={eb.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
                    >
                      {/* Clean Unboxed Header Metadata */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums font-bold text-[#C2410C] dark:text-amber-400">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {languageMode === 'en' ? cat.en : cat.vi}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatLessonLabel(eb.lessonId)}</span>
                          {eb.day && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{eb.day}</span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenLesson(eb.lessonId)}
                          className="inline-flex items-center gap-1 font-semibold text-[#0F766E] dark:text-emerald-400 hover:underline whitespace-nowrap"
                        >
                          <span>{languageMode === 'en' ? 'Open lesson' : 'Mở lại bài học'}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>

                      {/* Side-by-Side Before -> After Diff */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {eb.learnerMistake && (
                          <div className="rounded-xl bg-[#FEF2F2]/75 dark:bg-rose-950/30 border border-[#FECACA]/90 dark:border-rose-900/60 p-3.5 space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] dark:text-rose-300">
                              <XCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {languageMode === 'en'
                                  ? 'Watch out · Needs fixing'
                                  : 'Điểm dễ vấp · Cần sửa'}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-slate-900 dark:text-rose-100 leading-relaxed">
                              {eb.learnerMistake}
                            </p>
                          </div>
                        )}

                        {eb.correctedEn && (
                          <div
                            className={`rounded-xl bg-[#ECFDF5]/80 dark:bg-emerald-950/35 border border-[#A7F3D0] dark:border-emerald-800/70 p-3.5 space-y-2.5 ${
                              !eb.learnerMistake ? 'md:col-span-2' : ''
                            }`}
                          >
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {languageMode === 'en'
                                  ? 'Say it naturally'
                                  : 'Cách nói chuẩn tự nhiên'}
                              </span>
                            </div>
                            <p className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                              {eb.correctedEn}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() => speakText(eb.correctedEn, { rate: 1.0, speaker: 'A' })}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-lg transition-colors whitespace-nowrap"
                              >
                                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                                <span>{languageMode === 'en' ? 'Listen' : 'Nghe chuẩn'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => speakText(eb.correctedEn, { rate: 0.75, speaker: 'A' })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-white dark:bg-slate-900 hover:bg-[#D1FAE5] dark:hover:bg-emerald-950 border border-[#A7F3D0] dark:border-emerald-800 rounded-lg transition-colors whitespace-nowrap font-mono"
                              >
                                {languageMode === 'en' ? 'Slow 0.75x' : 'Chậm 0.75x'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Admin Coaching Note */}
                      {(eb.explanationVi || eb.explanationEn) && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            {languageMode === 'en' ? 'Coach note: ' : 'Ghi chú từ Admin: '}
                          </span>
                          {languageMode === 'en'
                            ? eb.explanationEn || eb.explanationVi
                            : eb.explanationVi || eb.explanationEn}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CEFR Checkpoint Badges */}
      {tab === 'badges' && (
        <div className="space-y-4">
          {badges.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3.5">
              <Award className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {languageMode === 'en'
                    ? 'No CEFR Checkpoint badges earned yet'
                    : 'Bạn chưa mở khóa huy hiệu Checkpoint CEFR nào'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  {languageMode === 'en'
                    ? 'Score 10/12 or higher on any timed 10-minute CEFR Checkpoint exam (Weeks 12–596, A0 → C2) to earn and sync your badge.'
                    : 'Đạt từ 10/12 trở lên ở bất kỳ bài thi thử mốc Checkpoint 10 phút nào (Tuần 12 – Tuần 596, chuẩn A0 → C2) để nhận huy hiệu và đồng bộ lên tài khoản.'}
                </p>
              </div>
              {onOpenCheckpoint && (
                <button
                  type="button"
                  onClick={onOpenCheckpoint}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{languageMode === 'en' ? 'Take a Checkpoint Exam' : 'Thi thử Checkpoint ngay'}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {badges.map((b) => (
                <article
                  key={b.id}
                  className="bg-white dark:bg-slate-900 border border-[#A7F3D0] dark:border-emerald-800/80 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] dark:text-emerald-400">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>{b.code}</span>
                    </span>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#10A37F] dark:text-emerald-400">
                      {b.bestScore}/{b.total}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {languageMode === 'en' ? b.titleEn : b.titleVi}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {languageMode === 'en'
                      ? `Milestone: Week ${b.weekNumber}`
                      : `Mốc hoàn thành: Tuần ${b.weekNumber}`}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
