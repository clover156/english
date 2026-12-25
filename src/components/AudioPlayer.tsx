import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  Volume2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Loader2,
  Download,
  AlertCircle,
  Lock,
  CheckCircle2,
  Headphones,
  Repeat,
  SkipForward,
  Plus,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import { AudioBlock, LanguageMode, LessonDay } from '../types/curriculum';
import { formatSpeakerLabel } from '../utils/speakerLabel';
import {
  NATURAL_VOICES,
  NaturalVoiceId,
  fetchDialogueAudioUrl,
  getPartnerVoice,
  getSelectedVoice,
  prefetchSpeech,
  setSelectedVoice,
  speakText,
  stopSpeaking,
} from '../utils/speech';
import { playMiniFanfare, playSuccessPop } from '../utils/feedbackFx';
import { InteractiveText } from './InteractiveText';

interface AudioPlayerProps {
  lesson: LessonDay;
  languageMode: LanguageMode;
  defaultSpeed?: number;
  requiredListens?: number;
  onContinueNext?: () => void;
}

type PlaybackMode = 'flow' | 'shadow';

function isUpperLevel(level: LessonDay['level']): boolean {
  return (
    level === 'Level B1→B2' ||
    level === 'Level B2→C1' ||
    level === 'Level C1→C2'
  );
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  lesson,
  languageMode,
  defaultSpeed,
  requiredListens,
  onContinueNext,
}) => {
  const upperLevel = isUpperLevel(lesson.level);
  const initialSpeed = defaultSpeed ?? (lesson.audioSpeed <= 0.88 ? 0.85 : 1.0);

  const [speed, setSpeed] = useState<number>(initialSpeed);
  const [voice, setVoice] = useState<NaturalVoiceId>(() => getSelectedVoice());
  // Upper levels default to continuous Natural Flow (podcast/conversation style);
  // A0-B1 default to Shadowing with pauses so learners repeat line-by-line.
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>(() =>
    upperLevel ? 'flow' : 'shadow'
  );

  // Guided live AI voice sequence state
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);
  const [isLoadingLine, setIsLoadingLine] = useState(false);
  const [activeBlockIdx, setActiveBlockIdx] = useState<number | null>(null);
  const [pauseRemaining, setPauseRemaining] = useState<number>(0);
  const [pauseTotal, setPauseTotal] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Full seamless audio track (works for both 1-speaker and 2-speaker lessons)
  const hasTwoSpeakers = lesson.audioScript.some((b) => b.speaker === 'B');
  const [dialogueUrl, setDialogueUrl] = useState<string | null>(null);
  const [loadingDialogue, setLoadingDialogue] = useState(false);

  // Transcript drawer & ear-first unlocking
  const REQUIRED_LISTENS = requiredListens ?? 2;
  const [showTranscript, setShowTranscript] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [completedListens, setCompletedListens] = useState(0);
  const [pauseScale, setPauseScale] = useState<number>(1.0); // 1.0 = Generous, 1.4 = Extra wide

  const cancelRef = useRef<boolean>(false);
  const timerRef = useRef<number | null>(null);
  const modeRef = useRef<PlaybackMode>(playbackMode);
  modeRef.current = playbackMode;
  const pauseScaleRef = useRef<number>(pauseScale);
  pauseScaleRef.current = pauseScale;
  const remainingRef = useRef<number>(0);
  const advanceStepRef = useRef<(() => void) | null>(null);
  const replayCurrentRef = useRef<(() => void) | null>(null);

  const approxSec = useMemo(() => {
    const words = lesson.audioScript.reduce(
      (sum, b) => sum + b.text.split(/\s+/).filter(Boolean).length,
      0
    );
    return Math.max(12, Math.round((words / 2.55) / (speed || 1)));
  }, [lesson.audioScript, speed]);

  useEffect(() => {
    cancelSequence();
    setSpeed(defaultSpeed ?? (lesson.audioSpeed <= 0.88 ? 0.85 : 1.0));
    setPlaybackMode(isUpperLevel(lesson.level) ? 'flow' : 'shadow');
    setDialogueUrl(null);
    setErrorMsg(null);
    setShowTranscript(false);
    setCompletedListens(0);
    return () => {
      cancelSequence();
    };
  }, [lesson.id, defaultSpeed]);

  // Warm up the first 2 lines in the background so tapping Play starts instantly.
  useEffect(() => {
    const pace: 'slow' | 'natural' = speed <= 0.88 ? 'slow' : 'natural';
    lesson.audioScript.slice(0, 2).forEach((block) => {
      prefetchSpeech(block.text, {
        speaker: block.speaker,
        voiceName: voice,
        pace,
      });
    });
  }, [lesson.id, voice, speed]);

  const handleVoiceChange = (nextVoice: NaturalVoiceId) => {
    cancelSequence();
    setVoice(nextVoice);
    setSelectedVoice(nextVoice);
    setDialogueUrl(null);
    setErrorMsg(null);
  };

  const clearActiveTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const cancelSequence = () => {
    cancelRef.current = true;
    stopSpeaking();
    clearActiveTimer();
    advanceStepRef.current = null;
    replayCurrentRef.current = null;
    remainingRef.current = 0;
    setIsPlayingSequence(false);
    setIsLoadingLine(false);
    setActiveBlockIdx(null);
    setPauseRemaining(0);
    setPauseTotal(0);
  };

  const computeShadowPauseSec = (block: AudioBlock, playbackSpeed: number): number => {
    const wordCount = block.text.trim().split(/\s+/).filter(Boolean).length;
    // Learners need ~1.5x native speaking duration + 2.4s breath/reaction buffer
    const estimatedSpeakSec = wordCount / (2.05 * (playbackSpeed || 1));
    const naturalBase = Math.max(
      5.5,
      Math.min(20, Math.round((estimatedSpeakSec * 1.5 + 2.4) * 2) / 2)
    );
    const rawPause = Math.max(block.pauseAfterSec || 0, naturalBase);
    return Math.min(26, Math.round(rawPause * pauseScaleRef.current * 2) / 2);
  };

  const handleExtendPause = () => {
    if (remainingRef.current <= 0) return;
    remainingRef.current = +(remainingRef.current + 3).toFixed(1);
    setPauseRemaining(remainingRef.current);
    setPauseTotal((prev) => Math.max(prev + 3, remainingRef.current));
  };

  const handleSkipPause = () => {
    if (!advanceStepRef.current) return;
    clearActiveTimer();
    remainingRef.current = 0;
    setPauseRemaining(0);
    setPauseTotal(0);
    const next = advanceStepRef.current;
    advanceStepRef.current = null;
    next();
  };

  const handleReplayCurrentLine = () => {
    if (!replayCurrentRef.current) return;
    clearActiveTimer();
    stopSpeaking();
    remainingRef.current = 0;
    setPauseRemaining(0);
    setPauseTotal(0);
    replayCurrentRef.current();
  };

  const playBlockSequence = (startIndex = 0, modeOverride?: PlaybackMode) => {
    cancelSequence();
    setErrorMsg(null);
    cancelRef.current = false;
    setIsPlayingSequence(true);

    const activeMode = modeOverride ?? modeRef.current;
    const pace: 'slow' | 'natural' = speed <= 0.88 ? 'slow' : 'natural';
    const startedFromBeginning = startIndex === 0;

    const runStep = (idx: number) => {
      if (cancelRef.current || idx >= lesson.audioScript.length) {
        const finishedFullPass = !cancelRef.current && startedFromBeginning && idx >= lesson.audioScript.length;
        clearActiveTimer();
        advanceStepRef.current = null;
        replayCurrentRef.current = null;
        remainingRef.current = 0;
        setIsPlayingSequence(false);
        setIsLoadingLine(false);
        setActiveBlockIdx(null);
        setPauseRemaining(0);
        setPauseTotal(0);
        if (finishedFullPass) {
          setCompletedListens((c) => {
            const nextCount = c + 1;
            if (nextCount === REQUIRED_LISTENS) {
              playMiniFanfare();
            } else {
              playSuccessPop();
            }
            return nextCount;
          });
        }
        return;
      }

      const block = lesson.audioScript[idx];
      const nextBlock = lesson.audioScript[idx + 1];
      setActiveBlockIdx(idx);
      setPauseRemaining(0);
      setPauseTotal(0);
      remainingRef.current = 0;
      advanceStepRef.current = null;
      replayCurrentRef.current = () => {
        if (!cancelRef.current) runStep(idx);
      };

      // Prefetch the next 2 lines right away so natural flow transitions are gapless
      if (nextBlock) {
        prefetchSpeech(nextBlock.text, {
          speaker: nextBlock.speaker,
          voiceName: voice,
          pace,
        });
      }
      const lookahead = lesson.audioScript[idx + 2];
      if (lookahead) {
        prefetchSpeech(lookahead.text, {
          speaker: lookahead.speaker,
          voiceName: voice,
          pace,
        });
      }

      speakText(block.text, {
        rate: speed,
        speaker: block.speaker,
        voiceName: voice,
        onLoading: () => {
          if (!cancelRef.current) setIsLoadingLine(true);
        },
        onStart: () => {
          if (!cancelRef.current) setIsLoadingLine(false);
        },
        onEnd: () => {
          if (cancelRef.current) return;
          setIsLoadingLine(false);

          const isLast = idx >= lesson.audioScript.length - 1;

          // Natural Flow mode: tight conversational beat (~0.35s) between turns
          if (activeMode === 'flow') {
            if (isLast) {
              runStep(idx + 1);
              return;
            }
            timerRef.current = window.setTimeout(() => {
              timerRef.current = null;
              if (!cancelRef.current) runStep(idx + 1);
            }, 350);
            return;
          }

          // Shadowing mode: generous sentence-length pause (including on the last line so learner can repeat it too!)
          const pauseSec = computeShadowPauseSec(block, speed);
          setPauseTotal(pauseSec);
          remainingRef.current = pauseSec;
          setPauseRemaining(pauseSec);
          advanceStepRef.current = () => {
            if (!cancelRef.current) runStep(idx + 1);
          };

          timerRef.current = window.setInterval(() => {
            if (cancelRef.current) {
              clearActiveTimer();
              return;
            }
            remainingRef.current = Math.max(0, +(remainingRef.current - 0.1).toFixed(1));
            setPauseRemaining(remainingRef.current);
            if (remainingRef.current <= 0) {
              clearActiveTimer();
              advanceStepRef.current = null;
              runStep(idx + 1);
            }
          }, 100);
        },
        onError: (msg) => {
          setIsPlayingSequence(false);
          setIsLoadingLine(false);
          setActiveBlockIdx(null);
          setErrorMsg(msg);
        },
      });
    };

    runStep(startIndex);
  };

  const playSingleBlock = (block: AudioBlock, idx: number) => {
    cancelSequence();
    setErrorMsg(null);
    setActiveBlockIdx(idx);
    speakText(block.text, {
      rate: speed,
      speaker: block.speaker,
      voiceName: voice,
      onLoading: () => setIsLoadingLine(true),
      onStart: () => setIsLoadingLine(false),
      onEnd: () => {
        setIsLoadingLine(false);
        setActiveBlockIdx(null);
      },
      onError: (msg) => {
        setIsLoadingLine(false);
        setActiveBlockIdx(null);
        setErrorMsg(msg);
      },
    });
  };

  const handleGenerateFullAudio = async () => {
    cancelSequence();
    setErrorMsg(null);
    setLoadingDialogue(true);
    try {
      const url = await fetchDialogueAudioUrl({
        lines: lesson.audioScript.map((b) => ({ speaker: b.speaker, text: b.text })),
        voiceA: voice,
        voiceB: getPartnerVoice(voice),
      });
      setDialogueUrl(url);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to generate full continuous audio.'
      );
    } finally {
      setLoadingDialogue(false);
    }
  };

  const currentBlock = activeBlockIdx !== null ? lesson.audioScript[activeBlockIdx] : null;
  const partnerVoice = getPartnerVoice(voice);
  const isTranscriptUnlocked = completedListens >= REQUIRED_LISTENS;
  const listensRemaining = Math.max(0, REQUIRED_LISTENS - completedListens);
  const formattedDuration =
    approxSec >= 60
      ? `~${Math.floor(approxSec / 60)}m${approxSec % 60 > 5 ? ` ${approxSec % 60}s` : ''}`
      : `~${approxSec}s`;

  const speedOptions = [
    { val: 0.85, label: languageMode === 'en' ? '0.85x Slow' : '0.85x Chậm rõ' },
    { val: 1.0, label: languageMode === 'en' ? '1.0x Natural' : '1.0x Tự nhiên' },
    { val: 1.15, label: languageMode === 'en' ? '1.15x Fast' : '1.15x Bản xứ' },
  ];

  const speedShortLabel = `${speed.toFixed(2).replace(/\.00$/, '.0').replace(/0$/, '')}x`;

  return (
    <section
      aria-label="Live Natural Audio Studio"
      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      {/* Hero Row: ONE unmistakable Play CTA + concise Mode toggle & Settings disclosure */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {!isPlayingSequence ? (
            <button
              type="button"
              onClick={() => playBlockSequence(0)}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm sm:text-[15px] font-semibold text-white bg-[#00897B] hover:bg-[#00796B] active:scale-[0.99] rounded-xl transition-all whitespace-nowrap shrink-0 shadow-xs min-h-[44px]"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>
                {playbackMode === 'flow'
                  ? languageMode === 'en'
                    ? 'Play Audio'
                    : 'Nghe bài hôm nay'
                  : languageMode === 'en'
                    ? 'Start Listen & Repeat'
                    : 'Bắt đầu nghe & nói theo'}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelSequence}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-[15px] font-semibold text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <Square className="w-4 h-4 fill-current shrink-0" />
                <span>{languageMode === 'en' ? 'Stop' : 'Dừng lại'}</span>
              </button>
              <button
                type="button"
                onClick={() => playBlockSequence(0)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{languageMode === 'en' ? 'Restart' : 'Từ đầu'}</span>
              </button>
            </div>
          )}

          {/* Clean unboxed metadata right next to Play */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
              {lesson.audioScript.length} {languageMode === 'en' ? 'turns' : 'lượt'} · {formattedDuration}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium tabular-nums">
              {isTranscriptUnlocked ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00897B] dark:text-emerald-400 shrink-0" />
                  <span className="text-[#00897B] dark:text-emerald-400 font-semibold">
                    {languageMode === 'en' ? 'Script unlocked' : 'Đã mở lời thoại'}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {languageMode === 'en'
                      ? `${completedListens}/${REQUIRED_LISTENS} listens`
                      : `Nghe ${completedListens}/${REQUIRED_LISTENS} lượt mở chữ`}
                  </span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Right: Only 2 quiet controls (Mode switch + Collapsible Options) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={languageMode === 'en' ? 'Playback mode' : 'Chế độ nghe'}
            className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl"
          >
            <button
              type="button"
              onClick={() => {
                setPlaybackMode('flow');
                if (isPlayingSequence) playBlockSequence(0, 'flow');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                playbackMode === 'flow'
                  ? 'bg-white dark:bg-slate-950 text-[#00897B] dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>{languageMode === 'en' ? 'Flow' : 'Nghe liền'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaybackMode('shadow');
                if (isPlayingSequence) playBlockSequence(0, 'shadow');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                playbackMode === 'shadow'
                  ? 'bg-white dark:bg-slate-950 text-[#00897B] dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>{languageMode === 'en' ? 'Shadow' : 'Nghe & Nhại'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            aria-expanded={showSettings}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
              showSettings
                ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{languageMode === 'en' ? 'Options' : 'Tùy chỉnh'}</span>
            <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
              {speedShortLabel}
            </span>
          </button>
        </div>
      </div>

      {/* Progressive Disclosure: Voice, Speed, Shadow Pause & Full MP3 */}
      {showSettings && (
        <div className="bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-medium whitespace-nowrap">
                {languageMode === 'en' ? 'Voice' : 'Giọng đọc'}
              </span>
              <select
                aria-label="Select natural voice"
                value={voice}
                onChange={(e) => handleVoiceChange(e.target.value as NaturalVoiceId)}
                className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
              >
                {NATURAL_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {languageMode === 'en' ? v.labelEn : v.labelVi}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {languageMode === 'en' ? 'Speed' : 'Tốc độ'}
              </span>
              <div className="flex items-center gap-1 p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                {speedOptions.map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setSpeed(opt.val)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      Math.abs(speed - opt.val) < 0.06
                        ? 'bg-[#00897B] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
            {playbackMode === 'shadow' ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {languageMode === 'en' ? 'Repeat pause' : 'Nhịp nghỉ nhại'}
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                  {[
                    { scale: 1.0, label: languageMode === 'en' ? 'Normal' : 'Vừa đủ' },
                    { scale: 1.4, label: languageMode === 'en' ? 'Extra +40%' : 'Rộng hơn (+40%)' },
                  ].map((opt) => (
                    <button
                      key={opt.scale}
                      type="button"
                      onClick={() => setPauseScale(opt.scale)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        Math.abs(pauseScale - opt.scale) < 0.05
                          ? 'bg-[#00897B] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {hasTwoSpeakers ? `${voice} & ${partnerVoice}` : voice}
              </span>
            )}

            <button
              type="button"
              onClick={handleGenerateFullAudio}
              disabled={loadingDialogue}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {loadingDialogue ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00897B]" />
              ) : (
                <Download className="w-3.5 h-3.5 text-[#00897B]" />
              )}
              <span>
                {loadingDialogue
                  ? languageMode === 'en'
                    ? 'Preparing MP3…'
                    : 'Đang tạo file MP3…'
                  : languageMode === 'en'
                    ? 'Generate Full MP3'
                    : 'Tạo file MP3 trọn bài'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Seamless Full Track Audio Bar (only shown once generated) */}
      {dialogueUrl && (
        <div className="bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-medium text-slate-900 dark:text-white">
              {hasTwoSpeakers
                ? languageMode === 'en'
                  ? `Full Conversation (${voice} & ${partnerVoice})`
                  : `Trọn đoạn hội thoại (${voice} & ${partnerVoice})`
                : languageMode === 'en'
                  ? `Full Audio Track (${voice})`
                  : `Trọn bài nghe liền mạch (${voice})`}
            </span>
            <a
              href={dialogueUrl}
              download={`Escapeless-W${lesson.weekNumber}-D${lesson.dayNumber}-Audio.mp3`}
              className="inline-flex items-center gap-1 text-[#00897B] dark:text-emerald-400 hover:underline font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{languageMode === 'en' ? 'Save MP3' : 'Lưu file nghe'}</span>
            </a>
          </div>
          <audio
            key={dialogueUrl}
            controls
            playsInline
            preload="metadata"
            src={dialogueUrl}
            onEnded={() => setCompletedListens((c) => c + 1)}
            className="w-full h-10"
          />
        </div>
      )}

      {/* Error Display */}
      {errorMsg && (
        <div className="flex items-start gap-2 text-xs text-[#991B1B] dark:text-rose-300 bg-[#FEF2F2] dark:bg-rose-950/50 border border-[#FECACA] dark:border-rose-800 rounded-xl px-3.5 py-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Active line & generous shadowing pause countdown (only shown while playing) */}
      {currentBlock ? (
        <div className="bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span>
                  {languageMode === 'en' ? 'Turn' : 'Lượt'}{' '}
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {currentBlock.index}/{lesson.audioScript.length}
                  </strong>
                  {currentBlock.speakerLabel
                    ? ` · ${formatSpeakerLabel(currentBlock.speakerLabel, languageMode, currentBlock.speaker)}`
                    : ''}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {languageMode === 'en'
                    ? `Completed ${Math.min(completedListens, REQUIRED_LISTENS)}/${REQUIRED_LISTENS}`
                    : `Đã nghe ${Math.min(completedListens, REQUIRED_LISTENS)}/${REQUIRED_LISTENS} lượt`}
                </span>
              </div>
              {isLoadingLine ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#00897B] dark:text-emerald-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {languageMode === 'en' ? 'Getting ready…' : 'Đang chuẩn bị giọng đọc…'}
                </span>
              ) : pauseRemaining > 0 ? (
                <span className="font-semibold text-[#00897B] dark:text-emerald-400 font-mono tabular-nums">
                  {languageMode === 'en'
                    ? `Your turn — repeat aloud (${pauseRemaining.toFixed(1)}s)`
                    : `Đến lượt bạn nói theo nhé (${pauseRemaining.toFixed(1)}s)`}
                </span>
              ) : (
                <span className="font-medium text-[#00796B] dark:text-emerald-400">
                  {languageMode === 'en' ? 'Listening naturally…' : 'Đang phát tự nhiên…'}
                </span>
              )}
            </div>

            {isTranscriptUnlocked ? (
              <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
                <InteractiveText text={currentBlock.text} />
              </p>
            ) : (
              <div className="bg-[#FAFAFB] dark:bg-slate-800/70 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3">
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                  {languageMode === 'en'
                    ? `Ear-first mode: finish ${listensRemaining} more full ${listensRemaining === 1 ? 'listen' : 'listens'} (${completedListens}/${REQUIRED_LISTENS}) to unlock text.`
                    : `Đang luyện tai: nghe thêm ${listensRemaining} lượt nữa (${completedListens}/${REQUIRED_LISTENS}) để mở lời thoại.`}
                </p>
              </div>
            )}

            {pauseTotal > 0 && (
              <div className="space-y-2.5">
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00897B] transition-all duration-100"
                    style={{ width: `${Math.max(0, (pauseRemaining / pauseTotal) * 100)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleReplayCurrentLine}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{languageMode === 'en' ? 'Replay line' : 'Nghe lại câu này'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExtendPause}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#00796B] dark:text-emerald-300 bg-[#F0FDFA] dark:bg-emerald-950/60 border border-[#99F6E4] dark:border-emerald-800 hover:bg-[#CCFBF1] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{languageMode === 'en' ? '+3s more' : '+3 giây'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSkipPause}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <span>{languageMode === 'en' ? 'Next line' : 'Qua câu tiếp'}</span>
                      <SkipForward className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            )}
        </div>
      ) : null}

      {/* Collapsible Interactive Transcript */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-3.5">
        <button
          type="button"
          onClick={() => setShowTranscript((v) => !v)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
        >
          {showTranscript ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>
            {isTranscriptUnlocked
              ? languageMode === 'en'
                ? `Lesson Script (${lesson.audioScript.length} turns · tap any line)`
                : `Lời bài nghe (${lesson.audioScript.length} lượt · bấm từng câu để nghe)`
              : languageMode === 'en'
                ? `Line-by-Line Replay (${lesson.audioScript.length} turns)`
                : `Nghe lại từng câu (${lesson.audioScript.length} lượt)`}
          </span>
        </button>

        {showTranscript && (
          <div className="mt-4 space-y-3">
            {!isTranscriptUnlocked && (
              <div className="flex items-center gap-2 bg-[#FAFAFB] dark:bg-slate-800/70 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300">
                <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {languageMode === 'en'
                    ? `Unlocks after ${REQUIRED_LISTENS} listens (${completedListens}/${REQUIRED_LISTENS}).`
                    : `Mở chữ sau ${REQUIRED_LISTENS} lượt nghe (${completedListens}/${REQUIRED_LISTENS}).`}
                </span>
              </div>
            )}

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-medium w-10">#</th>
                    {hasTwoSpeakers && (
                      <th className="py-2.5 px-3 font-medium w-28">
                        {languageMode === 'en' ? 'Speaker' : 'Vai nói'}
                      </th>
                    )}
                    <th className="py-2.5 px-3 font-medium">
                      {languageMode === 'en' ? 'Spoken Line' : 'Nội dung'}
                    </th>
                    <th className="py-2.5 px-3 font-medium w-20 text-right">
                      {languageMode === 'en' ? 'Listen' : 'Nghe'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {lesson.audioScript.map((block, idx) => {
                    const isActive = activeBlockIdx === idx;
                    return (
                      <tr
                        key={block.index}
                        className={
                          isActive
                            ? 'bg-[#F0FDFA] dark:bg-emerald-950/40'
                            : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/50'
                        }
                      >
                        <td className="py-2.5 px-3 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                          {block.index}
                        </td>
                        {hasTwoSpeakers && (
                          <td className="py-2.5 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {formatSpeakerLabel(block.speakerLabel, languageMode, block.speaker)}
                          </td>
                        )}
                        <td className="py-2.5 px-3 leading-relaxed">
                          {isTranscriptUnlocked ? (
                            <span className="text-slate-900 dark:text-slate-100 font-medium">
                              <InteractiveText text={block.text} />
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 italic">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>
                                {languageMode === 'en'
                                  ? `Hidden until ${REQUIRED_LISTENS} listens (${completedListens}/${REQUIRED_LISTENS})`
                                  : `Ẩn chữ · mở sau ${REQUIRED_LISTENS} lượt (${completedListens}/${REQUIRED_LISTENS})`}
                              </span>
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => playSingleBlock(block, idx)}
                            aria-label={`Play line ${block.index}`}
                            className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          >
                            {isActive && isLoadingLine ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00897B]" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Smooth 1-tap handoff to Section 03 after completing a listen pass */}
      {completedListens > 0 && !isPlayingSequence && onContinueNext && (
        <div className="animate-pop-in flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] dark:border-emerald-800/80 bg-[#F0FDF9] dark:bg-emerald-950/35 px-4 py-3">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#047857] dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {isTranscriptUnlocked
                ? languageMode === 'en'
                  ? `Awesome ear! ${completedListens} listens done ✨`
                  : `Nghe quá mượt! Đã xong ${completedListens} lượt ✨`
                : languageMode === 'en'
                  ? `Listen ${completedListens}/${REQUIRED_LISTENS} complete!`
                  : `Đã nghe xong lượt ${completedListens}/${REQUIRED_LISTENS}!`}
            </span>
          </div>
          <button
            type="button"
            onClick={onContinueNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-2xs"
          >
            <span>{languageMode === 'en' ? 'Next: Patterns' : 'Sang Mẫu câu'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
};
