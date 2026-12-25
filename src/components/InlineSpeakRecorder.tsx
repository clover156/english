import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import { stopSpeaking } from '../utils/speech';
import {
  evaluateSpeakingAudio,
  isUnclearSpeechResult,
  SpeakingAiContext,
  SpeakingAiFeedback,
} from '../utils/speakingAi';
import { SpeakingAiFeedbackCard } from './SpeakingAiFeedbackCard';
import { setAutoReloadBusy } from '../utils/autoUpdate';

export interface RecordedTake {
  url: string | null;
  blob?: Blob;
  durationSec: number;
  mode: 'mic' | 'timer';
  aiFeedback?: SpeakingAiFeedback;
  unclearAttempts?: number;
}

interface InlineSpeakRecorderProps {
  taskKey: string;
  languageMode: LanguageMode;
  targetSec?: number;
  buttonLabelVi?: string;
  buttonLabelEn?: string;
  savedTake?: RecordedTake;
  onSaveTake: (taskKey: string, take: RecordedTake | null) => void;
  onStartSpeaking?: () => void;
  aiContext?: SpeakingAiContext;
}

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/mp4',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // ignore unsupported checks
    }
  }
  return '';
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const InlineSpeakRecorder: React.FC<InlineSpeakRecorderProps> = ({
  taskKey,
  languageMode,
  targetSec = 30,
  buttonLabelVi,
  buttonLabelEn,
  savedTake,
  onSaveTake,
  onStartSpeaking,
  aiContext,
}) => {
  const [activeMode, setActiveMode] = useState<'idle' | 'mic' | 'timer'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [unclearAttempts, setUnclearAttempts] = useState<number>(0);

  const isAutoReloadBlocked = activeMode !== 'idle' || isGrading;
  useEffect(() => {
    if (!isAutoReloadBlocked) return;
    setAutoReloadBusy(true);
    return () => setAutoReloadBusy(false);
  }, [isAutoReloadBlocked]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const taskKeyRef = useRef(taskKey);
  taskKeyRef.current = taskKey;

  const stopResources = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  // Stop active recording cleanly if user switches turn/question/tab or unmounts
  useEffect(() => {
    stopResources();
    setActiveMode('idle');
    setElapsedSec(0);
    elapsedRef.current = 0;
    setMicNote(null);
    setIsGrading(false);
    setGradeError(null);
    setUnclearAttempts(0);
    return () => {
      stopResources();
    };
  }, [taskKey]);

  const beginTimerInterval = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setElapsedSec(0);
    elapsedRef.current = 0;
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        elapsedRef.current = next;
        return next;
      });
    }, 1000);
  };

  const startTimerOnly = (reasonNote?: string) => {
    stopSpeaking();
    onStartSpeaking?.();
    setGradeError(null);
    if (reasonNote) setMicNote(reasonNote);
    setActiveMode('timer');
    beginTimerInterval();
  };

  const startMicRecording = async () => {
    stopSpeaking();
    onStartSpeaking?.();
    setMicNote(null);
    setGradeError(null);

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      startTimerOnly(
        languageMode === 'en'
          ? 'Microphone recording is unavailable in this browser — switched to timer-only speaking mode.'
          : 'Trình duyệt này chưa hỗ trợ ghi âm trực tiếp — đã chuyển sang chế độ đếm giờ nói to.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = pickSupportedMimeType();
      let recorder: MediaRecorder;
      try {
        const opts: MediaRecorderOptions = { audioBitsPerSecond: 24000 };
        if (preferredMime) opts.mimeType = preferredMime;
        recorder = new MediaRecorder(stream, opts);
      } catch {
        try {
          recorder = preferredMime
            ? new MediaRecorder(stream, { mimeType: preferredMime })
            : new MediaRecorder(stream);
        } catch {
          recorder = new MediaRecorder(stream);
        }
      }

      chunksRef.current = [];
      const currentKey = taskKey;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const actualMime =
          recorder.mimeType || chunksRef.current[0]?.type || preferredMime || 'audio/mp4';
        const blob = new Blob(chunksRef.current, { type: actualMime });

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }

        const dur = Math.max(1, elapsedRef.current);
        if (blob.size === 0) {
          const nextUnclear = unclearAttempts + 1;
          setUnclearAttempts(nextUnclear);
          if (nextUnclear >= 2) {
            // Gentle STT rule: after 1 retry, pass them through cleanly with a hint
            onSaveTake(currentKey, {
              url: null,
              durationSec: dur,
              mode: 'timer',
              unclearAttempts: nextUnclear,
              aiFeedback: {
                heardNothing: true,
                audioUnclear: true,
                transcript: '',
                overallScore: 0,
                cefrEstimate: aiContext?.cefrLevel || 'A2',
                pronunciationScore: 0,
                fluencyScore: 0,
                grammarVocabScore: 0,
                strengthsVi: '',
                strengthsEn: '',
                corrections: [],
                upgradedSampleEn: aiContext?.sampleHintEn || '',
                nextTipVi: '',
                nextTipEn: '',
              },
            });
            return;
          }
          setMicNote(
            languageMode === 'en'
              ? 'Mic didn’t catch clear sound yet — no error counted! Try speaking once more for at least 2 seconds.'
              : 'Máy chưa bắt rõ âm thanh (không bị trừ điểm đâu!). Bạn thử nói lại 1 lần nữa trên 2 giây nhé.'
          );
          return;
        }

        const url = URL.createObjectURL(blob);
        onSaveTake(currentKey, { url, blob, durationSec: dur, mode: 'mic' });
      };

      mediaRecorderRef.current = recorder;
      try {
        recorder.start(250);
      } catch {
        recorder.start();
      }

      setActiveMode('mic');
      beginTimerInterval();
    } catch {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      startTimerOnly(
        languageMode === 'en'
          ? 'Microphone permission was blocked — using timer mode so you can still speak aloud right away.'
          : 'Chưa bật quyền micro — đang đếm giờ để bạn vẫn nói to ngay (có thể bật lại micro trên trình duyệt bất kỳ lúc nào).'
      );
    }
  };

  const stopActive = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (activeMode === 'mic') {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.requestData?.();
        } catch {
          // ignore
        }
        mediaRecorderRef.current.stop();
      }
      setActiveMode('idle');
      return;
    }

    if (activeMode === 'timer') {
      const dur = Math.max(1, elapsedRef.current);
      onSaveTake(taskKeyRef.current, { url: null, durationSec: dur, mode: 'timer' });
      setActiveMode('idle');
    }
  };

  const handleRequestAiGrading = async () => {
    if (!savedTake?.blob || isGrading) return;
    setIsGrading(true);
    setGradeError(null);
    const activeKey = taskKey;
    try {
      const feedback = await evaluateSpeakingAudio(
        savedTake.blob,
        aiContext || { promptEn: 'Speak naturally on the lesson topic.' }
      );
      if (taskKeyRef.current === activeKey) {
        const unclear = isUnclearSpeechResult(feedback);
        const nextAttempts = unclear ? unclearAttempts + 1 : 0;
        setUnclearAttempts(nextAttempts);
        onSaveTake(activeKey, {
          ...savedTake,
          aiFeedback: feedback,
          unclearAttempts: nextAttempts,
        });
      }
    } catch (err) {
      if (taskKeyRef.current === activeKey) {
        const raw = err instanceof Error ? err.message : '';
        if (raw === 'AUDIO_TOO_LARGE') {
          setGradeError(
            languageMode === 'en'
              ? 'Recording is a bit long for AI review (keep under ~90s).'
              : 'Bản thu hơi dài để AI chấm (bạn thu dưới ~90 giây nhé).'
          );
        } else {
          const nextAttempts = unclearAttempts + 1;
          setUnclearAttempts(nextAttempts);
          if (nextAttempts >= 2) {
            onSaveTake(activeKey, {
              ...savedTake,
              unclearAttempts: nextAttempts,
              aiFeedback: {
                heardNothing: false,
                audioUnclear: true,
                transcript: '',
                overallScore: 0,
                cefrEstimate: aiContext?.cefrLevel || 'A2',
                pronunciationScore: 0,
                fluencyScore: 0,
                grammarVocabScore: 0,
                strengthsVi: '',
                strengthsEn: '',
                corrections: [],
                upgradedSampleEn: aiContext?.sampleHintEn || '',
                nextTipVi: '',
                nextTipEn: '',
              },
            });
          } else {
            setGradeError(
              languageMode === 'en'
                ? 'Voice check couldn’t catch that clearly (might be connection or noise) — no penalty! Tap once more to retry.'
                : 'Hệ thống nhận giọng đang hơi chập chờn — không bị tính lỗi đâu! Bạn thử bấm chấm lại 1 lần nữa nhé.'
            );
          }
        }
      }
    } finally {
      if (taskKeyRef.current === activeKey) {
        setIsGrading(false);
      }
    }
  };

  const pct = targetSec > 0 ? Math.min(100, Math.round((elapsedSec / targetSec) * 100)) : 0;
  const reachedTarget = targetSec > 0 && elapsedSec >= targetSec;

  const idleLabel = savedTake
    ? languageMode === 'en'
      ? 'Speak Again'
      : 'Nói & thu lại'
    : languageMode === 'en'
      ? buttonLabelEn || 'Tap to Speak & Record'
      : buttonLabelVi || 'Bấm để nói & thu âm';

  const remainingSec = Math.max(0, targetSec - elapsedSec);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
      {/* Unified Speak + Record + Live Timer Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {activeMode === 'idle' ? (
            <button
              type="button"
              onClick={startMicRecording}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors shadow-2xs"
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span>{idleLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopActive}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-xl transition-colors shadow-2xs"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="font-mono tabular-nums">
                {languageMode === 'en'
                  ? `Stop Speaking (${formatSec(elapsedSec)})`
                  : `Dừng nói (${formatSec(elapsedSec)})`}
              </span>
            </button>
          )}
        </div>

        {/* Live Unified Countdown / Target Indicator */}
        <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          {activeMode !== 'idle' ? (
            <span
              className={
                reachedTarget
                  ? 'font-bold text-[#00897B] dark:text-emerald-400'
                  : 'font-semibold text-slate-800 dark:text-slate-100'
              }
            >
              {reachedTarget
                ? languageMode === 'en'
                  ? `${formatSec(elapsedSec)} · target reached`
                  : `${formatSec(elapsedSec)} · đủ ${targetSec}s`
                : languageMode === 'en'
                  ? `${formatSec(elapsedSec)} / ${formatSec(targetSec)} (${remainingSec}s left)`
                  : `${formatSec(elapsedSec)} / ${formatSec(targetSec)} (còn ${remainingSec}s)`}
            </span>
          ) : (
            <span>
              {languageMode === 'en'
                ? `Speak & time ~${targetSec}s`
                : `Nói & đếm giờ ~${targetSec}s`}
            </span>
          )}
        </div>
      </div>

      {/* Live Progress Bar While Speaking */}
      {activeMode !== 'idle' && (
        <div className="space-y-1.5">
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                reachedTarget ? 'bg-[#16A34A]' : 'bg-[#00897B]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {reachedTarget
              ? languageMode === 'en'
                ? 'Target reached — tap Stop when ready.'
                : 'Đủ giờ rồi — bấm Dừng khi nói xong.'
              : activeMode === 'mic'
                ? languageMode === 'en'
                  ? 'Recording…'
                  : 'Đang thu…'
                : languageMode === 'en'
                  ? 'Timer running…'
                  : 'Đang đếm giờ…'}
          </p>
        </div>
      )}

      {/* Mic Fallback Note */}
      {micNote && (
        <p className="text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/70 rounded-lg px-3 py-1.5 leading-relaxed">
          {micNote}
        </p>
      )}

      {/* Playback, AI Coaching Button & Feedback After Speaking */}
      {activeMode === 'idle' && savedTake && (
        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#047857] dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {savedTake.url
                  ? languageMode === 'en'
                    ? `Recorded (${savedTake.durationSec}s)`
                    : `Đã thu (${savedTake.durationSec}s)`
                  : languageMode === 'en'
                    ? `Done (${savedTake.durationSec}s)`
                    : `Đã nói (${savedTake.durationSec}s)`}
              </span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startMicRecording}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{languageMode === 'en' ? 'Redo' : 'Nói lại'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSaveTake(taskKey, null)}
                aria-label={languageMode === 'en' ? 'Delete recording' : 'Xóa bản thu'}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="w-3 h-3" />
                <span>{languageMode === 'en' ? 'Clear' : 'Xóa'}</span>
              </button>
            </div>
          </div>

          {savedTake.url && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <audio
                key={savedTake.url}
                controls
                playsInline
                preload="metadata"
                src={savedTake.url}
                className="w-full sm:flex-1 h-9"
              />
              {savedTake.blob && (
                <button
                  type="button"
                  disabled={isGrading}
                  onClick={handleRequestAiGrading}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {isGrading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      <span>
                        {languageMode === 'en'
                          ? 'AI listening & grading…'
                          : 'AI đang nghe & chấm…'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {savedTake.aiFeedback
                          ? languageMode === 'en'
                            ? 'Re-grade with AI'
                            : 'Chấm lại bằng AI'
                          : languageMode === 'en'
                            ? 'AI Grade & Fix'
                            : 'Chấm điểm & AI sửa bài'}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {gradeError && (
            <p className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 leading-relaxed">
              {gradeError}
            </p>
          )}

          {savedTake.aiFeedback && (
            <SpeakingAiFeedbackCard
              feedback={savedTake.aiFeedback}
              languageMode={languageMode}
              unclearAttemptCount={savedTake.unclearAttempts ?? unclearAttempts}
              sampleHintEn={aiContext?.sampleHintEn}
              onRetrySpeak={startMicRecording}
            />
          )}
        </div>
      )}
    </div>
  );
};
