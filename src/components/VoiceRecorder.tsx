import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Trash2,
  CheckCircle2,
  Loader2,
  RefreshCw,
  WifiOff,
  Sparkles,
  History,
  ChevronDown,
  ChevronUp,
  Play,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import { auth, uploadDailyLessonRecording } from '../lib/firebase';
import { parseLessonId } from '../data/curriculum';
import { stopSpeaking } from '../utils/speech';
import {
  evaluateSpeakingAudio,
  isUnclearSpeechResult,
  SpeakingAiFeedback,
} from '../utils/speakingAi';
import { SpeakingAiFeedbackCard } from './SpeakingAiFeedbackCard';
import { playSoftTick, playSuccessPop } from '../utils/feedbackFx';
import {
  SavedLocalRecordingMeta,
  deleteLocalLessonRecording,
  getLocalLessonRecording,
  listLocalLessonRecordings,
  saveLocalLessonRecording,
} from '../utils/recordingHistory';
import { setAutoReloadBusy } from '../utils/autoUpdate';

interface VoiceRecorderProps {
  promptEn: string;
  promptVi: string;
  languageMode: LanguageMode;
  lessonId: string;
  lessonTitle?: string;
  cefrLevel?: string;
  targetChunks?: string[];
  sampleHintEn?: string;
  onRecordingSaved?: () => void;
}

type SyncState = 'idle' | 'uploading' | 'saved' | 'timeout' | 'error';

const UPLOAD_TIMEOUT_MS = 30_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('UPLOAD_TIMEOUT'));
    }, ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

function pickSupportedRecordingMimeType(): string {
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
      // ignore unsupported check
    }
  }
  return '';
}

