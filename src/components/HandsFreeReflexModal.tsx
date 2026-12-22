import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { LanguageMode, LessonDay } from '../types/curriculum';
import { buildExtendedDiscussion, buildPersonalQa } from '../utils/practiceBuilders';
import { getLessonDifficultyProfile } from '../utils/levelProfile';
import { prefetchSpeech, speakText, stopSpeaking } from '../utils/speech';
import { ConfettiBurst } from './ConfettiBurst';
import { playMiniFanfare } from '../utils/feedbackFx';

export interface HandsFreePromptItem {
  id: string;
  questionEn: string;
  questionVi: string;
  sampleAnswerEn: string;
  starterFrameEn?: string;
}

/**
 * Reuses 100% of existing lesson Q&A and pattern data so Hands-Free Mode
 * requires zero extra content authoring and stays completely decoupled from graded scoring.
 */
export function buildHandsFreePlaylistFromLesson(lesson: LessonDay): HandsFreePromptItem[] {
  const profile = getLessonDifficultyProfile(lesson);
  const qa = buildPersonalQa(lesson, profile);
  const items: HandsFreePromptItem[] = qa.map((q) => ({
    id: q.id,
    questionEn: q.questionEn,
    questionVi: q.questionVi,
    sampleAnswerEn: q.sampleAnswerEn,
    starterFrameEn: q.starterFrameEn,
  }));

  // Add up to 2 discussion prompts using lesson patterns / voice prompt as natural model answers
  const ext = buildExtendedDiscussion(lesson, profile);
  const fallbackSamples = [
    lesson.patterns[0]?.exampleEn,
    lesson.patterns[1]?.exampleEn,
    lesson.vocab[0]?.exampleEn,
    lesson.dailyMission.voicePromptEn,
  ].filter((s): s is string => Boolean(s && s.trim()));

  ext.slice(0, 2).forEach((d, idx) => {
    const sample =
      d.angleHintsEn[0] ||
      fallbackSamples[idx % Math.max(1, fallbackSamples.length)] ||
      lesson.patterns[0]?.exampleEn ||
      '';
    if (sample) {
      items.push({
        id: d.id,
        questionEn: d.questionEn,
        questionVi: d.questionVi,
        sampleAnswerEn: sample,
      });
    }
  });

  return items;
}

function playSoftCueTone(freq = 587.33, durationSec = 0.14) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec + 0.02);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, Math.round((durationSec + 0.1) * 1000));
  } catch {
    // ignore Web Audio failures on muted devices
  }
}

type HandsFreePhase = 'idle' | 'asking' | 'thinking' | 'model' | 'finished';

interface HandsFreeReflexModalProps {
  items: HandsFreePromptItem[];
  sourceLabel: string;
  languageMode: LanguageMode;
  onClose: () => void;
  onCompleteSession?: () => void;
}

