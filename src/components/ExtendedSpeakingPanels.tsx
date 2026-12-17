import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Volume2,
} from 'lucide-react';
import { LanguageMode, LessonDay } from '../types/curriculum';
import { LabTabId, LessonDifficultyProfile } from '../utils/levelProfile';
import {
  InfoTransferTask,
  MissingInfoTask,
  StorytellingTask,
  StructuredPresentationTask,
} from '../utils/extendedPracticeBuilders';
import { InlineSpeakRecorder, RecordedTake } from './InlineSpeakRecorder';

export interface ExtendedSpeakingPanelsProps {
  activeTab: LabTabId;
  lesson: LessonDay;
  languageMode: LanguageMode;
  profile: LessonDifficultyProfile;
  playingId: string | null;
  loadingAudioId: string | null;
  playClip: (id: string, text: string, speaker?: 'A' | 'B') => void;
  stopAudioState: () => void;
  recordedTakes: Record<string, RecordedTake>;
  onSaveTake: (taskKey: string, take: RecordedTake | null) => void;
  targetChunkWords: string[];
  missingInfoTask: MissingInfoTask | null;
  storyTask: StorytellingTask | null;
  transferTask: InfoTransferTask | null;
  presentationTask: StructuredPresentationTask | null;
  renderTargetChunksChecklist: () => React.ReactNode;
  renderNextTabStep: (emphasize?: boolean) => React.ReactNode;
}

