import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Image as ImageIcon,
  Layers,
  ListChecks,
  MessageCircle,
  MessagesSquare,
  Mic,
  RotateCcw,
  Users,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LanguageMode, LessonDay } from '../types/curriculum';
import { LabTabId, LessonDifficultyProfile } from '../utils/levelProfile';
import { formatPosCompact, resolveVocabPos } from '../utils/vocabPos';
import { speakText, stopSpeaking } from '../utils/speech';
import {
  buildExtendedDiscussion,
  buildMatchingTask,
  buildNoteBlanks,
  buildPairDiscussion,
  buildPersonalQa,
  buildPhotoListening,
  buildPhotoSpeaking,
  buildShortMcq,
  normalizeAnswer,
  VisualFactCard,
} from '../utils/practiceBuilders';
import { InlineSpeakRecorder, RecordedTake } from './InlineSpeakRecorder';

interface AdaptivePracticeLabProps {
  lesson: LessonDay;
  profile: LessonDifficultyProfile;
  languageMode: LanguageMode;
}

const TAB_META: Record<
  LabTabId,
  {
    code: string;
    vi: string;
    en: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  l1_photo: { code: 'L1', vi: 'Nghe chọn hình', en: 'Audio · Pick Photo', icon: ImageIcon },
  l2_mcq: { code: 'L2', vi: 'Nghe chọn ý', en: 'Audio · Quick MCQ', icon: ListChecks },
  l3_notes: { code: 'L3', vi: 'Nghe điền note', en: 'Audio · Note-Fill', icon: Headphones },
  l5_match: { code: 'L5', vi: 'Nghe nối ý', en: 'Audio · Match Views', icon: Layers },
  s1_qa: { code: 'S1', vi: 'Hỏi–đáp cá nhân', en: 'Personal Q&A', icon: MessageCircle },
  s2_photo: { code: 'S2', vi: 'Nói theo ảnh', en: 'Photo Talk', icon: Mic },
  s3_pair: { code: 'S3', vi: 'Thảo luận cặp', en: 'Pair Task', icon: Users },
  s4_discuss: { code: 'S4', vi: 'Thảo luận mở rộng', en: 'Extended Opinion', icon: MessagesSquare },
};

function renderVisualFactCard(card: VisualFactCard, languageMode: LanguageMode) {
  if (card.kind === 'time') {
    const hour = card.hour ?? 9;
    const minute = card.minute ?? 0;
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    const minAngle = minute * 6;
    return (
      <div className="w-full h-full flex items-center justify-center gap-3.5 px-3 bg-gradient-to-br from-slate-50 to-teal-50/70 dark:from-slate-900 dark:to-slate-800">
        <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r="28"
            className="fill-white dark:fill-slate-950 stroke-slate-300 dark:stroke-slate-600"
            strokeWidth="2.5"
          />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1={deg % 90 === 0 ? '7' : '9'}
              x2="32"
              y2="12"
              transform={`rotate(${deg} 32 32)`}
              className={
                deg % 90 === 0
                  ? 'stroke-slate-600 dark:stroke-slate-300'
                  : 'stroke-slate-300 dark:stroke-slate-600'
              }
              strokeWidth={deg % 90 === 0 ? '2' : '1.4'}
              strokeLinecap="round"
            />
          ))}
          <line
            x1="32"
            y1="32"
            x2="32"
            y2="18"
            transform={`rotate(${hourAngle} 32 32)`}
            className="stroke-slate-800 dark:stroke-slate-100"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="32"
            y1="32"
            x2="32"
            y2="13"
            transform={`rotate(${minAngle} 32 32)`}
            className="stroke-[#00897B] dark:stroke-emerald-400"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="2.8" className="fill-[#00897B] dark:fill-emerald-400" />
        </svg>
        <div className="min-w-0 text-left">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">
            {languageMode === 'en' ? card.subEn : card.subVi}
          </div>
          <div className="text-xl sm:text-2xl font-mono font-bold tracking-tight text-slate-900 dark:text-white">
            {card.headline}
          </div>
        </div>
      </div>
    );
  }

  if (card.kind === 'price') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center px-3 bg-gradient-to-br from-slate-50 to-emerald-50/60 dark:from-slate-900 dark:to-slate-800">
        <div className="px-4 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 shadow-xs text-center">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {languageMode === 'en' ? card.subEn : card.subVi}
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5">
            {card.headline}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center px-3 bg-gradient-to-br from-slate-50 to-sky-50/70 dark:from-slate-900 dark:to-slate-800">
      <div className="w-28 rounded-xl overflow-hidden bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 shadow-xs text-center">
        <div className="bg-slate-800 dark:bg-slate-700 text-white text-[10px] font-semibold uppercase tracking-widest py-1">
          {languageMode === 'en' ? 'SCHEDULE' : 'LỊCH HẸN'}
        </div>
        <div className="py-2 px-2">
          <div className="text-2xl font-extrabold tracking-wide text-slate-900 dark:text-white leading-none">
            {card.headline}
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
            {languageMode === 'en' ? card.subEn : card.subVi}
          </div>
        </div>
      </div>
    </div>
  );
}

