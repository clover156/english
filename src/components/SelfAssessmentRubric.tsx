import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
import { LanguageMode, RubricCriterion } from '../types/curriculum';
import { playMiniFanfare, playSoftTick, playSuccessPop } from '../utils/feedbackFx';
import { ConfettiBurst } from './ConfettiBurst';

interface SelfAssessmentRubricProps {
  title: { vi: string; en: string };
  criteria: RubricCriterion[];
  languageMode: LanguageMode;
  lessonId: string;
  weekNumber?: number;
}

export const SelfAssessmentRubric: React.FC<SelfAssessmentRubricProps> = ({
  title,
  criteria,
  languageMode,
  lessonId,
  weekNumber = 1,
}) => {
  const storageKey = `escapeless-rubric-${lessonId}`;
  const [scores, setScores] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setScores(saved ? JSON.parse(saved) : {});
    } catch {
      setScores({});
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(scores));
    } catch {
      // ignore storage errors
    }
  }, [scores, storageKey]);

  const maxTotal = criteria.reduce((sum, c) => sum + c.maxPoints, 0);
  const answeredCount = criteria.filter((c) => scores[c.id] !== undefined).length;
  const totalScore = criteria.reduce((sum, c) => sum + (scores[c.id] ?? 0), 0);
  const allAnswered = answeredCount === criteria.length && criteria.length > 0;
  const passThreshold = Math.ceil(maxTotal * 0.75);
  const passed = totalScore >= passThreshold;

  const [celebrateBurst, setCelebrateBurst] = useState(false);

  const setCriterionScore = (id: string, val: number) => {
    const nextScores = { ...scores, [id]: val };
    setScores(nextScores);
    const nextAnswered = criteria.filter((c) => nextScores[c.id] !== undefined).length;
    if (nextAnswered === criteria.length && answeredCount < criteria.length) {
      const nextTotal = criteria.reduce((sum, c) => sum + (nextScores[c.id] ?? 0), 0);
      if (nextTotal >= passThreshold) {
        playMiniFanfare();
        setCelebrateBurst(true);
        window.setTimeout(() => setCelebrateBurst(false), 2400);
      } else {
        playSuccessPop();
      }
    } else {
      playSoftTick();
    }
  };

  const resetScores = () => setScores({});

  const getScaleOptions = (maxPoints: number) => {
    if (maxPoints <= 2) {
      return [
        { val: 0, vi: '0 · Cần ôn thêm', en: '0 · Review' },
        { val: 1, vi: '1 · Nói được', en: '1 · Understandable' },
        { val: 2, vi: '2 · Tự tin & rõ', en: '2 · Clear & Fluent' },
      ];
    }
    return [
      { val: 1, vi: '1 · Mới làm quen', en: '1 · Emerging' },
      { val: 2, vi: '2 · Còn ngập ngừng', en: '2 · Developing' },
      { val: 3, vi: '3 · Đạt chuẩn', en: '3 · Solid' },
      { val: 4, vi: '4 · Khá mượt', en: '4 · Strong' },
      { val: 5, vi: '5 · Rất tự nhiên', en: '5 · Mastery' },
    ];
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      <ConfettiBurst active={celebrateBurst} durationMs={2200} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
            {languageMode === 'en'
              ? 'Speaking Self-Check · Score each criterion after listening back'
              : 'Tự chấm kỹ năng Nói · Nghe lại bản thu rồi chọn mức sát nhất'}
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {languageMode === 'en' ? title.en : title.vi}
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'Score' : 'Điểm'}
            </div>
            <div className="text-2xl font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {totalScore}
              <span className="text-sm text-slate-400">/{maxTotal}</span>
            </div>
          </div>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={resetScores}
              aria-label="Reset rubric"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Criteria rows */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {criteria.map((item) => {
          const selected = scores[item.id];
          const options = getScaleOptions(item.maxPoints);
          const isFiveScale = options.length === 5;
          return (
            <div key={item.id} className="p-4 bg-white dark:bg-slate-900 space-y-3">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {languageMode === 'en' ? item.label.en : item.label.vi}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {languageMode === 'en' ? item.description.en : item.description.vi}
                </p>
              </div>

              <div
                className={
                  isFiveScale
                    ? 'grid grid-cols-2 sm:grid-cols-5 gap-1.5'
                    : 'grid grid-cols-1 sm:grid-cols-3 gap-2'
                }
              >
                {options.map((opt) => {
                  const active = selected === opt.val;
                  const isHigh = opt.val >= Math.ceil(item.maxPoints * 0.75);
                  const isLow = opt.val <= Math.floor(item.maxPoints * 0.35);
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setCriterionScore(item.id, opt.val)}
                      className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                        active
                          ? isHigh
                            ? 'bg-[#ECFDF5] dark:bg-emerald-950/60 border-[#00897B] text-[#065F46] dark:text-emerald-200 font-semibold'
                            : isLow
                              ? 'bg-[#FEF3C7] dark:bg-amber-950/60 border-[#B45309] text-[#92400E] dark:text-amber-200 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-800 border-slate-400 dark:border-slate-500 text-slate-900 dark:text-white font-semibold'
                          : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {languageMode === 'en' ? opt.en : opt.vi}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Outcome summary */}
      {allAnswered && (
        <div
          className={`rounded-xl border p-4 flex items-start gap-3 ${
            passed
              ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#065F46] dark:text-emerald-200'
              : 'bg-[#FEF3C7]/60 dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-800 text-[#92400E] dark:text-amber-200'
          }`}
        >
          {passed ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1 text-sm">
            <p className="font-semibold">
              {passed
                ? weekNumber >= 596
                  ? languageMode === 'en'
                    ? `Course Mastery Complete (${totalScore}/${maxTotal})`
                    : `Hoàn tất xuất sắc chặng C2 (${totalScore}/${maxTotal} điểm)`
                  : languageMode === 'en'
                    ? `Ready for Week ${weekNumber + 1} (${totalScore}/${maxTotal})`
                    : `Sẵn sàng sang Tuần ${weekNumber + 1} (${totalScore}/${maxTotal} điểm)`
                : languageMode === 'en'
                  ? `Almost there (${totalScore}/${maxTotal}) — Replay one more round on weaker items`
                  : `Gần đạt rồi (${totalScore}/${maxTotal} điểm) — Ôn lại thêm 1 lượt các mục điểm thấp nhé`}
            </p>
            <p className="text-xs opacity-90">
              {passed
                ? languageMode === 'en'
                  ? 'Strong delivery across criteria. Keep up your daily listening & speaking streak!'
                  : 'Bạn đã kiểm soát tốt các tiêu chí tuần này. Giữ đều nhịp nghe–nói mỗi ngày nhé!'
                : languageMode === 'en'
                  ? 'Replay the listening lab once more, then record a fresh take focusing on your lowest criterion.'
                  : 'Nghe lại bài nghe 1 lượt rồi thu âm lại, tập trung sửa đúng tiêu chí đang thấp điểm nhất.'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
