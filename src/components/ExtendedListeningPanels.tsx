import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import { LabTabId, LessonDifficultyProfile } from '../utils/levelProfile';
import {
  ImpliedMeaningItem,
  MakeDecisionTask,
  NumberSpellingItem,
  OddOneOutItem,
  SequenceOrderingTask,
  SoundDrillItem,
  TfngAnswer,
  TfngTask,
} from '../utils/extendedPracticeBuilders';
import { normalizeAnswer } from '../utils/practiceBuilders';

export interface ExtendedListeningPanelsProps {
  activeTab: LabTabId;
  lessonId: string;
  languageMode: LanguageMode;
  profile: LessonDifficultyProfile;
  playingId: string | null;
  loadingAudioId: string | null;
  listenCounts: Record<string, number>;
  playClip: (id: string, text: string, speaker?: 'A' | 'B') => void;
  oddOneOut: OddOneOutItem[];
  soundDrill: SoundDrillItem[];
  numbersSpelling: NumberSpellingItem[];
  sequenceTask: SequenceOrderingTask | null;
  tfngTask: TfngTask | null;
  decisionTask: MakeDecisionTask | null;
  impliedMeaning: ImpliedMeaningItem[];
  onCompleteChange: (tab: LabTabId, done: boolean) => void;
  renderNextTabStep: (emphasize?: boolean) => React.ReactNode;
}

