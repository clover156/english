import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Volume2,
  CheckCircle2,
  Circle,
  Lock,
  Image as ImageIcon,
  BookMarked,
  Zap,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Check,
  Eye,
  ListChecks,
  MessageSquareQuote,
  Mic,
  Play,
  Square,
  Target,
} from 'lucide-react';
import { LanguageMode, LessonDay, VocabItem } from '../types/curriculum';
import {
  CEFR_STAGES,
  PUBLISHED_WEEK_COUNT,
  WEEK_SYLLABUS,
  getLessonId,
} from '../data/curriculum';
import { normalizeWordKey } from '../utils/learningState';
import { ErrorBankEntry } from '../lib/firebase';
import { prefetchSpeech, speakText, stopSpeaking } from '../utils/speech';
import { formatPatternTemplateForDisplay } from '../utils/speechText';
import { AudioPlayer } from './AudioPlayer';
import { VoiceRecorder } from './VoiceRecorder';
import { SpeedDrill } from './SpeedDrill';
import { RolePlayLab } from './RolePlayLab';
import { SelfAssessmentRubric } from './SelfAssessmentRubric';
import { ListeningQuiz } from './ListeningQuiz';
import { LessonIllustration } from './LessonIllustration';
import { ProsodyGuide } from './ProsodyGuide';
import { InteractiveText } from './InteractiveText';
import { LessonFeedbackCard } from './LessonFeedbackCard';
import { AdaptivePracticeLab } from './AdaptivePracticeLab';
import { PronunciationFocusCard } from './PronunciationFocusCard';
import { ExtraListeningSection } from './ExtraListeningSection';
import { getLessonDifficultyProfile } from '../utils/levelProfile';
import { VOCAB_POS_META, formatPosBadge, resolveVocabPos } from '../utils/vocabPos';
import { playSoftTick, playSuccessPop, smoothScrollToElement } from '../utils/feedbackFx';

interface LessonViewProps {
  lesson: LessonDay;
  languageMode: LanguageMode;
  showIpa?: boolean;
  initialQuickMode?: boolean;
  isCompleted: boolean;
  completedIds: string[];
  onToggleComplete: (id: string) => void;
  onStudyActivity?: (lessonId: string) => void;
  onBackToOverview: () => void;
  prevLesson: LessonDay | null;
  nextLesson: LessonDay | null;
  isLessonUnlocked: (l: LessonDay) => boolean;
  isDayUnlocked: (weekNumber: number, dayNumber: number) => boolean;
  onSelectLesson: (id: string) => void;
  onOpenCards: () => void;
  onOpenCoaching: () => void;
  errorBankEntries?: ErrorBankEntry[];
  savedWordIds?: Set<string>;
  onToggleSaveWord?: (item: VocabItem, lessonId: string, weekNumber: number) => void;
  learnerName?: string;
  learnerEmail?: string | null;
}

