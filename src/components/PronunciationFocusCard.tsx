import React, { useEffect, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { LanguageMode, PronunciationTip, VocabItem } from '../types/curriculum';
import { speakText } from '../utils/speech';
import { buildLessonVocabMap } from '../utils/wordLookup';
import {
  getSpeakablePracticeText,
  resolvePracticeWordCoaching,
  resolveWordIpaAsync,
} from '../utils/pronunciationCoaching';
import { InteractiveText } from './InteractiveText';

interface PronunciationFocusCardProps {
  tip: PronunciationTip;
  lessonVocab: VocabItem[];
  languageMode: LanguageMode;
  showIpa?: boolean;
}

function norm(raw: string): string {
  return raw
    .trim()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”"]/g, '')
    .replace(/^[.,!?;:()\-–—]+|[.,!?;:()\-–—]+$/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function buildSelectableWords(tip: PronunciationTip): {
  words: string[];
  initialWord: string;
} {
  const seen = new Set<string>();
  const words: string[] = [];

  const pushUnique = (w: string) => {
    const clean = w.trim();
    const key = norm(clean);
    if (!clean || !key || seen.has(key)) return;
    seen.add(key);
    words.push(clean);
  };

  // If tip.target is a single clean word/phrase (no IPA slashes, no multi-target separators)
  // and isn't already in practiceWords, keep it first so the card opens on the lesson's main phrase.
  const targetClean = tip.target.trim();
  const isCompositeTarget =
    /\/[^/\s]{1,22}\//.test(targetClean) ||
    /[·|;]/.test(targetClean) ||
    /\s\/\s/.test(targetClean) ||
    /\bvs\.?\b/i.test(targetClean);

  const rawList = Array.isArray(tip.practiceWords) ? tip.practiceWords : [];
  const targetInList = rawList.some((w) => norm(w) === norm(targetClean));

  if (!isCompositeTarget && targetClean && !targetInList) {
    pushUnique(targetClean);
  }

  for (const w of rawList) {
    pushUnique(w);
  }

  if (words.length === 0 && targetClean) {
    pushUnique(targetClean);
  }

  // Pick initial active word: prefer exact match to tip.target, else first word
  const exactTargetMatch = words.find((w) => norm(w) === norm(targetClean));
  const initialWord = exactTargetMatch || words[0] || targetClean;

  return { words, initialWord };
}

export const PronunciationFocusCard: React.FC<PronunciationFocusCardProps> = ({
  tip,
  lessonVocab,
  languageMode,
  showIpa = true,
}) => {
  const { words, initialWord } = useMemo(() => buildSelectableWords(tip), [tip]);
  const [selectedWord, setSelectedWord] = useState<string>(initialWord);
  const [asyncIpaMap, setAsyncIpaMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setSelectedWord(initialWord);
  }, [initialWord, tip]);

  const lessonMap = useMemo(() => buildLessonVocabMap(lessonVocab), [lessonVocab]);

  const activeWord = words.includes(selectedWord) ? selectedWord : initialWord;
  const activeKey = norm(activeWord);
  const asyncIpaOverride = asyncIpaMap[activeKey];

  const coaching = useMemo(
    () =>
      resolvePracticeWordCoaching(
        tip,
        activeWord,
        lessonVocab,
        lessonMap,
        asyncIpaOverride
      ),
    [tip, activeWord, lessonVocab, lessonMap, asyncIpaOverride]
  );

  // If a rare word needs live dictionary IPA enrichment, fetch once and upgrade smoothly
  useEffect(() => {
    if (!coaching.needsAsyncIpa || asyncIpaMap[activeKey]) return;
    let cancelled = false;
    resolveWordIpaAsync(activeWord, lessonMap).then((ipa) => {
      if (!cancelled && ipa) {
        setAsyncIpaMap((prev) => ({ ...prev, [activeKey]: ipa }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [coaching.needsAsyncIpa, activeWord, activeKey, lessonMap, asyncIpaMap]);

  const handleSelectWord = (word: string) => {
    setSelectedWord(word);
    speakText(getSpeakablePracticeText(word), { rate: 1.0, speaker: 'A' });
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-3 min-w-0">
          <span className="text-xl font-bold text-[#18181B] dark:text-white">
            <InteractiveText text={coaching.word} />
          </span>
          {showIpa && coaching.ipa && (
            <span className="text-sm font-mono text-[#0D8A6B] dark:text-emerald-400">
              {coaching.ipa}
            </span>
          )}
        </div>

        <div
          role="tablist"
          aria-label={languageMode === 'en' ? 'Practice words' : 'Từ luyện phát âm'}
          className="flex flex-wrap items-center gap-1.5"
        >
          {words.map((w) => {
            const isSelected = w === activeWord;
            return (
              <button
                key={w}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectWord(w)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#00897B] text-white shadow-2xs'
                    : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/60 hover:text-[#0D8A6B] dark:hover:text-emerald-300'
                }`}
              >
                <Volume2 className="w-3 h-3 shrink-0" />
                <span>{w}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#FFFBEB] dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800/80 rounded-xl p-4 space-y-1">
          <div className="text-xs font-semibold text-[#B45309] dark:text-amber-300">
            {languageMode === 'en' ? 'Common Mistake' : 'Lỗi người Việt hay gặp'}
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            <InteractiveText
              text={
                languageMode === 'en'
                  ? coaching.commonMistake.en
                  : coaching.commonMistake.vi
              }
            />
          </p>
        </div>

        <div className="bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800/80 rounded-xl p-4 space-y-1">
          <div className="text-xs font-semibold text-[#047857] dark:text-emerald-300">
            {languageMode === 'en' ? 'How to Fix It' : 'Cách sửa nhanh'}
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            <InteractiveText
              text={
                languageMode === 'en'
                  ? coaching.howToFix.en
                  : coaching.howToFix.vi
              }
            />
          </p>
        </div>
      </div>
    </div>
  );
};
