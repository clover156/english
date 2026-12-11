import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Eye, Loader2, Volume2, X } from 'lucide-react';
import { LanguageMode, VocabItem } from '../types/curriculum';
import { speakText } from '../utils/speech';
import {
  WordLookupEntry,
  buildLessonVocabMap,
  lookupWordAsync,
  lookupWordInstant,
  normalizeLookupKey,
} from '../utils/wordLookup';

interface AnchorRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
}

interface PopoverState {
  query: string;
  displayWord: string;
  rect: AnchorRect;
  pinned: boolean;
  entry: WordLookupEntry | null;
  loading: boolean;
}

interface WordLookupContextValue {
  languageMode: LanguageMode;
  lessonPhrases: string[];
  openOnHover: (word: string, el: HTMLElement) => void;
  cancelHover: () => void;
  openOnClick: (word: string, el: HTMLElement) => void;
}

const WordLookupContext = createContext<WordLookupContextValue | null>(null);

interface WordLookupProviderProps {
  languageMode: LanguageMode;
  lessonVocab?: VocabItem[];
  children: React.ReactNode;
}

export const WordLookupProvider: React.FC<WordLookupProviderProps> = ({
  languageMode,
  lessonVocab = [],
  children,
}) => {
  const lessonMap = useMemo(() => buildLessonVocabMap(lessonVocab), [lessonVocab]);
  const lessonPhrases = useMemo(
    () =>
      Array.from(lessonMap.keys())
        .filter((k) => k.includes(' ') || k.includes('-'))
        .sort((a, b) => b.length - a.length),
    [lessonMap]
  );

  const [popover, setPopover] = useState<PopoverState | null>(null);
  const [peekVi, setPeekVi] = useState(false);

  const hoverOpenTimerRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef(0);
  const pinnedRef = useRef(false);
  pinnedRef.current = Boolean(popover?.pinned);

  const clearTimers = useCallback(() => {
    if (hoverOpenTimerRef.current !== null) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  const triggerLookup = useCallback(
    (rawWord: string, el: HTMLElement, pinned: boolean) => {
      const clean = normalizeLookupKey(rawWord);
      if (!clean || clean.length < 1) return;

      const domRect = el.getBoundingClientRect();
      const rect: AnchorRect = {
        top: domRect.top,
        bottom: domRect.bottom,
        left: domRect.left,
        right: domRect.right,
        width: domRect.width,
      };

      const instant = lookupWordInstant(rawWord, lessonMap);
      const needsEnrich = !instant || !instant.ipa || !instant.meaningEn || !instant.meaningVi;
      const seq = ++requestSeqRef.current;

      setPeekVi(false);
      setPopover({
        query: clean,
        displayWord: instant?.word || rawWord.trim(),
        rect,
        pinned,
        entry: instant,
        loading: needsEnrich,
      });

      if (needsEnrich) {
        void lookupWordAsync(rawWord, lessonMap).then((resolved) => {
          if (requestSeqRef.current !== seq) return;
          setPopover((prev) =>
            prev && prev.query === clean
              ? {
                  ...prev,
                  displayWord: resolved?.word || prev.displayWord,
                  entry: resolved || prev.entry,
                  loading: false,
                }
              : prev
          );
        });
      }
    },
    [lessonMap]
  );

  const openOnHover = useCallback(
    (word: string, el: HTMLElement) => {
      if (pinnedRef.current) return;
      if (hoverCloseTimerRef.current !== null) {
        window.clearTimeout(hoverCloseTimerRef.current);
        hoverCloseTimerRef.current = null;
      }
      if (hoverOpenTimerRef.current !== null) {
        window.clearTimeout(hoverOpenTimerRef.current);
      }
      hoverOpenTimerRef.current = window.setTimeout(() => {
        hoverOpenTimerRef.current = null;
        triggerLookup(word, el, false);
      }, 220);
    },
    [triggerLookup]
  );

  const cancelHover = useCallback(() => {
    if (hoverOpenTimerRef.current !== null) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (pinnedRef.current) return;
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
    }
    hoverCloseTimerRef.current = window.setTimeout(() => {
      hoverCloseTimerRef.current = null;
      setPopover((prev) => (prev && !prev.pinned ? null : prev));
    }, 240);
  }, []);

  const openOnClick = useCallback(
    (word: string, el: HTMLElement) => {
      clearTimers();
      triggerLookup(word, el, true);
      const clean = normalizeLookupKey(word);
      if (clean) {
        speakText(clean, { rate: 1.0, speaker: 'A' });
      }
    },
    [clearTimers, triggerLookup]
  );

  // Close on outside click, Escape, or scroll
  useEffect(() => {
    if (!popover) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (target.closest('[data-word-token="true"]')) return;
      setPopover(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopover(null);
    };
    const onScroll = () => {
      if (!pinnedRef.current) {
        setPopover(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [popover]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const contextValue = useMemo<WordLookupContextValue>(
    () => ({
      languageMode,
      lessonPhrases,
      openOnHover,
      cancelHover,
      openOnClick,
    }),
    [languageMode, lessonPhrases, openOnHover, cancelHover, openOnClick]
  );

  // Clamp floating popover inside viewport
  const popoverStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!popover || typeof window === 'undefined') return undefined;
    const cardWidth = Math.min(304, window.innerWidth - 24);
    const centerX = popover.rect.left + popover.rect.width / 2;
    const left = Math.max(12, Math.min(centerX - cardWidth / 2, window.innerWidth - cardWidth - 12));
    const showAbove = popover.rect.bottom + 180 > window.innerHeight && popover.rect.top > 180;
    return {
      width: cardWidth,
      left,
      top: showAbove ? undefined : popover.rect.bottom + 8,
      bottom: showAbove ? window.innerHeight - popover.rect.top + 8 : undefined,
    };
  }, [popover]);

  return (
    <WordLookupContext.Provider value={contextValue}>
      {children}

      {popover && popoverStyle && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={`Word lookup: ${popover.displayWord}`}
          style={popoverStyle}
          onMouseEnter={() => {
            if (hoverCloseTimerRef.current !== null) {
              window.clearTimeout(hoverCloseTimerRef.current);
              hoverCloseTimerRef.current = null;
            }
          }}
          onMouseLeave={() => {
            if (!popover.pinned) cancelHover();
          }}
          className="fixed z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl shadow-slate-900/15 dark:shadow-black/40 p-3.5 space-y-2.5 text-left"
        >
          {/* Header: word + POS + close */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-base font-bold text-slate-900 dark:text-white leading-tight break-words">
                  {popover.displayWord}
                </span>
                {popover.entry?.partOfSpeech && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 italic">
                    {popover.entry.partOfSpeech}
                  </span>
                )}
              </div>
              {popover.entry?.ipa ? (
                <div className="text-xs font-mono text-[#0D8A6B] dark:text-emerald-400 mt-0.5">
                  {popover.entry.ipa}
                </div>
              ) : popover.loading ? (
                <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>{languageMode === 'en' ? 'Looking up…' : 'Đang tra IPA & nghĩa…'}</span>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setPopover(null)}
              aria-label={languageMode === 'en' ? 'Close' : 'Đóng'}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Meaning (respects languageMode) */}
          {popover.entry ? (
            <div className="space-y-1.5 text-xs leading-relaxed">
              {languageMode === 'en' ? (
                <>
                  {popover.entry.meaningEn ? (
                    <p className="text-slate-700 dark:text-slate-200 font-medium">
                      {popover.entry.meaningEn}
                    </p>
                  ) : popover.loading ? (
                    <p className="text-slate-400">Loading definition…</p>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400 italic">
                      Tap Listen to hear pronunciation.
                    </p>
                  )}

                  {popover.entry.meaningVi && (
                    <div>
                      {peekVi ? (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 rounded-lg px-2 py-1">
                          VI: {popover.entry.meaningVi}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPeekVi(true)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Show VI hint</span>
                        </button>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {popover.entry.meaningVi && (
                    <p className="text-slate-800 dark:text-slate-100 font-semibold">
                      {popover.entry.meaningVi}
                    </p>
                  )}
                  {popover.entry.meaningEn && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {popover.entry.meaningEn}
                    </p>
                  )}
                </>
              )}
            </div>
          ) : !popover.loading ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {languageMode === 'en'
                ? 'Tap Listen to hear how this word sounds.'
                : 'Bấm Nghe để luyện phát âm từ này.'}
            </p>
          ) : null}

          {/* Audio actions */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakText(popover.displayWord, { rate: 1.0, speaker: 'A' })}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] dark:hover:bg-emerald-900/70 border border-[#A7F3D0] dark:border-emerald-800 rounded-xl transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>{languageMode === 'en' ? 'Listen' : 'Nghe phát âm'}</span>
            </button>
            <button
              type="button"
              onClick={() => speakText(popover.displayWord, { rate: 0.75, speaker: 'A' })}
              className="px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
              title={languageMode === 'en' ? 'Slow speed (0.75x)' : 'Nghe chậm 0.75x'}
            >
              0.75x
            </button>
          </div>
        </div>
      )}
    </WordLookupContext.Provider>
  );
};

interface TextSegment {
  text: string;
  lookup?: string;
  isPhrase?: boolean;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function tokenizeText(text: string, lessonPhrases: string[]): TextSegment[] {
  if (!text) return [];

  // Build combined matcher: multi-word lesson phrases first, then individual English words
  const wordPattern = "[A-Za-z]+(?:['’\\-][A-Za-z]+)*";
  const phrasePart =
    lessonPhrases.length > 0
      ? lessonPhrases.map((p) => `\\b${escapeRegExp(p).replace(/\\ /g, '\\s+')}\\b`).join('|')
      : '';
  const regex = new RegExp(phrasePart ? `(${phrasePart}|${wordPattern})` : `(${wordPattern})`, 'gi');

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index) });
    }
    const matchedText = match[0];
    const isPhrase = matchedText.includes(' ');
    segments.push({
      text: matchedText,
      lookup: matchedText,
      isPhrase,
    });
    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) });
  }

  return segments;
}

