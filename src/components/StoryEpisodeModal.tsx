import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import { StoryEpisode, StorySeason } from '../data/storySeries';
import { prefetchSpeech, speakText, stopSpeaking } from '../utils/speech';
import { ConfettiBurst } from './ConfettiBurst';
import {
  playGentleNudge,
  playMiniFanfare,
  playSoftTick,
  playSuccessPop,
  smoothScrollToElement,
} from '../utils/feedbackFx';

interface StoryEpisodeModalProps {
  season: StorySeason;
  episode: StoryEpisode;
  languageMode: LanguageMode;
  isCompleted: boolean;
  onClose: () => void;
  onCompleteEpisode: (episodeId: string) => void;
  onSelectEpisode: (episode: StoryEpisode) => void;
}

export const StoryEpisodeModal: React.FC<StoryEpisodeModalProps> = ({
  season,
  episode,
  languageMode,
  isCompleted,
  onClose,
  onCompleteEpisode,
  onSelectEpisode,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(-1);
  const [hasListenedOnce, setHasListenedOnce] = useState(isCompleted);
  const [showScript, setShowScript] = useState(false);
  const [speed, setSpeed] = useState<0.85 | 1.0 | 1.1>(1.0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finishedReported, setFinishedReported] = useState(isCompleted);
  const [showConfetti, setShowConfetti] = useState(false);

  const cancelRef = useRef(false);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const modalBodyRef = useRef<HTMLDivElement | null>(null);
  const cliffhangerRef = useRef<HTMLDivElement | null>(null);
  const confettiTimerRef = useRef<number | null>(null);

  const stopPlayback = () => {
    cancelRef.current = true;
    stopSpeaking();
    setIsPlaying(false);
    setActiveLineIdx(-1);
  };

  const isCompletedRef = useRef(isCompleted);
  isCompletedRef.current = isCompleted;

  useEffect(() => {
    stopPlayback();
    setHasListenedOnce(isCompletedRef.current);
    setShowScript(false);
    setAnswers({});
    setFinishedReported(isCompletedRef.current);
    // Warm up the first 2 lines so playback starts snappily
    if (episode.lines[0]) {
      prefetchSpeech(episode.lines[0].textEn, { speaker: episode.lines[0].speaker });
    }
    if (episode.lines[1]) {
      prefetchSpeech(episode.lines[1].textEn, { speaker: episode.lines[1].speaker });
    }
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return () => {
      cancelRef.current = true;
      stopSpeaking();
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
    };
  }, [episode.id]);

  const playFromLine = (startIndex: number) => {
    stopSpeaking();
    cancelRef.current = false;
    setIsPlaying(true);

    const run = (idx: number) => {
      if (cancelRef.current) return;
      if (idx >= episode.lines.length) {
        setIsPlaying(false);
        setActiveLineIdx(-1);
        setHasListenedOnce(true);
        return;
      }

      const line = episode.lines[idx];
      setActiveLineIdx(idx);

      const nextLine = episode.lines[idx + 1];
      if (nextLine) {
        prefetchSpeech(nextLine.textEn, { speaker: nextLine.speaker });
      }

      speakText(line.textEn, {
        speaker: line.speaker,
        rate: speedRef.current,
        onEnd: () => {
          if (cancelRef.current) return;
          window.setTimeout(() => {
            if (!cancelRef.current) run(idx + 1);
          }, 320);
        },
      });
    };

    run(startIndex);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      playFromLine(activeLineIdx >= 0 ? activeLineIdx : 0);
    }
  };

  const allQuestionsAnswered =
    episode.questions.length > 0 &&
    episode.questions.every((q) => Boolean(answers[q.id]));

  const correctCount = episode.questions.filter((q) => answers[q.id] === q.correctId).length;

  useEffect(() => {
    if (allQuestionsAnswered && !finishedReported) {
      setFinishedReported(true);
      onCompleteEpisode(episode.id);
      playMiniFanfare();
      setShowConfetti(true);
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = window.setTimeout(() => setShowConfetti(false), 2300);
      window.setTimeout(() => {
        smoothScrollToElement(cliffhangerRef.current, 'center');
      }, 160);
    }
  }, [allQuestionsAnswered, finishedReported, episode.id, onCompleteEpisode]);

  const currentEpIndex = season.episodes.findIndex((e) => e.id === episode.id);
  const nextEpisode =
    currentEpIndex >= 0 && currentEpIndex < season.episodes.length - 1
      ? season.episodes[currentEpIndex + 1]
      : null;

  const progressPct =
    activeLineIdx >= 0
      ? Math.round(((activeLineIdx + 1) / episode.lines.length) * 100)
      : hasListenedOnce
        ? 100
        : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={languageMode === 'en' ? episode.titleEn : episode.titleVi}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopPlayback();
          onClose();
        }
      }}
    >
      <ConfettiBurst active={showConfetti} durationMs={2200} />
      <div
        ref={modalBodyRef}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl"
      >
        {/* Hero Cover Header */}
        <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-900">
          <img
            src={episode.coverSrc}
            alt={episode.titleEn}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
          <button
            type="button"
            onClick={() => {
              stopPlayback();
              onClose();
            }}
            aria-label={languageMode === 'en' ? 'Close story' : 'Đóng truyện nghe'}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white inline-flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 space-y-1 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium">
              <span>{languageMode === 'en' ? season.titleEn : season.titleVi}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {languageMode === 'en'
                  ? `Episode ${episode.episodeNumber}/${season.episodes.length}`
                  : `Tập ${episode.episodeNumber}/${season.episodes.length}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{season.castLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{episode.durationLabel}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-balance">
              {languageMode === 'en' ? episode.titleEn : `${episode.titleVi} — ${episode.titleEn}`}
            </h2>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Episode Recap + Setting */}
          <div className="space-y-1.5">
            {episode.recapVi && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-200">
                  {languageMode === 'en' ? 'Previously: ' : 'Tập trước: '}
                </strong>
                {languageMode === 'en' ? episode.recapEn : episode.recapVi}
              </p>
            )}
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {languageMode === 'en' ? episode.settingEn : episode.settingVi}
            </p>
          </div>

          {/* Dedicated Audio Story Player */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span>{languageMode === 'en' ? 'Pause Story' : 'Tạm dừng'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>
                        {hasListenedOnce
                          ? languageMode === 'en'
                            ? 'Listen Again'
                            : 'Nghe lại tập này'
                          : languageMode === 'en'
                            ? 'Play Episode'
                            : 'Nghe tập này'}
                      </span>
                    </>
                  )}
                </button>

                {activeLineIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => playFromLine(0)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{languageMode === 'en' ? 'Restart' : 'Từ đầu'}</span>
                  </button>
                )}
              </div>

              {/* Speed Segmented Control */}
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
                {([0.85, 1.0, 1.1] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSpeed(r)}
                    className={`px-2 py-1 text-xs font-mono tabular-nums font-semibold rounded-md transition-colors ${
                      speed === r
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            {/* Live Progress Bar & Active Speaker */}
            <div className="space-y-1.5">
              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#00897B] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-[#00897B]" />
                  {activeLineIdx >= 0 ? (
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {languageMode === 'en'
                        ? `Speaking: ${episode.lines[activeLineIdx].name} (${activeLineIdx + 1}/${episode.lines.length})`
                        : `Đang nói: ${episode.lines[activeLineIdx].name} (lượt ${activeLineIdx + 1}/${episode.lines.length})`}
                    </span>
                  ) : hasListenedOnce ? (
                    <span className="text-[#047857] dark:text-emerald-400 font-medium">
                      {languageMode === 'en'
                        ? 'Finished listening! Try the 2 quick gist questions below.'
                        : 'Nghe xong rồi! Thử chọn nhanh 2 câu hỏi ý chính bên dưới nhé.'}
                    </span>
                  ) : (
                    <span>
                      {languageMode === 'en'
                        ? 'Relax & listen for the main story — no transcript needed first!'
                        : 'Cứ thả lỏng nghe nắm ý chính — khoan mở phụ đề vội nhé!'}
                    </span>
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => setShowScript((v) => !v)}
                  className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B] whitespace-nowrap shrink-0"
                >
                  {showScript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>
                    {showScript
                      ? languageMode === 'en'
                        ? 'Hide script'
                        : 'Ẩn lời thoại'
                      : languageMode === 'en'
                        ? 'Show script'
                        : 'Xem lời thoại'}
                  </span>
                </button>
              </div>
            </div>

            {/* Optional Collapsible Script */}
            {showScript && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 max-h-60 overflow-y-auto pr-1">
                {episode.lines.map((line, idx) => {
                  const isCurrent = activeLineIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => playFromLine(idx)}
                      className={`w-full text-left rounded-lg px-3 py-2 border transition-colors ${
                        isCurrent
                          ? 'bg-[#F0FDFA] dark:bg-emerald-950/50 border-[#00897B]'
                          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#00897B] dark:text-emerald-400">
                          {line.name}
                        </span>
                        <Volume2 className="w-3 h-3 text-slate-400 shrink-0" />
                      </div>
                      <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white mt-0.5 leading-snug">
                        {line.textEn}
                      </p>
                      {languageMode !== 'en' && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {line.textVi}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2 Quick Gist Check Questions */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {languageMode === 'en'
                  ? 'Quick Story Check (2 gist questions)'
                  : 'Kiểm tra nhanh xem có bắt được mạch truyện không (2 câu)'}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'Fun check · No penalty' : 'Chạm chọn vui · Không trừ điểm'}
              </span>
            </div>

            <div className="space-y-3">
              {episode.questions.map((q, qIdx) => {
                const picked = answers[q.id];
                const isCorrect = picked === q.correctId;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {qIdx + 1}. {languageMode === 'en' ? q.questionEn : q.questionVi}
                      </p>
                      {languageMode === 'bilingual' && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{q.questionEn}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const selected = picked === opt.id;
                        const rightOption = opt.id === q.correctId;
                        let style =
                          'border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/40 hover:border-[#00897B]/60 text-slate-800 dark:text-slate-200';
                        if (picked) {
                          if (rightOption) {
                            style =
                              'border-[#00897B] bg-[#F0FDFA] dark:bg-emerald-950/40 text-[#047857] dark:text-emerald-300 font-semibold';
                          } else if (selected) {
                            style =
                              'border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200';
                          } else {
                            style =
                              'border-slate-200/70 dark:border-slate-800/70 opacity-60 text-slate-500 dark:text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              if (opt.id === q.correctId) playSuccessPop();
                              else playGentleNudge();
                              setAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                            }}
                            className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors ${style}`}
                          >
                            <span>{languageMode === 'en' ? opt.textEn : opt.textVi}</span>
                            {languageMode === 'bilingual' && (
                              <span className="block text-[11px] opacity-75 mt-0.5">{opt.textEn}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {picked && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 leading-relaxed">
                        <strong className={isCorrect ? 'text-[#047857] dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}>
                          {isCorrect
                            ? languageMode === 'en'
                              ? 'Nice ear! '
                              : 'Bắt ý chuẩn! '
                            : languageMode === 'en'
                              ? 'Good guess — here’s what happened: '
                              : 'Suýt trúng — chi tiết trong truyện là: '}
                        </strong>
                        {languageMode === 'en' ? q.explainEn : q.explainVi}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cliffhanger Reveal Card (shown after answering both questions or completing episode) */}
          {(allQuestionsAnswered || isCompleted) && (
            <div
              ref={cliffhangerRef}
              className="animate-pop-in rounded-xl border border-amber-200 dark:border-amber-800/80 bg-[#FFFBEB] dark:bg-amber-950/30 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-amber-300">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    {languageMode === 'en'
                      ? 'To Be Continued… Cliffhanger!'
                      : 'Hồi sau sẽ rõ… Chuyện gì sắp xảy ra?'}
                  </span>
                </div>
                {allQuestionsAnswered && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">
                      {correctCount}/{episode.questions.length} ·{' '}
                      {languageMode === 'en' ? 'Streak counted!' : 'Đã tính giữ chuỗi!'}
                    </span>
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold text-slate-900 dark:text-amber-50 leading-relaxed">
                {languageMode === 'en' ? episode.cliffhangerEn : episode.cliffhangerVi}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-200/70 dark:border-amber-800/50">
                <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
                  {languageMode === 'en' ? episode.nextEpisodeTeaserEn : episode.nextEpisodeTeaserVi}
                </p>

                {nextEpisode ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSoftTick();
                      onSelectEpisode(nextEpisode);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {languageMode === 'en'
                        ? `Play Episode ${nextEpisode.episodeNumber}`
                        : `Mở luôn Tập ${nextEpisode.episodeNumber}`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      stopPlayback();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 dark:bg-emerald-600 text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {languageMode === 'en'
                        ? 'Save for tomorrow!'
                        : 'Hẹn mai nghe tiếp nhé!'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
