import React, { useEffect, useRef, useState } from 'react';
import { Volume2, CheckCircle2, XCircle, RotateCcw, Loader2, AlertCircle } from 'lucide-react';
import { LanguageMode, ListeningQuizItem } from '../types/curriculum';
import { getQuizOptionEn } from '../data/quizOptionsEn';
import { speakText } from '../utils/speech';
import { InteractiveText } from './InteractiveText';
import { ConfettiBurst } from './ConfettiBurst';
import { playMiniFanfare, playSoftTick, playSuccessPop } from '../utils/feedbackFx';

interface ListeningQuizProps {
  instruction: { vi: string; en: string };
  items: ListeningQuizItem[];
  languageMode: LanguageMode;
  audioRate?: number;
  onPracticeActivity?: () => void;
}

export const ListeningQuiz: React.FC<ListeningQuizProps> = ({
  instruction,
  items,
  languageMode,
  audioRate = 0.92,
  onPracticeActivity,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const confettiTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
    };
  }, []);

  const playSentence = (itemKey: string, text: string) => {
    setErrorMsg(null);
    setPlayingId(itemKey);
    speakText(text, {
      rate: audioRate,
      speaker: 'A',
      onLoading: () => setLoadingId(itemKey),
      onStart: () => setLoadingId(null),
      onEnd: () => {
        setLoadingId(null);
        setPlayingId(null);
      },
      onError: (msg) => {
        setLoadingId(null);
        setPlayingId(null);
        setErrorMsg(msg);
      },
    });
  };

  const getCorrectIndex = (item: ListeningQuizItem): number => {
    if (typeof item.correctIndex === 'number') {
      return item.correctIndex;
    }
    if (item.targetWord) {
      return item.options.indexOf(item.targetWord);
    }
    return 0;
  };

  const correctCount = items.filter(
    (item) => answers[String(item.id)] === getCorrectIndex(item)
  ).length;
  const answeredCount = Object.keys(answers).length;
  const isWordRecognitionMode = items.every((item) => Boolean(item.audioText && item.targetWord));

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
      <ConfettiBurst active={showConfetti} durationMs={2200} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {isWordRecognitionMode
              ? languageMode === 'en'
                ? `Listen & Pick the Word (${items.length})`
                : `Nghe và chọn từ đúng (${items.length} câu)`
              : languageMode === 'en'
                ? `Listening Comprehension (${items.length})`
                : `Nghe hiểu trắc nghiệm (${items.length} câu)`}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en' ? instruction.en : instruction.vi}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {checked && (
            <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {correctCount}/{items.length}
            </span>
          )}
          {!checked ? (
            <button
              type="button"
              onClick={() => {
                setChecked(true);
                onPracticeActivity?.();
                if (items.length > 0 && correctCount >= Math.ceil(items.length * 0.7)) {
                  playMiniFanfare();
                  setShowConfetti(true);
                  if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
                  confettiTimerRef.current = window.setTimeout(() => setShowConfetti(false), 2300);
                } else {
                  playSuccessPop();
                }
              }}
              disabled={answeredCount === 0}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] disabled:bg-slate-300 dark:disabled:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {languageMode === 'en' ? 'Check Answers' : 'Xem kết quả'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setChecked(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{languageMode === 'en' ? 'Try Again' : 'Làm lại'}</span>
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => {
          const itemKey = String(item.id);
          const correctIdx = getCorrectIndex(item);
          const pickedIdx = answers[itemKey];
          const isCorrect = pickedIdx === correctIdx;
          const isLoading = loadingId === itemKey;
          const numLabel = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={itemKey}
              className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-950/40 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400">
                  {languageMode === 'en' ? `Question ${numLabel}` : `Câu ${numLabel}`}
                </span>
                {item.audioText && (
                  <button
                    type="button"
                    onClick={() => playSentence(itemKey, item.audioText!)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      playingId === itemKey
                        ? 'bg-[#10A37F] text-white border-[#10A37F]'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#10A37F]'
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isLoading
                        ? languageMode === 'en'
                          ? 'Opening…'
                          : 'Đang mở…'
                        : languageMode === 'en'
                          ? 'Listen'
                          : 'Nghe'}
                    </span>
                  </button>
                )}
              </div>

              {item.question && (
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug">
                    {languageMode === 'en' ? (
                      <InteractiveText text={item.question.en} />
                    ) : (
                      item.question.vi
                    )}
                  </p>
                  {languageMode === 'bilingual' && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <InteractiveText text={item.question.en} />
                    </p>
                  )}
                </div>
              )}

              <div
                className={
                  item.options.length === 4 && isWordRecognitionMode
                    ? 'grid grid-cols-2 gap-2'
                    : 'space-y-2'
                }
              >
                {item.options.map((opt, optIdx) => {
                  const isSelected = pickedIdx === optIdx;
                  const enOpt = getQuizOptionEn(opt, item.optionsEn?.[optIdx]);
                  const showBilingualSub =
                    languageMode === 'bilingual' &&
                    enOpt.trim().toLowerCase() !== opt.trim().toLowerCase();

                  let btnClass =
                    'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500';
                  if (checked) {
                    if (optIdx === correctIdx) {
                      btnClass =
                        'bg-[#ECFDF5] dark:bg-emerald-950/60 border-[#047857] dark:border-emerald-600 text-[#065F46] dark:text-emerald-200 font-semibold';
                    } else if (isSelected && optIdx !== correctIdx) {
                      btnClass =
                        'bg-[#FEF2F2] dark:bg-rose-950/50 border-[#DC2626] dark:border-rose-600 text-[#991B1B] dark:text-rose-200 font-semibold';
                    }
                  } else if (isSelected) {
                    btnClass =
                      'bg-[#ECFDF5] dark:bg-emerald-950/50 border-[#10A37F] text-[#065F46] dark:text-emerald-200 font-semibold';
                  }

                  return (
                    <button
                      key={`${itemKey}-opt-${optIdx}`}
                      type="button"
                      disabled={checked}
                      onClick={() => {
                        playSoftTick();
                        setAnswers((prev) => ({ ...prev, [itemKey]: optIdx }));
                      }}
                      className={`w-full px-3 py-2 text-xs rounded-lg border text-left transition-colors ${btnClass}`}
                    >
                      <span className="block">{languageMode === 'en' ? enOpt : opt}</span>
                      {showBilingualSub && (
                        <span className="block text-[11px] font-normal opacity-75 mt-0.5">
                          {enOpt}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {checked && (
                <div className="flex items-start gap-2 text-xs pt-1">
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-[#047857] dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#DC2626] dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span className="text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
                    {item.explanation ? (
                      languageMode === 'en' ? (
                        <InteractiveText text={item.explanation.en} />
                      ) : (
                        item.explanation.vi
                      )
                    ) : item.audioText ? (
                      <InteractiveText text={item.audioText} />
                    ) : (
                      getQuizOptionEn(item.options[correctIdx] ?? '', item.optionsEn?.[correctIdx])
                    )}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