export const ExtendedSpeakingPanels: React.FC<ExtendedSpeakingPanelsProps> = ({
  activeTab,
  lesson,
  languageMode,
  profile,
  playingId,
  loadingAudioId,
  playClip,
  stopAudioState,
  recordedTakes,
  onSaveTake,
  targetChunkWords,
  missingInfoTask,
  storyTask,
  transferTask,
  presentationTask,
  renderTargetChunksChecklist,
  renderNextTabStep,
}) => {
  // S8 Missing Info state
  const [activeGapRowId, setActiveGapRowId] = useState<string | null>(null);
  const [revealedGaps, setRevealedGaps] = useState<Record<string, boolean>>({});
  const [showGapHint, setShowGapHint] = useState(profile.scaffolding !== 'none');

  // S10 Info Transfer notes visibility
  const [hideTransferNotes, setHideTransferNotes] = useState(
    Boolean(transferTask?.hideNotesByDefault)
  );

  // S12 Presentation cue visibility
  const [showPresHints, setShowPresHints] = useState(profile.scaffolding !== 'none');

  useEffect(() => {
    const firstMissing = missingInfoTask?.rows.find((r) => r.isMissing)?.id ?? null;
    setActiveGapRowId(firstMissing);
    setRevealedGaps({});
    setShowGapHint(profile.scaffolding !== 'none');
    setHideTransferNotes(Boolean(transferTask?.hideNotesByDefault));
    setShowPresHints(profile.scaffolding !== 'none');
  }, [lesson.id, missingInfoTask, transferTask, profile.scaffolding]);

  // ============================================================
  // 1. S8: IDENTIFY MISSING INFORMATION (Information Gap Speaking)
  // ============================================================
  if (activeTab === 's8_missing' && missingInfoTask) {
    const missingRows = missingInfoTask.rows.filter((r) => r.isMissing);
    const activeRow =
      missingRows.find((r) => r.id === activeGapRowId) || missingRows[0] || null;
    const isDone = missingRows.some((r) => Boolean(recordedTakes[`s8-${r.id}`]));

    return (
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {languageMode === 'en' ? missingInfoTask.scenarioEn : missingInfoTask.scenarioVi}
        </p>

        {/* Crisp 5-Row Info Card Table with interactive Missing Cells */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              {languageMode === 'en'
                ? missingInfoTask.cardTitleEn
                : missingInfoTask.cardTitleVi}
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {Object.values(revealedGaps).filter(Boolean).length}/{missingRows.length}{' '}
              {languageMode === 'en' ? 'filled' : 'ô đã điền'}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {missingInfoTask.rows.map((row) => {
              const revealed = Boolean(revealedGaps[row.id]);
              const isSelected = activeRow?.id === row.id;
              const spoken = Boolean(recordedTakes[`s8-${row.id}`]);

              return (
                <div
                  key={row.id}
                  onClick={() => {
                    if (row.isMissing) setActiveGapRowId(row.id);
                  }}
                  className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm transition-colors ${
                    row.isMissing
                      ? isSelected
                        ? 'bg-[#F0FDFA] dark:bg-emerald-950/35 cursor-pointer'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer'
                      : ''
                  }`}
                >
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {languageMode === 'en' ? row.fieldEn : row.fieldVi}
                  </span>

                  {!row.isMissing ? (
                    <span className="text-slate-600 dark:text-slate-300">
                      {languageMode === 'en' ? row.givenValueEn : row.givenValueVi}
                    </span>
                  ) : revealed ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#047857] dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {languageMode === 'en' ? row.revealedValueEn : row.revealedValueVi}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#00897B] dark:text-emerald-400">
                      {spoken ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {languageMode === 'en' ? '[ Missing — ask aloud ]' : '[ Còn thiếu — bấm hỏi ]'}
                      </span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Missing Field Speaking Station */}
        {activeRow && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/60 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {missingRows.map((mr, idx) => {
                  const spoken = Boolean(recordedTakes[`s8-${mr.id}`]);
                  return (
                    <button
                      key={mr.id}
                      type="button"
                      onClick={() => setActiveGapRowId(mr.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        activeRow.id === mr.id
                          ? 'bg-[#00897B] text-white'
                          : spoken
                            ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 text-[#047857] dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {spoken && <Check className="w-3 h-3 shrink-0" />}
                      <span>
                        {idx + 1}. {languageMode === 'en' ? mr.fieldEn : mr.fieldVi}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {languageMode === 'en' ? activeRow.askPromptEn : activeRow.askPromptVi}
            </p>

            <InlineSpeakRecorder
              taskKey={`s8-${activeRow.id}`}
              languageMode={languageMode}
              targetSec={15}
              buttonLabelVi={`Nói câu hỏi cho ${missingInfoTask.partnerName}`}
              buttonLabelEn={`Ask ${missingInfoTask.partnerName} Aloud`}
              savedTake={recordedTakes[`s8-${activeRow.id}`]}
              onSaveTake={onSaveTake}
              onStartSpeaking={stopAudioState}
              aiContext={{
                promptEn: `Information Gap task: ${activeRow.askPromptEn}. Learner must ask a clear, polite English question to obtain the missing "${activeRow.fieldEn}" detail.`,
                lessonTitle: lesson.title.en,
                cefrLevel: profile.stageCode,
                targetChunks: targetChunkWords,
                activityType: 'S8 Identify Missing Information',
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowGapHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B]"
              >
                {showGapHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>
                  {showGapHint
                    ? languageMode === 'en'
                      ? 'Hide sample question'
                      : 'Ẩn câu hỏi gợi ý'
                    : languageMode === 'en'
                      ? 'Show sample question'
                      : 'Xem câu hỏi gợi ý'}
                </span>
              </button>

              {activeRow.partnerAnswerAudioEn && (
                <button
                  type="button"
                  onClick={() => {
                    setRevealedGaps((prev) => ({ ...prev, [activeRow.id]: true }));
                    playClip(
                      `s8-reply-${activeRow.id}`,
                      activeRow.partnerAnswerAudioEn!,
                      'B'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white transition-colors whitespace-nowrap"
                >
                  {loadingAudioId === `s8-reply-${activeRow.id}` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {languageMode === 'en'
                      ? `Hear ${missingInfoTask.partnerName}’s Answer & Fill`
                      : `Nghe ${missingInfoTask.partnerName} trả lời & điền ô`}
                  </span>
                </button>
              )}
            </div>

            {showGapHint && activeRow.starterQuestionEn && (
              <div className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-200">
                <strong className="text-[#00897B] dark:text-emerald-400">
                  {languageMode === 'en' ? 'Sample question:' : 'Câu hỏi mẫu:'}
                </strong>{' '}
                “{activeRow.starterQuestionEn}”
              </div>
            )}

            {revealedGaps[activeRow.id] && activeRow.partnerAnswerAudioEn && (
              <div className="text-xs bg-[#F0FDF4] dark:bg-emerald-950/35 border border-[#86EFAC] dark:border-emerald-800 rounded-lg px-3 py-2 text-[#14532D] dark:text-emerald-200">
                <strong>{missingInfoTask.partnerName}:</strong> “{activeRow.partnerAnswerAudioEn}”
              </div>
            )}
          </div>
        )}

        {renderTargetChunksChecklist()}
        {renderNextTabStep(isDone)}
      </div>
    );
  }

  // ============================================================
  // 2. S9: 4-STEP GUIDED STORYTELLING (A0–B2)
  // ============================================================
  if (activeTab === 's9_story' && storyTask) {
    const takeKey = 's9-story';
    const isDone = Boolean(recordedTakes[takeKey]);

    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
            {languageMode === 'en' ? storyTask.titleEn : storyTask.titleVi}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en'
              ? `Connect all 4 beats into one smooth ~${storyTask.targetSec}s story using the linking phrases below.`
              : `Nối liền mạch cả 4 bước thành 1 câu chuyện tự nhiên khoảng ${storyTask.targetSec} giây với các từ nối gợi ý.`}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {storyTask.beats.map((b) => (
            <div
              key={b.step}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-900 dark:text-white">
                  <span className="font-mono text-[#00897B] dark:text-emerald-400 mr-1">
                    0{b.step}.
                  </span>
                  {languageMode === 'en' ? b.labelEn : b.labelVi}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#00897B] dark:text-emerald-400">
                  {b.connectorEn}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {languageMode === 'en' ? b.promptEn : b.promptVi}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/60 p-4 space-y-3">
          {profile.scaffolding !== 'none' && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              <strong className="text-[#00897B] dark:text-emerald-400">
                {languageMode === 'en' ? 'Opening line idea:' : 'Gợi ý mở chuyện:'}
              </strong>{' '}
              “{storyTask.modelOpeningEn}”
            </p>
          )}

          <InlineSpeakRecorder
            taskKey={takeKey}
            languageMode={languageMode}
            targetSec={storyTask.targetSec}
            buttonLabelVi={`Bấm kể câu chuyện (~${storyTask.targetSec}s)`}
            buttonLabelEn={`Tap to Tell Your Story (~${storyTask.targetSec}s)`}
            savedTake={recordedTakes[takeKey]}
            onSaveTake={onSaveTake}
            onStartSpeaking={stopAudioState}
            aiContext={{
              promptEn: `${storyTask.titleEn}. Connect 4 stages (Setting -> Main Event -> Twist -> Outcome) with natural time connectors.`,
              lessonTitle: lesson.title.en,
              cefrLevel: profile.stageCode,
              targetChunks: targetChunkWords,
              activityType: 'S9 Guided Storytelling',
            }}
          />
        </div>

        {renderTargetChunksChecklist()}
        {renderNextTabStep(isDone)}
      </div>
    );
  }

  // ============================================================
  // 3. S10: INFORMATION TRANSFER — LISTEN/READ & RETELL (A2+–C2)
  // ============================================================
  if (activeTab === 's10_transfer' && transferTask) {
    const takeKey = 's10-transfer';
    const isDone = Boolean(recordedTakes[takeKey]);

    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
            {languageMode === 'en' ? transferTask.audienceEn : transferTask.audienceVi}
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en' ? transferTask.missionEn : transferTask.missionVi}
          </p>
        </div>

        {/* Source Audio & Data Brief Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {languageMode === 'en' ? transferTask.headlineEn : transferTask.headlineVi}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  playClip(transferTask.id, transferTask.sourceAudioEn, 'B')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white transition-colors whitespace-nowrap"
              >
                {loadingAudioId === transferTask.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {playingId === transferTask.id
                    ? languageMode === 'en'
                      ? 'Stop audio'
                      : 'Dừng nghe'
                    : languageMode === 'en'
                      ? 'Hear source brief'
                      : 'Nghe bản tin nguồn'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setHideTransferNotes((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#00897B] whitespace-nowrap"
              >
                {hideTransferNotes ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                <span>
                  {hideTransferNotes
                    ? languageMode === 'en'
                      ? 'Show data'
                      : 'Hiện bảng'
                    : languageMode === 'en'
                      ? 'Hide while speaking'
                      : 'Ẩn bảng khi nói'}
                </span>
              </button>
            </div>
          </div>

          {!hideTransferNotes ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {transferTask.facts.map((f, i) => (
                <div
                  key={i}
                  className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 text-xs sm:text-sm"
                >
                  <span className="sm:col-span-3 font-semibold text-slate-500 dark:text-slate-400">
                    {languageMode === 'en' ? f.labelEn : f.labelVi}
                  </span>
                  <span className="sm:col-span-9 text-slate-800 dark:text-slate-100 leading-relaxed">
                    {languageMode === 'en' ? f.valueEn : f.valueVi}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? 'Source notes hidden — retell the key message naturally from memory!'
                : 'Đã ẩn bảng gốc — hãy thuật lại nội dung chính bằng cách diễn đạt tự nhiên của bạn!'}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/60 p-4 space-y-3">
          <InlineSpeakRecorder
            taskKey={takeKey}
            languageMode={languageMode}
            targetSec={transferTask.targetSec}
            buttonLabelVi={`Thuật lại bằng lời của bạn (~${transferTask.targetSec}s)`}
            buttonLabelEn={`Retell in Your Own Words (~${transferTask.targetSec}s)`}
            savedTake={recordedTakes[takeKey]}
            onSaveTake={onSaveTake}
            onStartSpeaking={stopAudioState}
            aiContext={{
              promptEn: `Information Transfer (Listen & Retell): ${transferTask.missionEn}. Source brief: "${transferTask.sourceAudioEn}". Evaluate clarity, accuracy, and natural paraphrasing.`,
              lessonTitle: lesson.title.en,
              cefrLevel: profile.stageCode,
              targetChunks: targetChunkWords,
              activityType: 'S10 Information Transfer',
            }}
          />

          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside pt-1 border-t border-slate-200/80 dark:border-slate-800">
            {transferTask.paraphraseTipsEn.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>

        {renderTargetChunksChecklist()}
        {renderNextTabStep(isDone)}
      </div>
    );
  }

  // ============================================================
  // 4. S12 / S13: PREP / STAR MINI-PRESENTATION + TOUGH Q&A (B1–C2)
  // ============================================================
  if (activeTab === 's12_present' && presentationTask) {
    const mainKey = 's12-main';
    const qaKey = 's12-qa';
    const isDone = Boolean(recordedTakes[mainKey]);

    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
            {presentationTask.framework === 'STAR'
              ? languageMode === 'en'
                ? 'STAR Framework · Situation → Task → Action → Result'
                : 'Khung STAR · Tình huống → Mục tiêu → Hành động → Kết quả'
              : languageMode === 'en'
                ? 'PREP Framework · Point → Reason → Example → Point'
                : 'Khung PREP · Luận điểm → Lý do → Ví dụ → Chốt ý'}
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
            {languageMode === 'en' ? presentationTask.topicEn : presentationTask.topicVi}
          </p>
        </div>

        {/* 4-Card Structured Deck */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {presentationTask.blocks.map((blk, i) => (
            <div
              key={`${blk.code}-${i}`}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-3.5 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-slate-900 dark:bg-emerald-600 text-white font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
                  {blk.code}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {languageMode === 'en' ? blk.nameEn : blk.nameVi}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {languageMode === 'en' ? blk.guideEn : blk.guideVi}
              </p>
              {showPresHints && (
                <p className="text-[11px] italic text-[#00897B] dark:text-emerald-400">
                  “{blk.starterEn}”
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {languageMode === 'en'
                ? `Part 1 · Deliver your ${presentationTask.framework} talk`
                : `Phần 1 · Trình bày bài nói theo khung ${presentationTask.framework}`}
            </span>
            <button
              type="button"
              onClick={() => setShowPresHints((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#00897B]"
            >
              {showPresHints ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>
                {showPresHints
                  ? languageMode === 'en'
                    ? 'Hide starters'
                    : 'Ẩn câu mở'
                  : languageMode === 'en'
                    ? 'Show starters'
                    : 'Hiện câu mở'}
              </span>
            </button>
          </div>

          <InlineSpeakRecorder
            taskKey={mainKey}
            languageMode={languageMode}
            targetSec={presentationTask.targetSec}
            buttonLabelVi={`Trình bày khung ${presentationTask.framework} (~${presentationTask.targetSec}s)`}
            buttonLabelEn={`Deliver ${presentationTask.framework} Talk (~${presentationTask.targetSec}s)`}
            savedTake={recordedTakes[mainKey]}
            onSaveTake={onSaveTake}
            onStartSpeaking={stopAudioState}
            aiContext={{
              promptEn: `${presentationTask.topicEn} using the ${presentationTask.framework} structure clearly and persuasively.`,
              lessonTitle: lesson.title.en,
              cefrLevel: profile.stageCode,
              targetChunks: targetChunkWords,
              activityType: `S12 ${presentationTask.framework} Presentation`,
            }}
          />
        </div>

        {/* Part 2: Live Tough Q&A Pushback (B1+–C2) */}
        {presentationTask.followUpQa && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {languageMode === 'en'
                    ? `Part 2 · Tough Q&A from ${presentationTask.followUpQa.interviewerName}`
                    : `Phần 2 · Câu hỏi phản biện Q&A từ ${presentationTask.followUpQa.interviewerName}`}
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                  “{presentationTask.followUpQa.questionEn}”
                </p>
                {languageMode !== 'en' && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {presentationTask.followUpQa.questionVi}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  playClip(
                    `${presentationTask.id}-qa`,
                    presentationTask.followUpQa!.questionEn,
                    'B'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
              >
                {loadingAudioId === `${presentationTask.id}-qa` ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>{languageMode === 'en' ? 'Hear Q&A' : 'Nghe câu hỏi'}</span>
              </button>
            </div>

            <p className="text-xs text-[#00897B] dark:text-emerald-400 font-medium">
              {languageMode === 'en'
                ? `Tactic: ${presentationTask.followUpQa.tacticEn}`
                : `Chiến thuật đáp: ${presentationTask.followUpQa.tacticVi}`}
            </p>

            <InlineSpeakRecorder
              taskKey={qaKey}
              languageMode={languageMode}
              targetSec={presentationTask.followUpQa.targetSec}
              buttonLabelVi={`Trả lời phản biện Q&A (~${presentationTask.followUpQa.targetSec}s)`}
              buttonLabelEn={`Respond to Q&A Pushback (~${presentationTask.followUpQa.targetSec}s)`}
              savedTake={recordedTakes[qaKey]}
              onSaveTake={onSaveTake}
              onStartSpeaking={stopAudioState}
              aiContext={{
                promptEn: `Tough Q&A pushback from ${presentationTask.followUpQa.interviewerName}: "${presentationTask.followUpQa.questionEn}"`,
                lessonTitle: lesson.title.en,
                cefrLevel: profile.stageCode,
                targetChunks: targetChunkWords,
                activityType: 'S14 Q&A Pushback',
              }}
            />
          </div>
        )}

        {renderTargetChunksChecklist()}
        {renderNextTabStep(isDone)}
      </div>
    );
  }

  return null;
};