interface InteractiveTextProps {
  text: string;
  className?: string;
}

/**
 * Renders English prose where hovering or tapping any word/lesson phrase
 * displays its IPA, pronunciation audio, and meaning.
 */
export const InteractiveText: React.FC<InteractiveTextProps> = ({ text, className }) => {
  const ctx = useContext(WordLookupContext);
  const segments = useMemo(
    () => (ctx ? tokenizeText(text, ctx.lessonPhrases) : [{ text }]),
    [text, ctx]
  );

  if (!ctx) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.lookup ? (
          <span
            key={i}
            data-word-token="true"
            role="button"
            tabIndex={0}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') {
                ctx.openOnHover(seg.lookup!, e.currentTarget);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') {
                ctx.cancelHover();
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              ctx.openOnClick(seg.lookup!, e.currentTarget);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                ctx.openOnClick(seg.lookup!, e.currentTarget);
              }
            }}
            className={`cursor-pointer rounded-xs transition-colors hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/60 hover:text-[#00796B] dark:hover:text-emerald-300 hover:underline hover:decoration-dotted hover:underline-offset-4 ${
              seg.isPhrase
                ? 'underline decoration-dotted decoration-emerald-400/70 underline-offset-4'
                : ''
            }`}
          >
            {seg.text}
          </span>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </span>
  );
};