export const AdaptivePracticeLab: React.FC<AdaptivePracticeLabProps> = ({
  lesson,
  profile,
  languageMode,
}) => {
  // Build only the activity datasets relevant to this lesson's level/phase
  const photoListening = useMemo(
    () => (profile.labTabs.includes('l1_photo') ? buildPhotoListening(lesson) : []),
    [lesson, profile.labTabs]
  );

  const shortMcq = useMemo(
    () => (profile.labTabs.includes('l2_mcq') ? buildShortMcq(lesson) : []),
    [lesson, profile.labTabs]
  );

  const { blanks, wordBank } = useMemo(
    () =>
      profile.labTabs.includes('l3_notes')
        ? buildNoteBlanks(lesson, profile.noteFillBlanks, profile.noteFillTier)
        : { blanks: [], wordBank: [] },
    [lesson, profile.labTabs, profile.noteFillBlanks, profile.noteFillTier]
  );

  const matching = useMemo(
    () =>
      profile.labTabs.includes('l5_match')
        ? buildMatchingTask(lesson, profile.matchingDistractors)
        : { turns: [], options: [] },
    [lesson, profile.labTabs, profile.matchingDistractors]
  );

  const personalQa = useMemo(
    () => (profile.labTabs.includes('s1_qa') ? buildPersonalQa(lesson, profile) : []),
    [lesson, profile]
  );

  const photoSpeaking = useMemo(
    () => (profile.labTabs.includes('s2_photo') ? buildPhotoSpeaking(lesson, profile) : null),
    [lesson, profile]
  );

  const pairTask = useMemo(
    () => (profile.labTabs.includes('s3_pair') ? buildPairDiscussion(lesson, profile) : null),
    [lesson, profile]
  );

  const extendedDiscuss = useMemo(
    () => (profile.labTabs.includes('s4_discuss') ? buildExtendedDiscussion(lesson, profile) : []),
    [lesson, profile]
  );

  const availableTabs = useMemo(() => {
    return profile.labTabs.filter((tab) => {
      if (tab === 'l1_photo') return photoListening.length > 0;
      if (tab === 'l2_mcq') return shortMcq.length > 0;
      if (tab === 'l3_notes') return blanks.length >= 2;
      if (tab === 'l5_match') return matching.turns.length >= 3;
      if (tab === 's1_qa') return personalQa.length > 0;
      if (tab === 's2_photo') return !!photoSpeaking;
      if (tab === 's3_pair') return !!pairTask;
      if (tab === 's4_discuss') return extendedDiscuss.length > 0;
      return false;
    });
  }, [
    profile.labTabs,
    photoListening.length,
    shortMcq.length,
    blanks.length,
    matching.turns.length,
    personalQa.length,
    photoSpeaking,
    pairTask,
    extendedDiscuss.length,
  ]);

  const defaultTab: LabTabId = availableTabs[0] || 'l3_notes';
  const [activeTab, setActiveTab] = useState<LabTabId>(defaultTab);

  // Audio playback & listen counts
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [listenCounts, setListenCounts] = useState<Record<string, number>>({});

  // L1 Photo Listening state
  const [l1Picked, setL1Picked] = useState<Record<string, string>>({});

  // L2 Short Text MCQ state
  const [l2Picked, setL2Picked] = useState<Record<string, string>>({});

  // L3 Note-Fill state
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [noteChecked, setNoteChecked] = useState(false);
  const [activeBlankId, setActiveBlankId] = useState<string | null>(null);
  const [revealedLetterIds, setRevealedLetterIds] = useState<Record<string, boolean>>({});

  // L5 Matching state
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});
  const [matchChecked, setMatchChecked] = useState(false);

  // Speaking shared state (T3 Target Chunks + Scaffolding Peek + Local Voice Recordings per turn)
  const [usedChunks, setUsedChunks] = useState<Record<string, boolean>>({});
  const [showScaffoldPeek, setShowScaffoldPeek] = useState(profile.scaffolding !== 'none');
  const [recordedTakes, setRecordedTakes] = useState<Record<string, RecordedTake>>({});
  const recordedTakesRef = useRef<Record<string, RecordedTake>>({});
  recordedTakesRef.current = recordedTakes;

  // S1 / S3 / S4 active step selectors
  const [s1Index, setS1Index] = useState(0);
  const [s3TurnIndex, setS3TurnIndex] = useState(0);
  const [s3ChosenOptId, setS3ChosenOptId] = useState<string | null>(null);
  const [s4Index, setS4Index] = useState(0);
  const [photoFallbacks, setPhotoFallbacks] = useState<Record<number, boolean>>({});

  const revokeAllTakes = (takes: Record<string, RecordedTake>) => {
    Object.values(takes).forEach((t) => {
      if (t.url) URL.revokeObjectURL(t.url);
    });
  };

  // Reset all state on lesson change
  useEffect(() => {
    revokeAllTakes(recordedTakesRef.current);
    setRecordedTakes({});
    setActiveTab(defaultTab);
    setPlayingId(null);
    setListenCounts({});
    setL1Picked({});
    setL2Picked({});
    setNoteInputs({});
    setNoteChecked(false);
    setActiveBlankId(blanks[0]?.id ?? null);
    setRevealedLetterIds({});
    setMatchSelections({});
    setMatchChecked(false);
    setUsedChunks({});
    setShowScaffoldPeek(profile.scaffolding !== 'none');
    setS1Index(0);
    setS3TurnIndex(0);
    setS3ChosenOptId(null);
    setS4Index(0);
    setPhotoFallbacks({});
  }, [lesson.id, defaultTab, profile.scaffolding, blanks]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      revokeAllTakes(recordedTakesRef.current);
    };
  }, []);

  const handleSaveTake = (taskKey: string, take: RecordedTake | null) => {
    setRecordedTakes((prev) => {
      const old = prev[taskKey];
      if (old?.url && old.url !== take?.url) {
        URL.revokeObjectURL(old.url);
      }
      if (!take) {
        const next = { ...prev };
        delete next[taskKey];
        return next;
      }
      return { ...prev, [taskKey]: take };
    });
  };

  const playClip = (id: string, text: string, speaker: 'A' | 'B' = 'A') => {
    if (playingId === id) {
      stopSpeaking();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    speakText(text, {
      rate: profile.defaultAudioSpeed,
      speaker,
      onEnd: () => {
        setPlayingId(null);
        setListenCounts((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
      },
      onError: () => setPlayingId(null),
    });
  };

  const switchToTab = (tabId: LabTabId) => {
    stopSpeaking();
    setPlayingId(null);
    setActiveTab(tabId);
  };

  const targetVocab = useMemo(
    () =>
      lesson.vocab.slice(
        0,
        Math.max(2, Math.min(lesson.vocab.length, profile.targetChunkCount + 1))
      ),
    [lesson.vocab, profile.targetChunkCount]
  );

  const usedChunkCount = Object.values(usedChunks).filter(Boolean).length;

  const noteScore = useMemo(() => {
    if (!noteChecked) return 0;
    return blanks.filter(
      (b) => normalizeAnswer(noteInputs[b.id] || '') === normalizeAnswer(b.answer)
    ).length;
  }, [noteChecked, blanks, noteInputs]);

  const matchScore = useMemo(() => {
    if (!matchChecked) return 0;
    return matching.turns.filter((t) => matchSelections[t.id] === t.correctOptionId).length;
  }, [matchChecked, matching.turns, matchSelections]);

  // Track which tabs have been completed for smooth progress checkmarks
  const completedTabs = useMemo<Record<LabTabId, boolean>>(() => {
    const s1Spoken = personalQa.some((q) => Boolean(recordedTakes[`s1-${q.id}`]));
    const s2Spoken = Boolean(recordedTakes['s2-photo']);
    const s3Spoken = pairTask
      ? pairTask.turns.some((t) => Boolean(recordedTakes[`s3-turn-${t.step}`]))
      : false;
    const s4Spoken = extendedDiscuss.some((d) => Boolean(recordedTakes[`s4-${d.id}`]));

    return {
      l1_photo:
        photoListening.length > 0 &&
        photoListening.every((item) => Boolean(l1Picked[item.id])),
      l2_mcq:
        shortMcq.length > 0 && shortMcq.every((item) => Boolean(l2Picked[item.id])),
      l3_notes: noteChecked,
      l5_match: matchChecked,
      s1_qa: s1Spoken,
      s2_photo: s2Spoken,
      s3_pair: s3Spoken,
      s4_discuss: s4Spoken,
    };
  }, [
    photoListening,
    l1Picked,
    shortMcq,
    l2Picked,
    noteChecked,
    matchChecked,
    personalQa,
    pairTask,
    extendedDiscuss,
    recordedTakes,
  ]);

  const activeTabIdx = availableTabs.indexOf(activeTab);
  const nextTabId =
    activeTabIdx >= 0 && activeTabIdx < availableTabs.length - 1
      ? availableTabs[activeTabIdx + 1]
      : null;

  const handleBankPick = (word: string) => {
    if (noteChecked) return;
    const targetId =
      activeBlankId && !noteInputs[activeBlankId]
        ? activeBlankId
        : blanks.find((b) => !(noteInputs[b.id] || '').trim())?.id ??
          activeBlankId ??
          blanks[0]?.id;
    if (!targetId) return;
    setNoteInputs((prev) => ({ ...prev, [targetId]: word }));
    const nextEmpty = blanks.find(
      (b) => b.id !== targetId && !(noteInputs[b.id] || '').trim()
    );
    setActiveBlankId(nextEmpty?.id ?? null);
  };

  // Shared Next-Activity Banner for effortless left-to-right flow
  const renderNextTabStep = (emphasize = false) => {
    if (!nextTabId) return null;
    const nextMeta = TAB_META[nextTabId];
    return (
      <div
        className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 ${
          emphasize ? '' : 'opacity-95'
        }`}
      >
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {languageMode === 'en'
            ? `Step ${activeTabIdx + 1}/${availableTabs.length} · Ready for the next activity?`
            : `Bước ${activeTabIdx + 1}/${availableTabs.length} · Xong phần này mình sang bước tiếp theo nhé`}
        </span>
        <button
          type="button"
          onClick={() => switchToTab(nextTabId)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors ${
            emphasize
              ? 'bg-[#00897B] hover:bg-[#00796B] text-white shadow-2xs'
              : 'bg-slate-100 dark:bg-slate-800 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/50 text-slate-800 dark:text-slate-100 hover:text-[#00796B]'
          }`}
        >
          <span>
            {languageMode === 'en'
              ? `Next: ${nextMeta.code} · ${nextMeta.en}`
              : `Tiếp theo: ${nextMeta.code} · ${nextMeta.vi}`}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  // Shared T3 Target Chunks Checklist (used inside S1, S2, S3, S4)
  const renderTargetChunksChecklist = () => (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {languageMode === 'en'
            ? `Try weaving ${profile.targetChunkCount} lesson phrases into your speech (tap to tick)`
            : `Thử lồng ít nhất ${profile.targetChunkCount} cụm của bài khi nói (bấm để đánh dấu đã dùng)`}
        </span>
        <span
          className={`text-xs font-mono font-semibold ${
            usedChunkCount >= profile.targetChunkCount
              ? 'text-[#00897B] dark:text-emerald-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {usedChunkCount}/{profile.targetChunkCount}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {targetVocab.map((v) => {
          const checked = !!usedChunks[v.word];
          const pos = resolveVocabPos(v);
          return (
            <div
              key={v.word}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                checked
                  ? 'bg-[#ECFDF5] dark:bg-emerald-950/35 border-[#6EE7B7] dark:border-emerald-800'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setUsedChunks((prev) => ({ ...prev, [v.word]: !prev[v.word] }))
                }
                className="flex items-center gap-2 text-left min-w-0 flex-1"
              >
                <span
                  className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                    checked
                      ? 'bg-[#00897B] border-[#00897B] text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {checked && <Check className="w-3 h-3" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {v.word}{' '}
                    <span className="text-[10px] font-medium text-[#00897B] dark:text-emerald-400">
                      {formatPosCompact(pos, languageMode)}
                    </span>
                  </span>
                  {languageMode !== 'en' && (
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {v.meaningVi}
                    </span>
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={() => playClip(`chunk-${v.word}`, v.word, 'A')}
                aria-label={`Listen to ${v.word}`}
                className="p-1.5 text-slate-500 hover:text-[#00897B] dark:text-slate-400 dark:hover:text-emerald-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      aria-label="Level-Adaptive Listening and Speaking Lab"
      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      {/* Compact Header + Dynamic Level-Matched Tabs */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#00897B] dark:text-emerald-400">
                {profile.stageCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{languageMode === 'en' ? profile.phaseLabel.en : profile.phaseLabel.vi}</span>
              <span aria-hidden="true">·</span>
              <span>
                {languageMode === 'en' ? profile.scaffoldingLabel.en : profile.scaffoldingLabel.vi}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-white mt-0.5">
              {languageMode === 'en'
                ? 'Interactive Listening & Speaking Lab'
                : 'Phòng luyện Nghe – Nói tương tác'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {languageMode === 'en'
                ? 'Work left to right: finish Listening first, then tap the mic to practice Speaking.'
                : 'Làm lần lượt từ trái sang phải: hoàn thành phần Nghe trước, sau đó bấm nút micro để luyện Nói.'}
            </p>
          </div>
        </div>

        {/* Dynamic Activity Tabs (with green checkmarks as each step is completed) */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl w-fit max-w-full">
          {availableTabs.map((tabId, idx) => {
            const meta = TAB_META[tabId];
            const Icon = meta.icon;
            const isActive = activeTab === tabId;
            const isDone = completedTabs[tabId];
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => switchToTab(tabId)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  isActive
                    ? 'bg-white dark:bg-slate-950 text-[#00897B] dark:text-emerald-400 shadow-xs'
                    : isDone
                      ? 'text-[#047857] dark:text-emerald-400 hover:bg-white/60 dark:hover:bg-slate-900/60'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] dark:text-emerald-400 shrink-0" />
                ) : (
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="font-mono text-[10px] opacity-70">{idx + 1}.</span>
                <span>{languageMode === 'en' ? meta.en : meta.vi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================
          L1: SHORT AUDIO -> PICK 1 OF 3 REAL PHOTOS (A0 -> Early B1)
         ============================================================ */}
      {activeTab === 'l1_photo' && photoListening.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? 'Listen to each short clip and tap the photo that matches the situation.'
              : 'Nghe từng đoạn ngắn rồi bấm chọn bức ảnh đúng với tình huống vừa nghe.'}
          </p>

          <div className="space-y-4">
            {photoListening.map((item) => {
              const pickedId = l1Picked[item.id];
              const isAnswered = !!pickedId;
              const pickedOpt = item.options.find((o) => o.id === pickedId);
              const listens = listenCounts[item.id] || 0;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-3.5 sm:p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playClip(item.id, item.audioText, item.speaker)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {playingId === item.id
                            ? languageMode === 'en'
                              ? 'Stop'
                              : 'Dừng'
                            : languageMode === 'en'
                              ? `Listen ${item.index}`
                              : `Nghe đoạn ${item.index}`}
                        </span>
                      </button>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {listens}/{profile.requiredListens}
                      </span>
                    </div>
                    {isAnswered && (
                      <span
                        className={`text-xs font-semibold ${
                          pickedOpt?.isCorrect
                            ? 'text-[#15803D] dark:text-emerald-400'
                            : 'text-[#DC2626] dark:text-rose-400'
                        }`}
                      >
                        {pickedOpt?.isCorrect
                          ? languageMode === 'en'
                            ? 'Spot on!'
                            : 'Chính xác!'
                          : languageMode === 'en'
                            ? 'Check the highlighted scene'
                            : 'Xem khung ảnh đúng màu xanh'}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                    {languageMode === 'en' ? item.questionEn : item.questionVi}
                    {languageMode === 'bilingual' && (
                      <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.questionEn}
                      </span>
                    )}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {item.options.map((opt, oi) => {
                      const selected = pickedId === opt.id;
                      const showRight = isAnswered && opt.isCorrect;
                      const showWrong = isAnswered && selected && !opt.isCorrect;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setL1Picked((prev) => ({ ...prev, [item.id]: opt.id }))
                          }
                          className={`group text-left rounded-xl overflow-hidden border-2 transition-all bg-white dark:bg-slate-900 ${
                            showRight
                              ? 'border-[#16A34A] ring-2 ring-emerald-200 dark:ring-emerald-900/60'
                              : showWrong
                                ? 'border-[#DC2626] opacity-85'
                                : 'border-slate-200 dark:border-slate-800 hover:border-[#00897B]'
                          }`}
                        >
                          <div className="relative h-28 sm:h-32 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            {opt.visualCard ? (
                              renderVisualFactCard(opt.visualCard, languageMode)
                            ) : (
                              <img
                                src={opt.src}
                                alt={languageMode === 'en' ? opt.labelEn : opt.labelVi}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                                loading="lazy"
                              />
                            )}
                            <span className="absolute top-2 left-2 w-6 h-6 rounded-lg bg-slate-900/75 text-white text-xs font-mono font-bold inline-flex items-center justify-center">
                              {String.fromCharCode(65 + oi)}
                            </span>
                          </div>
                          <div className="p-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug">
                            {languageMode === 'en' ? opt.labelEn : opt.labelVi}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2">
                      <span className="font-semibold text-slate-800 dark:text-white mr-1">
                        {languageMode === 'en' ? 'Audio:' : 'Câu vừa nghe:'}
                      </span>
                      “{item.audioText}”
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {renderNextTabStep(completedTabs.l1_photo)}
        </div>
      )}

      {/* ============================================================
          L2: SHORT AUDIO -> TEXT MCQ (A1+ -> Mid B2)
         ============================================================ */}
      {activeTab === 'l2_mcq' && shortMcq.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? 'Listen without reading first (aim for 2 listens), then choose the best answer.'
              : 'Nghe đoạn ngắn trước khi xem chữ (tối đa 2 lượt) rồi chọn ý đúng nhất.'}
          </p>

          <div className="space-y-3.5">
            {shortMcq.map((item) => {
              const pickedId = l2Picked[item.id];
              const isAnswered = !!pickedId;
              const listens = listenCounts[item.id] || 0;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-3.5 sm:p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playClip(item.id, item.audioText, item.speaker)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {playingId === item.id
                            ? languageMode === 'en'
                              ? 'Stop'
                              : 'Dừng'
                            : languageMode === 'en'
                              ? `Clip ${item.index}`
                              : `Nghe câu ${item.index}`}
                        </span>
                      </button>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {listens}/{profile.requiredListens}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {languageMode === 'en' ? item.questionEn : item.questionVi}
                  </p>

                  <div className="space-y-1.5">
                    {item.options.map((opt, oi) => {
                      const selected = pickedId === opt.id;
                      const showRight = isAnswered && opt.isCorrect;
                      const showWrong = isAnswered && selected && !opt.isCorrect;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setL2Picked((prev) => ({ ...prev, [item.id]: opt.id }))
                          }
                          className={`w-full text-left flex items-start gap-2.5 px-3 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                            showRight
                              ? 'bg-[#F0FDF4] dark:bg-emerald-950/35 border-[#16A34A] text-[#14532D] dark:text-emerald-200 font-medium'
                              : showWrong
                                ? 'bg-[#FEF2F2] dark:bg-rose-950/35 border-[#DC2626] text-[#991B1B] dark:text-rose-200'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#00897B]'
                          }`}
                        >
                          <span className="font-mono font-bold text-[#00897B] dark:text-emerald-400 shrink-0">
                            {String.fromCharCode(65 + oi)}.
                          </span>
                          <span>{languageMode === 'en' ? opt.textEn : opt.textVi}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 space-y-1">
                      <p className="italic text-slate-800 dark:text-slate-100">
                        “{item.audioText}”
                      </p>
                      <p className="text-[#00897B] dark:text-emerald-400 font-medium">
                        {languageMode === 'en' ? item.explanationEn : item.explanationVi}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {renderNextTabStep(completedTabs.l2_mcq)}
        </div>
      )}

      {/* ============================================================
          L3: CEFR-CALIBRATED NOTE-FILL (All Levels, Real Collocations at B1-C2)
         ============================================================ */}
      {activeTab === 'l3_notes' && blanks.length >= 2 && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? `Listen to each line (${profile.requiredListens} listens recommended) and fill in the missing key phrase${profile.noteFillWordBank ? ' by tapping or typing' : ''}.`
              : `Nghe từng câu (khuyến nghị tối đa ${profile.requiredListens} lượt) rồi điền đúng ${
                  profile.noteFillTier === 'collocation' || profile.noteFillTier === 'nuance'
                    ? 'cụm từ khóa trọng tâm'
                    : 'từ khóa'
                } còn thiếu${profile.noteFillWordBank ? ' bằng cách bấm chọn hoặc tự gõ' : ''}.`}
          </p>

          {profile.noteFillWordBank && !noteChecked && (
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-xl p-2.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                {languageMode === 'en' ? 'Word bank:' : 'Từ gợi ý:'}
              </span>
              {wordBank.map((w) => {
                const alreadyUsed = Object.values(noteInputs).some(
                  (val) => normalizeAnswer(val) === normalizeAnswer(w)
                );
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handleBankPick(w)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                      alreadyUsed
                        ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 line-through'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-[#00897B] hover:text-[#00897B]'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-2.5">
            {blanks.map((b, idx) => {
              const userVal = noteInputs[b.id] || '';
              const isCorrect =
                noteChecked && normalizeAnswer(userVal) === normalizeAnswer(b.answer);
              const isWrong = noteChecked && !isCorrect;
              const listens = listenCounts[b.id] || 0;
              const hintRevealed = !!revealedLetterIds[b.id];
              const wordCount = b.answer.trim().split(/\s+/).length;

              return (
                <div
                  key={b.id}
                  onClick={() => setActiveBlankId(b.id)}
                  className={`rounded-xl border p-3.5 transition-colors space-y-2 ${
                    isCorrect
                      ? 'bg-[#F0FDF4] dark:bg-emerald-950/30 border-[#86EFAC] dark:border-emerald-800'
                      : isWrong
                        ? 'bg-[#FEF2F2] dark:bg-rose-950/30 border-[#FCA5A5] dark:border-rose-800'
                        : activeBlankId === b.id
                          ? 'bg-[#F0FDFA]/50 dark:bg-emerald-950/20 border-[#00897B]/60'
                          : 'bg-[#FAFAFB] dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playClip(b.id, b.fullText, b.speaker);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {playingId === b.id
                            ? languageMode === 'en'
                              ? 'Stop'
                              : 'Dừng'
                            : languageMode === 'en'
                              ? `Clip ${idx + 1}`
                              : `Nghe ${idx + 1}`}
                        </span>
                      </button>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {listens}/{profile.requiredListens}
                      </span>
                      {wordCount > 1 && (
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          · {wordCount} {languageMode === 'en' ? 'words' : 'từ'}
                        </span>
                      )}
                    </div>

                    {!noteChecked && !profile.noteFillWordBank && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRevealedLetterIds((prev) => ({ ...prev, [b.id]: true }));
                        }}
                        className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#00897B]"
                      >
                        {hintRevealed
                          ? `${b.answer[0]}… (${wordCount} ${languageMode === 'en' ? 'w' : 'từ'})`
                          : languageMode === 'en'
                            ? '1st letter hint'
                            : 'Gợi ý chữ đầu'}
                      </button>
                    )}
                  </div>

                  <div className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed flex flex-wrap items-baseline gap-1.5">
                    {b.beforeBlank && <span>{b.beforeBlank}</span>}
                    <input
                      type="text"
                      value={userVal}
                      disabled={noteChecked}
                      onFocus={() => setActiveBlankId(b.id)}
                      onChange={(e) =>
                        setNoteInputs((prev) => ({ ...prev, [b.id]: e.target.value }))
                      }
                      placeholder={
                        hintRevealed
                          ? `${b.answer[0]}...`
                          : wordCount > 1
                            ? `___ (${wordCount} ${languageMode === 'en' ? 'words' : 'từ'})`
                            : '______'
                      }
                      aria-label={`Blank ${idx + 1}`}
                      className={`inline-block px-2.5 py-1 text-sm font-semibold rounded-lg border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-[#00897B] ${
                        wordCount > 1 ? 'w-44 sm:w-56' : 'w-36 sm:w-44'
                      }`}
                    />
                    {b.afterBlank && <span>{b.afterBlank}</span>}
                  </div>

                  {noteChecked && (
                    <div className="flex items-center gap-1.5 text-xs font-medium pt-0.5">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400" />
                          <span className="text-[#15803D] dark:text-emerald-400">
                            {languageMode === 'en' ? 'Exact match!' : 'Chuẩn xác!'}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626] dark:text-rose-400" />
                          <span className="text-[#991B1B] dark:text-rose-300">
                            {languageMode === 'en' ? 'Answer:' : 'Đáp án:'}{' '}
                            <strong>{b.answer}</strong>
                            {b.meaningHintVi && languageMode !== 'en'
                              ? ` (${b.meaningHintVi})`
                              : ''}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {!noteChecked ? (
              <button
                type="button"
                onClick={() => setNoteChecked(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>{languageMode === 'en' ? 'Check Answers' : 'Kiểm tra đáp án'}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 font-mono">
                  {noteScore}/{blanks.length}{' '}
                  <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                    {languageMode === 'en' ? 'correct' : 'câu đúng'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNoteInputs({});
                    setNoteChecked(false);
                    setRevealedLetterIds({});
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{languageMode === 'en' ? 'Try again' : 'Làm lại'}</span>
                </button>
              </div>
            )}
          </div>

          {renderNextTabStep(noteChecked)}
        </div>
      )}

      {/* ============================================================
          L5: MULTI-SPEAKER / VIEWPOINT MATCHING (A2 Mastery & B1+ -> C2)
         ============================================================ */}
      {activeTab === 'l5_match' && matching.turns.length >= 3 && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? `Listen to each speaker and match them to the right idea${
                  matching.options.length - matching.turns.length > 0
                    ? ` (${matching.options.length - matching.turns.length} extra distractor${
                        matching.options.length - matching.turns.length > 1 ? 's' : ''
                      } included)`
                    : ''
                }.`
              : `Nghe từng lượt nói không nhìn chữ rồi nối với ý tương ứng${
                  matching.options.length - matching.turns.length > 0
                    ? ` (có ${matching.options.length - matching.turns.length} phương án gây nhiễu để rèn phản xạ phân biệt)`
                    : ''
                }.`}
          </p>

          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? `Options (A–${String.fromCharCode(64 + matching.options.length)})`
                : 'Danh sách ý cần nối'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {matching.options.map((opt) => (
                <div
                  key={opt.id}
                  className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg px-2.5 py-2"
                >
                  <span className="font-mono font-bold text-[#00897B] dark:text-emerald-400 shrink-0">
                    {opt.letter}.
                  </span>
                  <span>{languageMode === 'en' ? opt.labelEn : opt.labelVi}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {matching.turns.map((turn) => {
              const selectedOptId = matchSelections[turn.id] || '';
              const isCorrect = matchChecked && selectedOptId === turn.correctOptionId;
              const isWrong = matchChecked && !isCorrect;
              const correctOpt = matching.options.find((o) => o.id === turn.correctOptionId);

              return (
                <div
                  key={turn.id}
                  className={`rounded-xl border p-3 space-y-2 ${
                    isCorrect
                      ? 'bg-[#F0FDF4] dark:bg-emerald-950/30 border-[#86EFAC] dark:border-emerald-800'
                      : isWrong
                        ? 'bg-[#FEF2F2] dark:bg-rose-950/30 border-[#FCA5A5] dark:border-rose-800'
                        : 'bg-[#FAFAFB] dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playClip(turn.id, turn.audioText, turn.speaker)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {playingId === turn.id
                            ? languageMode === 'en'
                              ? 'Stop'
                              : 'Dừng'
                            : languageMode === 'en'
                              ? `Speaker ${turn.turnNumber}`
                              : `Lượt ${turn.turnNumber}`}
                        </span>
                      </button>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {turn.speakerLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {matching.options.map((opt) => {
                        const active = selectedOptId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={matchChecked}
                            onClick={() =>
                              setMatchSelections((prev) => ({ ...prev, [turn.id]: opt.id }))
                            }
                            className={`w-7 h-7 text-xs font-mono font-bold rounded-lg border transition-colors ${
                              active
                                ? 'bg-[#00897B] text-white border-[#00897B]'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#00897B]'
                            }`}
                          >
                            {opt.letter}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {matchChecked && (
                    <div className="text-xs space-y-1 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                      <p className="text-slate-700 dark:text-slate-200 italic">
                        “{turn.audioText}”
                      </p>
                      <p
                        className={
                          isCorrect
                            ? 'font-semibold text-[#15803D] dark:text-emerald-400'
                            : 'font-semibold text-[#991B1B] dark:text-rose-300'
                        }
                      >
                        {isCorrect
                          ? languageMode === 'en'
                            ? `Correct (${correctOpt?.letter})`
                            : `Chính xác (${correctOpt?.letter})`
                          : languageMode === 'en'
                            ? `Correct match: ${correctOpt?.letter} — ${correctOpt?.labelEn}`
                            : `Đáp án đúng: ${correctOpt?.letter} — ${correctOpt?.labelVi}`}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!matchChecked ? (
              <button
                type="button"
                onClick={() => setMatchChecked(true)}
                disabled={Object.keys(matchSelections).length < matching.turns.length}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] disabled:opacity-50 rounded-xl transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>{languageMode === 'en' ? 'Check Matches' : 'Kiểm tra kết quả'}</span>
              </button>
            ) : (
              <>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 font-mono">
                  {matchScore}/{matching.turns.length}{' '}
                  <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                    {languageMode === 'en' ? 'matched' : 'đúng'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMatchSelections({});
                    setMatchChecked(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{languageMode === 'en' ? 'Try again' : 'Làm lại'}</span>
                </button>
              </>
            )}
          </div>

          {renderNextTabStep(matchChecked)}
        </div>
      )}

      {/* ============================================================
          S1: PERSONAL Q&A (A0 -> Early B1) + LIVE SPEAK RECORDER + T3
         ============================================================ */}
      {activeTab === 's1_qa' && personalQa.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? '1) Listen to the question → 2) Tap the mic to record 2–3 natural sentences → 3) Listen back and move to the next question.'
              : '1) Bấm Nghe hỏi → 2) Bấm nút micro nói trả lời 2–3 câu ngắn → 3) Nghe lại giọng mình rồi chuyển sang câu tiếp theo.'}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {personalQa.map((q, idx) => {
              const spoken = Boolean(recordedTakes[`s1-${q.id}`]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setS1Index(idx)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    s1Index === idx
                      ? 'bg-[#00897B] text-white'
                      : spoken
                        ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 text-[#047857] dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {spoken && <Check className="w-3 h-3 shrink-0" />}
                  <span>
                    {languageMode === 'en' ? `Question ${idx + 1}` : `Câu hỏi ${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>

          {(() => {
            const current = personalQa[s1Index] || personalQa[0];
            const takeKey = `s1-${current.id}`;
            const s1TargetSec = Math.min(35, Math.max(20, profile.soloSpeakingSec));
            return (
              <div className="bg-[#FAFAFB] dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {current.questionEn}
                    </p>
                    {languageMode !== 'en' && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {current.questionVi}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => playClip(current.id, current.questionEn, 'B')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{languageMode === 'en' ? 'Listen' : 'Nghe hỏi'}</span>
                  </button>
                </div>

                {/* Live Speak & Record Button right inside the question */}
                <InlineSpeakRecorder
                  taskKey={takeKey}
                  languageMode={languageMode}
                  targetSec={s1TargetSec}
                  buttonLabelVi="Bấm để nói trả lời"
                  buttonLabelEn="Tap to Answer Aloud"
                  savedTake={recordedTakes[takeKey]}
                  onSaveTake={handleSaveTake}
                  onStartSpeaking={() => setPlayingId(null)}
                  aiContext={{
                    promptEn: current.questionEn,
                    lessonTitle: lesson.title.en,
                    cefrLevel: profile.stageCode,
                    targetChunks: targetVocab.map((v) => v.word),
                    activityType: 'S1 Personal Q&A',
                  }}
                />

                <div className="pt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowScaffoldPeek((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B]"
                  >
                    {showScaffoldPeek ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {showScaffoldPeek
                        ? languageMode === 'en'
                          ? 'Hide frame'
                          : 'Ẩn gợi ý khung câu'
                        : languageMode === 'en'
                          ? 'Show starter frame'
                          : 'Hiện khung câu gợi ý'}
                    </span>
                  </button>

                  {showScaffoldPeek && (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-1 text-xs">
                      <p className="text-slate-700 dark:text-slate-200">
                        <strong className="text-[#00897B] dark:text-emerald-400">
                          {languageMode === 'en' ? 'Starter:' : 'Khung mở đầu:'}
                        </strong>{' '}
                        {current.starterFrameEn}
                      </p>
                      {profile.scaffolding === 'full' && (
                        <p className="text-slate-500 dark:text-slate-400 italic">
                          {languageMode === 'en' ? 'Example:' : 'Gợi ý câu mẫu:'}{' '}
                          “{current.sampleAnswerEn}”
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    disabled={s1Index === 0}
                    onClick={() => setS1Index((i) => Math.max(0, i - 1))}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40"
                  >
                    {languageMode === 'en' ? 'Previous' : 'Câu trước'}
                  </button>
                  {s1Index < personalQa.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setS1Index((i) => i + 1)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white"
                    >
                      <span>{languageMode === 'en' ? 'Next question' : 'Câu tiếp theo'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
                      {languageMode === 'en'
                        ? 'All personal questions ready!'
                        : 'Đã tới câu hỏi cuối của phần này!'}
                    </span>
                  )}
                </div>
              </div>
            );
          })()}

          {renderTargetChunksChecklist()}
          {renderNextTabStep(completedTabs.s1_qa)}
        </div>
      )}

      {/* ============================================================
          S2: SOLO PHOTO SPEAKING WITH LIVE SPEAK RECORDER + T3
         ============================================================ */}
      {activeTab === 's2_photo' && photoSpeaking && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? photoSpeaking.photos.length === 2
                ? `1) Compare both photos → 2) Tap Speak to record ~${profile.soloSpeakingSec}s → 3) Listen back, get AI feedback & tick phrases you used.`
                : `1) Look at the scene → 2) Tap Speak to talk for ~${profile.soloSpeakingSec}s → 3) Listen back, get AI feedback & tick phrases you used.`
              : photoSpeaking.photos.length === 2
                ? `1) Quan sát 2 bức ảnh → 2) Bấm nói & đếm giờ liền mạch khoảng ${profile.soloSpeakingSec} giây → 3) Nghe lại, bấm AI chấm sửa rồi tích các cụm đã dùng.`
                : `1) Quan sát ảnh → 2) Bấm nói & đếm giờ liền mạch khoảng ${profile.soloSpeakingSec} giây → 3) Nghe lại, bấm AI chấm sửa rồi tích các cụm đã dùng.`}
          </p>

          {/* 1 Photo (A2-B1) or 2 Contrasting Photos Side-by-Side (B1-C2) */}
          <div
            className={`grid gap-3 ${
              photoSpeaking.photos.length === 2
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            {photoSpeaking.photos.map((p, idx) => (
              <figure
                key={idx}
                className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800"
              >
                <img
                  src={photoFallbacks[idx] ? p.fallbackSrc : p.src}
                  alt={languageMode === 'en' ? p.captionEn : p.captionVi}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setPhotoFallbacks((prev) => ({ ...prev, [idx]: true }))
                  }
                  className={`w-full object-cover ${
                    photoSpeaking.photos.length === 2 ? 'h-40 sm:h-44' : 'h-48 sm:h-56'
                  }`}
                  loading="lazy"
                />
                <figcaption className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800">
                  {languageMode === 'en' ? p.captionEn : p.captionVi}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="bg-[#FAFAFB] dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                {languageMode === 'en' ? photoSpeaking.promptEn : photoSpeaking.promptVi}
              </p>
              {languageMode === 'bilingual' && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {photoSpeaking.promptEn}
                </p>
              )}
            </div>

            {/* Live One-Tap Mic + Timer Recorder */}
            <InlineSpeakRecorder
              taskKey="s2-photo"
              languageMode={languageMode}
              targetSec={profile.soloSpeakingSec}
              buttonLabelVi={`Bấm để nói (${profile.soloSpeakingSec}s)`}
              buttonLabelEn={`Tap to Speak (${profile.soloSpeakingSec}s)`}
              savedTake={recordedTakes['s2-photo']}
              onSaveTake={handleSaveTake}
              onStartSpeaking={() => setPlayingId(null)}
              aiContext={{
                promptEn: photoSpeaking.promptEn,
                lessonTitle: lesson.title.en,
                cefrLevel: profile.stageCode,
                targetChunks: targetVocab.map((v) => v.word),
                activityType: 'S2 Photo Speaking',
              }}
            />

            <div className="pt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => setShowScaffoldPeek((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B]"
              >
                {showScaffoldPeek ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                <span>
                  {showScaffoldPeek
                    ? languageMode === 'en'
                      ? 'Hide speaking cues'
                      : 'Ẩn gợi ý triển khai ý'
                    : languageMode === 'en'
                      ? 'Show speaking cues'
                      : 'Hiện 3 ý gợi ý nhanh'}
                </span>
              </button>

              {showScaffoldPeek && (
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 list-disc list-inside">
                  {(languageMode === 'en'
                    ? photoSpeaking.guidePointsEn
                    : photoSpeaking.guidePointsVi
                  ).map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {renderTargetChunksChecklist()}
          {renderNextTabStep(completedTabs.s2_photo)}
        </div>
      )}

      {/* ============================================================
          S3: PAIR DISCUSSION TASK BY OPTIONS / PHOTOS + LIVE SPEAK RECORDER
         ============================================================ */}
      {activeTab === 's3_pair' && pairTask && (
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
              {languageMode === 'en' ? pairTask.scenarioEn : pairTask.scenarioVi}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? `Step 1: Pick the option you prefer below → Step 2: Listen to ${pairTask.partnerName} and tap the mic to reply across 3 turns.`
                : `Bước 1: Bấm chọn nhanh 1 phương án bạn nghiêng về → Bước 2: Nghe ${pairTask.partnerName} nói rồi bấm nút micro trả lời qua 3 lượt.`}
            </p>
          </div>

          {/* 3 Visual Real-Life Options to Weigh */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {pairTask.options.map((opt) => {
              const selected = s3ChosenOptId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setS3ChosenOptId(opt.id)}
                  className={`text-left rounded-xl overflow-hidden border-2 transition-all bg-white dark:bg-slate-900 ${
                    selected
                      ? 'border-[#00897B] ring-2 ring-emerald-200/80 dark:ring-emerald-900/60'
                      : 'border-slate-200 dark:border-slate-800 hover:border-[#00897B]/60'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={opt.sceneSrc}
                      alt={languageMode === 'en' ? opt.titleEn : opt.titleVi}
                      referrerPolicy="no-referrer"
                      className="w-full h-24 object-cover"
                      loading="lazy"
                    />
                    {selected && (
                      <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#00897B] text-white text-[10px] font-semibold shadow-xs">
                        <Check className="w-3 h-3" />
                        <span>{languageMode === 'en' ? 'Picked' : 'Đã chọn'}</span>
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 space-y-1">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {languageMode === 'en' ? opt.titleEn : opt.titleVi}
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      + {opt.proEn}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      − {opt.conEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 3-Turn Interactive Partner Dialogue with Live Speak Button */}
          <div className="bg-[#FAFAFB] dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {pairTask.turns.map((t, idx) => {
                  const spoken = Boolean(recordedTakes[`s3-turn-${t.step}`]);
                  return (
                    <button
                      key={t.step}
                      type="button"
                      onClick={() => setS3TurnIndex(idx)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                        s3TurnIndex === idx
                          ? 'bg-[#00897B] text-white'
                          : spoken
                            ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 text-[#047857] dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {spoken && <Check className="w-3 h-3 shrink-0" />}
                      <span>{languageMode === 'en' ? `Turn ${t.step}` : `Lượt ${t.step}/3`}</span>
                    </button>
                  );
                })}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en'
                  ? `Partner: ${pairTask.partnerName}`
                  : `Bạn cặp: ${pairTask.partnerName}`}
              </span>
            </div>

            {(() => {
              const turn = pairTask.turns[s3TurnIndex] || pairTask.turns[0];
              const takeKey = `s3-turn-${turn.step}`;
              return (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-[#00897B] dark:text-emerald-400">
                        {pairTask.partnerName}:
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        “{turn.partnerAudioEn}”
                      </p>
                      {languageMode !== 'en' && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {turn.partnerVi}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        playClip(`s3-turn-${turn.step}`, turn.partnerAudioEn, 'B')
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{languageMode === 'en' ? 'Listen' : 'Nghe'}</span>
                    </button>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1">
                    <p className="font-semibold">
                      {languageMode === 'en' ? 'Your turn aloud:' : 'Nhiệm vụ lượt nói của bạn:'}{' '}
                      <span className="font-normal">
                        {languageMode === 'en' ? turn.yourGoalEn : turn.yourGoalVi}
                      </span>
                    </p>
                    {showScaffoldPeek && profile.scaffolding !== 'none' && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                        {languageMode === 'en' ? 'Frame:' : 'Gợi ý mở lời:'} {turn.frameEn}
                      </p>
                    )}
                  </div>

                  {/* Live Speak & Record Control right under the learner's turn goal */}
                  <InlineSpeakRecorder
                    taskKey={takeKey}
                    languageMode={languageMode}
                    targetSec={Math.max(20, Math.min(35, profile.followUpSec || 30))}
                    buttonLabelVi={`Bấm để nói trả lời ${pairTask.partnerName}`}
                    buttonLabelEn={`Tap to Reply to ${pairTask.partnerName}`}
                    savedTake={recordedTakes[takeKey]}
                    onSaveTake={handleSaveTake}
                    onStartSpeaking={() => setPlayingId(null)}
                    aiContext={{
                      promptEn: `${pairTask.scenarioEn} Partner ${pairTask.partnerName} asks: "${turn.partnerAudioEn}" Goal: ${turn.yourGoalEn}`,
                      lessonTitle: lesson.title.en,
                      cefrLevel: profile.stageCode,
                      targetChunks: targetVocab.map((v) => v.word),
                      activityType: 'S3 Pair Discussion',
                    }}
                  />

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      disabled={s3TurnIndex === 0}
                      onClick={() => setS3TurnIndex((i) => Math.max(0, i - 1))}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40"
                    >
                      {languageMode === 'en' ? 'Previous turn' : 'Lượt trước'}
                    </button>
                    {s3TurnIndex < pairTask.turns.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setS3TurnIndex((i) => i + 1)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white"
                      >
                        <span>{languageMode === 'en' ? 'Next turn' : 'Sang lượt tiếp'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
                        {languageMode === 'en'
                          ? 'Final turn — wrap up your joint plan!'
                          : 'Lượt cuối — chốt phương án cùng bạn cặp nhé!'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {renderTargetChunksChecklist()}
          {renderNextTabStep(completedTabs.s3_pair)}
        </div>
      )}

      {/* ============================================================
          S4: EXTENDED DISCUSSION — OPINION, REASONS & PUSHBACK + LIVE RECORDER
         ============================================================ */}
      {activeTab === 's4_discuss' && extendedDiscuss.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? '1) Listen to the discussion prompt → 2) Tap Speak to share your view with reasons and examples → 3) Listen back and continue.'
              : '1) Nghe câu hỏi thảo luận → 2) Bấm nút micro để nêu rõ quan điểm, lý do và ví dụ thực tế → 3) Nghe lại rồi sang câu tiếp theo.'}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {extendedDiscuss.map((item, idx) => {
              const spoken = Boolean(recordedTakes[`s4-${item.id}`]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setS4Index(idx)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    s4Index === idx
                      ? 'bg-[#00897B] text-white'
                      : spoken
                        ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 text-[#047857] dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {spoken && <Check className="w-3 h-3 shrink-0" />}
                  <span>
                    {idx + 1}. {languageMode === 'en' ? item.tagEn : item.tagVi}
                  </span>
                </button>
              );
            })}
          </div>

          {(() => {
            const current = extendedDiscuss[s4Index] || extendedDiscuss[0];
            const takeKey = `s4-${current.id}`;
            const sec = current.targetSec || profile.followUpSec || 35;
            return (
              <div className="bg-[#FAFAFB] dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {current.questionEn}
                    </p>
                    {languageMode !== 'en' && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {current.questionVi}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => playClip(current.id, current.questionEn, 'B')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{languageMode === 'en' ? 'Listen' : 'Nghe hỏi'}</span>
                  </button>
                </div>

                {/* Live Speak & Record Button right inside S4 */}
                <InlineSpeakRecorder
                  taskKey={takeKey}
                  languageMode={languageMode}
                  targetSec={sec}
                  buttonLabelVi={`Bấm để trình bày quan điểm (~${sec}s)`}
                  buttonLabelEn={`Tap to Share Your View (~${sec}s)`}
                  savedTake={recordedTakes[takeKey]}
                  onSaveTake={handleSaveTake}
                  onStartSpeaking={() => setPlayingId(null)}
                  aiContext={{
                    promptEn: current.questionEn,
                    lessonTitle: lesson.title.en,
                    cefrLevel: profile.stageCode,
                    targetChunks: targetVocab.map((v) => v.word),
                    activityType: 'S4 Extended Discussion',
                  }}
                />

                <div className="pt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowScaffoldPeek((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B]"
                  >
                    {showScaffoldPeek ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {showScaffoldPeek
                        ? languageMode === 'en'
                          ? 'Hide talking angles'
                          : 'Ẩn gợi ý góc lập luận'
                        : languageMode === 'en'
                          ? 'Show talking angles'
                          : 'Hiện 3 góc lập luận'}
                    </span>
                  </button>

                  {showScaffoldPeek && (
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 list-disc list-inside">
                      {current.angleHintsEn.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    disabled={s4Index === 0}
                    onClick={() => setS4Index((i) => Math.max(0, i - 1))}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40"
                  >
                    {languageMode === 'en' ? 'Previous' : 'Câu trước'}
                  </button>
                  {s4Index < extendedDiscuss.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setS4Index((i) => i + 1)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white"
                    >
                      <span>{languageMode === 'en' ? 'Next question' : 'Câu tiếp theo'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
                      {languageMode === 'en'
                        ? 'Finished all discussion prompts!'
                        : 'Hoàn thành trọn phần thảo luận!'}
                    </span>
                  )}
                </div>
              </div>
            );
          })()}

          {renderTargetChunksChecklist()}
          {renderNextTabStep(completedTabs.s4_discuss)}
        </div>
      )}
    </section>
  );
};
