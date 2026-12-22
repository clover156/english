import React from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, Volume2, AlertCircle } from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import { isUnclearSpeechResult, SpeakingAiFeedback } from '../utils/speakingAi';
import { speakText } from '../utils/speech';

interface SpeakingAiFeedbackCardProps {
  feedback: SpeakingAiFeedback;
  languageMode: LanguageMode;
  unclearAttemptCount?: number;
  sampleHintEn?: string;
  onRetrySpeak?: () => void;
}

const FOCUS_LABELS: Record<
  SpeakingAiFeedback['corrections'][number]['focus'],
  { vi: string; en: string; cls: string }
> = {
  pronunciation: {
    vi: 'Phát âm',
    en: 'Pronunciation',
    cls: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
  grammar: {
    vi: 'Ngữ pháp',
    en: 'Grammar',
    cls: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  vocabulary: {
    vi: 'Từ vựng',
    en: 'Word choice',
    cls: 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  },
  fluency: {
    vi: 'Ngữ điệu',
    en: 'Fluency',
    cls: 'bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800',
  },
};

function scoreColorClass(score: number): string {
  if (score >= 80) return 'text-[#047857] dark:text-emerald-400';
  if (score >= 60) return 'text-[#00897B] dark:text-teal-400';
  return 'text-amber-700 dark:text-amber-300';
}

export const SpeakingAiFeedbackCard: React.FC<SpeakingAiFeedbackCardProps> = ({
  feedback,
  languageMode,
  unclearAttemptCount = 1,
  sampleHintEn,
  onRetrySpeak,
}) => {
  if (isUnclearSpeechResult(feedback)) {
    const hintText = sampleHintEn || feedback.upgradedSampleEn;

    // Gentle STT Safety Rule — Attempt 2+: pass the learner through warmly with a helpful hint!
    if (unclearAttemptCount >= 2) {
      return (
        <div className="rounded-xl border border-[#A7F3D0] dark:border-emerald-800/80 bg-[#F0FDF9] dark:bg-emerald-950/30 p-4 space-y-3 text-xs">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#047857] dark:text-emerald-400" />
            <div className="space-y-1">
              <p className="font-bold text-[#047857] dark:text-emerald-300">
                {languageMode === 'en'
                  ? 'All good — counted as completed! (No penalty for mic noise)'
                  : 'Đã ghi nhận lượt nói — không sao đâu, máy đôi lúc nghe hơi kém!'}
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {languageMode === 'en'
                  ? 'Background noise or a quiet mic shouldn’t slow you down. Check the natural hint below and keep moving!'
                  : 'Tạp âm hay micro thu nhỏ không bao giờ bị đánh sai oan. Bạn nghe nhanh câu mẫu gợi ý bên dưới rồi đi tiếp nhé.'}
              </p>
            </div>
          </div>

          {hintText && (
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-800/70 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5 min-w-0 flex-1">
                <span className="text-[11px] font-semibold text-[#00796B] dark:text-emerald-400">
                  {languageMode === 'en' ? 'Helpful model phrase:' : 'Gợi ý câu mẫu tự nhiên:'}
                </span>
                <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white leading-snug">
                  “{hintText}”
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakText(hintText, { rate: 0.94, speaker: 'A' })}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
              >
                <Volume2 className="w-3 h-3" />
                <span>{languageMode === 'en' ? 'Listen' : 'Nghe mẫu'}</span>
              </button>
            </div>
          )}
        </div>
      );
    }

    // Gentle STT Safety Rule — Attempt 1: never mark wrong/red, politely ask 1 more time
    return (
      <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/35 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-semibold">
              {languageMode === 'en'
                ? 'Hmm, the mic didn’t catch that clearly — no error counted!'
                : 'Máy nghe chưa rõ lắm (có thể do tạp âm hoặc mic xa) — không bị trừ điểm đâu!'}
            </p>
            <p className="text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
              {languageMode === 'en'
                ? 'Try saying it 1 more time closer to the mic. If it’s still unclear, we’ll pass you right through with a helpful hint.'
                : 'Bạn thử nói lại 1 lần nữa nhé. Nếu lần sau máy vẫn chưa bắt rõ, app sẽ tự cho qua kèm gợi ý câu mẫu liền!'}
            </p>
          </div>
        </div>
        {onRetrySpeak && (
          <button
            type="button"
            onClick={onRetrySpeak}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-50 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{languageMode === 'en' ? 'Try 1 more time' : 'Nói lại 1 lần nữa'}</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#A7F3D0] dark:border-emerald-800/80 bg-[#F0FDF9] dark:bg-emerald-950/25 p-4 space-y-3.5">
      {/* Header & Score Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-emerald-200/70 dark:border-emerald-800/60">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-[#00897B] text-white inline-flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {languageMode === 'en' ? 'AI Speaking Coach Feedback' : 'Nhận xét & sửa bài từ AI Coach'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? `Estimated level: ${feedback.cefrEstimate}`
                : `Ước lượng mức độ bài nói: ${feedback.cefrEstimate}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-right">
            <span className={`text-base font-extrabold tabular-nums ${scoreColorClass(feedback.overallScore)}`}>
              {feedback.overallScore}
            </span>
            <span className="text-[11px] font-medium text-slate-400">/100</span>
          </div>
        </div>
      </div>

      {/* 3 Sub-Scores */}
      <div className="grid grid-cols-3 gap-2">
        {[
          {
            label: languageMode === 'en' ? 'Pronunciation' : 'Phát âm',
            val: feedback.pronunciationScore,
          },
          {
            label: languageMode === 'en' ? 'Fluency' : 'Độ trôi chảy',
            val: feedback.fluencyScore,
          },
          {
            label: languageMode === 'en' ? 'Grammar & Vocab' : 'Ngữ pháp & Từ',
            val: feedback.grammarVocabScore,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-2.5 py-2 text-center"
          >
            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {metric.label}
            </div>
            <div className={`text-sm font-bold tabular-nums mt-0.5 ${scoreColorClass(metric.val)}`}>
              {metric.val}%
            </div>
          </div>
        ))}
      </div>

      {/* Transcript */}
      {feedback.transcript && (
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 space-y-1">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {languageMode === 'en' ? 'What AI heard you say:' : 'AI nghe được bạn nói:'}
          </div>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed italic">
            “{feedback.transcript}”
          </p>
        </div>
      )}

      {/* Strengths */}
      {(feedback.strengthsVi || feedback.strengthsEn) && (
        <div className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200">
          <CheckCircle2 className="w-4 h-4 text-[#00897B] dark:text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[#047857] dark:text-emerald-400">
              {languageMode === 'en' ? 'What worked well: ' : 'Điểm làm tốt: '}
            </strong>
            {languageMode === 'en'
              ? feedback.strengthsEn || feedback.strengthsVi
              : feedback.strengthsVi || feedback.strengthsEn}
          </p>
        </div>
      )}

      {/* Specific Corrections with Tap-to-Listen */}
      {(() => {
        const normPhrase = (s?: string) =>
          (s || '')
            .toLowerCase()
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[^a-z0-9']+/g, ' ')
            .trim();

        const isPraiseOnly = (tip?: string) =>
          /\b(already\s+(completely\s+)?(correct|natural|accurate|good|great)|no\s+(errors?|mistakes?|fixes?)|hoàn toàn (đúng|chính xác|tự nhiên)|không có lỗi)\b/i.test(
            tip || ''
          );

        const meaningfulCorrections = feedback.corrections.filter((c) => {
          const identical = normPhrase(c.heard) === normPhrase(c.naturalEn);
          if (!identical) return true;
          // If AI echoed the exact same sentence only to say it's already correct, suppress it.
          if (isPraiseOnly(c.tipEn) || isPraiseOnly(c.tipVi)) return false;
          // Keep genuine pronunciation/intonation tips on the same wording (rendered without red strikethrough).
          return c.focus === 'pronunciation' || c.focus === 'fluency';
        });

        if (meaningfulCorrections.length === 0) {
          return (
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-800/70 px-3 py-2.5 flex items-center gap-2 text-xs text-[#047857] dark:text-emerald-300 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#00897B] dark:text-emerald-400" />
              <span>
                {languageMode === 'en'
                  ? 'No fixes needed — your wording is already clear and natural!'
                  : 'Không có lỗi cần sửa — cách diễn đạt của bạn đã rất tự nhiên và chuẩn xác!'}
              </span>
            </div>
          );
        }

        return (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {languageMode === 'en'
                ? 'Suggested tips & fixes (tap Listen to repeat the natural version):'
                : 'Gợi ý chỉnh & luyện thêm (bấm Nghe chuẩn để đọc lại theo):'}
            </div>
            <div className="space-y-2">
              {meaningfulCorrections.map((c, idx) => {
                const badge = FOCUS_LABELS[c.focus] || FOCUS_LABELS.grammar;
                const isSameWording =
                  Boolean(c.heard) &&
                  Boolean(c.naturalEn) &&
                  normPhrase(c.heard) === normPhrase(c.naturalEn);

                return (
                  <div
                    key={idx}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-3 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <span
                          className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded border ${badge.cls}`}
                        >
                          {languageMode === 'en' ? badge.en : badge.vi}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {c.heard && !isSameWording && (
                            <span className="line-through text-rose-600 dark:text-rose-400">
                              {c.heard}
                            </span>
                          )}
                          {c.heard && !isSameWording && (
                            <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                          )}
                          <span className="font-semibold text-[#047857] dark:text-emerald-400">
                            {c.naturalEn || c.heard}
                          </span>
                        </div>
                      </div>
                      {(c.naturalEn || c.heard) && (
                        <button
                          type="button"
                          onClick={() =>
                            speakText(c.naturalEn || c.heard, { rate: 0.92, speaker: 'A' })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#00796B] dark:text-emerald-300 hover:bg-[#D1FAE5] shrink-0"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>{languageMode === 'en' ? 'Listen' : 'Nghe chuẩn'}</span>
                        </button>
                      )}
                    </div>
                    {(c.tipVi || c.tipEn) && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {languageMode === 'en' ? c.tipEn || c.tipVi : c.tipVi || c.tipEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Upgraded Natural Sample */}
      {feedback.upgradedSampleEn && (
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-[#6EE7B7] dark:border-emerald-800 p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#00796B] dark:text-emerald-400">
              {languageMode === 'en'
                ? 'Natural upgraded version of your answer:'
                : 'Bản nói nâng cấp tự nhiên hơn từ ý của bạn:'}
            </span>
            <button
              type="button"
              onClick={() => speakText(feedback.upgradedSampleEn, { rate: 0.95, speaker: 'A' })}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
            >
              <Volume2 className="w-3 h-3" />
              <span>{languageMode === 'en' ? 'Listen & Shadow' : 'Nghe & đọc theo'}</span>
            </button>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
            “{feedback.upgradedSampleEn}”
          </p>
        </div>
      )}

      {/* Next Step Tip */}
      {(feedback.nextTipVi || feedback.nextTipEn) && (
        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong className="text-slate-800 dark:text-slate-100">
            {languageMode === 'en' ? 'Next try tip: ' : 'Mẹo cho lần nói tiếp theo: '}
          </strong>
          {languageMode === 'en'
            ? feedback.nextTipEn || feedback.nextTipVi
            : feedback.nextTipVi || feedback.nextTipEn}
        </p>
      )}
    </div>
  );
};
