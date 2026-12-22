import React, { useEffect, useMemo, useState } from 'react';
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
import { prefetchSpeech, speakText } from '../utils/speech';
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
import { getLessonDifficultyProfile } from '../utils/levelProfile';
import { VOCAB_POS_META, formatPosBadge, resolveVocabPos } from '../utils/vocabPos';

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
  const [showStudyPlan, setShowStudyPlan] = useState(false);
  const [showPracticeSteps, setShowPracticeSteps] = useState(false);
  const [revealedViWords, setRevealedViWords] = useState<Record<string, boolean>>({});
  const [expandedPosWord, setExpandedPosWord] = useState<string | null>(null);
  const nextUnlocked = nextLesson ? isLessonUnlocked(nextLesson) : false;
  const lessonFeedback = errorBankEntries.filter((e) => e.lessonId === lesson.id);
  const profile = useMemo(() => getLessonDifficultyProfile(lesson), [lesson]);
  const showRubric = Boolean(lesson.selfAssessment || lesson.dayNumber === 7 || profile.isCheckpointWeek);
  const effectiveRubric = lesson.selfAssessment ?? {
    title: profile.rubricTitle,
    criteria: profile.rubricCriteria,
  };
  const hasInteractivePractice = Boolean(
    lesson.listeningQuiz || lesson.speedDrill || lesson.rolePlay || showRubric
  );

  useEffect(() => {
    setRevealedViWords({});
    setExpandedPosWord(null);
    setShowStudyPlan(false);
    setShowPracticeSteps(false);
  }, [lesson.id]);

  // Gently prefetch core vocabulary words so tapping any word plays immediately.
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
    onSelectLesson(getLessonId(nextWeekNumber, 1));
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
      {/* Compact Breadcrumb Back Link */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{languageMode === 'en' ? 'Back to Roadmap' : 'Quay lại Lộ trình'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCards}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00897B] dark:text-emerald-400 hover:underline whitespace-nowrap"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{languageMode === 'en' ? 'Study Cards' : 'Thẻ tóm tắt bài này'}</span>
        </button>
      </div>

      {/* Bright Quick Week & 7-Day Navigator Card (ESCAPELESS Companion Style) */}
      <section
        aria-label={languageMode === 'en' ? 'Week and day selector' : 'Chọn tuần và ngày học'}
        className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
      >
        {/* Row 1: < [Week Selector Dropdown] > CEFR Level */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={lesson.weekNumber <= 1}
            onClick={() => handleJumpWeek(lesson.weekNumber - 1)}
            aria-label={languageMode === 'en' ? 'Previous week' : 'Tuần trước'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#00897B] hover:text-[#00897B] disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            aria-label={languageMode === 'en' ? 'Select week' : 'Chọn tuần học'}
            value={lesson.weekNumber}
            onChange={(e) => handleJumpWeek(Number(e.target.value))}
            className="flex-1 min-w-0 sm:flex-none sm:w-[380px] md:w-[440px] h-9 px-3.5 text-sm font-semibold text-[#18181B] dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:border-[#00897B] rounded-xl transition-colors truncate"
          >
            {CEFR_STAGES.filter((s) => s.publishedWeekCount > 0).map((stage) => (
              <optgroup
                key={stage.id}
                label={`${stage.code} (${languageMode === 'en' ? `Weeks ${stage.weekStart}–${stage.weekEnd}` : `Tuần ${stage.weekStart}–${stage.weekEnd}`})`}
              >
                {WEEK_SYLLABUS.filter(
                  (w) =>
                    w.status === 'published' &&
                    w.weekNumber >= stage.weekStart &&
                    w.weekNumber <= stage.weekEnd
                ).map((week) => (
                  <option key={week.weekNumber} value={week.weekNumber}>
                    {languageMode === 'en'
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
            aria-label={languageMode === 'en' ? 'Next week' : 'Tuần tiếp theo'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#00897B] hover:text-[#00897B] disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 pl-1 whitespace-nowrap">
            {lesson.level}
          </span>
        </div>

        {/* Row 2: Clean Segmented Full / 5-Min Quick Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label={languageMode === 'en' ? 'Study pace' : 'Chế độ học'}
            className="inline-flex items-center p-1 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-full"
          >
            <button
              type="button"
              onClick={() => setQuickMode(false)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                !quickMode
                  ? 'bg-[#00897B] text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>
                {languageMode === 'en'
                  ? `Full (~${lesson.durationMinutes}m)`
                  : `Đầy đủ (~${lesson.durationMinutes}p)`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setQuickMode(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                quickMode
                  ? 'bg-[#00897B] text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {languageMode === 'en' ? 'Busy · 5 min' : 'Bận · 5 phút'}
              </span>
            </button>
          </div>

          {isCompleted && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00897B] dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>{languageMode === 'en' ? 'Lesson completed' : 'Đã hoàn thành bài này'}</span>
            </span>
          )}
        </div>

        {/* Row 3: 7-Day Visual Grid (Ngày 1 → Ngày 7) */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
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
                    onSelectLesson(targetId);
                  }
                }}
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center py-3 px-2 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'bg-[#00897B] border-[#00897B] text-white shadow-sm'
                    : isDone
                      ? 'bg-[#F0FDFA] dark:bg-emerald-950/40 border-[#99F6E4] dark:border-emerald-800/80 text-[#0F766E] dark:text-emerald-300 hover:border-[#00897B]'
                      : unlocked
                        ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-[#18181B] dark:text-slate-100 hover:border-[#00897B]/60 hover:bg-slate-50/70 dark:hover:bg-slate-800/70'
                        : 'bg-slate-50/80 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    isCurrent
                      ? 'text-teal-50'
                      : isDone
                        ? 'text-[#0F766E]/80 dark:text-emerald-400/80'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {languageMode === 'en' ? 'Day' : 'Ngày'}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-base font-bold tabular-nums">
                  <span>{dayNum}</span>
                  {isDone && !isCurrent && (
                    <Check className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400" />
                  )}
                  {!unlocked && !isCurrent && (
                    <Lock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Topic & Activity Illustration Banner */}
      <LessonIllustration lesson={lesson} languageMode={languageMode} />

      {/* Unified Lean Goal & Collapsible Study Plan Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00796B] dark:text-emerald-400">
            <span className="w-6 h-6 rounded-lg bg-[#E0F2F1] dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
              <Target className="w-3.5 h-3.5" />
            </span>
            <span>{languageMode === 'en' ? 'Today’s Goal' : 'Mục tiêu hôm nay'}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowStudyPlan((prev) => !prev)}
            aria-expanded={showStudyPlan}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-lg transition-colors"
          >
            <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>
              {languageMode === 'en'
                ? `Study Plan (${lesson.durationMinutes}m)`
                : `Phân bổ (${lesson.durationMinutes}p)`}
            </span>
            {showStudyPlan ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="space-y-1">
          <p className="text-base font-semibold text-[#18181B] dark:text-white leading-relaxed">
            {languageMode === 'en' ? lesson.goal.en : lesson.goal.vi}
          </p>
          {languageMode === 'bilingual' && (
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{lesson.goal.en}</p>
          )}
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {languageMode === 'en' ? lesson.intro.en : lesson.intro.vi}
          </p>
        </div>

        {showStudyPlan && (
          <ul className="pt-2.5 border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {lesson.schedule.map((step, i) => (
              <li key={i} className="py-1.5 flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                <span className="text-slate-700 dark:text-slate-300">
                  {languageMode === 'en' ? step.task.en : step.task.vi}
                </span>
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                  {step.minutes}{languageMode === 'en' ? 'm' : 'p'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Lesson-specific Coach Feedback (from Error Bank) */}
      {lessonFeedback.length > 0 && (
        <section className="bg-[#ECFDF5]/60 border border-[#A7F3D0] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#047857]">
            <BookMarked className="w-4 h-4" />
            <span>
              {languageMode === 'en'
                ? 'Error Bank · Notes for This Lesson'
                : 'Sổ tay lỗi · Điểm cần lưu ý ở bài này'}
            </span>
          </div>
          <div className="space-y-2.5">
            {lessonFeedback.map((fb) => (
              <div
                key={fb.id}
                className="bg-white border border-[#A7F3D0]/80 rounded-lg p-3.5 space-y-1.5 text-xs"
              >
                {fb.learnerMistake && (
                  <div className="text-slate-600">
                    <span className="font-medium text-slate-500">
                      {languageMode === 'en' ? 'To fix:' : 'Điểm cần sửa:'}
                    </span>{' '}
                    <span className="text-[#B91C1C] font-medium">{fb.learnerMistake}</span>
                  </div>
                )}
                {fb.correctedEn && (
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <span>
                      → <InteractiveText text={fb.correctedEn} />
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(fb.correctedEn, { rate: 1.0 })}
                      title={languageMode === 'en' ? 'Listen' : 'Nghe câu chuẩn'}
                      className="p-1 text-[#10A37F] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-md shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {(fb.explanationVi || fb.explanationEn) && (
                  <p className="text-slate-600 leading-relaxed">
                    {languageMode === 'en'
                      ? fb.explanationEn || fb.explanationVi
                      : fb.explanationVi || fb.explanationEn}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 01. Core Vocabulary (preview key words & IPA before listening) */}
      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-amber-100/90 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 inline-flex items-center justify-center shrink-0 mt-0.5">
            <BookOpen className="w-5 h-5" />
          </span>
          <div className="space-y-0.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white leading-snug">
              01. {languageMode === 'en' ? 'Core Vocabulary' : 'Từ vựng hôm nay'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? 'Tap speaker to hear · tap any part-of-speech tag for a quick usage tip.'
                : 'Bấm loa để nghe chuẩn · bấm nhãn loại từ để xem nhanh cách đặt vào câu.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {lesson.vocab.map((item) => {
            const viRevealed = Boolean(revealedViWords[item.word]);
            const pos = resolveVocabPos(item);
            const posMeta = VOCAB_POS_META[pos];
            const isPosTipOpen = expandedPosWord === item.word;
            return (
            <div
              key={item.word}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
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
                      title={
                        languageMode === 'en'
                          ? 'Tap for sentence usage tip'
                          : 'Bấm để xem cách dùng trong câu'
                      }
                      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border transition-opacity hover:opacity-85 ${posMeta.badgeClass}`}
                    >
                      {formatPosBadge(pos, languageMode)}
                    </button>
                    {showIpa && (
                      <span className="text-xs font-mono text-[#0D8A6B] dark:text-emerald-400">
                        {item.ipa}
                      </span>
                    )}
                  </div>
                  {isPosTipOpen && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg px-2.5 py-1.5 leading-relaxed">
                      {languageMode === 'en' ? posMeta.usageEn : posMeta.usageVi}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onToggleSaveWord && (() => {
                    const isSaved = savedWordIds?.has(normalizeWordKey(item.word)) ?? false;
                    return (
                      <button
                        type="button"
                        onClick={() => onToggleSaveWord(item, lesson.id, lesson.weekNumber)}
                        aria-label={isSaved ? `Remove ${item.word} from wordbook` : `Save ${item.word} to wordbook`}
                        title={
                          isSaved
                            ? languageMode === 'en'
                              ? 'Saved in Notebook'
                              : 'Đã lưu trong Sổ từ'
                            : languageMode === 'en'
                              ? 'Save to Notebook'
                              : 'Lưu vào Sổ từ'
                        }
                        className={`p-2 border rounded-xl transition-colors shrink-0 ${
                          isSaved
                            ? 'text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 border-[#A7F3D0] dark:border-emerald-800'
                            : 'text-slate-500 dark:text-slate-400 hover:text-[#0D8A6B] bg-slate-50 dark:bg-slate-800 hover:bg-[#ECFDF5] border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => speakText(item.word, { rate: 1.0, speaker: 'A' })}
                    aria-label={`Pronounce ${item.word}`}
                    className="p-2 text-slate-600 dark:text-slate-300 hover:text-[#0D8A6B] bg-slate-50 dark:bg-slate-800 hover:bg-[#ECFDF5] border border-slate-200 dark:border-slate-700 rounded-xl transition-colors shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {languageMode === 'en' ? (
                <div className="text-xs">
                  {viRevealed ? (
                    <div className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
                      <span className="font-medium">{item.meaningVi}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRevealedViWords((prev) => ({ ...prev, [item.word]: false }));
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
                        setRevealedViWords((prev) => ({ ...prev, [item.word]: true }));
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 bg-slate-50 dark:bg-slate-800/60 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/40 border border-slate-200/80 dark:border-slate-700 rounded-lg transition-colors"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Show VI hint</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {item.meaningVi}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2">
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
                  aria-label={`Hear example: ${item.exampleEn}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] dark:hover:bg-emerald-900/70 border border-[#A7F3D0] dark:border-emerald-800/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{languageMode === 'en' ? 'Listen' : 'Nghe'}</span>
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* 02. Smart Audio Player (Listen & Shadow after unlocking today's core words) */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-teal-100/90 dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5" />
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white">
            02. {languageMode === 'en' ? 'Listen & Shadow Audio' : 'Nghe mẫu & Nhại theo Audio'}
          </h2>
        </div>
        <AudioPlayer
          lesson={lesson}
          languageMode={languageMode}
          defaultSpeed={profile.defaultAudioSpeed}
          requiredListens={profile.requiredListens}
        />
      </section>

      {/* 03. Sentence Patterns */}
      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#E0F2F1] dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0 mt-0.5">
            <MessageSquareQuote className="w-5 h-5" />
          </span>
          <div className="space-y-0.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white leading-snug">
              03. {languageMode === 'en' ? 'Sentence Patterns' : 'Mẫu câu giao tiếp'}
            </h2>
            {showIpa && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en'
                  ? 'Bold = stressed words · ↘ fall / ↗ rise at the end.'
                  : 'Chữ đậm = nhấn mạnh · ↘ hạ giọng / ↗ lên giọng ở cuối câu.'}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {lesson.patterns.map((pattern, idx) => {
            const displayTemplate = formatPatternTemplateForDisplay(
              pattern.template,
              pattern.exampleEn
            );
            return (
              <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    {displayTemplate && (
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#00897B] dark:text-emerald-400 mr-1.5">
                          {languageMode === 'en' ? 'Pattern:' : 'Khung câu:'}
                        </span>
                        <span className="font-mono">{displayTemplate}</span>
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#00796B] dark:text-emerald-300 bg-[#F0FDFA] dark:bg-emerald-950/60 hover:bg-[#CCFBF1] dark:hover:bg-emerald-900/70 border border-[#99F6E4] dark:border-emerald-800/80 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{languageMode === 'en' ? 'Listen' : 'Nghe mẫu'}</span>
                  </button>
                </div>

                {showIpa && <ProsodyGuide text={pattern.exampleEn} languageMode={languageMode} />}

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 space-y-1">
                  <p>{languageMode === 'en' ? pattern.note.en : pattern.note.vi}</p>
                  {languageMode === 'bilingual' && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{pattern.note.en}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {quickMode ? (
        <div className="bg-[#FFFBEB]/80 dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#B45309] dark:text-amber-300">
              {languageMode === 'en'
                ? '5-Minute Focus Mode · Core Vocab, Audio & Patterns'
                : 'Chế độ học nhanh 5 phút · Đã gom phần cốt lõi'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {languageMode === 'en'
                ? 'Short on time? Mark today complete right below to keep your streak, or expand full pronunciation & speaking practice.'
                : 'Hôm nay bận? Bạn chỉ cần bấm Hoàn thành ngay bên dưới để giữ chuỗi học, hoặc mở thêm phần luyện sâu.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuickMode(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] hover:text-[#00897B] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {languageMode === 'en' ? 'Show Full Practice' : 'Mở phần luyện sâu'}
          </button>
        </div>
      ) : (
        <>
          {/* 04. Pronunciation Focus */}
          <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-sky-100/90 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 inline-flex items-center justify-center shrink-0">
            <AudioLines className="w-5 h-5" />
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white">
            04. {languageMode === 'en' ? 'Pronunciation Focus' : 'Chỉnh phát âm trọng tâm'}
          </h2>
        </div>

        <div className="space-y-4">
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

      {/* 05. Interactive Listening & Speaking Practice (with collapsible checklist) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-emerald-100/90 dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
              <ListChecks className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white">
              05. {languageMode === 'en' ? 'Interactive Practice' : 'Thực hành Nghe – Nói'}
            </h2>
          </div>

          {lesson.dailyMission.steps.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPracticeSteps((prev) => !prev)}
              aria-expanded={showPracticeSteps}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors"
            >
              <span>
                {languageMode === 'en'
                  ? `Checklist (${lesson.dailyMission.steps.length})`
                  : `Gợi ý luyện tập (${lesson.dailyMission.steps.length})`}
              </span>
              {showPracticeSteps ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {showPracticeSteps && (
          <ol className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2">
            {lesson.dailyMission.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                <span className="font-mono tabular-nums font-semibold text-[#0D8A6B] dark:text-emerald-400 text-xs mt-0.5">
                  0{idx + 1}.
                </span>
                <div className="space-y-0.5">
                  <p>{languageMode === 'en' ? step.en : step.vi}</p>
                  {languageMode === 'bilingual' && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{step.en}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}

        {/* Interactive Level-Matched Listening & Speaking Lab (with live Speak/Record controls) */}
        <AdaptivePracticeLab
          lesson={lesson}
          profile={profile}
          languageMode={languageMode}
          onPracticeActivity={() => onStudyActivity?.(lesson.id)}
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

      {/* 06. Final Speaking Take & Cloud Save */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-rose-100/90 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 inline-flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white">
              06. {languageMode === 'en' ? 'Record Today’s Take' : 'Thu âm bài nói tổng kết'}
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {languageMode === 'en'
              ? `~${profile.soloSpeakingSec}s · Auto-saved`
              : `~${profile.soloSpeakingSec} giây · Tự lưu`}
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
        />

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          {languageMode === 'en'
            ? lesson.dailyMission.nextDayTeaser.en
            : lesson.dailyMission.nextDayTeaser.vi}
        </div>
      </section>

      {/* 07. Level-Calibrated Speaking Rubric (Day 7 & Checkpoints) */}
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

      {/* Dedicated Complete Today's Lesson Strip (Crisp Companion Style) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="space-y-1 min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-white leading-snug">
            {languageMode === 'en'
              ? `Day ${lesson.dayNumber}: ${lesson.title.en}`
              : `Ngày ${lesson.dayNumber}: ${lesson.title.vi}`}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {isCompleted
              ? languageMode === 'en'
                ? 'Great job! Your streak is saved and the next lesson is unlocked.'
                : 'Tuyệt vời! Chuỗi ngày học đã được lưu và bài tiếp theo đã sẵn sàng.'
              : languageMode === 'en'
                ? 'Mark this lesson complete to save your study streak and unlock the next day.'
                : 'Bấm hoàn thành để lưu chuỗi học và mở khóa ngay bài tiếp theo.'}
          </p>
        </div>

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
              <span>{languageMode === 'en' ? 'Lesson Completed' : 'Đã xong bài hôm nay'}</span>
            </>
          ) : (
            <>
              <Circle className="w-4 h-4" />
              <span>{languageMode === 'en' ? 'Complete Today’s Lesson' : 'Hoàn thành bài hôm nay'}</span>
            </>
          )}
        </button>
      </section>

      {/* Post-Lesson Material Review & Feedback for Admin */}
      <LessonFeedbackCard
        lesson={lesson}
        languageMode={languageMode}
        learnerName={learnerName}
        learnerEmail={learnerEmail}
      />

      {/* Previous / Next Day Navigation (Crisp Side-by-Side Cards) */}
      <nav
        aria-label="Lesson pagination"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
      >
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onSelectLesson(prevLesson.id)}
            className="order-2 sm:order-1 group flex items-center gap-3.5 px-5 py-4 text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 shrink-0 transition-colors" />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {languageMode === 'en' ? 'Previous Lesson' : 'Bài trước'}
                {' · '}
                {languageMode === 'en'
                  ? `Week ${prevLesson.weekNumber} · Day ${prevLesson.dayNumber}`
                  : `Tuần ${prevLesson.weekNumber} · Ngày ${prevLesson.dayNumber}`}
              </div>
              <div className="text-sm font-bold text-[#18181B] dark:text-slate-100 truncate mt-0.5">
                {languageMode === 'en' ? prevLesson.title.en : prevLesson.title.vi}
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
              if (nextUnlocked) onSelectLesson(nextLesson.id);
            }}
            disabled={!nextUnlocked}
            className={`order-1 sm:order-2 group flex items-center justify-between gap-3.5 px-5 py-4 text-left rounded-2xl transition-colors ${
              nextUnlocked
                ? 'text-white bg-[#00897B] hover:bg-[#00796B] shadow-sm'
                : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
            }`}
          >
            {nextUnlocked ? (
              <>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                    {languageMode === 'en' ? 'Next Lesson' : 'Bài tiếp theo'}
                    {' · '}
                    {languageMode === 'en'
                      ? `Week ${nextLesson.weekNumber} · Day ${nextLesson.dayNumber}`
                      : `Tuần ${nextLesson.weekNumber} · Ngày ${nextLesson.dayNumber}`}
                  </div>
                  <div className="text-sm font-bold text-white truncate mt-0.5">
                    {languageMode === 'en' ? nextLesson.title.en : nextLesson.title.vi}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white shrink-0 transition-transform group-hover:translate-x-0.5" />
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {languageMode === 'en'
                      ? `Locked · Week ${nextLesson.weekNumber} · Day ${nextLesson.dayNumber}`
                      : `Chưa mở khóa · Tuần ${nextLesson.weekNumber} · Ngày ${nextLesson.dayNumber}`}
                  </div>
                  <div className="text-xs font-medium">
                    {languageMode === 'en'
                      ? `Complete Day ${lesson.dayNumber} above to unlock`
                      : `Bấm "Hoàn thành bài hôm nay" ở trên để mở khóa`}
                  </div>
                </div>
              </div>
            )}
          </button>
        )}
      </nav>

      {/* Compact 1-on-1 Live Coaching Strip */}
      <aside className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:px-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-[#18181B] dark:text-white">
            {languageMode === 'en'
              ? '1-on-1 Live Coaching · 60 min/week'
              : 'Kèm 1-on-1 trực tiếp · 60 phút/tuần'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? 'Refine pronunciation, ending sounds, and real conversation with Admin.'
              : 'Chỉnh khẩu hình, âm cuối và luyện phản xạ hội thoại thực tế cùng Admin.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCoaching}
          className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#00796B] dark:text-emerald-300 bg-[#F0FDFA] dark:bg-emerald-950/50 hover:bg-[#CCFBF1] dark:hover:bg-emerald-900/60 border border-[#99F6E4] dark:border-emerald-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          {languageMode === 'en' ? 'Book 1-on-1' : 'Đăng ký kèm 1-on-1'}
        </button>
      </aside>
    </article>
  );
};
