import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Eye,
  Layers,
  LogIn,
  PartyPopper,
  RotateCcw,
  Search,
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
import { ConfettiBurst } from './ConfettiBurst';
import {
  pickCheer,
  playGentleNudge,
  playMiniFanfare,
  playSoftTick,
  playSuccessPop,
} from '../utils/feedbackFx';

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
  onReturnToLesson?: () => void;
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

function playSrsDoneChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.3);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // ignore audio errors
  }
}

export const VocabNotebook: React.FC<VocabNotebookProps> = ({
  languageMode,
  savedWords,
  badges,
  initialTab,
  errorBankEntries = [],
  isSignedIn = false,
  onSignIn,
  onReviewWord,
  onRemoveWord,
  onOpenLesson,
  onReturnToLesson,
  onOpenCheckpoint,
}) => {
  const [tab, setTab] = useState<'list' | 'srs' | 'errors' | 'badges'>(initialTab || 'list');
  const [filter, setFilter] = useState<'all' | 'due' | 'lapsed' | 'mastered'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [errorFilter, setErrorFilter] = useState<'all' | ErrorBankCategory>('all');

  // Explicit snapshot-based SRS review queue so rating a card ALWAYS advances cleanly
  const [sessionQueueIds, setSessionQueueIds] = useState<string[]>([]);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [sessionDoneCount, setSessionDoneCount] = useState(0);
  const [sessionMode, setSessionMode] = useState<'due' | 'free'>('due');
  const [sessionComplete, setSessionComplete] = useState(false);
  const [cardStepKey, setCardStepKey] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [srsPeekVi, setSrsPeekVi] = useState(false);
  const [recallInput, setRecallInput] = useState('');
  const [ratingToast, setRatingToast] = useState<{
    text: string;
    tone: 'emerald' | 'amber' | 'rose';
  } | null>(null);
  const [revealedViIds, setRevealedViIds] = useState<Record<string, boolean>>({});
  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(true);
  const toastTimerRef = useRef<number | null>(null);
  const sessionInitializedRef = useRef(false);
  const handleRateRef = useRef<(rating: SrsRating) => void>(() => {});

  const isEn = languageMode === 'en';
  const langShort: 'vi' | 'en' = isEn ? 'en' : 'vi';

  const wordsById = useMemo(() => {
    const map = new Map<string, SavedVocabWord>();
    for (const w of savedWords) map.set(w.id, w);
    return map;
  }, [savedWords]);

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

  const startDueSession = () => {
    const ids = Array.from(
      new Set(selectDailySrsQueue(savedWords, Date.now(), DAILY_SRS_CAP).map((w) => w.id))
    );
    setSessionMode('due');
    setSessionQueueIds(ids);
    setSessionTotal(ids.length);
    setSessionDoneCount(0);
    setSessionComplete(false);
    setFlipped(false);
    setSrsPeekVi(false);
    setRecallInput('');
    setRatingToast(null);
    setCardStepKey((k) => k + 1);
    sessionInitializedRef.current = true;
  };

  const startFreeSession = () => {
    const ids = Array.from(new Set(savedWords.slice(0, DAILY_SRS_CAP).map((w) => w.id)));
    setSessionMode('free');
    setSessionQueueIds(ids);
    setSessionTotal(ids.length);
    setSessionDoneCount(0);
    setSessionComplete(false);
    setFlipped(false);
    setSrsPeekVi(false);
    setRecallInput('');
    setRatingToast(null);
    setCardStepKey((k) => k + 1);
    sessionInitializedRef.current = true;
  };

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
      if (initialTab === 'srs') {
        startDueSession();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTab]);

  // Initialize queue automatically the first time SRS tab is opened (or once cloud words hydrate)
  useEffect(() => {
    if (tab !== 'srs') return;
    if (!sessionInitializedRef.current) {
      startDueSession();
      return;
    }
    if (
      !sessionComplete &&
      sessionTotal === 0 &&
      sessionQueueIds.length === 0 &&
      dailyDueQueue.length > 0
    ) {
      startDueSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, dailyDueQueue.length]);

  // Clean up any deleted words from active session queue
  useEffect(() => {
    setSessionQueueIds((prev) => {
      const filtered = prev.filter((id) => wordsById.has(id));
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [wordsById]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const openSrsTab = () => {
    setTab('srs');
    startDueSession();
  };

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
      if (entry.category in counts) counts[entry.category] += 1;
    }
    return counts;
  }, [errorBankEntries]);

  const filteredErrors = useMemo(() => {
    if (errorFilter === 'all') return errorBankEntries;
    return errorBankEntries.filter((eb) => eb.category === errorFilter);
  }, [errorBankEntries, errorFilter]);

  const activeCardId = sessionQueueIds[0] || null;
  const activeCard = activeCardId ? wordsById.get(activeCardId) || null : null;
  const activeStage = activeCard ? getWordSrsStage(activeCard) : 0;
  const activePos = activeCard ? getWordPos(activeCard) : null;
  const recallMode: 'audio' | 'type' | 'speak' =
    activeStage <= 1 ? 'audio' : activeStage <= 3 ? 'type' : 'speak';

  const normalizedRecall = recallInput.trim().toLowerCase().replace(/\s+/g, ' ');
  const normalizedTarget = activeCard
    ? activeCard.word.trim().toLowerCase().replace(/\s+/g, ' ')
    : '';
  const recallMatched = Boolean(normalizedRecall && normalizedRecall === normalizedTarget);

  const srsCurrentNumber = activeCard
    ? Math.min(sessionTotal, sessionDoneCount + 1)
    : sessionTotal;
  const srsProgressPct =
    sessionTotal > 0
      ? Math.min(
          100,
          Math.round(((sessionComplete ? sessionTotal : sessionDoneCount) / sessionTotal) * 100)
        )
      : 0;

  const showToast = (text: string, tone: 'emerald' | 'amber' | 'rose') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setRatingToast({ text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setRatingToast(null);
    }, 1800);
  };

  const handleRate = (rating: SrsRating) => {
    if (!activeCard) return;
    const cardId = activeCard.id;
    const nextInterval = getNextIntervalLabel(activeCard, rating, langShort);

    onReviewWord(cardId, rating);
    setFlipped(false);
    setSrsPeekVi(false);
    setRecallInput('');
    setCardStepKey((k) => k + 1);

    const rest = sessionQueueIds.slice(1);
    if (rating === 'again') {
      playGentleNudge();
      const nextQueue = [...rest, cardId];
      setSessionQueueIds(nextQueue);
      showToast(
        rest.length === 0
          ? isEn
            ? 'Try recalling this one once more'
            : 'Thử nhớ lại từ này thêm 1 lần nữa nhé'
          : isEn
            ? 'Queued again at end of batch'
            : 'Đã xếp lại cuối lượt để ôn lại',
        'rose'
      );
      return;
    }

    const nextDone = sessionDoneCount + 1;
    setSessionDoneCount(nextDone);
    setSessionQueueIds(rest);

    if (rating === 'hard') {
      playSoftTick();
      showToast(
        isEn ? `Hard · next in ${nextInterval}` : `Hơi khó · hẹn lại sau ${nextInterval}`,
        'amber'
      );
    } else if (rating === 'good') {
      playSuccessPop();
      showToast(
        `${pickCheer(isEn, nextDone)} · ${nextInterval}`,
        'emerald'
      );
    } else {
      playSuccessPop();
      showToast(
        `${pickCheer(isEn, nextDone + 2)} · ${nextInterval}`,
        'emerald'
      );
    }

    if (rest.length === 0) {
      setSessionComplete(true);
      playMiniFanfare();
      playSrsDoneChime();
    }
  };
  handleRateRef.current = handleRate;

  // Auto-play pronunciation smoothly when moving to the next audio/speak SRS card
  useEffect(() => {
    if (tab !== 'srs' || !autoPlayAudio || !activeCard || sessionComplete) return;
    if (recallMode === 'type') return;
    const timer = window.setTimeout(() => {
      speakText(activeCard.word, { rate: 1.0, speaker: 'A' });
    }, 140);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, autoPlayAudio, activeCard?.id, cardStepKey, sessionComplete, recallMode]);

  // Fast keyboard shortcuts for desktop learners (Space = flip, 1-4 = rate, R = replay)
  useEffect(() => {
    if (tab !== 'srs' || !activeCard || sessionComplete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        playSoftTick();
        setFlipped((f) => !f);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        speakText(activeCard.word, { rate: 1.0, speaker: 'A' });
      } else if (flipped) {
        if (e.key === '1') handleRateRef.current('again');
        else if (e.key === '2') handleRateRef.current('hard');
        else if (e.key === '3') handleRateRef.current('good');
        else if (e.key === '4') handleRateRef.current('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, activeCard, sessionComplete, flipped]);

  const formatLessonLabel = (lessonId: string) => {
    const meta = getLessonMetaById(lessonId);
    return isEn
      ? `W${meta.weekNumber} · D${meta.dayNumber}`
      : `Tuần ${meta.weekNumber} · Ngày ${meta.dayNumber}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-24 sm:py-8 space-y-5">
      {/* Compact Header + Tabs — no giant stat wall pushing content below the fold */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {isEn ? 'Wordbook' : 'Sổ từ & Sổ lỗi'}
        </h1>
        {dueWords.length > 0 && tab !== 'srs' && (
          <button
            type="button"
            onClick={openSrsTab}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-lg transition-colors"
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isEn ? `Review ${dueWords.length} due` : `Ôn ${dueWords.length} thẻ`}
            </span>
          </button>
        )}
      </div>

      {/* 4-Column Responsive Tab Bar — fits cleanly on 375px mobile with zero clipping */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl">
        {[
          {
            id: 'list' as const,
            icon: BookMarked,
            vi: 'Từ lưu',
            en: 'Saved',
            count: savedWords.length,
            highlight: false,
          },
          {
            id: 'srs' as const,
            icon: Layers,
            vi: 'Thẻ SRS',
            en: 'SRS',
            count: dueWords.length,
            highlight: false,
          },
          {
            id: 'errors' as const,
            icon: AlertTriangle,
            vi: 'Sổ lỗi',
            en: 'Errors',
            count: errorBankEntries.length,
            highlight: true,
          },
          {
            id: 'badges' as const,
            icon: Award,
            vi: 'Huy hiệu',
            en: 'Badges',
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
                if (t.id === 'srs') {
                  openSrsTab();
                } else {
                  setTab(t.id);
                }
              }}
              className={`inline-flex items-center justify-center gap-1 px-1.5 sm:px-3 py-2 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors min-w-0 ${
                active
                  ? t.highlight
                    ? 'bg-[#C2410C] dark:bg-amber-500 text-white dark:text-slate-950 shadow-2xs'
                    : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : t.highlight
                    ? 'text-[#C2410C] dark:text-amber-300 hover:bg-[#FFF7ED] dark:hover:bg-amber-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
              <span className="truncate">{isEn ? t.en : t.vi}</span>
              <span
                className={`font-mono tabular-nums text-[10px] sm:text-[11px] shrink-0 ${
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

      {/* TAB 1: Saved Word List */}
      {tab === 'list' && (
        <div className="space-y-4">
          {/* Search + Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search words…' : 'Tìm từ…'}
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#10A37F]"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-x-auto max-w-full">
              {[
                { id: 'all' as const, vi: 'Tất cả', en: 'All', count: savedWords.length },
                { id: 'due' as const, vi: 'Cần ôn', en: 'Due', count: dueWords.length },
                { id: 'lapsed' as const, vi: 'Hay quên', en: 'Missed', count: lapsedWords.length },
                { id: 'mastered' as const, vi: 'Đã thuộc', en: 'Mastered', count: masteredCount },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    filter === f.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isEn ? f.en : f.vi}{' '}
                  <span className="font-mono tabular-nums opacity-70">{f.count}</span>
                </button>
              ))}
            </div>
          </div>

          {filteredWords.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
              <BookMarked className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {searchQuery.trim()
                  ? isEn
                    ? 'No matching words.'
                    : 'Không có từ khớp.'
                  : isEn
                    ? 'No saved words yet.'
                    : 'Chưa có từ đã lưu.'}
              </p>
              {!searchQuery.trim() && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'Tap the bookmark icon on any vocabulary item in a lesson.'
                    : 'Bấm biểu tượng Lưu ở bất kỳ từ vựng nào trong bài học.'}
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredWords.map((w) => {
                const viOpen = Boolean(revealedViIds[w.id]);
                const posCode = getWordPos(w);
                const stage = getWordSrsStage(w);
                const lapses = w.lapseCount || 0;
                return (
                  <article
                    key={w.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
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
                                <span>{isEn ? 'Mastered' : 'Đã thuộc'}</span>
                              </span>
                            ) : (
                              <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                                {isEn ? `S${stage}/6` : `Bậc ${stage}/6`}
                              </span>
                            )}
                            {lapses > 0 && (
                              <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {isEn ? `Missed ${lapses}×` : `Quên ${lapses}×`}
                              </span>
                            )}
                          </div>
                          {w.ipa && (
                            <div className="text-xs font-mono text-[#0D8A6B] dark:text-emerald-400">
                              {w.ipa}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => speakText(w.word, { rate: 1.0, speaker: 'A' })}
                            aria-label={`Listen to ${w.word}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] dark:hover:bg-emerald-900/60 border border-[#A7F3D0] dark:border-emerald-800 rounded-xl transition-colors"
                          >
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? 'Listen' : 'Nghe'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveWord(w.id)}
                            aria-label={`Remove ${w.word}`}
                            className="p-2 text-slate-400 hover:text-[#DC2626] dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isEn ? (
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
                              className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 rounded-lg transition-colors"
                            >
                              <Eye className="w-3 h-3" />
                              <span>VI hint</span>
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
                      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2.5 text-xs">
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                            “<InteractiveText text={w.exampleEn} />”
                          </p>
                          {(!isEn || viOpen) && w.exampleVi && (
                            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                              {w.exampleVi}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => speakText(w.exampleEn, { rate: 1.0, speaker: 'A' })}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#0F766E] dark:text-emerald-300 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/60 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Volume2 className="w-3 h-3 shrink-0" />
                            <span>{isEn ? 'Play' : 'Nghe'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenLesson(w.lessonId)}
                            className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#10A37F] dark:hover:text-emerald-400 hover:underline whitespace-nowrap"
                          >
                            {isEn ? `W${w.weekNumber}` : `Tuần ${w.weekNumber}`} →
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

      {/* TAB 2: SRS Flashcard Review */}
      {tab === 'srs' && (
        <div className="max-w-xl mx-auto space-y-4">
          {savedWords.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <Layers className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {isEn
                  ? 'Save words from a lesson to start flashcards.'
                  : 'Lưu vài từ trong bài học để bắt đầu ôn thẻ.'}
              </p>
              {onReturnToLesson && (
                <button
                  type="button"
                  onClick={onReturnToLesson}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Back to Lesson' : 'Quay lại bài học'}</span>
                </button>
              )}
            </div>
          ) : sessionComplete ? (
            /* Clear celebratory completion card with confetti + obvious next actions */
            <div className="relative bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-xs">
              <ConfettiBurst active={sessionComplete} />
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 flex items-center justify-center mx-auto">
                <PartyPopper className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {isEn ? 'Review complete!' : 'Hoàn thành lượt ôn thẻ!'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {isEn
                    ? `You reviewed ${sessionDoneCount} ${sessionDoneCount === 1 ? 'card' : 'cards'} today.`
                    : `Bạn đã ôn xong ${sessionDoneCount} thẻ.`}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
                {onReturnToLesson && (
                  <button
                    type="button"
                    onClick={onReturnToLesson}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Back to Lesson' : 'Về bài học hôm nay'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={startFreeSession}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Practice again' : 'Ôn lại thêm 1 lượt'}</span>
                </button>
              </div>
            </div>
          ) : !activeCard ? (
            /* All due cards already done when opening SRS tab */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-4">
              <CheckCircle2 className="w-9 h-9 text-[#10A37F] mx-auto" />
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {isEn ? 'All caught up for today!' : 'Hôm nay đã ôn hết thẻ đến hạn!'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? `${savedWords.length} saved words scheduled.`
                    : `${savedWords.length} từ đang chờ tới lịch ôn tiếp theo.`}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
                {onReturnToLesson && (
                  <button
                    type="button"
                    onClick={onReturnToLesson}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Back to Lesson' : 'Về bài học hôm nay'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={startFreeSession}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isEn
                      ? `Free practice (${Math.min(savedWords.length, DAILY_SRS_CAP)})`
                      : `Ôn tự do (${Math.min(savedWords.length, DAILY_SRS_CAP)} thẻ)`}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Crisp Progress Header */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-medium">
                    {sessionMode === 'due'
                      ? isEn
                        ? `${sessionQueueIds.length} left`
                        : `Còn ${sessionQueueIds.length} thẻ`
                      : isEn
                        ? `Free practice · ${sessionQueueIds.length} left`
                        : `Ôn tự do · còn ${sessionQueueIds.length} thẻ`}
                  </span>
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <button
                      type="button"
                      onClick={() => {
                        playSoftTick();
                        setAutoPlayAudio((v) => !v);
                      }}
                      className={`font-sans inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors ${
                        autoPlayAudio
                          ? 'bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#00897B] dark:text-emerald-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>{isEn ? 'Auto' : 'Tự đọc'}</span>
                    </button>
                    <span className="text-[11px] font-semibold text-[#0F766E] dark:text-emerald-400">
                      {isEn ? `Stage ${activeStage}/6` : `Bậc ${activeStage}/6`}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {srsCurrentNumber}/{sessionTotal}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#10A37F] rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(8, srsProgressPct)}%` }}
                  />
                </div>
              </div>

              {/* Live rating feedback strip */}
              {ratingToast && (
                <div
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold text-center transition-all ${
                    ratingToast.tone === 'rose'
                      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                      : ratingToast.tone === 'amber'
                        ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        : 'bg-emerald-50 dark:bg-emerald-950/50 text-[#047857] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  {ratingToast.text}
                </div>
              )}

              {/* Active Flashcard */}
              <div
                key={`${activeCard.id}-${cardStepKey}`}
                onClick={() => {
                  playSoftTick();
                  setFlipped((f) => !f);
                }}
                className="animate-card-enter cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#10A37F] dark:hover:border-emerald-500 rounded-2xl p-6 sm:p-8 min-h-[260px] flex flex-col items-center justify-center text-center gap-4 transition-all shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {recallMode === 'audio'
                      ? isEn
                        ? 'Listen & recall'
                        : 'Nghe & nhớ nghĩa'
                      : recallMode === 'type'
                        ? isEn
                          ? 'Type the phrase'
                          : 'Gõ cụm tiếng Anh'
                        : isEn
                          ? 'Say 1 sentence aloud'
                          : 'Nói to 1 câu mẫu'}
                  </span>
                  {activePos && (
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border ${VOCAB_POS_META[activePos].badgeClass}`}
                    >
                      {formatPosBadge(activePos, languageMode)}
                    </span>
                  )}
                </div>

                {recallMode === 'type' && !flipped ? (
                  <div className="w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
                    {isEn ? (
                      <div className="space-y-1.5">
                        <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                          {(() => {
                            const ex = activeCard.exampleEn?.trim();
                            if (!ex) return 'Listen and type the word or phrase';
                            const escaped = activeCard.word
                              .split('/')[0]
                              .trim()
                              .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                            const masked = escaped
                              ? ex.replace(new RegExp(escaped, 'i'), '______')
                              : ex;
                            return masked !== ex ? `“${masked}”` : 'Listen and type the word or phrase';
                          })()}
                        </p>
                        {srsPeekVi ? (
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {activeCard.meaningVi}
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSrsPeekVi(true)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
                          >
                            <Eye className="w-3 h-3" />
                            <span>VI hint</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                        {activeCard.meaningVi}
                      </p>
                    )}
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
                          return isEn ? `Type: ${masked}` : `Gõ: ${masked}`;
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
                        {isEn ? 'Check' : 'Xem'}
                      </button>
                    </div>
                    {recallMatched && (
                      <p className="text-xs font-semibold text-[#047857] dark:text-emerald-400">
                        {isEn ? 'Exact match!' : 'Chuẩn xác!'}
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
                    <span>{isEn ? 'Listen' : 'Nghe'}</span>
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
                    {!isEn ? (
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
                        <span>Vietnamese hint</span>
                      </button>
                    )}
                    {activeCard.exampleEn && (
                      <div className="space-y-1.5">
                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                          “<InteractiveText text={activeCard.exampleEn} />”
                        </p>
                        {!isEn && activeCard.exampleVi && (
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
                          <span>{isEn ? 'Example' : 'Nghe ví dụ'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs font-medium text-slate-400 dark:text-slate-500 pt-1">
                    {isEn ? 'Tap card to flip' : 'Chạm thẻ để lật đáp án'}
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
                    <div>{isEn ? 'Again' : 'Chưa nhớ'}</div>
                    <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                      {getNextIntervalLabel(activeCard, 'again', langShort)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="py-2.5 px-2.5 text-xs font-semibold text-[#92400E] dark:text-amber-200 bg-[#FFFBEB] dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-800 hover:bg-[#FEF3C7] dark:hover:bg-amber-950/80 rounded-xl transition-colors"
                  >
                    <div>{isEn ? 'Hard' : 'Hơi khó'}</div>
                    <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                      {getNextIntervalLabel(activeCard, 'hard', langShort)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="py-2.5 px-2.5 text-xs font-semibold text-[#0F766E] dark:text-teal-200 bg-[#F0FDFA] dark:bg-teal-950/50 border border-[#99F6E4] dark:border-teal-800 hover:bg-[#CCFBF1] dark:hover:bg-teal-950/80 rounded-xl transition-colors"
                  >
                    <div>{isEn ? 'Good' : 'Đã nhớ'}</div>
                    <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                      {getNextIntervalLabel(activeCard, 'good', langShort)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="py-2.5 px-2.5 text-xs font-semibold text-[#047857] dark:text-emerald-200 bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#A7F3D0] dark:border-emerald-800 hover:bg-[#D1FAE5] dark:hover:bg-emerald-950/80 rounded-xl transition-colors"
                  >
                    <div>{isEn ? 'Easy' : 'Rất tốt'}</div>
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

      {/* TAB 3: Personal Error Bank */}
      {tab === 'errors' && (
        <div className="space-y-4">
          {!isSignedIn ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-7 text-center space-y-3.5">
              <AlertTriangle className="w-8 h-8 text-[#EA580C] dark:text-amber-400 mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {isEn
                  ? 'Sign in to view your Error Bank'
                  : 'Đăng nhập để xem Sổ lỗi cá nhân'}
              </p>
              {onSignIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isEn ? 'Sign in with Google' : 'Đăng nhập Google'}</span>
                </button>
              )}
            </div>
          ) : errorBankEntries.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-7 text-center space-y-2.5">
              <CheckCircle2 className="w-8 h-8 text-[#10A37F] mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {isEn ? 'No logged corrections yet' : 'Chưa có lỗi nào cần sửa'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                {isEn
                  ? 'Record your voice at the end of a lesson to receive personalized fixes here.'
                  : 'Thu âm ở cuối bài học để nhận góp ý phát âm & câu chuẩn tại đây.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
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
                  {isEn ? 'All' : 'Tất cả'}{' '}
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
                      {isEn ? lbl.en : lbl.vi}{' '}
                      <span className="font-mono tabular-nums opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3.5">
                {filteredErrors.map((eb, idx) => {
                  const cat = ERROR_CATEGORY_LABELS[eb.category] || ERROR_CATEGORY_LABELS.pronunciation;
                  return (
                    <article
                      key={eb.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums font-bold text-[#C2410C] dark:text-amber-400">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {isEn ? cat.en : cat.vi}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatLessonLabel(eb.lessonId)}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenLesson(eb.lessonId)}
                          className="inline-flex items-center gap-1 font-semibold text-[#0F766E] dark:text-emerald-400 hover:underline whitespace-nowrap"
                        >
                          <span>{isEn ? 'Lesson' : 'Mở bài'}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {eb.learnerMistake && (
                          <div className="rounded-xl bg-[#FEF2F2]/75 dark:bg-rose-950/30 border border-[#FECACA]/90 dark:border-rose-900/60 p-3.5 space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] dark:text-rose-300">
                              <XCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{isEn ? 'Needs fixing' : 'Cần sửa'}</span>
                            </div>
                            <p className="text-sm font-medium text-slate-900 dark:text-rose-100 leading-relaxed">
                              {eb.learnerMistake}
                            </p>
                          </div>
                        )}

                        {eb.correctedEn && (
                          <div
                            className={`rounded-xl bg-[#ECFDF5]/80 dark:bg-emerald-950/35 border border-[#A7F3D0] dark:border-emerald-800/70 p-3.5 space-y-2 ${
                              !eb.learnerMistake ? 'md:col-span-2' : ''
                            }`}
                          >
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{isEn ? 'Natural version' : 'Câu chuẩn'}</span>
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
                                <span>{isEn ? 'Listen' : 'Nghe'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => speakText(eb.correctedEn, { rate: 0.75, speaker: 'A' })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-white dark:bg-slate-900 hover:bg-[#D1FAE5] dark:hover:bg-emerald-950 border border-[#A7F3D0] dark:border-emerald-800 rounded-lg transition-colors whitespace-nowrap font-mono"
                              >
                                0.75x
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {(eb.explanationVi || eb.explanationEn) && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {isEn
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
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-7 text-center space-y-3">
              <Award className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {isEn ? 'No badges earned yet' : 'Chưa có huy hiệu nào'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEn ? 'Score 10/12+ on any Checkpoint exam.' : 'Đạt 10/12+ ở bài thi thử Checkpoint.'}
              </p>
              {onOpenCheckpoint && (
                <button
                  type="button"
                  onClick={onOpenCheckpoint}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-xl transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Take Checkpoint' : 'Thi thử Checkpoint'}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {badges.map((b) => (
                <article
                  key={b.id}
                  className="bg-white dark:bg-slate-900 border border-[#A7F3D0] dark:border-emerald-800/80 rounded-2xl p-4 space-y-2"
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
                    {isEn ? b.titleEn : b.titleVi}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? `Week ${b.weekNumber}` : `Tuần ${b.weekNumber}`}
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