function formatShortDate(ts: number, isEn: boolean): string {
  try {
    return new Date(ts).toLocaleDateString(isEn ? 'en-US' : 'vi-VN', {
      day: '2-digit',
      month: '2-digit',
    });
  } catch {
    return '';
  }
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  promptEn,
  promptVi,
  languageMode,
  lessonId,
  lessonTitle,
  cefrLevel,
  targetChunks,
  sampleHintEn,
  onRecordingSaved,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [restoredFromHistory, setRestoredFromHistory] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [isGrading, setIsGrading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<SpeakingAiFeedback | null>(null);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [unclearAttempts, setUnclearAttempts] = useState<number>(0);

  const isAutoReloadBlocked = isRecording || isGrading || syncState === 'uploading';
  useEffect(() => {
    if (!isAutoReloadBlocked) return;
    setAutoReloadBusy(true);
    return () => setAutoReloadBusy(false);
  }, [isAutoReloadBlocked]);

  // Voice Journey: replay previous days' recordings stored locally on device
  const [pastRecordings, setPastRecordings] = useState<SavedLocalRecordingMeta[]>([]);
  const [showJourney, setShowJourney] = useState(false);
  const [previewingLessonId, setPreviewingLessonId] = useState<string | null>(null);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const secondsRef = useRef(0);
  const audioUrlRef = useRef<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const lastBlobRef = useRef<Blob | null>(null);
  const uploadRunIdRef = useRef(0);
  const lessonIdRef = useRef(lessonId);
  lessonIdRef.current = lessonId;

  const isEn = languageMode === 'en';

  const releaseAudioUrl = () => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    lastBlobRef.current = null;
    setAudioUrl(null);
    setRestoredFromHistory(false);
  };

  const releasePreviewUrl = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewAudioUrl(null);
    setPreviewingLessonId(null);
  };

  const refreshJourneyList = async () => {
    const all = await listLocalLessonRecordings();
    setPastRecordings(all);
  };

  const uploadRecordingBlob = (blob: Blob, durationSec: number) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified || blob.size > 2 * 1024 * 1024) {
      return;
    }
    const runId = ++uploadRunIdRef.current;
    setSyncState('uploading');
    withTimeout(
      uploadDailyLessonRecording({
        uid: currentUser.uid,
        lessonId,
        blob,
        durationSec: Math.max(1, durationSec),
      }),
      UPLOAD_TIMEOUT_MS
    )
      .then(() => {
        if (uploadRunIdRef.current === runId) setSyncState('saved');
      })
      .catch((err) => {
        if (uploadRunIdRef.current !== runId) return;
        if (err instanceof Error && err.message === 'UPLOAD_TIMEOUT') {
          setSyncState('timeout');
        } else {
          setSyncState('error');
        }
      });
  };

  useEffect(() => {
    let active = true;
    uploadRunIdRef.current += 1;
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = null;
    }
    stopRecording();
    releaseAudioUrl();
    releasePreviewUrl();
    setSeconds(0);
    secondsRef.current = 0;
    setErrorMsg(null);
    setSyncState('idle');
    setIsGrading(false);
    setAiFeedback(null);
    setGradeError(null);
    setUnclearAttempts(0);

    // Restore this lesson's saved take (if recorded previously) + load full Voice Journey list
    void (async () => {
      const [existing, all] = await Promise.all([
        getLocalLessonRecording(lessonId),
        listLocalLessonRecordings(),
      ]);
      if (!active || lessonIdRef.current !== lessonId) return;
      setPastRecordings(all);
      if (existing && existing.blob.size > 0) {
        const restoredUrl = URL.createObjectURL(existing.blob);
        audioUrlRef.current = restoredUrl;
        lastBlobRef.current = existing.blob;
        setAudioUrl(restoredUrl);
        setSeconds(existing.durationSec);
        secondsRef.current = existing.durationSec;
        setRestoredFromHistory(true);
      }
    })();

    return () => {
      active = false;
      uploadRunIdRef.current += 1;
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
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, [lessonId]);

  const startRecording = async () => {
    uploadRunIdRef.current += 1;
    setErrorMsg(null);
    setSyncState('idle');
    setAiFeedback(null);
    setGradeError(null);
    setRestoredFromHistory(false);
    stopSpeaking();

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg(
        isEn
          ? 'Microphone recording is not supported in this browser. Try opening in Safari or Chrome (HTTPS).'
          : 'Trình duyệt này chưa hỗ trợ ghi âm trực tiếp. Bạn hãy mở bằng Safari hoặc Chrome nhé.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = pickSupportedRecordingMimeType();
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

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const actualMime =
          recorder.mimeType ||
          chunksRef.current[0]?.type ||
          preferredMime ||
          'audio/mp4';
        const blob = new Blob(chunksRef.current, { type: actualMime });

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }

        if (blob.size === 0) {
          setErrorMsg(
            isEn
              ? 'No audio was captured. Try speaking a bit longer and tap Stop again.'
              : 'Chưa thu được âm thanh. Bạn thử nói dài hơn 1 giây rồi bấm Dừng thu nhé.'
          );
          return;
        }

        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        lastBlobRef.current = blob;
        setAudioUrl(url);
        setRestoredFromHistory(false);
        playSuccessPop();
        onRecordingSaved?.();

        const durationSec = Math.max(1, secondsRef.current);
        // Always persist locally in IndexedDB so guests & signed-in learners can replay past days
        void saveLocalLessonRecording({
          lessonId,
          lessonTitle: lessonTitle || lessonId,
          mimeType: actualMime,
          blob,
          durationSec,
          savedAt: Date.now(),
        }).then(() => refreshJourneyList());

        uploadRecordingBlob(blob, durationSec);
      };

      mediaRecorderRef.current = recorder;
      try {
        recorder.start(250);
      } catch {
        recorder.start();
      }
      setIsRecording(true);
      setSeconds(0);
      secondsRef.current = 0;
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => {
          const next = s + 1;
          secondsRef.current = next;
          return next;
        });
      }, 1000);
    } catch {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setErrorMsg(
        isEn
          ? 'Microphone access was blocked. Allow microphone permission in your browser to practice recording.'
          : 'Chưa được cấp quyền micro. Hãy bật quyền micro trên trình duyệt hoặc dùng app ghi âm điện thoại.'
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.requestData?.();
      } catch {
        // ignore if not supported
      }
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const clearRecording = () => {
    uploadRunIdRef.current += 1;
    releaseAudioUrl();
    setSeconds(0);
    secondsRef.current = 0;
    setSyncState('idle');
    setAiFeedback(null);
    setGradeError(null);
    void deleteLocalLessonRecording(lessonId).then(() => refreshJourneyList());
  };

  const handleOpenPastRecording = async (targetLessonId: string) => {
    if (previewingLessonId === targetLessonId) {
      releasePreviewUrl();
      return;
    }
    playSoftTick();
    stopSpeaking();
    const rec = await getLocalLessonRecording(targetLessonId);
    if (!rec) return;
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(rec.blob);
    previewUrlRef.current = url;
    setPreviewAudioUrl(url);
    setPreviewingLessonId(targetLessonId);
  };

  const handleDeletePastRecording = async (targetLessonId: string) => {
    if (previewingLessonId === targetLessonId) releasePreviewUrl();
    if (targetLessonId === lessonId) releaseAudioUrl();
    await deleteLocalLessonRecording(targetLessonId);
    await refreshJourneyList();
  };

  const retryUpload = () => {
    if (lastBlobRef.current) {
      uploadRecordingBlob(lastBlobRef.current, Math.max(1, secondsRef.current));
    }
  };

  const handleAiGrade = async () => {
    const blob = lastBlobRef.current;
    if (!blob || isGrading) return;
    const activeLessonId = lessonId;
    setIsGrading(true);
    setGradeError(null);
    try {
      const result = await evaluateSpeakingAudio(blob, {
        promptEn,
        lessonTitle,
        cefrLevel,
        targetChunks,
        activityType: 'Final Daily Speaking Take',
        sampleHintEn,
      });
      if (lessonIdRef.current === activeLessonId) {
        const unclear = isUnclearSpeechResult(result);
        setUnclearAttempts((prev) => (unclear ? prev + 1 : 0));
        setAiFeedback(result);
      }
    } catch (err) {
      if (lessonIdRef.current !== activeLessonId) return;
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'AUDIO_TOO_LARGE') {
        setGradeError(
          isEn
            ? 'Recording is a bit long for AI review (keep under ~90s).'
            : 'Bản thu hơi dài để AI chấm (bạn thu dưới ~90 giây nhé).'
        );
      } else {
        const nextAttempts = unclearAttempts + 1;
        setUnclearAttempts(nextAttempts);
        if (nextAttempts >= 2) {
          setAiFeedback({
            heardNothing: false,
            audioUnclear: true,
            transcript: '',
            overallScore: 0,
            cefrEstimate: cefrLevel || 'A2',
            pronunciationScore: 0,
            fluencyScore: 0,
            grammarVocabScore: 0,
            strengthsVi: '',
            strengthsEn: '',
            corrections: [],
            upgradedSampleEn: sampleHintEn || '',
            nextTipVi: '',
            nextTipEn: '',
          });
        } else {
          setGradeError(
            isEn
              ? 'Voice check couldn’t catch that clearly right now — no penalty! Try once more.'
              : 'Hệ thống nhận giọng đang hơi chập chờn — không bị tính lỗi đâu! Bạn thử bấm lại 1 lần nữa nhé.'
          );
        }
      }
    } finally {
      if (lessonIdRef.current === activeLessonId) {
        setIsGrading(false);
      }
    }
  };

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const otherPastRecordings = pastRecordings.filter((r) => r.lessonId !== lessonId);

  return (
    <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
      <div className="space-y-1">
        <p className="text-base font-semibold text-slate-900 dark:text-white">{promptEn}</p>
        {languageMode !== 'en' && <p className="text-sm text-slate-600 dark:text-slate-300">{promptVi}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Mic className="w-4 h-4" />
            <span>
              {audioUrl
                ? isEn
                  ? 'Record Again'
                  : 'Thu lại bản mới'
                : isEn
                  ? 'Record Your Voice'
                  : 'Thu âm giọng của bạn'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Square className="w-4 h-4 fill-current" />
            <span className="font-mono tabular-nums">
              {isEn ? `Stop (${formatSec(seconds)})` : `Dừng thu (${formatSec(seconds)})`}
            </span>
          </button>
        )}

        {audioUrl && !isRecording && (
          <button
            type="button"
            onClick={clearRecording}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Delete' : 'Xóa'}</span>
          </button>
        )}

        {restoredFromHistory && !isRecording && syncState === 'idle' && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#047857] dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Saved on this device' : 'Bản thu đã lưu trên máy'}</span>
          </span>
        )}

        {syncState === 'uploading' && (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#10A37F]" />
            <span>
              {isEn
                ? 'Syncing recording…'
                : 'Đang đồng bộ bản thu…'}
            </span>
          </span>
        )}
        {syncState === 'saved' && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857] dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {isEn
                ? 'Saved to device & cloud ✓'
                : 'Đã lưu trên máy & tài khoản ✓'}
            </span>
          </span>
        )}
        {syncState === 'error' && (
          <span className="text-xs text-[#B45309] dark:text-amber-300">
            {isEn
              ? 'Saved on this device (cloud sync skipped — try under 60s)'
              : 'Đã lưu trên máy (chưa đồng bộ lên tài khoản — thử thu dưới 60 giây nhé)'}
          </span>
        )}
      </div>

      {syncState === 'timeout' && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400E] dark:text-amber-200 bg-[#FEF3C7]/70 dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-800 rounded-lg px-3.5 py-2.5">
          <div className="flex items-start gap-2">
            <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {isEn
                ? 'Cloud sync timed out — your recording is safely kept on this device.'
                : 'Mạng yếu nên chưa kịp đồng bộ lên mây — bản thu vẫn được lưu an toàn trên máy.'}
            </span>
          </div>
          {lastBlobRef.current && (
            <button
              type="button"
              onClick={retryUpload}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white dark:bg-slate-900 border border-[#F59E0B]/50 text-[#92400E] dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/40 rounded-md shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{isEn ? 'Retry' : 'Gửi lại'}</span>
            </button>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-[#B45309] dark:text-amber-200 bg-[#FEF3C7]/60 dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-800 rounded-md px-3 py-2">
          {errorMsg}
        </p>
      )}

      {audioUrl && !isRecording && (
        <div className="pt-1 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <audio
              key={audioUrl}
              controls
              playsInline
              preload="metadata"
              src={audioUrl}
              className="w-full sm:flex-1 h-10"
            />
            {lastBlobRef.current && (
              <button
                type="button"
                disabled={isGrading}
                onClick={handleAiGrade}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isGrading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>
                      {isEn ? 'AI listening & grading…' : 'AI đang nghe & chấm…'}
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      {aiFeedback
                        ? isEn
                          ? 'Re-grade with AI'
                          : 'Chấm lại bằng AI'
                        : isEn
                          ? 'AI Grade & Fix'
                          : 'Chấm điểm & AI sửa bài'}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          {gradeError && (
            <p className="text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 leading-relaxed">
              {gradeError}
            </p>
          )}

          {aiFeedback && (
            <SpeakingAiFeedbackCard
              feedback={aiFeedback}
              languageMode={languageMode}
              unclearAttemptCount={unclearAttempts}
              sampleHintEn={sampleHintEn}
              onRetrySpeak={startRecording}
            />
          )}
        </div>
      )}

      {/* Voice Journey: Replay Past Days' Recordings to Hear Your Progress */}
      {otherPastRecordings.length > 0 && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              playSoftTick();
              setShowJourney((v) => !v);
            }}
            aria-expanded={showJourney}
            className="w-full flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-[#00897B] shrink-0" />
              <span>
                {isEn
                  ? `Voice Journey · Replay ${otherPastRecordings.length} past ${otherPastRecordings.length === 1 ? 'take' : 'takes'}`
                  : `Hành trình giọng nói · Nghe lại ${otherPastRecordings.length} bài trước`}
              </span>
            </span>
            {showJourney ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showJourney && (
            <div className="animate-card-enter space-y-2">
              {otherPastRecordings.slice(0, 8).map((rec) => {
                const parsed = parseLessonId(rec.lessonId);
                const code = parsed
                  ? isEn
                    ? `W${parsed.weekNumber}·D${parsed.dayNumber}`
                    : `T${parsed.weekNumber}·N${parsed.dayNumber}`
                  : rec.lessonId;
                const isOpen = previewingLessonId === rec.lessonId;
                return (
                  <div
                    key={rec.lessonId}
                    className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-2.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => void handleOpenPastRecording(rec.lessonId)}
                        className="flex-1 min-w-0 flex items-center gap-2 text-left group"
                      >
                        <span className="w-7 h-7 rounded-lg bg-[#F0FDFA] dark:bg-emerald-950/60 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate group-hover:text-[#00897B]">
                            <span className="font-mono text-[#00897B] dark:text-emerald-400 mr-1.5">
                              {code}
                            </span>
                            {rec.lessonTitle}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {formatSec(rec.durationSec)} · {formatShortDate(rec.savedAt, isEn)}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeletePastRecording(rec.lessonId)}
                        aria-label={isEn ? 'Delete saved take' : 'Xóa bản thu cũ'}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {isOpen && previewAudioUrl && (
                      <audio
                        key={previewAudioUrl}
                        controls
                        autoPlay
                        playsInline
                        src={previewAudioUrl}
                        className="w-full h-9"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
