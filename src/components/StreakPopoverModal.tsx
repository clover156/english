import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  Flame,
  Pencil,
  Shield,
  X,
  Zap,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import { WeekCalendarDay, getNextStreakMilestone } from '../utils/streak';
import { ReminderPreferences, formatReminderHour } from '../utils/reminders';

interface StreakPopoverModalProps {
  open: boolean;
  onClose: () => void;
  languageMode: LanguageMode;
  streak: number;
  studiedToday: boolean;
  shieldAvailableThisWeek: boolean;
  shieldUsedForYesterday: boolean;
  weekCalendar: WeekCalendarDay[];
  lessonsDoneThisWeek: number;
  savedWordCount: number;
  personalGoal: string;
  onSavePersonalGoal: (goal: string) => void;
  reminderPrefs: ReminderPreferences;
  onOpenReminders: () => void;
  onStartQuickWin: () => void;
}

export const StreakPopoverModal: React.FC<StreakPopoverModalProps> = ({
  open,
  onClose,
  languageMode,
  streak,
  studiedToday,
  shieldAvailableThisWeek,
  shieldUsedForYesterday,
  weekCalendar,
  lessonsDoneThisWeek,
  savedWordCount,
  personalGoal,
  onSavePersonalGoal,
  reminderPrefs,
  onOpenReminders,
  onStartQuickWin,
}) => {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(personalGoal);

  if (!open) return null;

  const isEn = languageMode === 'en';
  const milestone = getNextStreakMilestone(streak);
  const doneDaysThisWeek = weekCalendar.filter((d) => d.status === 'done').length;

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePersonalGoal(goalDraft);
    setEditingGoal(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 pt-16 sm:pt-4 bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Daily Habit & Streak' : 'Chuỗi ngày học & Thói quen'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                studiedToday
                  ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800'
                  : 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Flame
                className={`w-6 h-6 ${
                  studiedToday
                    ? 'text-[#EA580C] fill-[#F59E0B]/35'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono tabular-nums text-[#18181B] dark:text-white">
                  {streak}
                </span>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {isEn ? (streak === 1 ? 'day streak' : 'days streak') : 'ngày liên tiếp'}
                </span>
              </div>
              <p
                className={`text-xs font-medium ${
                  studiedToday
                    ? 'text-[#0D8A6B] dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {studiedToday
                  ? isEn
                    ? 'Today’s win locked in ✓'
                    : 'Hôm nay đã thắng cơn lười ✓'
                  : isEn
                    ? 'Fire’s waiting — 60s to keep it lit!'
                    : 'Lửa sắp tắt rồi — vô chạm 60 giây liền!'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Đóng'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 7-Day T2–CN Calendar */}
        <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isEn ? 'This week (Mon–Sun)' : 'Lịch thói quen tuần này (T2–CN)'}
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#0D8A6B] dark:text-emerald-400">
              {doneDaysThisWeek}/7
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weekCalendar.map((day) => {
              const label = isEn ? day.labelEn.slice(0, 2) : day.labelVi;
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-colors ${
                      day.status === 'done'
                        ? 'bg-[#00897B] text-white'
                        : day.status === 'shield'
                          ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                          : day.status === 'today'
                            ? 'border-2 border-dashed border-[#00897B] text-[#0D8A6B] dark:text-emerald-400 bg-[#ECFDF5]/40 dark:bg-emerald-950/20'
                            : day.status === 'missed'
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                              : 'border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {day.status === 'done' ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : day.status === 'shield' ? (
                      <Shield className="w-3.5 h-3.5" />
                    ) : day.status === 'today' ? (
                      <Flame className="w-3.5 h-3.5" />
                    ) : (
                      label
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{label}</span>
                </div>
              );
            })}
          </div>

          {/* Streak Shield line */}
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
            <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              {shieldUsedForYesterday
                ? isEn
                  ? 'Streak Shield carried yesterday so your fire didn’t go out!'
                  : 'Lá chắn tuần gánh còng lưng hôm qua nên chuỗi vẫn còn nguyên!'
                : shieldAvailableThisWeek
                  ? isEn
                    ? '1 free Streak Shield ready — 1 lazy day won’t wipe you out.'
                    : 'Có sẵn 1 Lá chắn/tuần — lỡ lười 1 bữa vẫn không mất chuỗi!'
                  : isEn
                    ? 'Weekly Streak Shield used — refills next Monday.'
                    : 'Lá chắn tuần này đã ra tay — thứ Hai tới tự hồi lại nha.'}
            </span>
          </div>
        </div>

        {/* Next Milestone + Weekly Recap */}
        <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                {isEn
                  ? `Next milestone: ${milestone.target} days`
                  : `Mốc kỷ lục tiếp theo: ${milestone.target} ngày`}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#0D8A6B] dark:text-emerald-400">
                {isEn ? `${milestone.remaining}d left` : `Còn ${milestone.remaining} ngày`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-[#00897B] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(6, milestone.progressPct)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="py-2 px-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div className="text-base font-bold font-mono tabular-nums text-[#18181B] dark:text-white">
                {doneDaysThisWeek}/7
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'Days active' : 'Ngày học tuần'}
              </div>
            </div>
            <div className="py-2 px-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div className="text-base font-bold font-mono tabular-nums text-[#18181B] dark:text-white">
                {lessonsDoneThisWeek}/7
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'Week lessons' : 'Bài tuần này'}
              </div>
            </div>
            <div className="py-2 px-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div className="text-base font-bold font-mono tabular-nums text-[#18181B] dark:text-white">
                {savedWordCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'Saved words' : 'Từ đã lưu'}
              </div>
            </div>
          </div>
        </div>

        {/* Personal 1-Line Goal */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          {editingGoal ? (
            <form onSubmit={handleSaveGoal} className="flex items-center gap-2">
              <input
                type="text"
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                maxLength={140}
                autoFocus
                placeholder={
                  isEn
                    ? 'Why are you learning English?'
                    : 'Vì sao bạn học tiếng Anh?'
                }
                className="flex-1 min-w-0 px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-[#18181B] dark:text-white focus:outline-none focus:border-[#00897B]"
              />
              <button
                type="submit"
                className="px-3 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl shrink-0"
              >
                {isEn ? 'Save' : 'Lưu'}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setGoalDraft(personalGoal);
                setEditingGoal(true);
              }}
              className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {isEn ? 'My 1-line goal' : 'Mục tiêu 1 dòng'}
                </div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                  {personalGoal ||
                    (isEn
                      ? 'Tap to write your 1-line motivation…'
                      : 'Chạm để ghi 1 dòng lý do học tiếng Anh…')}
                </div>
              </div>
              <Pencil className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col gap-2 pt-1">
          {!studiedToday && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartQuickWin();
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span>{isEn ? 'Crush today in 60 seconds!' : 'Chốt kèo giữ chuỗi trong 60 giây!'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenReminders();
            }}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#00897B] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Bell className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400 shrink-0" />
            <span>
              {reminderPrefs.enabled
                ? isEn
                  ? `Daily reminder on (${formatReminderHour(reminderPrefs.hour)}) · Edit`
                  : `Đang bật nhắc học lúc ${formatReminderHour(reminderPrefs.hour)} · Chỉnh sửa`
                : isEn
                  ? 'Set daily phone notification & calendar'
                  : 'Cài pop-up nhắc học hằng ngày trên điện thoại'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