type LessonStep = 'learn' | 'practice' | 'finish' | 'all';

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  languageMode,
  showIpa = true,
  initialQuickMode = false,
  isCompleted,
  completedIds,
  onToggleComplete,
  onStudyActivity,
  onBackToOverview,
  prevLesson,
  nextLesson,
  isLessonUnlocked,
  isDayUnlocked,
  onSelectLesson,
  onOpenCards,
  onOpenCoaching,
  errorBankEntries = [],
  savedWordIds,
  onToggleSaveWord,
  learnerName,
  learnerEmail,
}) => {
  const [quickMode, setQuickMode] = useState(initialQuickMode);
  const [lessonStep, setLessonStep] = useState<LessonStep>('learn');
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [showStudyPlan, setShowStudyPlan] = useState(false);
  const [showPracticeSteps, setShowPracticeSteps] = useState(false);
  const [revealedViWords, setRevealedViWords] = useState<Record<string, boolean>>({});
  const [expandedPosWord, setExpandedPosWord] = useState<string | null>(null);
  const [justSavedWord, setJustSavedWord] = useState<string | null>(null);
  const [recordedFinalTake, setRecordedFinalTake] = useState(false);
  const [playingBatch, setPlayingBatch] = useState<'vocab' | 'patterns' | null>(null);
  const [playingItemIdx, setPlayingItemIdx] = useState<number | null>(null);

  const stepAnchorRef = useRef<HTMLDivElement | null>(null);
  const patternsSectionRef = useRef<HTMLElement | null>(null);
  const recordSectionRef = useRef<HTMLElement | null>(null);
  const savedWordTimerRef = useRef<number | null>(null);
  const batchRunIdRef = useRef(0);
  const batchPauseTimerRef = useRef<number | null>(null);

  const isEn = languageMode === 'en';
  const nextUnlocked = nextLesson ? isLessonUnlocked(nextLesson) : false;
  const lessonFeedback = errorBankEntries.filter((e) => e.lessonId === lesson.id);
  const profile = useMemo(() => getLessonDifficultyProfile(lesson), [lesson]);
  const showRubric = Boolean(lesson.selfAssessment || lesson.dayNumber === 7 || profile.isCheckpointWeek);
  const effectiveRubric = lesson.selfAssessment ?? {
    title: profile.rubricTitle,
    criteria: profile.rubricCriteria,
  };

  const stopBatchAudio = () => {
    batchRunIdRef.current += 1;
    if (batchPauseTimerRef.current) {
      window.clearTimeout(batchPauseTimerRef.current);
      batchPauseTimerRef.current = null;
    }
    stopSpeaking();
    setPlayingBatch(null);
    setPlayingItemIdx(null);
  };

  const togglePlayAll = (kind: 'vocab' | 'patterns') => {
    if (playingBatch === kind) {
      playSoftTick();
      stopBatchAudio();
      return;
    }
    const texts =
      kind === 'vocab'
        ? lesson.vocab.map((v) => v.word)
        : lesson.patterns.map((p) => p.exampleEn);
    if (texts.length === 0) return;

    stopBatchAudio();
    playSoftTick();
    const runId = ++batchRunIdRef.current;
    setPlayingBatch(kind);

    const playNext = (idx: number) => {
      if (batchRunIdRef.current !== runId) return;
      if (idx >= texts.length) {
        setPlayingBatch(null);
        setPlayingItemIdx(null);
        return;
      }
      setPlayingItemIdx(idx);
      if (idx + 1 < texts.length) {
        prefetchSpeech(texts[idx + 1], { speaker: 'A', pace: 'natural' });
      }
      speakText(texts[idx], {
        rate: 1.0,
        speaker: 'A',
        onEnd: () => {
          if (batchRunIdRef.current !== runId) return;
          batchPauseTimerRef.current = window.setTimeout(() => {
            batchPauseTimerRef.current = null;
            playNext(idx + 1);
          }, 500);
        },
        onError: () => {
          if (batchRunIdRef.current !== runId) return;
          batchPauseTimerRef.current = window.setTimeout(() => {
            batchPauseTimerRef.current = null;
            playNext(idx + 1);
          }, 300);
        },
      });
    };

    playNext(0);
  };

  useEffect(() => {
    stopBatchAudio();
    setRevealedViWords({});
    setExpandedPosWord(null);
    setShowStudyPlan(false);
    setShowPracticeSteps(false);
    setShowDayPicker(false);
    setJustSavedWord(null);
    setRecordedFinalTake(false);
    setLessonStep('learn');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  useEffect(() => {
    return () => {
      if (savedWordTimerRef.current) window.clearTimeout(savedWordTimerRef.current);
      if (batchPauseTimerRef.current) window.clearTimeout(batchPauseTimerRef.current);
      batchRunIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      lesson.vocab.slice(0, 6).forEach((item) => {
        prefetchSpeech(item.word, { speaker: 'A', pace: 'natural' });
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [lesson.id]);

  const handleJumpWeek = (nextWeekNumber: number) => {
    if (nextWeekNumber < 1 || nextWeekNumber > PUBLISHED_WEEK_COUNT) return;
    playSoftTick();
    onSelectLesson(getLessonId(nextWeekNumber, 1));
  };

  const goToStep = (next: LessonStep, celebrate = false) => {
    stopBatchAudio();
    if (celebrate) playSuccessPop();
    else playSoftTick();
    setLessonStep(next);
    window.requestAnimationFrame(() => {
      smoothScrollToElement(stepAnchorRef.current);
    });
  };

  const showLearn = quickMode || lessonStep === 'learn' || lessonStep === 'all';
  const showPractice = !quickMode && (lessonStep === 'practice' || lessonStep === 'all');
  const showFinish = !quickMode && (lessonStep === 'finish' || lessonStep === 'all');

  return (
    <article
      key={lesson.id}
      className="animate-card-enter max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6"
    >
      {/* 1. COMPACT SINGLE-ROW TOP NAV BAR (Day Picker collapses cleanly!) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:px-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackToOverview}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{isEn ? 'Roadmap' : 'Lộ trình'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSoftTick();
                setShowDayPicker((v) => !v);
              }}
              aria-expanded={showDayPicker}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold text-[#18181B] dark:text-white bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap"
            >
              <span className="font-mono tabular-nums text-[#00897B] dark:text-emerald-400">
                {isEn
                  ? `W${lesson.weekNumber} · D${lesson.dayNumber}`
                  : `Tuần ${lesson.weekNumber} · Ngày ${lesson.dayNumber}`}
              </span>
              {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-[#00897B]" />}
              {showDayPicker ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Full / 5-Min Toggle */}
            <div
              role="group"
              aria-label={isEn ? 'Study pace' : 'Chế độ học'}
              className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-xl"
            >
              <button
                type="button"
                onClick={() => {
                  playSoftTick();
                  setQuickMode(false);
                }}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  !quickMode
                    ? 'bg-white dark:bg-slate-900 text-[#00897B] dark:text-emerald-400 shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                }`}
              >
                {isEn ? 'Full' : 'Đầy đủ'}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoftTick();
                  setQuickMode(true);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  quickMode
                    ? 'bg-white dark:bg-slate-900 text-[#00897B] dark:text-emerald-400 shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                }`}
              >
                <Zap className="w-3 h-3" />
                <span>5p</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenCards}
              title={isEn ? 'Summary Card' : 'Ảnh tóm tắt bài'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#00897B] dark:text-emerald-400 hover:bg-[#F0FDFA] dark:hover:bg-emerald-950/40 rounded-xl transition-colors whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isEn ? 'Summary' : 'Tóm tắt'}</span>
            </button>
          </div>
        </div>

        {/* Expandable Week & 7-Day Selector */}
        {showDayPicker && (
          <div className="animate-card-enter pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={lesson.weekNumber <= 1}
                onClick={() => handleJumpWeek(lesson.weekNumber - 1)}
                aria-label={isEn ? 'Previous week' : 'Tuần trước'}
                className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#00897B] disabled:opacity-35 shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                aria-label={isEn ? 'Select week' : 'Chọn tuần học'}
                value={lesson.weekNumber}
                onChange={(e) => handleJumpWeek(Number(e.target.value))}
                className="flex-1 min-w-0 h-9 px-3 text-xs sm:text-sm font-semibold text-[#18181B] dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00897B] rounded-xl truncate"
              >
                {CEFR_STAGES.filter((s) => s.publishedWeekCount > 0).map((stage) => (
                  <optgroup
                    key={stage.id}
                    label={`${stage.code} (${isEn ? `W${stage.weekStart}–${stage.weekEnd}` : `T${stage.weekStart}–${stage.weekEnd}`})`}
                  >
                    {WEEK_SYLLABUS.filter(
                      (w) =>
                        w.status === 'published' &&
                        w.weekNumber >= stage.weekStart &&
                        w.weekNumber <= stage.weekEnd
                    ).map((week) => (
                      <option key={week.weekNumber} value={week.weekNumber}>
                        {isEn
                          ? `Week ${week.weekNumber} · ${week.title.en}`
                          : `Tuần ${week.weekNumber} · ${week.title.vi}`}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <button
                type="button"
                disabled={lesson.weekNumber >= PUBLISHED_WEEK_COUNT}
                onClick={() => handleJumpWeek(lesson.weekNumber + 1)}
                aria-label={isEn ? 'Next week' : 'Tuần tiếp theo'}
                className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#00897B] disabled:opacity-35 shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                const targetId = getLessonId(lesson.weekNumber, dayNum);
                const isCurrent = dayNum === lesson.dayNumber;
                const isDone = completedIds.includes(targetId);
                const unlocked = isDayUnlocked(lesson.weekNumber, dayNum);

                return (
                  <button
                    key={dayNum}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (unlocked && !isCurrent) {
                        playSoftTick();
                        onSelectLesson(targetId);
                      }
                    }}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-[#00897B] border-[#00897B] text-white'
                        : isDone
                          ? 'bg-[#F0FDFA] dark:bg-emerald-950/40 border-[#99F6E4] dark:border-emerald-800 text-[#00796B] dark:text-emerald-300'
                          : unlocked
                            ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-[#18181B] dark:text-slate-100 hover:border-[#00897B]'
                            : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-[10px] font-medium opacity-75">
                      {isEn ? 'D' : 'N'}
                    </span>
                    <span className="inline-flex items-center gap-0.5 tabular-nums">
                      {dayNum}
                      {isDone && !isCurrent && <Check className="w-3 h-3" />}
                      {!unlocked && !isCurrent && <Lock className="w-2.5 h-2.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. GUIDED 3-STEP FLOW BAR (Keeps the lesson super calm & bite-sized) */}
      <div ref={stepAnchorRef} className="scroll-mt-24">
        {!quickMode && (
          <div className="flex items-center justify-between gap-2 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-1">
            <div role="tablist" className="flex-1 grid grid-cols-3 gap-1">
              {[
                { id: 'learn' as const, vi: '1. Nạp bài', en: '1. Learn' },
                { id: 'practice' as const, vi: '2. Thực hành', en: '2. Practice' },
                { id: 'finish' as const, vi: '3. Chốt bài', en: '3. Wrap Up' },
              ].map((step) => {
                const active = lessonStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => goToStep(step.id)}
                    className={`py-2.5 px-2 sm:px-3 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap text-center ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-[#00897B] dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? step.en : step.vi}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goToStep(lessonStep === 'all' ? 'learn' : 'all')}
              className={`px-2.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                lessonStep === 'all'
                  ? 'bg-[#00897B] text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              {isEn ? 'All' : 'Tất cả'}
            </button>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* STEP 1: LEARN (Illustration + Goal + Vocab + Audio + Patterns)    */}
      {/* ================================================================= */}
      {showLearn && (
        <div key={`step-learn-${lesson.id}`} className="animate-card-enter space-y-7">
          {/* Topic Banner */}
          <LessonIllustration lesson={lesson} languageMode={languageMode} />

          {/* Clean Lean Goal Card */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00796B] dark:text-emerald-400">
                <Target className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? 'Today’s Goal' : 'Mục tiêu hôm nay'}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowStudyPlan((prev) => !prev)}
                aria-expanded={showStudyPlan}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#00897B]"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{lesson.durationMinutes}{isEn ? 'm' : 'p'}</span>
                {showStudyPlan ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            <p className="text-base font-semibold text-[#18181B] dark:text-white leading-relaxed">
              {isEn ? lesson.goal.en : lesson.goal.vi}
            </p>
            {languageMode === 'bilingual' && (
              <p className="text-sm text-slate-500 dark:text-slate-400">{lesson.goal.en}</p>
            )}

            {showStudyPlan && (
              <ul className="pt-2.5 border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                {lesson.schedule.map((step, i) => (
                  <li key={i} className="py-1.5 flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                    <span className="text-slate-700 dark:text-slate-300">
                      {isEn ? step.task.en : step.task.vi}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap shrink-0">
                      {step.minutes}{isEn ? 'm' : 'p'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Lesson-specific Error Bank notes (if any) */}
          {lessonFeedback.length > 0 && (
            <section className="bg-[#ECFDF5]/60 dark:bg-emerald-950/30 border border-[#A7F3D0] dark:border-emerald-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#047857] dark:text-emerald-400">
                <BookMarked className="w-4 h-4" />
                <span>{isEn ? 'Notes for This Lesson' : 'Lưu ý riêng ở bài này'}</span>
              </div>
              <div className="space-y-2">
                {lessonFeedback.map((fb) => (
                  <div
                    key={fb.id}
                    className="bg-white dark:bg-slate-900 border border-[#A7F3D0]/80 dark:border-emerald-800/80 rounded-xl p-3 space-y-1 text-xs"
                  >
                    {fb.learnerMistake && (
                      <div className="text-[#B91C1C] dark:text-rose-400 font-medium">
                        {fb.learnerMistake}
                      </div>
                    )}
                    {fb.correctedEn && (
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <span>→ <InteractiveText text={fb.correctedEn} /></span>
                        <button
                          type="button"
                          onClick={() => speakText(fb.correctedEn, { rate: 1.0 })}
                          className="p-1 text-[#00897B] bg-[#ECFDF5] dark:bg-emerald-950/60 rounded-md shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 01. Core Vocabulary */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-amber-100/90 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 inline-flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white">
                  01. {isEn ? 'Core Vocabulary' : 'Từ vựng hôm nay'}
                </h2>
              </div>

              {lesson.vocab.length > 1 && (
                <button
                  type="button"
                  onClick={() => togglePlayAll('vocab')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                    playingBatch === 'vocab'
                      ? 'bg-[#00897B] border-[#00897B] text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-[#00796B] dark:text-emerald-400 hover:border-[#00897B]'
                  }`}
                >
                  {playingBatch === 'vocab' ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>
                        {isEn
                          ? `Stop (${(playingItemIdx ?? 0) + 1}/${lesson.vocab.length})`
                          : `Dừng (${(playingItemIdx ?? 0) + 1}/${lesson.vocab.length})`}
                      </span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>
                        {isEn
                          ? `Play all (${lesson.vocab.length})`
                          : `Nghe hết (${lesson.vocab.length} từ)`}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {lesson.vocab.map((item, vIdx) => {
                const viRevealed = Boolean(revealedViWords[item.word]);
                const pos = resolveVocabPos(item);
                const posMeta = VOCAB_POS_META[pos];
                const isPosTipOpen = expandedPosWord === item.word;
                const isReadingNow = playingBatch === 'vocab' && playingItemIdx === vIdx;
                return (
                  <div
                    key={item.word}
                    className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 border transition-all ${
                      isReadingNow
                        ? 'bg-[#F0FDFA]/70 dark:bg-emerald-950/30 border-[#00897B] ring-1 ring-[#00897B]/30'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="text-lg font-bold text-[#18181B] dark:text-white leading-snug">
                          <InteractiveText text={item.word} />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPosWord((curr) => (curr === item.word ? null : item.word))
                            }
                            aria-expanded={isPosTipOpen}
                            className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border transition-opacity hover:opacity-85 ${posMeta.badgeClass}`}
                          >
                            {formatPosBadge(pos, languageMode)}
                          </button>
                          {showIpa && (
                            <span className="text-xs font-mono text-[#00897B] dark:text-emerald-400">
                              {item.ipa}
                            </span>
                          )}
                        </div>
                        {isPosTipOpen && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg px-2.5 py-1.5 leading-relaxed">
                            {isEn ? posMeta.usageEn : posMeta.usageVi}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {onToggleSaveWord && (() => {
                          const isSaved = savedWordIds?.has(normalizeWordKey(item.word)) ?? false;
                          const showJustSaved = justSavedWord === item.word && isSaved;
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                onToggleSaveWord(item, lesson.id, lesson.weekNumber);
                                if (!isSaved) {
                                  playSuccessPop();
                                  setJustSavedWord(item.word);
                                  if (savedWordTimerRef.current) window.clearTimeout(savedWordTimerRef.current);
                                  savedWordTimerRef.current = window.setTimeout(() => setJustSavedWord(null), 1500);
                                } else {
                                  playSoftTick();
                                }
                              }}
                              aria-label={isSaved ? `Remove ${item.word}` : `Save ${item.word}`}
                              className={`inline-flex items-center gap-1 p-2 border rounded-xl transition-all shrink-0 ${
                                isSaved
                                  ? 'text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 border-[#A7F3D0] dark:border-emerald-800'
                                  : 'text-slate-500 dark:text-slate-400 hover:text-[#00897B] bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                              {showJustSaved && (
                                <span className="animate-pop-in text-[11px] font-semibold pr-0.5">
                                  {isEn ? 'Saved ✓' : 'Đã lưu ✓'}
                                </span>
                              )}
                            </button>
                          );
                        })()}
                        <button
                          type="button"
                          onClick={() => speakText(item.word, { rate: 1.0, speaker: 'A' })}
                          aria-label={`Pronounce ${item.word}`}
                          className="p-2 text-slate-600 dark:text-slate-300 hover:text-[#00897B] bg-slate-50 dark:bg-slate-800 hover:bg-[#ECFDF5] border border-slate-200 dark:border-slate-700 rounded-xl transition-colors shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {languageMode === 'en' ? (
                      <div className="text-xs">
                        {viRevealed ? (
                          <div className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 rounded-lg px-2.5 py-1.5">
                            <span className="font-medium">{item.meaningVi}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedViWords((prev) => ({ ...prev, [item.word]: false }))
                              }
                              className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 shrink-0"
                            >
                              Hide
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedViWords((prev) => ({ ...prev, [item.word]: true }))
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:text-[#00897B] bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 rounded-lg"
                          >
                            <Eye className="w-3 h-3" />
                            <span>VI hint</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {item.meaningVi}
                      </div>
                    )}

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2">
                      <div className="space-y-0.5 text-xs">
                        <p className="text-slate-800 dark:text-slate-100 font-medium">
                          <InteractiveText text={item.exampleEn} />
                        </p>
                        {(languageMode !== 'en' || viRevealed) && item.exampleVi && (
                          <p className="text-slate-500 dark:text-slate-400">{item.exampleVi}</p>
                        )}
                        {showIpa && <ProsodyGuide text={item.exampleEn} languageMode={languageMode} compact />}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(item.exampleEn, { rate: 1.0, speaker: 'A' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] border border-[#A7F3D0] dark:border-emerald-800/80 rounded-lg whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Listen' : 'Nghe'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 02. Listen & Shadow Audio */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-teal-100/90 dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4" />
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white">
                02. {isEn ? 'Listen & Shadow Audio' : 'Nghe mẫu & Nhại theo Audio'}
              </h2>
            </div>
            <AudioPlayer
              lesson={lesson}
              languageMode={languageMode}
              defaultSpeed={profile.defaultAudioSpeed}
              requiredListens={profile.requiredListens}
              onContinueNext={() => smoothScrollToElement(patternsSectionRef.current)}
            />
          </section>

          {/* 03. Sentence Patterns */}
          <section ref={patternsSectionRef} className="scroll-mt-24 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#E0F2F1] dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                  <MessageSquareQuote className="w-4 h-4" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white">
                  03. {isEn ? 'Sentence Patterns' : 'Mẫu câu giao tiếp'}
                </h2>
              </div>

              {lesson.patterns.length > 1 && (
                <button
                  type="button"
                  onClick={() => togglePlayAll('patterns')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                    playingBatch === 'patterns'
                      ? 'bg-[#00897B] border-[#00897B] text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-[#00796B] dark:text-emerald-400 hover:border-[#00897B]'
                  }`}
                >
                  {playingBatch === 'patterns' ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>
                        {isEn
                          ? `Stop (${(playingItemIdx ?? 0) + 1}/${lesson.patterns.length})`
                          : `Dừng (${(playingItemIdx ?? 0) + 1}/${lesson.patterns.length})`}
                      </span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>
                        {isEn
                          ? `Play all (${lesson.patterns.length})`
                          : `Nghe hết (${lesson.patterns.length} câu)`}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="space-y-3.5">
              {lesson.patterns.map((pattern, idx) => {
                const displayTemplate = formatPatternTemplateForDisplay(
                  pattern.template,
                  pattern.exampleEn
                );
                const isReadingNow = playingBatch === 'patterns' && playingItemIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl p-5 space-y-3 border transition-all ${
                      isReadingNow
                        ? 'bg-[#F0FDFA]/70 dark:bg-emerald-950/30 border-[#00897B] ring-1 ring-[#00897B]/30'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        {displayTemplate && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                            {displayTemplate}
                          </div>
                        )}
                        <p className="text-lg font-bold text-[#18181B] dark:text-white leading-snug">
                          <InteractiveText text={pattern.exampleEn} />
                        </p>
                        {languageMode !== 'en' && (
                          <p className="text-sm text-slate-600 dark:text-slate-300">{pattern.exampleVi}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(pattern.exampleEn, { rate: 1.0, speaker: 'A' })}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#00796B] dark:text-emerald-300 bg-[#F0FDFA] dark:bg-emerald-950/60 hover:bg-[#CCFBF1] border border-[#99F6E4] dark:border-emerald-800/80 rounded-xl whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Listen' : 'Nghe mẫu'}</span>
                      </button>
                    </div>

                    {showIpa && <ProsodyGuide text={pattern.exampleEn} languageMode={languageMode} />}

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      <p>{isEn ? pattern.note.en : pattern.note.vi}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 1-Tap Step 1 -> Step 2 Handoff */}
          {!quickMode && lessonStep === 'learn' && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => goToStep('practice', true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-2xl shadow-sm transition-colors"
              >
                <span>{isEn ? 'Next: Step 2 · Practice' : 'Tiếp sang Bước 2 · Thực hành'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* 5-Minute Quick Mode Footer Strip */}
          {quickMode && (
            <div className="bg-[#FFFBEB]/80 dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-semibold text-[#B45309] dark:text-amber-300">
                {isEn
                  ? '5-Min Mode · Core Vocab, Audio & Patterns done!'
                  : 'Chế độ 5 phút · Xong phần cốt lõi rồi!'}
              </span>
              <button
                type="button"
                onClick={() => {
                  playSoftTick();
                  setQuickMode(false);
                  setLessonStep('practice');
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] rounded-xl whitespace-nowrap"
              >
                {isEn ? 'Open Practice Step →' : 'Mở thêm Bước Thực hành →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 2: PRACTICE (Pronunciation + Lab + Quiz/SpeedDrill/RolePlay) */}
      {/* ================================================================= */}
      {showPractice && (
        <div key={`step-practice-${lesson.id}`} className="animate-card-enter space-y-7">
          {/* 04. Pronunciation Focus */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-sky-100/90 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 inline-flex items-center justify-center shrink-0">
                <AudioLines className="w-4 h-4" />
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white">
                04. {isEn ? 'Pronunciation Focus' : 'Chỉnh phát âm trọng tâm'}
              </h2>
            </div>

            <div className="space-y-3.5">
              {lesson.pronunciation.map((tip, idx) => (
                <PronunciationFocusCard
                  key={`${lesson.id}-${tip.target}-${idx}`}
                  tip={tip}
                  lessonVocab={lesson.vocab}
                  languageMode={languageMode}
                  showIpa={showIpa}
                />
              ))}
            </div>
          </section>

          {/* 05. Interactive Practice */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-emerald-100/90 dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                  <ListChecks className="w-4 h-4" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white">
                  05. {isEn ? 'Interactive Practice' : 'Thực hành Nghe – Nói'}
                </h2>
              </div>

              {lesson.dailyMission.steps.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowPracticeSteps((prev) => !prev)}
                  aria-expanded={showPracticeSteps}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  <span>{isEn ? `Tips (${lesson.dailyMission.steps.length})` : `Gợi ý (${lesson.dailyMission.steps.length})`}</span>
                  {showPracticeSteps ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {showPracticeSteps && (
              <ol className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
                {lesson.dailyMission.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-mono font-semibold text-[#00897B]">0{idx + 1}.</span>
                    <span>{isEn ? step.en : step.vi}</span>
                  </li>
                ))}
              </ol>
            )}

            <AdaptivePracticeLab
              lesson={lesson}
              profile={profile}
              languageMode={languageMode}
              onPracticeActivity={() => onStudyActivity?.(lesson.id)}
              onContinueToRecord={() => {
                if (lessonStep === 'all') {
                  smoothScrollToElement(recordSectionRef.current);
                } else {
                  goToStep('finish', true);
                }
              }}
            />

            {lesson.listeningQuiz && (
              <ListeningQuiz
                instruction={lesson.listeningQuiz.instruction}
                items={lesson.listeningQuiz.items}
                languageMode={languageMode}
                audioRate={profile.defaultAudioSpeed}
                onPracticeActivity={() => onStudyActivity?.(lesson.id)}
              />
            )}

            {lesson.speedDrill && (
              <SpeedDrill
                items={lesson.speedDrill}
                pronunciationChecklist={lesson.pronunciation}
                languageMode={languageMode}
                lessonId={lesson.id}
                initialShowHints={profile.scaffolding === 'full' || profile.scaffolding === 'frame'}
                audioRate={profile.defaultAudioSpeed}
              />
            )}

            {lesson.rolePlay && (
              <RolePlayLab
                scenario={lesson.rolePlay.scenario}
                topicTitle={lesson.title}
                partnerName={lesson.rolePlay.partnerName}
                learnerRole={lesson.rolePlay.learnerRole}
                lines={lesson.rolePlay.lines}
                languageMode={languageMode}
                lessonId={lesson.id}
                initialShowHints={profile.scaffolding === 'full' || profile.scaffolding === 'frame'}
                audioRate={profile.defaultAudioSpeed}
              />
            )}
          </section>

          {/* 1-Tap Step 2 -> Step 3 Handoff */}
          {lessonStep === 'practice' && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => goToStep('learn')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 rounded-xl"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back to Step 1' : 'Xem lại Bước 1'}</span>
              </button>

              <button
                type="button"
                onClick={() => goToStep('finish', true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-2xl shadow-sm transition-colors"
              >
                <span>{isEn ? 'Next: Step 3 · Record & Finish' : 'Tiếp sang Bước 3 · Thu âm & Chốt bài'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 3: WRAP UP (Record + Rubric + Complete + Next Lesson)        */}
      {/* ================================================================= */}
      {(showFinish || quickMode) && (
        <div key={`step-finish-${lesson.id}`} className="animate-card-enter space-y-6">
          {!quickMode && (
            <>
              {/* 06. Final Speaking Take */}
              <section
                ref={recordSectionRef}
                className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-rose-100/90 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 inline-flex items-center justify-center shrink-0">
                      <Mic className="w-4 h-4" />
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white">
                      06. {isEn ? 'Record Today’s Take' : 'Thu âm bài nói tổng kết'}
                    </h2>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    ~{profile.soloSpeakingSec}{isEn ? 's · Auto-saved' : 's · Tự lưu'}
                  </span>
                </div>

                <VoiceRecorder
                  promptEn={lesson.dailyMission.voicePromptEn}
                  promptVi={lesson.dailyMission.voicePromptVi}
                  languageMode={languageMode}
                  lessonId={lesson.id}
                  lessonTitle={lesson.title.en}
                  cefrLevel={profile.stageCode}
                  targetChunks={lesson.vocab.slice(0, 6).map((v) => v.word)}
                  sampleHintEn={lesson.patterns[0]?.exampleEn || lesson.vocab[0]?.exampleEn}
                  onRecordingSaved={() => {
                    setRecordedFinalTake(true);
                    onStudyActivity?.(lesson.id);
                  }}
                />

                {recordedFinalTake && !isCompleted && (
                  <div className="animate-pop-in flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] dark:border-emerald-800 bg-[#F0FDF9] dark:bg-emerald-950/40 px-4 py-3">
                    <span className="text-xs sm:text-sm font-semibold text-[#047857] dark:text-emerald-300">
                      {isEn
                        ? 'Great take! Lock in today’s lesson?'
                        : 'Thu âm quá mượt! Chốt hoàn thành bài hôm nay luôn nhé?'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleComplete(lesson.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl shadow-xs whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Complete & Celebrate' : 'Chốt bài & Tung hoa'}</span>
                    </button>
                  </div>
                )}
              </section>

              {/* 07. Level-Calibrated Rubric (Day 7 & Checkpoints) */}
              {showRubric && (
                <SelfAssessmentRubric
                  title={effectiveRubric.title}
                  criteria={effectiveRubric.criteria}
                  languageMode={languageMode}
                  lessonId={lesson.id}
                  weekNumber={lesson.weekNumber}
                />
              )}
            </>
          )}

          {/* Dedicated Complete Today's Lesson Strip */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-white leading-snug min-w-0">
              {isEn
                ? `Day ${lesson.dayNumber}: ${lesson.title.en}`
                : `Ngày ${lesson.dayNumber}: ${lesson.title.vi}`}
            </h3>

            <button
              type="button"
              onClick={() => onToggleComplete(lesson.id)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                isCompleted
                  ? 'bg-[#F0FDFA] dark:bg-emerald-950/60 text-[#00796B] dark:text-emerald-300 border border-[#99F6E4] dark:border-emerald-800 hover:bg-[#CCFBF1]'
                  : 'bg-[#00897B] text-white hover:bg-[#00796B] shadow-sm'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEn ? 'Lesson Completed' : 'Đã xong bài hôm nay'}</span>
                </>
              ) : (
                <>
                  <Circle className="w-4 h-4" />
                  <span>{isEn ? 'Complete Today’s Lesson' : 'Hoàn thành bài hôm nay'}</span>
                </>
              )}
            </button>
          </section>

          {/* Weekend Extra Listening Slot (Day 6-7) */}
          {!quickMode && lesson.dayNumber >= 6 && (
            <ExtraListeningSection
              activeLesson={lesson}
              languageMode={languageMode}
              onCompleteAudioActivity={() => onStudyActivity?.(lesson.id)}
              compact
            />
          )}

          {/* Post-Lesson Feedback */}
          <LessonFeedbackCard
            lesson={lesson}
            languageMode={languageMode}
            learnerName={learnerName}
            learnerEmail={learnerEmail}
          />

          {/* Previous / Next Day Navigation */}
          <nav aria-label="Lesson pagination" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => {
                  playSoftTick();
                  onSelectLesson(prevLesson.id);
                }}
                className="order-2 sm:order-1 group flex items-center gap-3 px-4 py-3.5 text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-slate-700 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {isEn
                      ? `Prev · W${prevLesson.weekNumber}·D${prevLesson.dayNumber}`
                      : `Bài trước · T${prevLesson.weekNumber}·N${prevLesson.dayNumber}`}
                  </div>
                  <div className="text-sm font-bold text-[#18181B] dark:text-slate-100 truncate">
                    {isEn ? prevLesson.title.en : prevLesson.title.vi}
                  </div>
                </div>
              </button>
            ) : (
              <div className="hidden sm:block order-1" />
            )}

            {nextLesson && (
              <button
                type="button"
                onClick={() => {
                  if (nextUnlocked) {
                    playSoftTick();
                    onSelectLesson(nextLesson.id);
                  }
                }}
                disabled={!nextUnlocked}
                className={`order-1 sm:order-2 group flex items-center justify-between gap-3 px-4 py-3.5 text-left rounded-2xl transition-colors ${
                  nextUnlocked
                    ? 'text-white bg-[#00897B] hover:bg-[#00796B] shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                }`}
              >
                {nextUnlocked ? (
                  <>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                        {isEn
                          ? `Next · W${nextLesson.weekNumber}·D${nextLesson.dayNumber}`
                          : `Bài sau · T${nextLesson.weekNumber}·N${nextLesson.dayNumber}`}
                      </div>
                      <div className="text-sm font-bold text-white truncate">
                        {isEn ? nextLesson.title.en : nextLesson.title.vi}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold">
                        {isEn
                          ? `Complete Day ${lesson.dayNumber} to unlock`
                          : `Hoàn thành Ngày ${lesson.dayNumber} để mở khóa`}
                      </div>
                    </div>
                  </div>
                )}
              </button>
            )}
          </nav>

          {/* Quiet 1-on-1 Coaching Link */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs">
            <span className="text-slate-600 dark:text-slate-400">
              {isEn
                ? 'Want live 1-on-1 pronunciation coaching?'
                : 'Cần giáo viên chỉnh khẩu hình & phản xạ 1-on-1?'}
            </span>
            <button
              type="button"
              onClick={onOpenCoaching}
              className="font-semibold text-[#00897B] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
            >
              {isEn ? 'Book 1-on-1 →' : 'Đăng ký kèm →'}
            </button>
          </div>
        </div>
      )}
    </article>
  );
};
