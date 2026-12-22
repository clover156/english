import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Flame, LogIn, Shield, Sparkles, Trophy, X } from 'lucide-react';
import { LanguageMode, LessonDay } from '../types/curriculum';
import { WeekCalendarDay, playStreakChime } from '../utils/streak';
import { ConfettiBurst } from './ConfettiBurst';

interface LessonCompleteModalProps {
  open: boolean;
  completedLesson: LessonDay | null;
  nextLesson: LessonDay | null;
  nextLessonId: string | null;
  languageMode: LanguageMode;
  streak: number;
  weekCalendar: WeekCalendarDay[];
  justEarnedTodayStreak: boolean;
  isGuest?: boolean;
  completedCount?: number;
  onSignIn?: () => void;
  onStay: () => void;
  onGoNextLesson: (nextId: string) => void;
}

export const LessonCompleteModal: React.FC<LessonCompleteModalProps> = ({
  open,
  completedLesson,
  nextLesson,
  nextLessonId,
  languageMode,
  streak,
  weekCalendar,
  justEarnedTodayStreak,
  isGuest = false,
  completedCount = 0,
  onSignIn,
  onStay,
  onGoNextLesson,
}) => {
  const [countdown, setCountdown] = useState<number>(6);
  const [autoAdvancePaused, setAutoAdvancePaused] = useState<boolean>(false);

  const showGuestBackupNudge =
    Boolean(isGuest && onSignIn) &&
    (completedCount === 1 || completedCount === 3 || (completedCount >= 5 && completedCount % 5 === 0));

  useEffect(() => {
    if (!open) return;
    setCountdown(6);
    setAutoAdvancePaused(false);
    playStreakChime();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStay();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onStay]);

  // Auto-advance smoothly to the top of the next lesson after 6 seconds (unless paused or no next lesson)
  useEffect(() => {
    if (!open || !nextLessonId || autoAdvancePaused) return;
    if (countdown <= 0) {
      onGoNextLesson(nextLessonId);
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [open, nextLessonId, autoAdvancePaused, countdown, onGoNextLesson]);

  if (!open || !completedLesson) return null;

  const nextLabel = nextLesson
    ? languageMode === 'en'
      ? `Week ${nextLesson.weekNumber} · Day ${nextLesson.dayNumber}: ${nextLesson.title.en}`
      : `Tuần ${nextLesson.weekNumber} · Ngày ${nextLesson.dayNumber}: ${nextLesson.title.vi}`
    : languageMode === 'en'
      ? 'Next unlocked lesson'
      : 'Bài tiếp theo vừa mở khóa';

  return (
    <>
      <ConfettiBurst active={open} durationMs={2800} />

      <div
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs animate-in fade-in duration-150"
        role="dialog"
        aria-modal="true"
        aria-label={languageMode === 'en' ? 'Lesson Completed' : 'Hoàn thành bài học'}
        onClick={onStay}
      >
        <div
          className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-7 space-y-5 relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onStay}
            aria-label={languageMode === 'en' ? 'Close' : 'Đóng'}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Celebratory Crest */}
          <div className="flex flex-col items-center text-center space-y-3 pt-1">
            <div className="relative w-16 h-16 rounded-2xl bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#A7F3D0] dark:border-emerald-800 flex items-center justify-center">
              <Trophy className="w-8 h-8 text-[#00897B] dark:text-emerald-400 animate-bounce" />
              <Sparkles className="w-4 h-4 text-[#F59E0B] absolute -top-1.5 -right-1.5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
                {languageMode === 'en'
                  ? `Week ${completedLesson.weekNumber} · Day ${completedLesson.dayNumber} Done`
                  : `Chốt xong Tuần ${completedLesson.weekNumber} · Ngày ${completedLesson.dayNumber}`}
              </div>
              <h3 className="text-xl font-bold text-[#18181B] dark:text-white tracking-tight text-balance">
                {languageMode === 'en'
                  ? 'Awesome job — lesson nailed!'
                  : 'Tung bông tung hoa! Xong bài quá mượt!'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {justEarnedTodayStreak
                  ? languageMode === 'en'
                    ? `Your ${streak}-day streak just lit up green and the next day is unlocked!`
                    : `Chuỗi ${streak} ngày vừa bật xanh rực rỡ — bài tiếp theo đã mở khóa sẵn sàng!`
                  : languageMode === 'en'
                    ? `Your ${streak}-day streak is going strong — keep the momentum rolling!`
                    : `Chuỗi ${streak} ngày vẫn cháy đều — phong độ hôm nay quá đỉnh luôn!`}
              </p>
            </div>
          </div>

          {/* Live Streak + Compact 7-Day Strip */}
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#18181B] dark:text-white">
                <Flame className="w-4 h-4 text-[#EA580C] fill-[#F59E0B]/30 shrink-0" />
                <span className="tabular-nums">
                  {languageMode === 'en' ? `${streak}-day streak` : `Chuỗi ${streak} ngày liên tiếp`}
                </span>
              </span>
              <span className="text-[#047857] dark:text-emerald-400 font-semibold">
                {languageMode === 'en' ? 'Saved ✓' : 'Đã lưu tiến độ ✓'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {weekCalendar.map((day) => (
                <div key={day.dateKey} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold ${
                      day.status === 'done'
                        ? 'bg-[#00897B] text-white'
                        : day.status === 'shield'
                          ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                          : 'bg-slate-200/70 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {day.status === 'done' ? (
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    ) : day.status === 'shield' ? (
                      <Shield className="w-3 h-3" />
                    ) : (
                      day.labelVi
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gentle Guest Cloud Backup Nudge at Key Milestones */}
          {showGuestBackupNudge && (
            <div className="rounded-xl border border-amber-200/90 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/40 px-3.5 py-2.5 flex items-center justify-between gap-3 text-left">
              <p className="text-xs text-amber-900 dark:text-amber-200 leading-snug">
                {languageMode === 'en'
                  ? `You've finished ${completedCount} ${completedCount === 1 ? 'lesson' : 'lessons'} — sign in with Google so you never lose your streak.`
                  : `Bạn đã xong ${completedCount} bài — lưu chuỗi ngày học bằng Google để khỏi mất khi đổi máy nhé!`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setAutoAdvancePaused(true);
                  onSignIn?.();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-lg whitespace-nowrap shrink-0 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{languageMode === 'en' ? 'Save' : 'Lưu ngay'}</span>
              </button>
            </div>
          )}

          {/* Next Lesson Preview + Primary Auto-Advance CTA */}
          {nextLessonId ? (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-[#A7F3D0] dark:border-emerald-800/70 bg-[#F0FDF9] dark:bg-emerald-950/30 px-3.5 py-2.5 text-left">
                <div className="text-[11px] font-semibold text-[#047857] dark:text-emerald-400">
                  {languageMode === 'en' ? 'Up next (unlocked):' : 'Bài tiếp theo (đã mở khóa):'}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {nextLabel}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onGoNextLesson(nextLessonId)}
                className="w-full py-3 px-4 rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>
                  {autoAdvancePaused
                    ? languageMode === 'en'
                      ? 'Go to Next Lesson'
                      : 'Vào ngay bài tiếp theo'
                    : languageMode === 'en'
                      ? `Next Lesson in ${countdown}s — Go Now`
                      : `Lên bài tiếp theo sau ${countdown}s — Đi ngay`}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoAdvancePaused(true);
                  onStay();
                }}
                className="w-full py-2 px-4 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {languageMode === 'en' ? 'Stay on this lesson' : 'Ở lại xem lại bài này'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onStay}
              className="w-full py-3 px-4 rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white text-sm font-semibold transition-colors"
            >
              {languageMode === 'en' ? 'Awesome, keep going!' : 'Quá đỉnh, tiếp tục nào!'}
            </button>
          )}
        </div>
      </div>
    </>
  );
};
