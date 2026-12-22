import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Pencil,
  Shield,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import { LanguageMode, LessonDay, VocabItem } from '../types/curriculum';
import {
  WeekCalendarDay,
  getNextStreakMilestone,
} from '../utils/streak';
import { ReminderPreferences, formatReminderHour } from '../utils/reminders';
import { MotivationVision } from '../data/motivationVisions';
import { speakText } from '../utils/speech';

interface HabitKickstartCardProps {
  languageMode: LanguageMode;
  showIpa: boolean;
  activeLesson: LessonDay;
  streak: number;
  studiedToday: boolean;
  shieldAvailableThisWeek: boolean;
  shieldUsedForYesterday: boolean;
  weekCalendar: WeekCalendarDay[];
  personalGoal: string;
  onSavePersonalGoal: (goal: string) => void;
  reminderPrefs: ReminderPreferences;
  onOpenReminderModal: () => void;
  activeVision?: MotivationVision;
  onOpenMotivationModal?: () => void;
  onOpenLesson: (id: string, options?: { quickMode?: boolean }) => void;
  onCompleteKickstart: (lessonId: string) => void;
  autoExpandKickstart?: boolean;
}

export const HabitKickstartCard: React.FC<HabitKickstartCardProps> = ({
  languageMode,
  showIpa,
  activeLesson,
  streak,
  studiedToday,
  shieldAvailableThisWeek,
  shieldUsedForYesterday,
  weekCalendar,
  personalGoal,
  onSavePersonalGoal,
  reminderPrefs,
  onOpenReminderModal,
  activeVision,
  onOpenMotivationModal,
  onOpenLesson,
  onCompleteKickstart,
  autoExpandKickstart = false,
}) => {
  const [kickstartOpen, setKickstartOpen] = useState<boolean>(autoExpandKickstart);
  const [tappedWords, setTappedWords] = useState<Record<string, boolean>>({});
  const [kickstartDone, setKickstartDone] = useState<boolean>(false);
  const [editingGoal, setEditingGoal] = useState<boolean>(false);
  const [goalDraft, setGoalDraft] = useState<string>(personalGoal);

  useEffect(() => {
    if (autoExpandKickstart) {
      setKickstartOpen(true);
    }
  }, [autoExpandKickstart]);

  const isEn = languageMode === 'en';

  const threeWords = useMemo<VocabItem[]>(() => {
    return (activeLesson?.vocab || []).slice(0, 3);
  }, [activeLesson]);

  const completedWordCount = useMemo(
    () => threeWords.filter((w) => tappedWords[w.word]).length,
    [threeWords, tappedWords]
  );

  const milestone = useMemo(() => getNextStreakMilestone(streak), [streak]);
  const doneDaysThisWeek = useMemo(
    () => weekCalendar.filter((d) => d.status === 'done').length,
    [weekCalendar]
  );

  const lessonCode = isEn
    ? `W${activeLesson.weekNumber}·D${activeLesson.dayNumber}`
    : `T${activeLesson.weekNumber}·N${activeLesson.dayNumber}`;

  const handleTapKickstartWord = (item: VocabItem) => {
    void speakText(item.word);
    setTappedWords((prev) => {
      if (prev[item.word]) return prev;
      const next = { ...prev, [item.word]: true };
      const count = threeWords.filter((w) => next[w.word]).length;
      if (count >= threeWords.length && threeWords.length > 0 && !kickstartDone) {
        setKickstartDone(true);
        onCompleteKickstart(activeLesson.id);
      }
      return next;
    });
  };

  const handleCommitGoal = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePersonalGoal(goalDraft);
    setEditingGoal(false);
  };

  return (
    <section
      id="habit-kickstart"
      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6"
    >
      {/* Top Row: Low-Pressure Prompt + Quick Streak / Shield Line */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] uppercase text-[#0D8A6B] dark:text-emerald-400">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {studiedToday
                ? isEn
                  ? 'TODAY’S WIN SECURED'
                  : 'HÔM NAY ĐÃ THẮNG CƠN LƯỜI'
                : isEn
                  ? 'FEELING LAZY TODAY? BEAT IT IN 60 SECONDS'
                  : 'HÔM NAY HƠI LƯỜI HẢ? VÔ 60 GIÂY THÔI!'}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white tracking-tight">
            {studiedToday
              ? isEn
                ? `Unstoppable — ${streak}-day streak blazing!`
                : `Đỉnh quá bạn ơi — chuỗi ${streak} ngày đang cháy phừng phực!`
              : isEn
                ? 'Don’t let the couch win — tap 3 quick words to lock in today.'
                : 'Đừng để cơn lười thắng bạn — chạm nhẹ 3 từ là ăn điểm hôm nay rồi.'}
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-400">
            {studiedToday
              ? isEn
                ? `Just ${milestone.remaining} more day${milestone.remaining === 1 ? '' : 's'} to smash your ${milestone.target}-day milestone. Feeling unstoppable? Jump into ${lessonCode}!`
                : `Chỉ còn ${milestone.remaining} ngày nữa là phá đảo mốc ${milestone.target} ngày. Đang sẵn đà, làm thêm bài ${lessonCode} luôn không?`
              : isEn
                ? `Zero heavy lifting: tap & say 3 words from ${lessonCode} in 60 seconds, or pick 5-min / 15-min mode if you’re hyped!`
                : `Chẳng cần cày cuốc căng thẳng đâu: nghe & đọc 3 từ bài ${lessonCode} trong 60 giây là giữ trọn chuỗi — hoặc chọn 5 phút / 15 phút nếu đang máu chiến!`}
          </p>
        </div>

        {/* Right: Vision Boost + Reminder Trigger */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
          {activeVision && onOpenMotivationModal && (
            <button
              type="button"
              onClick={onOpenMotivationModal}
              className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <img
                src={activeVision.image}
                alt=""
                className="w-6 h-6 rounded-lg object-cover shrink-0"
              />
              <span>{activeVision.labelVi}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenReminderModal}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Bell className="w-3.5 h-3.5 text-[#0D8A6B] dark:text-emerald-400 shrink-0" />
            <span>
              {reminderPrefs.enabled
                ? isEn
                  ? `Reminder · ${formatReminderHour(reminderPrefs.hour)}`
                  : `Nhắc học · ${formatReminderHour(reminderPrefs.hour)}`
                : isEn
                  ? 'Daily reminder'
                  : 'Cài nhắc học'}
            </span>
          </button>
        </div>
      </div>

      {/* 3 Energy-Level Options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Option 1: 60s Kickstart */}
        <button
          type="button"
          onClick={() => setKickstartOpen((v) => !v)}
          className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-2.5 ${
            kickstartOpen || kickstartDone
              ? 'border-[#00897B] bg-[#ECFDF5]/60 dark:bg-emerald-950/30 dark:border-emerald-500/80'
              : 'border-slate-200 dark:border-slate-800 hover:border-[#00897B]/70 dark:hover:border-emerald-500/60 bg-white dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D8A6B] dark:text-emerald-400 uppercase tracking-wide">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? '60 seconds' : '60 giây'}</span>
            </span>
            {(studiedToday || kickstartDone) && (
              <CheckCircle2 className="w-4 h-4 text-[#0D8A6B] dark:text-emerald-400 shrink-0" />
            )}
          </div>
          <div>
            <div className="text-sm font-bold text-[#18181B] dark:text-white">
              {isEn ? 'Lazy-proof · Tap 3 words' : 'Chế độ lười · Chạm 3 từ cái rẹt'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isEn ? 'Zero stress · locks today’s streak' : 'Siêu nhàn · xong là bật lửa hôm nay'}
            </div>
          </div>
        </button>

        {/* Option 2: 5-min Quick Lesson */}
        <button
          type="button"
          onClick={() => onOpenLesson(activeLesson.id, { quickMode: true })}
          className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#00897B]/70 dark:hover:border-emerald-500/60 bg-white dark:bg-slate-900 transition-all flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
              <Clock className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400 shrink-0" />
              <span>{isEn ? '5 minutes' : '5 phút'}</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#18181B] dark:text-white">
              {isEn ? `Quick sprint (${lessonCode})` : `Lướt nhanh ăn điểm (${lessonCode})`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isEn ? 'Key words & patterns only' : 'Từ chốt + mẫu câu hay dùng nhất'}
            </div>
          </div>
        </button>

        {/* Option 3: 15-min Full Lesson */}
        <button
          type="button"
          onClick={() => onOpenLesson(activeLesson.id)}
          className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#00897B]/70 dark:hover:border-emerald-500/60 bg-white dark:bg-slate-900 transition-all flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
              <BookOpen className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400 shrink-0" />
              <span>{isEn ? '15–20 minutes' : '15–20 phút'}</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#18181B] dark:text-white">
              {isEn ? `Boss mode (${lessonCode})` : `Đang máu chiến · Full (${lessonCode})`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isEn ? 'Audio, shadowing, drills & voice' : 'Nghe nhại, thực chiến & thu âm luôn'}
            </div>
          </div>
        </button>
      </div>

      {/* Inline 60-second Interactive 3-Word Warm-Up */}
      {kickstartOpen && threeWords.length > 0 && (
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {kickstartDone
                ? isEn
                  ? 'All 3 words done — today’s streak is locked in!'
                  : 'Xong 3/3 từ — chuỗi hôm nay đã bật sáng!'
                : isEn
                  ? `Tap each word to hear & repeat out loud (${completedWordCount}/${threeWords.length})`
                  : `Chạm từng từ để nghe và đọc to theo 1 lần (${completedWordCount}/${threeWords.length})`}
            </div>
            {kickstartDone && (
              <button
                type="button"
                onClick={() => onOpenLesson(activeLesson.id, { quickMode: true })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D8A6B] dark:text-emerald-400 hover:underline"
              >
                <span>{isEn ? 'Keep going (5 min) →' : 'Đang có trớn? Học tiếp 5 phút →'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {threeWords.map((item) => {
              const done = Boolean(tappedWords[item.word]);
              return (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => handleTapKickstartWord(item)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-colors ${
                    done
                      ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#99F6E4] dark:border-emerald-800'
                      : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-[#00897B]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#18181B] dark:text-white truncate">
                      {item.word}
                    </div>
                    {showIpa && item.ipa && (
                      <div className="text-[11px] font-mono text-[#0D8A6B] dark:text-emerald-400">
                        {item.ipa}
                      </div>
                    )}
                    <div className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                      {item.meaningVi}
                    </div>
                  </div>
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? 'bg-[#00897B] text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Clean Hairline Footer: 7-day T2–CN Calendar + Streak Shield + 1-Line Personal Goal */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* 7-day habit strip */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5">
            {weekCalendar.map((day) => {
              const label = isEn ? day.labelEn.slice(0, 2) : day.labelVi;
              return (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center gap-1"
                  title={day.dateKey}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold transition-colors ${
                      day.status === 'done'
                        ? 'bg-[#00897B] text-white'
                        : day.status === 'shield'
                          ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                          : day.status === 'today'
                            ? 'border-2 border-dashed border-[#00897B] text-[#0D8A6B] dark:text-emerald-400 bg-[#ECFDF5]/40 dark:bg-emerald-950/20'
                            : day.status === 'missed'
                              ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500'
                              : 'border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {day.status === 'done' ? (
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    ) : day.status === 'shield' ? (
                      <Shield className="w-3.5 h-3.5" />
                    ) : day.status === 'today' ? (
                      <Flame className="w-3.5 h-3.5" />
                    ) : (
                      label
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-medium leading-none ${
                      day.status === 'today' || day.status === 'done'
                        ? 'text-slate-800 dark:text-slate-200 font-semibold'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
            <div className="font-semibold text-[#18181B] dark:text-slate-200 tabular-nums">
              {isEn ? `${doneDaysThisWeek}/7 days this week` : `${doneDaysThisWeek}/7 ngày tuần này`}
            </div>
            <div className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Shield className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                {shieldUsedForYesterday
                  ? isEn
                    ? 'Shield saved yesterday’s streak'
                    : 'Lá chắn vừa cứu chuỗi hôm qua'
                  : shieldAvailableThisWeek
                    ? isEn
                      ? '1 weekly Streak Shield ready'
                      : 'Còn 1 Lá chắn giữ chuỗi tuần này'
                    : isEn
                      ? 'Weekly Streak Shield used'
                      : 'Đã dùng Lá chắn tuần này'}
              </span>
            </div>
          </div>
        </div>

        {/* 1-Line Personal Goal */}
        <div className="lg:max-w-sm w-full">
          {editingGoal ? (
            <form onSubmit={handleCommitGoal} className="flex items-center gap-2">
              <input
                type="text"
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                maxLength={140}
                autoFocus
                placeholder={
                  isEn
                    ? 'e.g. Speak confidently at work in 6 months'
                    : 'VD: 6 tháng nữa nói tiếng Anh tự tin khi đi làm'
                }
                className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-[#18181B] dark:text-white focus:outline-none focus:border-[#00897B]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-lg shrink-0"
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
              className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {isEn ? 'My 1-line why' : 'Mục tiêu 1 dòng của mình'}
                </div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                  {personalGoal ||
                    (isEn
                      ? 'Write a cheeky 1-line note to roast lazy-you…'
                      : 'Ghi 1 câu tự cà khịa bản thân mỗi lúc lười…')}
                </div>
              </div>
              <Pencil className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#00897B] shrink-0" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