export const HandsFreeReflexModal: React.FC<HandsFreeReflexModalProps> = ({
  items,
  sourceLabel,
  languageMode,
  onClose,
  onCompleteSession,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [phase, setPhase] = useState<HandsFreePhase>('idle');
  const [isRunning, setIsRunning] = useState(false);
  const [pauseSec, setPauseSec] = useState<4 | 5 | 7>(5);
  const [speed, setSpeed] = useState<0.85 | 1.0>(1.0);
  const [countdown, setCountdown] = useState<number>(5);
  const [showText, setShowText] = useState<boolean>(true);
  const [completedOnce, setCompletedOnce] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  const cancelRef = useRef(false);
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const pauseSecRef = useRef(pauseSec);
  const speedRef = useRef(speed);
  pauseSecRef.current = pauseSec;
  speedRef.current = speed;

  const safeItems = useMemo(() => items.filter((i) => i.questionEn.trim()), [items]);
  const activeItem = safeItems[currentIdx] || safeItems[0];

  const clearTimers = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const stopSession = (resetToIdle = true) => {
    cancelRef.current = true;
    clearTimers();
    stopSpeaking();
    setIsRunning(false);
    if (resetToIdle) {
      setPhase('idle');
    }
  };

  useEffect(() => {
    if (safeItems[0]) {
      prefetchSpeech(safeItems[0].questionEn, { speaker: 'B' });
      prefetchSpeech(safeItems[0].sampleAnswerEn, { speaker: 'A' });
    }
  }, [safeItems]);

  useEffect(() => {
    return () => {
      cancelRef.current = true;
      clearTimers();
      stopSpeaking();
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
    };
  }, []);

  const runPromptAt = (idx: number) => {
    clearTimers();
    stopSpeaking();

    if (idx >= safeItems.length) {
      setIsRunning(false);
      setPhase('finished');
      if (!completedOnce) {
        setCompletedOnce(true);
        onCompleteSession?.();
      }
      playMiniFanfare();
      setShowConfetti(true);
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = window.setTimeout(() => setShowConfetti(false), 2300);
      return;
    }

    const item = safeItems[idx];
    if (!item) return;

    cancelRef.current = false;
    setCurrentIdx(idx);
    setIsRunning(true);
    setPhase('asking');
    setCountdown(pauseSecRef.current);

    // Prefetch model answer & next question for zero-lag audio loop
    prefetchSpeech(item.sampleAnswerEn, { speaker: 'A' });
    if (safeItems[idx + 1]) {
      prefetchSpeech(safeItems[idx + 1].questionEn, { speaker: 'B' });
    }

    speakText(item.questionEn, {
      speaker: 'B',
      rate: speedRef.current,
      onEnd: () => {
        if (cancelRef.current) return;

        // Phase 2: Silent thinking + speak-aloud window (no mic, no scoring!)
        setPhase('thinking');
        playSoftCueTone(523.25, 0.12);
        let remaining = pauseSecRef.current;
        setCountdown(remaining);

        intervalRef.current = window.setInterval(() => {
          if (cancelRef.current) {
            clearTimers();
            return;
          }
          remaining -= 1;
          setCountdown(Math.max(0, remaining));
          if (remaining <= 0) {
            clearTimers();
            // Phase 3: Model answer for ear self-comparison
            setPhase('model');
            playSoftCueTone(659.25, 0.12);
            speakText(item.sampleAnswerEn, {
              speaker: 'A',
              rate: speedRef.current,
              onEnd: () => {
                if (cancelRef.current) return;
                timeoutRef.current = window.setTimeout(() => {
                  if (!cancelRef.current) {
                    runPromptAt(idx + 1);
                  }
                }, 1300);
              },
            });
          }
        }, 1000);
      },
    });
  };

  const handleTogglePlay = () => {
    if (isRunning) {
      stopSession(true);
    } else if (phase === 'finished') {
      runPromptAt(0);
    } else {
      runPromptAt(currentIdx);
    }
  };

  if (!activeItem) return null;

  const phaseMeta: Record<HandsFreePhase, { titleVi: string; titleEn: string; subVi: string; subEn: string }> = {
    idle: {
      titleVi: 'Sẵn sàng luyện rảnh tay',
      titleEn: 'Ready for Hands-Free Reflex',
      subVi: 'Không bật micro · Không chấm điểm · Cứ đeo tai nghe hoặc đặt máy xuống và nói theo phản xạ.',
      subEn: 'No microphone · No grading · Just listen, speak aloud during the pause, and compare.',
    },
    asking: {
      titleVi: 'Bước 1 · Nghe câu hỏi',
      titleEn: 'Step 1 · Listen to the question',
      subVi: 'Nghe thật tự nhiên, tập trung bắt ý chính.',
      subEn: 'Listen naturally and catch the main idea.',
    },
    thinking: {
      titleVi: `Bước 2 · Tự bật ra câu trả lời (${countdown}s)`,
      titleEn: `Step 2 · Say your answer aloud (${countdown}s)`,
      subVi: 'Nói to thành tiếng ngay bây giờ — sai ngữ pháp cũng không sao cả!',
      subEn: 'Speak aloud right now — zero scoring, zero pressure!',
    },
    model: {
      titleVi: 'Bước 3 · Nghe câu mẫu & tự so sánh',
      titleEn: 'Step 3 · Hear the model answer & compare',
      subVi: 'So xem ý mình vừa nói có gần với câu mẫu tự nhiên này không nhé.',
      subEn: 'Compare your spoken response by ear with this natural version.',
    },
    finished: {
      titleVi: 'Tuyệt vời! Bạn vừa luyện xong 1 vòng rảnh tay',
      titleEn: 'Awesome! Hands-free round complete',
      subVi: 'Nhịp phản xạ hôm nay đã được tính vào chuỗi ngày học rồi đó!',
      subEn: 'Your reflex session counts toward today’s streak!',
    },
  };

  const meta = phaseMeta[phase];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={languageMode === 'en' ? 'Hands-Free Reflex Mode' : 'Chế độ Rảnh tay · Podcast phản xạ'}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopSession(true);
          onClose();
        }
      }}
    >
      <ConfettiBurst active={showConfetti} durationMs={2200} />
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#00897B] dark:text-emerald-400">
                {languageMode === 'en' ? 'Hands-Free Mode' : 'Chế độ Rảnh tay · Không chấm điểm'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{sourceLabel}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              {languageMode === 'en'
                ? 'Listen, Think, Answer — Zero Pressure'
                : 'Nghe · Nghĩ · Trả lời (Podcast phản xạ)'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSession(true);
              onClose();
            }}
            aria-label={languageMode === 'en' ? 'Close hands-free mode' : 'Đóng chế độ rảnh tay'}
            className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 inline-flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Step Visual Rhythm Strip */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: 'asking', labelVi: '1. Nghe hỏi', labelEn: '1. Listen' },
            { key: 'thinking', labelVi: `2. Tự nói (${pauseSec}s)`, labelEn: `2. Speak (${pauseSec}s)` },
            { key: 'model', labelVi: '3. Câu mẫu', labelEn: '3. Compare' },
          ].map((step) => {
            const active = phase === step.key;
            return (
              <div
                key={step.key}
                className={`rounded-xl px-3 py-2 text-center text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#00897B] text-white border-[#00897B]'
                    : 'bg-[#F8FAFC] dark:bg-slate-950/50 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                {languageMode === 'en' ? step.labelEn : step.labelVi}
              </div>
            );
          })}
        </div>

        {/* Central Audio Stage */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
              {languageMode === 'en'
                ? `Prompt ${Math.min(currentIdx + 1, safeItems.length)} / ${safeItems.length}`
                : `Câu ${Math.min(currentIdx + 1, safeItems.length)} / ${safeItems.length}`}
            </span>

            <button
              type="button"
              onClick={() => setShowText((v) => !v)}
              className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B]"
            >
              {showText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>
                {showText
                  ? languageMode === 'en'
                    ? 'Screen-free mode (hide text)'
                    : 'Ẩn chữ (nghe thuần)'
                  : languageMode === 'en'
                    ? 'Show text'
                    : 'Hiện chữ hỗ trợ'}
              </span>
            </button>
          </div>

          {/* Active Phase Banner */}
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-mono tabular-nums font-bold text-lg ${
                phase === 'thinking'
                  ? 'bg-amber-100 dark:bg-amber-950/70 text-[#B45309] dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                  : phase === 'finished'
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-[#047857] dark:text-emerald-300'
                    : 'bg-[#00897B]/10 dark:bg-emerald-950/70 text-[#00897B] dark:text-emerald-300'
              }`}
            >
              {phase === 'thinking' ? (
                <span>{countdown}s</span>
              ) : phase === 'finished' ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <Headphones className="w-6 h-6" />
              )}
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {languageMode === 'en' ? meta.titleEn : meta.titleVi}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {languageMode === 'en' ? meta.subEn : meta.subVi}
              </p>
            </div>
          </div>

          {/* Question & Model Text (Hideable for True Commute / Pocket Listening) */}
          {showText && phase !== 'finished' && (
            <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {languageMode === 'en' ? 'Question:' : 'Câu hỏi:'}
                </div>
                <p className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {activeItem.questionEn}
                </p>
                {languageMode !== 'en' && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeItem.questionVi}
                  </p>
                )}
              </div>

              {(phase === 'model' || phase === 'idle') && (
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/90 dark:border-emerald-800/70 p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#047857] dark:text-emerald-400">
                      {languageMode === 'en'
                        ? 'Natural model answer (compare by ear):'
                        : 'Câu mẫu chuẩn để bạn tự so sánh:'}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(activeItem.sampleAnswerEn, { speaker: 'A', rate: speed })}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00897B] hover:underline"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>{languageMode === 'en' ? 'Replay' : 'Nghe lại'}</span>
                    </button>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    “{activeItem.sampleAnswerEn}”
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Thumb-Friendly Primary Playback Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => runPromptAt(Math.max(0, currentIdx - 1))}
              aria-label={languageMode === 'en' ? 'Previous prompt' : 'Câu trước'}
              className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#00897B] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm font-semibold rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white transition-colors whitespace-nowrap"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>{languageMode === 'en' ? 'Pause' : 'Tạm dừng'}</span>
                </>
              ) : phase === 'finished' ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>{languageMode === 'en' ? 'Play Round Again' : 'Luyện lại 1 vòng'}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {languageMode === 'en' ? 'Start Auto-Loop' : 'Bắt đầu chạy tự động'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={currentIdx >= safeItems.length - 1}
              onClick={() => runPromptAt(Math.min(safeItems.length - 1, currentIdx + 1))}
              aria-label={languageMode === 'en' ? 'Next prompt' : 'Câu tiếp theo'}
              className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#00897B] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Settings Footer (Pause Length + Audio Speed) */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'Think pause:' : 'Thời gian tự nói:'}
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {([4, 5, 7] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setPauseSec(sec);
                    if (phase === 'idle') setCountdown(sec);
                  }}
                  className={`px-2.5 py-1 font-mono tabular-nums font-semibold rounded-md transition-colors ${
                    pauseSec === sec
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'Speed:' : 'Tốc độ:'}
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {([0.85, 1.0] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSpeed(r)}
                  className={`px-2.5 py-1 font-mono tabular-nums font-semibold rounded-md transition-colors ${
                    speed === r
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {r}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
