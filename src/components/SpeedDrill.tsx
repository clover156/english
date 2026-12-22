import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Square,
  Volume2,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  RotateCcw,
  Loader2,
  AlertCircle,
  SkipForward,
} from 'lucide-react';
import { LanguageMode, PronunciationTip, SpeedDrillItem } from '../types/curriculum';
import { prefetchSpeech, speakText, stopSpeaking } from '../utils/speech';
import { InteractiveText } from './InteractiveText';
import { ConfettiBurst } from './ConfettiBurst';
import { playMiniFanfare, playSoftTick } from '../utils/feedbackFx';

interface SpeedDrillProps {
  items: SpeedDrillItem[];
  pronunciationChecklist: PronunciationTip[];
  languageMode: LanguageMode;
  lessonId: string;
  initialShowHints?: boolean;
  audioRate?: number;
}

export const SpeedDrill: React.FC<SpeedDrillProps> = ({
  items,
  pronunciationChecklist,
  languageMode,
  lessonId,
  initialShowHints = true,
  audioRate = 0.94,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [phase, setPhase] = useState<'idle' | 'asking' | 'answering' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [showHints, setShowHints] = useState(initialShowHints);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [checkedClinic, setCheckedClinic] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`escapeless-clinic-${lessonId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [showConfetti, setShowConfetti] = useState(false);

  const cancelRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const advanceNextRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setShowHints(initialShowHints);
    setRevealedIds({});
    return () => {
      stopDrill();
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
    };
  }, [lessonId, initialShowHints]);

  const toggleClinicItem = (target: string) => {
    setCheckedClinic((prev) => {
      const next = { ...prev, [target]: !prev[target] };
      const allNowChecked =
        pronunciationChecklist.length > 0 &&
        pronunciationChecklist.every((p) => next[p.target]);
      if (allNowChecked && next[target]) playMiniFanfare();
      else playSoftTick();
      try {
        localStorage.setItem(`escapeless-clinic-${lessonId}`, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const stopDrill = () => {
    cancelRef.current = true;
    advanceNextRef.current = null;
    stopSpeaking();
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
    setIsLoadingAudio(false);
    setPhase('idle');
    setTimeLeft(0);
  };

  const handleFinishAnswerEarly = () => {
    if (!advanceNextRef.current) return;
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTimeLeft(0);
    const next = advanceNextRef.current;
    advanceNextRef.current = null;
    next();
  };

  const runQuestion = (idx: number) => {
    if (cancelRef.current || idx >= items.length) {
      const finishedNaturally = !cancelRef.current && idx >= items.length && items.length > 0;
      setIsRunning(false);
      setIsLoadingAudio(false);
      setPhase('done');
      setTimeLeft(0);
      if (finishedNaturally) {
        playMiniFanfare();
        setShowConfetti(true);
        if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
        confettiTimerRef.current = window.setTimeout(() => setShowConfetti(false), 2300);
      }
      return;
    }

    const item = items[idx];
    const nextItem = items[idx + 1];
    setCurrentIdx(idx);
    setPhase('asking');
    setTimeLeft(item.responseSeconds);
    setErrorMsg(null);

    if (nextItem) {
      prefetchSpeech(nextItem.questionEn, { speaker: 'A', pace: 'natural' });
    }

    speakText(item.questionEn, {
      rate: audioRate,
      speaker: 'A',
      onLoading: () => {
        if (!cancelRef.current) setIsLoadingAudio(true);
      },
      onStart: () => {
        if (!cancelRef.current) setIsLoadingAudio(false);
      },
      onEnd: () => {
        if (cancelRef.current) return;
        setIsLoadingAudio(false);
        setPhase('answering');
        let remaining = item.responseSeconds;
        setTimeLeft(remaining);
        advanceNextRef.current = () => {
          if (!cancelRef.current) runQuestion(idx + 1);
        };

        timerRef.current = window.setInterval(() => {
          if (cancelRef.current) {
            if (timerRef.current) window.clearInterval(timerRef.current);
            return;
          }
          remaining = Math.max(0, +(remaining - 0.1).toFixed(1));
          setTimeLeft(remaining);
          if (remaining <= 0) {
            if (timerRef.current) {
              window.clearInterval(timerRef.current);
              timerRef.current = null;
            }
            advanceNextRef.current = null;
            runQuestion(idx + 1);
          }
        }, 100);
      },
      onError: (msg) => {
        setIsRunning(false);
        setIsLoadingAudio(false);
        setPhase('idle');
        setErrorMsg(msg);
      },
    });
  };

  const startDrill = (startIndex = 0) => {
    stopDrill();
    cancelRef.current = false;
    setIsRunning(true);
    runQuestion(startIndex);
  };

  const activeItem = items[currentIdx];
  const checkedCount = pronunciationChecklist.filter((p) => checkedClinic[p.target]).length;
  const typicalSec = items[0]?.responseSeconds ?? 6;
  const keySoundsPreview = pronunciationChecklist.map((p) => p.target).slice(0, 3).join(' · ');

  return (
    <div className="space-y-6">
      <ConfettiBurst active={showConfetti} durationMs={2200} />
      {/* Speed Q&A Drill */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-0.5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {languageMode === 'en'
                ? `Speed Q&A (${typicalSec}s)`
                : `Phản xạ hỏi–đáp (${typicalSec}s)`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? `Answer aloud within ${typicalSec}s.`
                : `Nghe và trả lời trong ${typicalSec} giây.`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowHints((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {showHints ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>
                {showHints
                  ? languageMode === 'en'
                    ? 'Hide Hints'
                    : 'Ẩn gợi ý'
                  : languageMode === 'en'
                    ? 'Show Hints'
                    : 'Hiện gợi ý'}
              </span>
            </button>

            {!isRunning ? (
              <button
                type="button"
                onClick={() => startDrill(0)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{languageMode === 'en' ? 'Start' : 'Bắt đầu'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopDrill}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>{languageMode === 'en' ? 'Stop' : 'Dừng'}</span>
              </button>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 text-xs text-[#991B1B] dark:text-rose-300 bg-[#FEF2F2] dark:bg-rose-950/50 border border-[#FECACA] dark:border-rose-800 rounded-lg px-3.5 py-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Active live stage */}
        {(isRunning || phase === 'done') && (
          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            {phase === 'done' ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-base font-semibold text-[#047857] dark:text-emerald-400">
                    {languageMode === 'en'
                      ? `Done — all ${items.length} questions completed!`
                      : `Hoàn thành trọn ${items.length} câu hỏi!`}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {languageMode === 'en'
                      ? 'Run one more round with hints hidden.'
                      : 'Thử ẩn gợi ý và lặp lại thêm 1 vòng cho mượt phản xạ.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowHints(false);
                    startDrill(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-lg whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{languageMode === 'en' ? 'No-Hints Round' : 'Luyện lại không gợi ý'}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    {languageMode === 'en' ? 'Question' : 'Câu hỏi'} {currentIdx + 1}/{items.length}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold text-[#0D8A6B]">
                    {isLoadingAudio && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {isLoadingAudio
                      ? languageMode === 'en'
                        ? 'Getting ready…'
                        : 'Đang mở câu hỏi…'
                      : phase === 'asking'
                        ? languageMode === 'en'
                          ? 'Listen carefully…'
                          : 'Nghe câu hỏi nhé…'
                        : languageMode === 'en'
                          ? `Your turn to answer (${timeLeft.toFixed(1)}s)`
                          : `Đến lượt bạn nói (${timeLeft.toFixed(1)}s)`}
                  </span>
                </div>
                <p className="text-2xl font-editorial font-semibold text-slate-900 dark:text-white">
                  <InteractiveText text={activeItem.questionEn} />
                </p>
                {showHints && (
                  <div className="space-y-1 text-sm">
                    {languageMode !== 'en' && (
                      <p className="text-slate-600 dark:text-slate-300">{activeItem.questionVi}</p>
                    )}
                    <p className="text-slate-800 dark:text-slate-100">
                      <span className="text-slate-500 dark:text-slate-400">
                        {languageMode === 'en' ? 'Sample: ' : 'Gợi ý: '}
                      </span>
                      <strong>
                        <InteractiveText text={activeItem.modelAnswerEn} />
                      </strong>
                    </p>
                  </div>
                )}
                <div className="space-y-2">
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        phase === 'answering' ? 'bg-[#00897B]' : 'bg-slate-400'
                      }`}
                      style={{
                        width:
                          phase === 'answering'
                            ? `${Math.max(0, (timeLeft / activeItem.responseSeconds) * 100)}%`
                            : '100%',
                      }}
                    />
                  </div>
                  {phase === 'answering' && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleFinishAnswerEarly}
                        className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-lg transition-colors"
                      >
                        <span>{languageMode === 'en' ? 'Done → Next' : 'Nói xong → Câu tiếp'}</span>
                        <SkipForward className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Question deck list */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {items.map((item, idx) => {
            const isCurrent = isRunning && currentIdx === idx;
            const isRevealed = showHints || revealedIds[item.id];
            return (
              <div
                key={item.id}
                className={`p-4 flex flex-wrap items-center justify-between gap-4 transition-colors ${
                  isCurrent
                    ? 'bg-[#ECFDF5] dark:bg-emerald-950/40'
                    : 'bg-white dark:bg-slate-900'
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">0{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.responseSeconds}s</span>
                  </div>
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    <InteractiveText text={item.questionEn} />
                  </p>
                  {isRevealed ? (
                    <div className="space-y-0.5 text-sm">
                      <p className="text-slate-700 dark:text-slate-200">
                        →{' '}
                        <span className="font-medium">
                          <InteractiveText text={item.modelAnswerEn} />
                        </span>
                      </p>
                      {languageMode !== 'en' && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.hintVi}</p>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="text-xs font-medium text-[#00897B] dark:text-emerald-400 hover:underline"
                    >
                      {languageMode === 'en' ? 'Peek sample' : 'Xem gợi ý'}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => speakText(item.questionEn, { rate: audioRate, speaker: 'A' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{languageMode === 'en' ? 'Hear' : 'Nghe'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Pronunciation Clinic Checklist */}
      {pronunciationChecklist.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {languageMode === 'en'
                ? `${pronunciationChecklist.length} Key Sounds (${keySoundsPreview})`
                : `${pronunciationChecklist.length} âm trọng tâm (${keySoundsPreview})`}
            </h3>
            <span className="text-sm font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
              {checkedCount}/{pronunciationChecklist.length}{' '}
              {languageMode === 'en' ? 'clear' : 'đã rõ'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pronunciationChecklist.map((tip) => {
              const checked = !!checkedClinic[tip.target];
              return (
                <div
                  key={tip.target}
                  className={`border rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors ${
                    checked
                      ? 'bg-[#ECFDF5]/60 dark:bg-emerald-950/30 border-[#A7F3D0] dark:border-emerald-800'
                      : 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-base font-semibold text-slate-900 dark:text-white">{tip.target}</p>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{tip.ipa}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            tip.practiceWords?.length ? tip.practiceWords.join(', ') : tip.target,
                            { rate: 0.85, speaker: 'A' }
                          )
                        }
                        aria-label={`Pronounce ${tip.target}`}
                        className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] text-slate-700 dark:text-slate-200 hover:text-[#00897B] rounded-lg transition-colors shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {languageMode === 'en' ? tip.howToFix.en : tip.howToFix.vi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleClinicItem(tip.target)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      checked
                        ? 'bg-[#00897B] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {checked ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{languageMode === 'en' ? 'Clear' : 'Đọc rõ rồi'}</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        <span>{languageMode === 'en' ? 'Mark Clear' : 'Đánh dấu đã rõ'}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