export const ExtendedListeningPanels: React.FC<ExtendedListeningPanelsProps> = ({
  activeTab,
  lessonId,
  languageMode,
  profile,
  playingId,
  loadingAudioId,
  listenCounts,
  playClip,
  oddOneOut,
  soundDrill,
  numbersSpelling,
  sequenceTask,
  tfngTask,
  decisionTask,
  impliedMeaning,
  onCompleteChange,
  renderNextTabStep,
}) => {
  // Odd One Out state
  const [oddPicked, setOddPicked] = useState<Record<string, string>>({});
  // L7 Sound state
  const [soundPicked, setSoundPicked] = useState<Record<string, string>>({});
  // L6 Numbers/Spelling state
  const [numInputs, setNumInputs] = useState<Record<string, string>>({});
  const [numChecked, setNumChecked] = useState(false);
  // L9 Sequence Ordering state
  const [seqOrderIds, setSeqOrderIds] = useState<string[]>([]);
  const [seqChecked, setSeqChecked] = useState(false);
  // L11 TFNG state
  const [tfngPicked, setTfngPicked] = useState<Record<string, TfngAnswer>>({});
  const [tfngChecked, setTfngChecked] = useState(false);
  // Make a Decision state
  const [decPickedId, setDecPickedId] = useState<string | null>(null);
  const [decActionId, setDecActionId] = useState<string | null>(null);
  // L13 Implied Meaning state
  const [impliedPicked, setImpliedPicked] = useState<Record<string, string>>({});

  // Reset all state on lesson change
  useEffect(() => {
    setOddPicked({});
    setSoundPicked({});
    setNumInputs({});
    setNumChecked(false);
    setSeqOrderIds(sequenceTask ? sequenceTask.shuffledSteps.map((s) => s.id) : []);
    setSeqChecked(false);
    setTfngPicked({});
    setTfngChecked(false);
    setDecPickedId(null);
    setDecActionId(null);
    setImpliedPicked({});
  }, [lessonId, sequenceTask]);

  // Sync completion flags back to parent
  useEffect(() => {
    const done = oddOneOut.length > 0 && oddOneOut.every((i) => Boolean(oddPicked[i.id]));
    onCompleteChange('l_odd_one', done);
  }, [oddOneOut, oddPicked, onCompleteChange]);

  useEffect(() => {
    const done = soundDrill.length > 0 && soundDrill.every((i) => Boolean(soundPicked[i.id]));
    onCompleteChange('l7_sound', done);
  }, [soundDrill, soundPicked, onCompleteChange]);

  useEffect(() => {
    onCompleteChange('l6_numbers', numChecked);
  }, [numChecked, onCompleteChange]);

  useEffect(() => {
    onCompleteChange('l9_order', seqChecked);
  }, [seqChecked, onCompleteChange]);

  useEffect(() => {
    onCompleteChange('l11_tfng', tfngChecked);
  }, [tfngChecked, onCompleteChange]);

  useEffect(() => {
    const needsAction = Boolean(decisionTask?.actionQuestion);
    const done = Boolean(decPickedId) && (!needsAction || Boolean(decActionId));
    onCompleteChange('l_decision', done);
  }, [decPickedId, decActionId, decisionTask, onCompleteChange]);

  useEffect(() => {
    const done =
      impliedMeaning.length > 0 && impliedMeaning.every((i) => Boolean(impliedPicked[i.id]));
    onCompleteChange('l13_implied', done);
  }, [impliedMeaning, impliedPicked, onCompleteChange]);

  const renderAudioBtn = (
    id: string,
    text: string,
    labelEn: string,
    labelVi: string,
    speaker: 'A' | 'B' = 'A',
    compact = false
  ) => {
    const isLoading = loadingAudioId === id;
    const isPlaying = playingId === id;
    return (
      <button
        type="button"
        onClick={() => playClip(id, text, speaker)}
        className={`inline-flex items-center gap-1.5 font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs'
        } ${
          isPlaying
            ? 'bg-slate-900 dark:bg-emerald-600 text-white'
            : 'bg-[#00897B] hover:bg-[#00796B] text-white'
        }`}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        ) : (
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>
          {isLoading
            ? languageMode === 'en'
              ? 'Loading…'
              : 'Đang tải…'
            : isPlaying
              ? languageMode === 'en'
                ? 'Stop'
                : 'Dừng'
              : languageMode === 'en'
                ? labelEn
                : labelVi}
        </span>
      </button>
    );
  };

  // ============================================================
  // 1. FIND THE ODD ONE OUT (A0–A2)
  // ============================================================
  if (activeTab === 'l_odd_one' && oddOneOut.length > 0) {
    const allDone = oddOneOut.every((i) => Boolean(oddPicked[i.id]));
    return (
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {languageMode === 'en'
            ? 'Listen to all 4 clips (A–D) in each set, then select the ONE item that does not belong.'
            : 'Bấm nghe cả 4 âm thanh (A–D) ở mỗi câu, sau đó chọn 1 đáp án khác biệt nhất về chủ đề, âm hoặc mục đích nói.'}
        </p>

        <div className="space-y-3.5">
          {oddOneOut.map((item) => {
            const pickedId = oddPicked[item.id];
            const isAnswered = Boolean(pickedId);
            const pickedChoice = item.choices.find((c) => c.id === pickedId);
            const allFourAudio = item.choices
              .map((c) => `${c.letter}. ${c.audioText}`)
              .join('. ');

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                    <span className="font-mono text-[#00897B] dark:text-emerald-400 mr-1.5">
                      0{item.index}.
                    </span>
                    {languageMode === 'en' ? item.promptEn : item.promptVi}
                  </div>
                  {renderAudioBtn(
                    `${item.id}-all`,
                    allFourAudio,
                    'Play all 4',
                    'Nghe cả 4',
                    'A',
                    true
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.choices.map((choice) => {
                    const selected = pickedId === choice.id;
                    const showRight = isAnswered && choice.isOdd;
                    const showWrong = isAnswered && selected && !choice.isOdd;
                    const clipId = `${item.id}-${choice.id}`;

                    return (
                      <div
                        key={choice.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                          showRight
                            ? 'bg-[#F0FDF4] dark:bg-emerald-950/35 border-[#16A34A]'
                            : showWrong
                              ? 'bg-[#FEF2F2] dark:bg-rose-950/35 border-[#DC2626]'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => playClip(clipId, choice.audioText, 'A')}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/60 text-slate-800 dark:text-slate-100 hover:text-[#00897B] transition-colors shrink-0"
                        >
                          {loadingAudioId === clipId ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span className="font-mono">{choice.letter}</span>
                        </button>

                        <div className="min-w-0 flex-1 text-xs">
                          {isAnswered ? (
                            <div>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {choice.audioText}
                              </span>
                              {languageMode !== 'en' && (
                                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                  {choice.displayHintVi}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-400">
                              {languageMode === 'en'
                                ? `Listen to option ${choice.letter}`
                                : `Bấm loa nghe đáp án ${choice.letter}`}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setOddPicked((prev) => ({ ...prev, [item.id]: choice.id }))
                          }
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                            showRight
                              ? 'bg-[#16A34A] text-white border-[#16A34A]'
                              : showWrong
                                ? 'bg-[#DC2626] text-white border-[#DC2626]'
                                : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#00897B] hover:text-[#00897B]'
                          }`}
                        >
                          {showRight
                            ? languageMode === 'en'
                              ? 'Odd one'
                              : 'Đáp án khác'
                            : showWrong
                              ? languageMode === 'en'
                                ? 'Not odd'
                                : 'Cùng nhóm'
                              : languageMode === 'en'
                                ? 'Pick'
                                : 'Chọn'}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="flex items-start gap-2 text-xs bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2">
                    {pickedChoice?.isOdd ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#DC2626] dark:text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <span className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {languageMode === 'en' ? item.explanationEn : item.explanationVi}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {renderNextTabStep(allDone)}
      </div>
    );
  }

  // ============================================================
  // 2. L7: SOUND DISCRIMINATION & CONNECTED SPEECH (A0–B1)
  // ============================================================
  if (activeTab === 'l7_sound' && soundDrill.length > 0) {
    const allDone = soundDrill.every((i) => Boolean(soundPicked[i.id]));
    return (
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {soundDrill[0]?.mode === 'connected_speech'
            ? languageMode === 'en'
              ? 'Train your ear for real natural-speed reductions and linked sounds.'
              : 'Luyện tai bắt các cụm nối âm và giảm âm mà người bản xứ dùng hằng ngày.'
            : languageMode === 'en'
              ? 'Listen carefully to the sentence and pick the exact word you heard.'
              : 'Nghe thật kỹ câu mẫu và phân biệt chính xác từ người nói vừa đọc trong cặp âm dễ nhầm.'}
        </p>

        <div className="space-y-3.5">
          {soundDrill.map((item) => {
            const pickedId = soundPicked[item.id];
            const isAnswered = Boolean(pickedId);
            const pickedOpt = item.options.find((o) => o.id === pickedId);
            const listens = listenCounts[item.id] || 0;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {renderAudioBtn(
                      item.id,
                      item.audioText,
                      `Listen ${item.index}`,
                      `Nghe câu ${item.index}`,
                      'A'
                    )}
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {listens}/{profile.requiredListens}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {languageMode === 'en' ? item.focusTagEn : item.focusTagVi}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  {languageMode === 'en' ? item.questionEn : item.questionVi}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {item.options.map((opt) => {
                    const selected = pickedId === opt.id;
                    const showRight = isAnswered && opt.isCorrect;
                    const showWrong = isAnswered && selected && !opt.isCorrect;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setSoundPicked((prev) => ({ ...prev, [item.id]: opt.id }))
                        }
                        className={`text-left rounded-xl border px-3.5 py-3 transition-colors ${
                          showRight
                            ? 'bg-[#F0FDF4] dark:bg-emerald-950/35 border-[#16A34A] text-[#14532D] dark:text-emerald-200'
                            : showWrong
                              ? 'bg-[#FEF2F2] dark:bg-rose-950/35 border-[#DC2626] text-[#991B1B] dark:text-rose-200'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#00897B]'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {opt.labelEn}
                          </span>
                          {opt.ipa && (
                            <span className="text-xs font-mono text-[#00897B] dark:text-emerald-400">
                              {opt.ipa}
                            </span>
                          )}
                        </div>
                        {languageMode !== 'en' && (
                          <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {opt.meaningVi}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="text-xs bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2.5 space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold">
                      {pickedOpt?.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                          <span className="text-[#15803D] dark:text-emerald-400">
                            {languageMode === 'en' ? 'Sharp ear!' : 'Tai bắt âm rất chuẩn!'}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                          <span className="text-[#991B1B] dark:text-rose-300">
                            {languageMode === 'en' ? 'Compare carefully:' : 'Nghe lại để phân biệt:'}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="italic text-slate-800 dark:text-slate-100">“{item.audioText}”</p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {languageMode === 'en' ? item.tipEn : item.tipVi}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {renderNextTabStep(allDone)}
      </div>
    );
  }

  // ============================================================
  // 3. L6: NUMBERS, TIMES, PRICES & SPELLING (A0–B1)
  // ============================================================
  if (activeTab === 'l6_numbers' && numbersSpelling.length > 0) {
    const isItemCorrect = (item: NumberSpellingItem) => {
      const userNorm = normalizeAnswer(numInputs[item.id] || '').replace(/\s+/g, '');
      const rawClean = (numInputs[item.id] || '').trim().toLowerCase().replace(/\s+/g, '');
      return item.acceptedAnswers.some((acc) => {
        const aNorm = normalizeAnswer(acc).replace(/\s+/g, '');
        const aRaw = acc.trim().toLowerCase().replace(/\s+/g, '');
        return (userNorm && userNorm === aNorm) || (rawClean && rawClean === aRaw);
      });
    };
    const score = numChecked ? numbersSpelling.filter(isItemCorrect).length : 0;

    return (
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {languageMode === 'en'
            ? 'Catch exact real-world details—times, prices, 4-digit codes, and spelled names.'
            : 'Luyện bắt chính xác chi tiết đời thực: giờ hẹn, giá tiền, mã xác nhận 4 số và đánh vần tên riêng.'}
        </p>

        <div className="space-y-3">
          {numbersSpelling.map((item) => {
            const ok = numChecked && isItemCorrect(item);
            const wrong = numChecked && !ok;
            const listens = listenCounts[item.id] || 0;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 space-y-2.5 transition-colors ${
                  ok
                    ? 'bg-[#F0FDF4] dark:bg-emerald-950/30 border-[#86EFAC] dark:border-emerald-800'
                    : wrong
                      ? 'bg-[#FEF2F2] dark:bg-rose-950/30 border-[#FCA5A5] dark:border-rose-800'
                      : 'bg-[#FAFAFB] dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {renderAudioBtn(
                      item.id,
                      item.audioText,
                      `Listen ${item.index}`,
                      `Nghe mục ${item.index}`,
                      'B'
                    )}
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {listens}/{profile.requiredListens}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {languageMode === 'en' ? item.badgeEn : item.badgeVi}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {languageMode === 'en' ? item.promptEn : item.promptVi}
                </p>

                <input
                  type="text"
                  disabled={numChecked}
                  value={numInputs[item.id] || ''}
                  onChange={(e) =>
                    setNumInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                  placeholder={languageMode === 'en' ? item.placeholderEn : item.placeholderVi}
                  className="w-full sm:w-72 px-3 py-2 text-sm font-mono font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#00897B]"
                />

                {numChecked && (
                  <div className="text-xs space-y-1 pt-0.5">
                    <div className="flex items-center gap-1.5 font-semibold">
                      {ok ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                          <span className="text-[#15803D] dark:text-emerald-400">
                            {languageMode === 'en' ? 'Exact!' : 'Chính xác!'}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                          <span className="text-[#991B1B] dark:text-rose-300">
                            {languageMode === 'en' ? 'Answer:' : 'Đáp án đúng:'}{' '}
                            <strong className="font-mono">{item.answer}</strong>
                          </span>
                        </>
                      )}
                    </div>
                    <p className="italic text-slate-600 dark:text-slate-300">“{item.audioText}”</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!numChecked ? (
            <button
              type="button"
              onClick={() => setNumChecked(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>{languageMode === 'en' ? 'Check Details' : 'Kiểm tra đáp án'}</span>
            </button>
          ) : (
            <>
              <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {score}/{numbersSpelling.length}{' '}
                <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                  {languageMode === 'en' ? 'correct' : 'đúng'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setNumInputs({});
                  setNumChecked(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{languageMode === 'en' ? 'Try again' : 'Làm lại'}</span>
              </button>
            </>
          )}
        </div>

        {renderNextTabStep(numChecked)}
      </div>
    );
  }

  // ============================================================
  // 4. L9: LISTEN & ORDER SEQUENCE (A0–B2)
  // ============================================================
  if (activeTab === 'l9_order' && sequenceTask) {
    const stepMap = new Map(sequenceTask.shuffledSteps.map((s) => [s.id, s]));
    const orderedSteps = seqOrderIds
      .map((id) => stepMap.get(id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));

    const moveStep = (idx: number, dir: -1 | 1) => {
      if (seqChecked) return;
      const target = idx + dir;
      if (target < 0 || target >= seqOrderIds.length) return;
      setSeqOrderIds((prev) => {
        const next = [...prev];
        [next[idx], next[target]] = [next[target], next[idx]];
        return next;
      });
    };

    const correctCount = seqChecked
      ? orderedSteps.filter((s, idx) => s.correctOrder === idx + 1).length
      : 0;
    const listens = listenCounts[sequenceTask.id] || 0;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              {languageMode === 'en' ? sequenceTask.contextEn : sequenceTask.contextVi}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? 'Listen to the instructions, then use the arrows to arrange the 4 steps from 1 to 4.'
                : 'Nghe đoạn hướng dẫn rồi bấm mũi tên Lên/Xuống để xếp đúng thứ tự 4 bước từ 1 đến 4.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {renderAudioBtn(
              sequenceTask.id,
              sequenceTask.audioText,
              'Play sequence',
              'Nghe toàn đoạn',
              'A'
            )}
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {listens}/{profile.requiredListens}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          {orderedSteps.map((step, idx) => {
            const isRightPos = seqChecked && step.correctOrder === idx + 1;
            const isWrongPos = seqChecked && !isRightPos;

            return (
              <div
                key={step.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                  isRightPos
                    ? 'bg-[#F0FDF4] dark:bg-emerald-950/30 border-[#16A34A]'
                    : isWrongPos
                      ? 'bg-[#FEF2F2] dark:bg-rose-950/30 border-[#DC2626]'
                      : 'bg-[#FAFAFB] dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-800 text-white font-mono tabular-nums text-xs font-bold inline-flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white leading-snug">
                      {languageMode === 'en' ? step.labelEn : step.labelVi}
                    </p>
                    {languageMode === 'bilingual' && step.labelEn !== step.labelVi && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {step.labelEn}
                      </p>
                    )}
                    {isWrongPos && (
                      <p className="text-[11px] font-semibold text-[#991B1B] dark:text-rose-300 mt-0.5">
                        {languageMode === 'en'
                          ? `Correct position: #${step.correctOrder}`
                          : `Thứ tự đúng: Bước #${step.correctOrder}`}
                      </p>
                    )}
                  </div>
                </div>

                {!seqChecked && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveStep(idx, -1)}
                      aria-label="Move up"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#00897B] hover:text-[#00897B] disabled:opacity-35"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedSteps.length - 1}
                      onClick={() => moveStep(idx, 1)}
                      aria-label="Move down"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#00897B] hover:text-[#00897B] disabled:opacity-35"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!seqChecked ? (
            <button
              type="button"
              onClick={() => setSeqChecked(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-xl transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>{languageMode === 'en' ? 'Check Order' : 'Kiểm tra thứ tự'}</span>
            </button>
          ) : (
            <>
              <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {correctCount}/{orderedSteps.length}{' '}
                <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                  {languageMode === 'en' ? 'in right position' : 'bước đúng vị trí'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSeqOrderIds(sequenceTask.shuffledSteps.map((s) => s.id));
                  setSeqChecked(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{languageMode === 'en' ? 'Shuffle & retry' : 'Xếp lại'}</span>
              </button>
            </>
          )}
        </div>

        {seqChecked && (
          <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <span className="font-semibold text-slate-900 dark:text-white mr-1">
              {languageMode === 'en' ? 'Audio script:' : 'Nội dung nghe:'}
            </span>
            “{sequenceTask.audioText}”
          </div>
        )}

        {renderNextTabStep(seqChecked)}
      </div>
    );
  }

  // ============================================================
  // 5. L11: TRUE / FALSE / NOT GIVEN (A2–C2)
  // ============================================================
  if (activeTab === 'l11_tfng' && tfngTask) {
    const tfngLabels: Record<TfngAnswer, { en: string; vi: string }> = {
      true: { en: 'True', vi: 'Đúng' },
      false: { en: 'False', vi: 'Sai' },
      not_given: { en: 'Not Given', vi: 'Không đề cập' },
    };
    const score = tfngChecked
      ? tfngTask.statements.filter((s) => tfngPicked[s.id] === s.correct).length
      : 0;
    const listens = listenCounts[tfngTask.id] || 0;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {languageMode === 'en'
              ? 'Listen to the conversation and judge each statement: True, False, or Not Given.'
              : 'Nghe đoạn trao đổi rồi đánh giá từng nhận định là Đúng, Sai hay Không được đề cập.'}
          </p>
          <div className="flex items-center gap-2">
            {renderAudioBtn(
              tfngTask.id,
              tfngTask.audioText,
              'Play recording',
              'Nghe toàn đoạn',
              'A'
            )}
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {listens}/{profile.requiredListens}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {tfngTask.statements.map((st, idx) => {
            const chosen = tfngPicked[st.id];
            const ok = tfngChecked && chosen === st.correct;
            const wrong = tfngChecked && !ok;

            return (
              <div
                key={st.id}
                className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                  ok
                    ? 'bg-[#F0FDF4] dark:bg-emerald-950/30 border-[#16A34A]'
                    : wrong
                      ? 'bg-[#FEF2F2] dark:bg-rose-950/30 border-[#DC2626]'
                      : 'bg-[#FAFAFB] dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                }`}
              >
                <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                  <span className="font-mono font-bold text-[#00897B] dark:text-emerald-400 mr-1.5">
                    {idx + 1}.
                  </span>
                  {languageMode === 'en' ? st.statementEn : st.statementVi}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(['true', 'false', 'not_given'] as TfngAnswer[]).map((val) => {
                    const active = chosen === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        disabled={tfngChecked}
                        onClick={() =>
                          setTfngPicked((prev) => ({ ...prev, [st.id]: val }))
                        }
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#00897B] text-white border-[#00897B]'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#00897B]'
                        }`}
                      >
                        {languageMode === 'en' ? tfngLabels[val].en : tfngLabels[val].vi}
                      </button>
                    );
                  })}
                </div>

                {tfngChecked && (
                  <div className="text-xs space-y-0.5 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                    <div
                      className={`font-semibold ${
                        ok
                          ? 'text-[#15803D] dark:text-emerald-400'
                          : 'text-[#991B1B] dark:text-rose-300'
                      }`}
                    >
                      {ok
                        ? languageMode === 'en'
                          ? `Correct (${tfngLabels[st.correct].en})`
                          : `Chính xác (${tfngLabels[st.correct].vi})`
                        : languageMode === 'en'
                          ? `Answer: ${tfngLabels[st.correct].en}`
                          : `Đáp án đúng: ${tfngLabels[st.correct].vi}`}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      {languageMode === 'en' ? st.evidenceEn : st.evidenceVi}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!tfngChecked ? (
            <button
              type="button"
              disabled={Object.keys(tfngPicked).length < tfngTask.statements.length}
              onClick={() => setTfngChecked(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] disabled:opacity-50 rounded-xl transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>{languageMode === 'en' ? 'Check Answers' : 'Kiểm tra kết quả'}</span>
            </button>
          ) : (
            <>
              <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {score}/{tfngTask.statements.length}{' '}
                <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                  {languageMode === 'en' ? 'correct' : 'đúng'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setTfngPicked({});
                  setTfngChecked(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{languageMode === 'en' ? 'Try again' : 'Làm lại'}</span>
              </button>
            </>
          )}
        </div>

        {renderNextTabStep(tfngChecked)}
      </div>
    );
  }

  // ============================================================
  // 6. MAKE A DECISION + L10/L12 ACTION BRIEF (A2–C2)
  // ============================================================
  if (activeTab === 'l_decision' && decisionTask) {
    const isPicked = Boolean(decPickedId);
    const pickedOpt = decisionTask.options.find((o) => o.id === decPickedId);
    const listens = listenCounts[decisionTask.id] || 0;
    const actionDone = !decisionTask.actionQuestion || Boolean(decActionId);

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
                {languageMode === 'en'
                  ? decisionTask.scenarioTitleEn
                  : decisionTask.scenarioTitleVi}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                {languageMode === 'en' ? decisionTask.questionEn : decisionTask.questionVi}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {renderAudioBtn(
                decisionTask.id,
                decisionTask.audioText,
                'Listen brief',
                'Nghe tin nhắn',
                'B'
              )}
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {listens}/{profile.requiredListens}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {decisionTask.options.map((opt) => {
              const selected = decPickedId === opt.id;
              const showRight = isPicked && opt.isBest;
              const showWrong = isPicked && selected && !opt.isBest;
              const specs = languageMode === 'en' ? opt.specsEn : opt.specsVi;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDecPickedId(opt.id)}
                  className={`text-left rounded-xl border-2 p-3.5 space-y-2 transition-all bg-white dark:bg-slate-900 ${
                    showRight
                      ? 'border-[#16A34A] ring-2 ring-emerald-200/70 dark:ring-emerald-900/50'
                      : showWrong
                        ? 'border-[#DC2626]'
                        : 'border-slate-200 dark:border-slate-800 hover:border-[#00897B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-[#00897B] dark:text-emerald-400">
                      {languageMode === 'en' ? `Option ${opt.letter}` : `Phương án ${opt.letter}`}
                    </span>
                    {showRight && (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                    )}
                    {showWrong && <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {languageMode === 'en' ? opt.titleEn : opt.titleVi}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {specs.map((sp, i) => (
                      <li key={i}>· {sp}</li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          {isPicked && (
            <div className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-1">
              <div
                className={`font-semibold ${
                  pickedOpt?.isBest
                    ? 'text-[#15803D] dark:text-emerald-400'
                    : 'text-[#991B1B] dark:text-rose-300'
                }`}
              >
                {pickedOpt?.isBest
                  ? languageMode === 'en'
                    ? 'Smart decision!'
                    : 'Chốt phương án rất chuẩn!'
                  : languageMode === 'en'
                    ? 'Check the constraint that ruled this option out:'
                    : 'Xem phương án màu xanh đáp ứng đủ mọi điều kiện:'}
              </div>
              <p className="text-slate-700 dark:text-slate-200">
                {languageMode === 'en' ? decisionTask.reasonEn : decisionTask.reasonVi}
              </p>
              <p className="italic text-slate-500 dark:text-slate-400 pt-1">
                “{decisionTask.audioText}”
              </p>
            </div>
          )}
        </div>

        {/* Optional L10/L12 Action Item confirmation (B1+–C2) */}
        {decisionTask.actionQuestion && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-4 space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              {languageMode === 'en'
                ? decisionTask.actionQuestion.promptEn
                : decisionTask.actionQuestion.promptVi}
            </p>
            <div className="space-y-1.5">
              {decisionTask.actionQuestion.choices.map((ch, ci) => {
                const answered = Boolean(decActionId);
                const selected = decActionId === ch.id;
                const showRight = answered && ch.isCorrect;
                const showWrong = answered && selected && !ch.isCorrect;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setDecActionId(ch.id)}
                    className={`w-full text-left flex items-start gap-2 px-3 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                      showRight
                        ? 'bg-[#F0FDF4] dark:bg-emerald-950/35 border-[#16A34A] text-[#14532D] dark:text-emerald-200 font-medium'
                        : showWrong
                          ? 'bg-[#FEF2F2] dark:bg-rose-950/35 border-[#DC2626] text-[#991B1B] dark:text-rose-200'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#00897B]'
                    }`}
                  >
                    <span className="font-mono font-bold text-[#00897B] dark:text-emerald-400 shrink-0">
                      {String.fromCharCode(65 + ci)}.
                    </span>
                    <span>{languageMode === 'en' ? ch.textEn : ch.textVi}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {renderNextTabStep(isPicked && actionDone)}
      </div>
    );
  }

  // ============================================================
  // 7. L13: LISTENING FOR IMPLIED MEANING (A2+–C2)
  // ============================================================
  if (activeTab === 'l13_implied' && impliedMeaning.length > 0) {
    const allDone = impliedMeaning.every((i) => Boolean(impliedPicked[i.id]));
    return (
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {languageMode === 'en'
            ? 'Listen beyond the literal words—catch polite refusals, subtle skepticism, boundaries, and implied urgency.'
            : 'Nghe vượt qua nghĩa đen từng chữ — nắm đúng thái độ, lời từ chối khéo, ranh giới hoặc sự cảnh báo ngầm.'}
        </p>

        <div className="space-y-3.5">
          {impliedMeaning.map((item) => {
            const pickedId = impliedPicked[item.id];
            const isAnswered = Boolean(pickedId);
            const listens = listenCounts[item.id] || 0;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {renderAudioBtn(
                      item.id,
                      item.audioText,
                      `Listen ${item.index}`,
                      `Nghe tình huống ${item.index}`,
                      item.index % 2 === 0 ? 'B' : 'A'
                    )}
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {listens}/{profile.requiredListens}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {languageMode === 'en' ? item.contextEn : item.contextVi}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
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
                          setImpliedPicked((prev) => ({ ...prev, [item.id]: opt.id }))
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
                  <div className="text-xs bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2.5 space-y-1">
                    <p className="italic text-slate-800 dark:text-slate-100">“{item.audioText}”</p>
                    <p className="text-[#00897B] dark:text-emerald-400 font-medium">
                      {languageMode === 'en' ? item.clueEn : item.clueVi}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {renderNextTabStep(allDone)}
      </div>
    );
  }

  return null;
};
