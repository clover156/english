import React, { useEffect } from 'react';
import { Bell, Check, Flame, Shield, Sparkles, X } from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import {
  WeekCalendarDay,
  getNextStreakMilestone,
  playStreakChime,
} from '../utils/streak';
import { ConfettiBurst } from './ConfettiBurst';

interface StreakCelebrationModalProps {
  open: boolean;
  onClose: () => void;
  languageMode: LanguageMode;
  streak: number;
  weekCalendar: WeekCalendarDay[];
  shieldUsedForYesterday: boolean;
  onOpenReminders: () => void;
  reminderEnabled: boolean;
}

export const StreakCelebrationModal: React.FC<StreakCelebrationModalProps> = ({
  open,
  onClose,
  languageMode,
  streak,
  weekCalendar,
  shieldUsedForYesterday,
  onOpenReminders,
  reminderEnabled,
}) => {
  const milestone = getNextStreakMilestone(streak);

  useEffect(() => {
    if (!open) return;
    playStreakChime();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isEn = languageMode === 'en';

  const headline = isEn
    ? milestone.isExactMilestone
      ? `${streak}-day milestone unlocked! Unstoppable!`
      : streak <= 1
        ? 'Day 1 locked in — momentum has started!'
        : `${streak}-day streak lit up — keep rolling!`
    : milestone.isExactMilestone
      ? `Phá đảo mốc ${streak} ngày! Đỉnh quá bạn ơi!`
      : streak <= 1
        ? 'Mở bát ngày đầu thành công — cơn lười chính thức thua!'
        : `Chuỗi ${streak} ngày bật xanh — không ai cản nổi bạn!`;

  return (
    <>
      <ConfettiBurst active={open} durationMs={2800} />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label={headline}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-7 space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Close' : 'Đóng'}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Flame Badge + Count */}
        <div className="flex flex-col items-center text-center space-y-3 pt-1">
          <div className="relative w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center">
            <Flame className="w-9 h-9 text-[#EA580C] fill-[#F59E0B]/35 animate-bounce" />
            <Sparkles className="w-4 h-4 text-[#00897B] absolute -top-1.5 -right-1.5" />
          </div>

          <div className="space-y-1">
            <div className="text-3xl font-bold font-mono tabular-nums text-[#18181B] dark:text-white">
              {streak}{' '}
              <span className="text-base font-sans font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? (streak === 1 ? 'day in a row' : 'days in a row') : 'ngày liên tiếp'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0D8A6B] dark:text-emerald-400">
              {headline}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
              {isEn
                ? shieldUsedForYesterday
                  ? 'Your Streak Shield covered yesterday — and today you are right back in action!'
                  : 'Today’s box just lit up green! Showing up every day is what builds real fluency.'
                : shieldUsedForYesterday
                  ? 'Hôm qua suýt đứt nhưng Lá chắn gánh còng lưng rồi — hôm nay bạn đã giữ lửa thành công!'
                  : 'Ô hôm nay vừa sáng trưng! Người ta còn đang lướt điện thoại còn bạn đã ăn điểm xong rồi — quá nể!'}
            </p>
          </div>
        </div>

        {/* 7-day T2–CN Calendar */}
        <div className="py-3.5 border-y border-slate-100 dark:border-slate-800">
          <div className="grid grid-cols-7 gap-1.5">
            {weekCalendar.map((day) => {
              const label = isEn ? day.labelEn.slice(0, 2) : day.labelVi;
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                      day.status === 'done'
                        ? 'bg-[#00897B] text-white shadow-xs'
                        : day.status === 'shield'
                          ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {day.status === 'done' ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : day.status === 'shield' ? (
                      <Shield className="w-3.5 h-3.5" />
                    ) : (
                      label
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Milestone Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              {isEn
                ? `Next milestone: ${milestone.target} days`
                : `Mốc kỷ lục tiếp theo: ${milestone.target} ngày`}
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#0D8A6B] dark:text-emerald-400">
              {isEn
                ? `${milestone.remaining} ${milestone.remaining === 1 ? 'day' : 'days'} left`
                : `Còn ${milestone.remaining} ngày`}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#00897B] rounded-full transition-all duration-500"
              style={{ width: `${Math.max(8, milestone.progressPct)}%` }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-4 rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white text-sm font-semibold transition-colors"
          >
            {isEn ? 'Awesome — keep going!' : 'Quá đã, chiến tiếp thôi!'}
          </button>

          {!reminderEnabled && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReminders();
              }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400" />
              <span>
                {isEn
                  ? 'Turn on daily reminders to protect your streak'
                  : 'Bật chuông réo mỗi ngày kẻo mai quên giữ chuỗi'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
    </>
  );
};
