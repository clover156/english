import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Square,
  Volume2,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  SkipForward,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { LanguageMode, RolePlayLine } from '../types/curriculum';
import { formatSpeakerLabel } from '../utils/speakerLabel';
import {
  fetchDialogueAudioUrl,
  getPartnerVoice,
  getSelectedVoice,
  prefetchSpeech,
  speakText,
  stopSpeaking,
} from '../utils/speech';
import { InteractiveText } from './InteractiveText';
import { ConfettiBurst } from './ConfettiBurst';
import { playMiniFanfare, playSoftTick } from '../utils/feedbackFx';

interface RolePlayLabProps {
  scenario: { vi: string; en: string };
  topicTitle?: { vi: string; en: string };
  partnerName: string;
  learnerRole: string;
  lines: RolePlayLine[];
  languageMode: LanguageMode;
  lessonId: string;
  initialShowHints?: boolean;
  audioRate?: number;
}

export const RolePlayLab: React.FC<RolePlayLabProps> = ({
  scenario,
  topicTitle,
  partnerName,
  lines,
  languageMode,
  lessonId,
  initialShowHints = true,
  audioRate = 0.96,
}) => {
  const [mode, setMode] = useState<'listen' | 'roleplay'>('roleplay');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [userTimeLeft, setUserTimeLeft] = useState<number>(0);
  const [userTimeTotal, setUserTimeTotal] = useState<number>(0);
  const [showScriptHints, setShowScriptHints] = useState(initialShowHints);
  const [fullModelUrl, setFullModelUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rolePlayFinished, setRolePlayFinished] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const cancelRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const advanceNextRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setFullModelUrl(null);
    setErrorMsg(null);
    setRolePlayFinished(false);
    setShowScriptHints(initialShowHints);
    return () => {
      stopSession();
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
    };
  }, [lessonId, initialShowHints]);

  const stopSession = () => {
    cancelRef.current = true;
    advanceNextRef.current = null;
    stopSpeaking();
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setIsLoadingAudio(false);
    setActiveIdx(null);
    setUserTimeLeft(0);
    setUserTimeTotal(0);
  };

  const handleFinishUserTurn = () => {
    if (!advanceNextRef.current) return;
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setUserTimeLeft(0);
    const next = advanceNextRef.current;
    advanceNextRef.current = null;
    next();
  };

  const playFullNaturalDialogue = async () => {
    stopSession();
    setErrorMsg(null);
    setIsLoadingAudio(true);
    try {
      const voiceA = getSelectedVoice();
      const voiceB = getPartnerVoice(voiceA);
      const url = await fetchDialogueAudioUrl({
        lines: lines.map((l) => ({ speaker: l.speaker, text: l.textEn })),
        voiceA,
        voiceB,
      });
      setFullModelUrl(url);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to generate 2-voice dialogue.'
      );
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const startRolePlay = () => {
    stopSession();
    setMode('roleplay');
    setErrorMsg(null);
    setRolePlayFinished(false);
    cancelRef.current = false;
    setIsPlaying(true);

    const runLine = (idx: number) => {
      if (cancelRef.current || idx >= lines.length) {
        const finishedNaturally = !cancelRef.current && idx >= lines.length && lines.length > 0;
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setActiveIdx(null);
        setUserTimeLeft(0);
        setUserTimeTotal(0);
        if (finishedNaturally) {
          setRolePlayFinished(true);
          playMiniFanfare();
          setShowConfetti(true);
          if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
          confettiTimerRef.current = window.setTimeout(() => setShowConfetti(false), 2300);
        }
        return;
      }

      const line = lines[idx];
      setActiveIdx(idx);

      // Prefetch Sarah's next upcoming line while the learner is speaking Role B
      if (line.speaker === 'B') {
        const nextPartnerLine = lines[idx + 1];
        if (nextPartnerLine && nextPartnerLine.speaker === 'A') {
          prefetchSpeech(nextPartnerLine.textEn, { speaker: 'A', pace: 'natural' });
        }

        const waitSec = line.pauseForUserSec ?? 6;
        setUserTimeTotal(waitSec);
        let remaining = waitSec;
        setUserTimeLeft(remaining);
        advanceNextRef.current = () => {
          if (!cancelRef.current) runLine(idx + 1);
        };

        timerRef.current = window.setInterval(() => {
          if (cancelRef.current) {
            if (timerRef.current) window.clearInterval(timerRef.current);
            return;
          }
          remaining = Math.max(0, +(remaining - 0.1).toFixed(1));
          setUserTimeLeft(remaining);
          if (remaining <= 0) {
            if (timerRef.current) {
              window.clearInterval(timerRef.current);
              timerRef.current = null;
            }
            advanceNextRef.current = null;
            runLine(idx + 1);
          }
        }, 100);
        return;
      }

      // Speak Sarah's line with natural AI voice
      setUserTimeLeft(0);
      setUserTimeTotal(0);
      speakText(line.textEn, {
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
          window.setTimeout(() => {
            if (!cancelRef.current) runLine(idx + 1);
          }, 450);
        },
        onError: (msg) => {
          setIsPlaying(false);
          setIsLoadingAudio(false);
          setActiveIdx(null);
          setErrorMsg(msg);
        },
      });
    };

    runLine(0);
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      <ConfettiBurst active={showConfetti} durationMs={2200} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {topicTitle
              ? languageMode === 'en'
                ? `Role-Play: ${topicTitle.en}`
                : `Đóng vai: ${topicTitle.vi}`
              : languageMode === 'en'
                ? `Role-Play with ${formatSpeakerLabel(partnerName, languageMode, 'A')}`
                : `Đóng vai cùng ${partnerName}`}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {languageMode === 'en' ? scenario.en : scenario.vi}
          </p>
        </div>

        {/* Mode Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => {
              stopSession();
              setMode('listen');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              mode === 'listen'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {languageMode === 'en' ? '2-Voice Model' : 'Nghe mẫu'}
          </button>
          <button
            type="button"
            onClick={() => {
              stopSession();
              setMode('roleplay');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              mode === 'roleplay'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {languageMode === 'en' ? 'Play Role B' : 'Đóng vai B'}
          </button>
        </div>
      </div>

      {/* Clean Unified Action Bar (No nested box-in-a-box) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {mode === 'listen' ? (
            <button
              type="button"
              onClick={playFullNaturalDialogue}
              disabled={isLoadingAudio}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              {isLoadingAudio ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>
                {isLoadingAudio
                  ? languageMode === 'en'
                    ? 'Opening conversation…'
                    : 'Đang mở đoạn hội thoại…'
                  : languageMode === 'en'
                    ? 'Listen to Model Dialogue'
                    : 'Nghe đoạn hội thoại mẫu'}
              </span>
            </button>
          ) : !isPlaying ? (
            <button
              type="button"
              onClick={startRolePlay}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {languageMode === 'en'
                  ? 'Start Role-Play (Role B)'
                  : 'Bắt đầu đóng vai (Vai B)'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopSession}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>{languageMode === 'en' ? 'Stop' : 'Dừng lại'}</span>
            </button>
          )}

          {mode === 'roleplay' && (
            <button
              type="button"
              onClick={() => setShowScriptHints((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {showScriptHints ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>
                {showScriptHints
                  ? languageMode === 'en'
                    ? 'Hide My Lines'
                    : 'Ẩn lời của mình'
                  : languageMode === 'en'
                    ? 'Show Hints'
                    : 'Hiện gợi ý'}
              </span>
            </button>
          )}
        </div>

        {isPlaying && activeIdx !== null && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            {isLoadingAudio && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00897B]" />}
            {isLoadingAudio
              ? languageMode === 'en'
                ? 'Loading…'
                : 'Đang mở…'
              : userTimeLeft > 0
                ? languageMode === 'en'
                  ? `Your turn · ${userTimeLeft.toFixed(1)}s`
                  : `Lượt bạn nói · ${userTimeLeft.toFixed(1)}s`
                : `${formatSpeakerLabel(lines[activeIdx].roleName, languageMode, lines[activeIdx].speaker)} ${languageMode === 'en' ? 'speaking…' : 'đang nói…'}`}
          </span>
        )}
      </div>

      {(fullModelUrl || errorMsg || (rolePlayFinished && !isPlaying)) && (
        <div className="space-y-3">

        {mode === 'listen' && fullModelUrl && (
          <audio
            key={fullModelUrl}
            controls
            playsInline
            preload="metadata"
            src={fullModelUrl}
            className="w-full h-10"
          />
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 text-xs text-[#991B1B] dark:text-rose-300 bg-[#FEF2F2] dark:bg-rose-950/50 border border-[#FECACA] dark:border-rose-800 rounded-lg px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {rolePlayFinished && !isPlaying && (
          <div className="animate-pop-in flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] dark:border-emerald-800 bg-[#F0FDF9] dark:bg-emerald-950/40 px-4 py-3">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#047857] dark:text-emerald-300">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {languageMode === 'en'
                  ? 'Smooth role-play! Try once more with lines hidden?'
                  : 'Đóng vai quá mượt! Thử ẩn lời thoại luyện lại 1 vòng nhé?'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playSoftTick();
                  setShowScriptHints(false);
                  startRolePlay();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-lg whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{languageMode === 'en' ? 'No-Hints Round' : 'Thử không gợi ý'}</span>
              </button>
            </div>
          </div>
        )}
        </div>
      )}

      {/* Dialogue Script Cards */}
      <div className="space-y-3">
        {lines.map((line, idx) => {
          const isActive = activeIdx === idx;
          const isUserTurn = mode === 'roleplay' && line.speaker === 'B';
          const hideAnswer = isUserTurn && !showScriptHints;

          return (
            <div
              key={line.id}
              className={`rounded-xl border p-4 transition-colors ${
                isActive
                  ? isUserTurn
                    ? 'bg-[#EFF6FF] dark:bg-blue-950/40 border-[#93C5FD] dark:border-blue-700'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                  : line.speaker === 'B'
                    ? 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 ml-0 md:ml-8'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 mr-0 md:mr-8'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {formatSpeakerLabel(line.roleName, languageMode, line.speaker)}
                    </span>
                    {isActive && isUserTurn && userTimeLeft > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
                          {languageMode === 'en'
                            ? `Speak now (${userTimeLeft.toFixed(1)}s)`
                            : `Nói ngay (${userTimeLeft.toFixed(1)}s)`}
                        </span>
                      </>
                    )}
                  </div>

                  {hideAnswer ? (
                    <p className="text-sm italic text-slate-500 dark:text-slate-400">
                      {languageMode === 'en'
                        ? `Reply aloud (${line.hintEn || 'use your own ideas'})`
                        : `Tự phản hồi theo ý bạn (${line.textVi})`}
                    </p>
                  ) : (
                    <>
                      <p className="text-base font-semibold text-slate-900 dark:text-white">
                        <InteractiveText text={line.textEn} />
                      </p>
                      {languageMode !== 'en' && (
                        <p className="text-sm text-slate-600 dark:text-slate-300">{line.textVi}</p>
                      )}
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakText(line.textEn, {
                      rate: audioRate,
                      speaker: line.speaker,
                      onError: (msg) => setErrorMsg(msg),
                    })
                  }
                  aria-label={`Listen to ${formatSpeakerLabel(line.roleName, languageMode, line.speaker)}`}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {isActive && isUserTurn && userTimeTotal > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="w-full h-1.5 bg-blue-100 dark:bg-blue-950 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1D4ED8] dark:bg-blue-400 transition-all duration-100"
                      style={{ width: `${Math.max(0, (userTimeLeft / userTimeTotal) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleFinishUserTurn}
                      className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors"
                    >
                      <span>{languageMode === 'en' ? 'Done → Next' : 'Nói xong → Câu tiếp'}</span>
                      <SkipForward className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
