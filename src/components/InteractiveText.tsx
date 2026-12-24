import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ChevronDown, ChevronUp, Eye, Loader2, Sparkles, Volume2, X } from 'lucide-react';
import { LanguageMode, VocabItem } from '../types/curriculum';
import { speakText } from '../utils/speech';
import { VOCAB_POS_META, formatPosBadge } from '../utils/vocabPos';
import {
  WordLookupEntry,
  buildLessonVocabMap,
  lookupWordAsync,
  lookupWordInstant,
  mapStringPosToVocabPos,
  normalizeLookupKey,
} from '../utils/wordLookup';
import { getDefaultOxfordVariant } from '../utils/heteronyms';
import {
  needsContextualLookup,
  resolvePopoverSenses,
} from '../utils/contextualWordSense';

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
  sentenceContext?: string;
  rect: AnchorRect;
  pinned: boolean;
  entry: WordLookupEntry | null;
  loading: boolean;
}

interface WordLookupContextValue {
  languageMode: LanguageMode;
  lessonPhrases: string[];
  openOnHover: (word: string, el: HTMLElement, sentenceContext?: string) => void;
  cancelHover: () => void;
  openOnClick: (word: string, el: HTMLElement, sentenceContext?: string) => void;
}

const WordLookupContext = createContext<WordLookupContextValue | null>(null);

interface WordLookupProviderProps {
  languageMode: LanguageMode;
  lessonVocab?: VocabItem[];
  children: React.ReactNode;
}

const VIETNAMESE_DIACRITIC_RE =
  /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

const IPA_SYMBOL_RE = /[ˈˌɪʊəɛɔæʌɜːʃʒθðŋ]/;

const VIETNAMESE_UNACCENTED_WORDS = new Set([
  'ai', 'am', 'an', 'anh', 'ba', 'bai', 'ban', 'bao', 'bay', 'bi', 'biet', 'bo', 'bon',
  'bot', 'buoi', 'buon', 'ca', 'cac', 'cach', 'cai', 'can', 'cao', 'cau', 'cha', 'cham',
  'chay', 'chi', 'chia', 'chin', 'cho', 'chu', 'chua', 'chuan', 'chung', 'co', 'coi',
  'con', 'cong', 'cu', 'cua', 'cung', 'da', 'dai', 'dang', 'dau', 'day', 'de', 'dem',
  'den', 'dep', 'di', 'do', 'doc', 'doi', 'dong', 'du', 'dua', 'dung', 'duoc', 'duoi',
  'em', 'ga', 'gan', 'gap', 'gi', 'gia', 'giao', 'gio', 'giong', 'giu', 'giua', 'giup',
  'goi', 'gom', 'hai', 'han', 'hay', 'het', 'hieu', 'hoa', 'hoac', 'hoc', 'hoi', 'hom',
  'hon', 'hop', 'huong', 'it', 'ke', 'kem', 'keo', 'ket', 'kha', 'khac', 'khach', 'khi',
  'kho', 'khoa', 'khoang', 'khong', 'khu', 'kia', 'kiem', 'kieu', 'kinh', 'la', 'lai',
  'lam', 'lan', 'lay', 'le', 'len', 'lich', 'lien', 'lo', 'loai', 'loi', 'lon', 'lop',
  'luc', 'luon', 'luu', 'ly', 'ma', 'mai', 'mang', 'mat', 'may', 'me', 'men', 'mi',
  'mien', 'minh', 'mo', 'moi', 'mon', 'mot', 'mua', 'muc', 'muoi', 'muon', 'my', 'nam',
  'nang', 'nao', 'nay', 'nen', 'neu', 'nga', 'ngai', 'ngan', 'ngay', 'nghe', 'nghi',
  'nghia', 'nghin', 'ngoai', 'ngon', 'ngoi', 'ngu', 'nguoi', 'nha', 'nhan', 'nhanh',
  'nhap', 'nhat', 'nhau', 'nhe', 'nhieu', 'nhin', 'nho', 'nhom', 'nhu', 'nhung', 'noi',
  'nua', 'nuoc', 'oi', 'on', 'ong', 'phai', 'phan', 'phat', 'phi', 'phia', 'phim',
  'pho', 'phong', 'phu', 'phut', 'qua', 'quan', 'quang', 'quay', 'quen', 'quy', 'quyen',
  'ra', 'rac', 'rang', 'rat', 're', 'rieng', 'roi', 'rong', 'ru', 'rut', 'sa', 'sach',
  'sai', 'sang', 'sao', 'sau', 'se', 'so', 'song', 'su', 'sua', 'suc', 'suong', 'ta',
  'tai', 'tam', 'tan', 'tang', 'tao', 'tap', 'tat', 'tay', 'te', 'ten', 'tha', 'thai',
  'tham', 'than', 'thang', 'thanh', 'thao', 'thap', 'that', 'thay', 'the', 'them',
  'theo', 'thi', 'thich', 'thien', 'thieu', 'tho', 'thoa', 'thoi', 'thong', 'thu',
  'thua', 'thuc', 'thue', 'thung', 'thuoc', 'thuong', 'ti', 'tia', 'tich', 'tien',
  'tieng', 'tiep', 'tiet', 'tieu', 'tim', 'tin', 'tinh', 'to', 'toa', 'toan', 'toc',
  'toi', 'tom', 'ton', 'tong', 'tot', 'tra', 'trai', 'tram', 'trang', 'tranh', 'trao',
  'tren', 'tri', 'trieu', 'tro', 'troi', 'trong', 'tru', 'trua', 'truc', 'trung',
  'truoc', 'tu', 'tua', 'tuan', 'tui', 'tung', 'tuy', 'ty', 'uong', 'va', 'vai', 'van',
  'vang', 'vao', 'vay', 've', 'vi', 'via', 'viec', 'vien', 'viet', 'vinh', 'vo', 'voi',
  'vong', 'vu', 'vua', 'vui', 'vung', 'vuot', 'xa', 'xau', 'xe', 'xem', 'xin', 'xong',
  'xu', 'xua', 'xuan', 'xuat', 'xui', 'xung', 'xuong', 'yeu',
]);

const SKIP_ACRONYMS = new Set(['vi', 'vn', 'vnd', 'px', 'ms', 'mb', 'kb', 'id', 'url']);

// Words that are both common English words AND unaccented Vietnamese words.
// Never block them when they appear inside an English quote or next to English words.
const AMBIGUOUS_EN_VI_WORDS = new Set([
  'am', 'an', 'ban', 'bay', 'can', 'con', 'day', 'den', 'do', 'gap', 'hay',
  'hop', 'it', 'lay', 'mat', 'may', 'me', 'men', 'my', 'on', 'rat', 'so',
  'tap', 'ten', 'the', 'tin', 'to', 'ton', 'van',
]);

// Short pure-ASCII phoneme tokens commonly written inside /.../ in pronunciation tips
const ASCII_PHONEME_TOKENS = new Set([
  'th', 'sh', 'ch', 'ng', 'zh', 'ts', 'dz', 'ks', 'kw', 'st', 'tr', 'dr',
  'pr', 'br', 'pl', 'bl', 'cl', 'gl', 'fl', 'fr', 'gr', 'cr', 'sk', 'sp', 'sw',
]);

interface CaretPositionLike {
  offsetNode: Node | null;
  offset: number;
}

type DocumentWithCaret = Document & {
  caretPositionFromPoint?: (x: number, y: number) => CaretPositionLike | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
};

function getTextNodeAtPoint(x: number, y: number): { node: Text; offset: number } | null {
  const doc = document as DocumentWithCaret;
  if (typeof doc.caretPositionFromPoint === 'function') {
    const pos = doc.caretPositionFromPoint(x, y);
    if (pos?.offsetNode && pos.offsetNode.nodeType === Node.TEXT_NODE) {
      return { node: pos.offsetNode as Text, offset: pos.offset };
    }
  }
  if (typeof doc.caretRangeFromPoint === 'function') {
    const range = doc.caretRangeFromPoint(x, y);
    if (range?.startContainer && range.startContainer.nodeType === Node.TEXT_NODE) {
      return { node: range.startContainer as Text, offset: range.startOffset };
    }
  }
  return null;
}

function isUnicodeWordChar(ch: string): boolean {
  return /[\p{L}'’-]/u.test(ch);
}

const INTERACTIVE_SKIP_SELECTOR =
  'button, a, input, textarea, select, label, summary, canvas, svg, code, pre, [role="button"], [role="tab"], [role="option"], [role="menuitem"], [data-no-word-lookup="true"]';

function extractSentenceAroundOffset(fullText: string, offset: number): string {
  const clean = fullText.replace(/\s+/g, ' ');
  if (clean.length <= 240) return clean.trim();
  const safeOffset = Math.max(0, Math.min(offset, clean.length));
  let start = safeOffset;
  let end = safeOffset;
  while (start > 0 && safeOffset - start < 140 && !/[.!?\n]/.test(clean[start - 1])) {
    start -= 1;
  }
  while (end < clean.length && end - safeOffset < 140 && !/[.!?\n]/.test(clean[end])) {
    end += 1;
  }
  return clean.slice(start, end + 1).trim();
}

function extractEnglishWordAtPoint(
  x: number,
  y: number,
  lessonMap: Map<string, WordLookupEntry>
): { word: string; rect: AnchorRect; sentenceContext?: string } | null {
  const el = document.elementFromPoint(x, y) as HTMLElement | null;
  if (!el) return null;
  if (
    el.closest(
      `[data-word-lookup-popover="true"], [data-word-token="true"], ${INTERACTIVE_SKIP_SELECTOR}`
    )
  ) {
    return null;
  }

  const caret = getTextNodeAtPoint(x, y);
  if (!caret) return null;

  const { node } = caret;
  if (
    node.parentElement?.closest(
      `[data-word-lookup-popover="true"], [data-word-token="true"], ${INTERACTIVE_SKIP_SELECTOR}`
    )
  ) {
    return null;
  }
  const text = node.data || '';
  const trimmedText = text.trim();
  if (!trimmedText) return null;
  // Skip standalone IPA transcription spans (e.g. "/ˈhe.loʊ/"), NOT full English sentences
  // that happen to mention an inline phoneme like "Glide through the /eɪ/ vowel".
  if (/^\/[^/]+\/$/.test(trimmedText)) return null;

  let idx = Math.min(caret.offset, text.length - 1);
  if (idx < 0) return null;
  if (!isUnicodeWordChar(text[idx])) {
    if (idx > 0 && isUnicodeWordChar(text[idx - 1])) {
      idx -= 1;
    } else {
      return null;
    }
  }

  let start = idx;
  let end = idx + 1;
  while (start > 0 && isUnicodeWordChar(text[start - 1])) start -= 1;
  while (end < text.length && isUnicodeWordChar(text[end])) end += 1;

  // Trim leading/trailing punctuation such as apostrophes or hyphens
  while (start < end && /['’-]/.test(text[start])) start += 1;
  while (end > start && /['’-]/.test(text[end - 1])) end -= 1;
  if (end - start < 2) return null;

  // Skip tokens attached to digits (e.g. W12, A1, 0.75x, 10m) or short IPA phonemes like /th/, /sh/
  const beforeChar = start > 0 ? text[start - 1] : '';
  const afterChar = end < text.length ? text[end] : '';
  if (/\d/.test(beforeChar) || /\d/.test(afterChar)) return null;

  const rawWord = text.slice(start, end);
  // Skip any token that contains IPA symbols or is not pure ASCII English letters
  if (IPA_SYMBOL_RE.test(rawWord)) return null;
  if (!/^[A-Za-z]+(?:['’-][A-Za-z]+)*$/.test(rawWord)) return null;

  const lower = rawWord.toLowerCase();
  if (beforeChar === '/' && afterChar === '/') {
    if (lower.length <= 2 && ASCII_PHONEME_TOKENS.has(lower)) return null;
    if (!lookupWordInstant(rawWord, lessonMap)) return null;
  }
  if (SKIP_ACRONYMS.has(lower)) return null;

  // Distinguish unaccented Vietnamese words inside Vietnamese sentences from genuine English words.
  // Check the local text node first; if a word is shared with English (e.g. "the", "to", "on",
  // "can", "do", "day", "my", "me"), allow it whenever it sits inside quotes or next to English words.
  const hasLocalVi = VIETNAMESE_DIACRITIC_RE.test(text);
  const parentText = hasLocalVi ? text : (node.parentElement?.textContent || text).slice(0, 320);
  const hasVietnameseContext = hasLocalVi || VIETNAMESE_DIACRITIC_RE.test(parentText);
  if (hasVietnameseContext) {
    if (VIETNAMESE_UNACCENTED_WORDS.has(lower)) {
      if (!AMBIGUOUS_EN_VI_WORDS.has(lower)) return null;
      const beforeSlice = text.slice(Math.max(0, start - 28), start);
      const afterSlice = text.slice(end, Math.min(text.length, end + 28));
      const inQuotes =
        /["“'‘][^"”'’]*$/.test(beforeSlice) && /^[^"“'‘]*["”'’]/.test(afterSlice);
      const prevToken = beforeSlice.match(/([\p{L}]+)\W*$/u)?.[1]?.toLowerCase() || '';
      const nextToken = afterSlice.match(/^\W*([\p{L}]+)/u)?.[1]?.toLowerCase() || '';
      const isPureViNeighbor = (tok: string) =>
        Boolean(tok) &&
        (VIETNAMESE_DIACRITIC_RE.test(tok) ||
          (VIETNAMESE_UNACCENTED_WORDS.has(tok) && !AMBIGUOUS_EN_VI_WORDS.has(tok)));
      const hasEnglishNeighbor =
        (Boolean(prevToken) && !isPureViNeighbor(prevToken) && /^[a-z]+$/.test(prevToken)) ||
        (Boolean(nextToken) && !isPureViNeighbor(nextToken) && /^[a-z]+$/.test(nextToken));
      if (!inQuotes && !hasEnglishNeighbor) return null;
    }
    const knownInstant = lookupWordInstant(rawWord, lessonMap);
    if (!knownInstant && rawWord.length < 3) return null;
  }

  // Ensure pointer is actually on the word's visual bounding box (never trigger on empty margin)
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  const domRect = range.getBoundingClientRect();
  if (domRect.width <= 0 || domRect.height <= 0) return null;
  if (
    x < domRect.left - 3 ||
    x > domRect.right + 3 ||
    y < domRect.top - 3 ||
    y > domRect.bottom + 3
  ) {
    return null;
  }

  const containerBlock = node.parentElement?.closest('p, li, h1, h2, h3, h4, blockquote, td, div');
  const rawContextSource =
    containerBlock && (containerBlock.textContent?.length || 0) <= 420
      ? containerBlock.textContent || text
      : node.parentElement?.textContent || text;
  const wordPosInContext = rawContextSource.toLowerCase().indexOf(rawWord.toLowerCase());
  const sentenceContext = extractSentenceAroundOffset(
    rawContextSource,
    wordPosInContext >= 0 ? wordPosInContext : start
  );

  return {
    word: rawWord,
    sentenceContext,
    rect: {
      top: domRect.top,
      bottom: domRect.bottom,
      left: domRect.left,
      right: domRect.right,
      width: domRect.width,
    },
  };
}

function elementToAnchorRect(el: HTMLElement): AnchorRect {
  const domRect = el.getBoundingClientRect();
  return {
    top: domRect.top,
    bottom: domRect.bottom,
    left: domRect.left,
    right: domRect.right,
    width: domRect.width,
  };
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
  const [showOtherSenses, setShowOtherSenses] = useState(false);
  const [globalHighlight, setGlobalHighlight] = useState<{
    word: string;
    rect: AnchorRect;
  } | null>(null);

  const hoverOpenTimerRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef(0);
  const pinnedRef = useRef(false);
  pinnedRef.current = Boolean(popover?.pinned);
  const lastHoverKeyRef = useRef<string>('');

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

  const triggerLookupAtRect = useCallback(
    (rawWord: string, rect: AnchorRect, pinned: boolean, sentenceContext?: string) => {
      const clean = normalizeLookupKey(rawWord);
      if (!clean || clean.length < 1) return;

      const instant = lookupWordInstant(rawWord, lessonMap, sentenceContext);
      const wantsContext = needsContextualLookup(rawWord, instant, sentenceContext);
      const needsEnrich =
        !instant || !instant.ipa || !instant.meaningEn || !instant.meaningVi || wantsContext;
      const seq = ++requestSeqRef.current;

      setPeekVi(false);
      setShowOtherSenses(false);
      setPopover({
        query: clean,
        displayWord: instant?.word || rawWord.trim(),
        sentenceContext,
        rect,
        pinned,
        entry: instant,
        loading: needsEnrich,
      });

      if (needsEnrich) {
        void lookupWordAsync(rawWord, lessonMap, sentenceContext, wantsContext).then((resolved) => {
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

  const openOnHoverRect = useCallback(
    (word: string, rect: AnchorRect, sentenceContext?: string) => {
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
        triggerLookupAtRect(word, rect, false, sentenceContext);
      }, 220);
    },
    [triggerLookupAtRect]
  );

  const openOnHover = useCallback(
    (word: string, el: HTMLElement, sentenceContext?: string) => {
      openOnHoverRect(word, elementToAnchorRect(el), sentenceContext);
    },
    [openOnHoverRect]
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

  const openOnClickRect = useCallback(
    (word: string, rect: AnchorRect, sentenceContext?: string) => {
      clearTimers();
      triggerLookupAtRect(word, rect, true, sentenceContext);
      const clean = normalizeLookupKey(word);
      if (clean) {
        const instant = lookupWordInstant(word, lessonMap, sentenceContext);
        const contextual = resolvePopoverSenses(word, instant, sentenceContext);
        const oxfordVariant =
          contextual?.oxfordVariantOverride ?? getDefaultOxfordVariant(clean);
        speakText(clean, { rate: 1.0, speaker: 'A', oxfordVariant });
      }
    },
    [clearTimers, lessonMap, triggerLookupAtRect]
  );

  const openOnClick = useCallback(
    (word: string, el: HTMLElement, sentenceContext?: string) => {
      openOnClickRect(word, elementToAnchorRect(el), sentenceContext);
    },
    [openOnClickRect]
  );

  // Global English word hover + click lookup across ALL text on screen (headings, titles, cards, tips, modals)
  useEffect(() => {
    let rafId: number | null = null;
    let latestX = 0;
    let latestY = 0;

    const processMouseMove = () => {
      rafId = null;
      const target = document.elementFromPoint(latestX, latestY) as HTMLElement | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) {
        return;
      }
      if (target.closest('[data-word-token="true"]')) {
        if (lastHoverKeyRef.current !== '') {
          lastHoverKeyRef.current = '';
          setGlobalHighlight(null);
        }
        return;
      }
      if (target.closest(INTERACTIVE_SKIP_SELECTOR)) {
        if (lastHoverKeyRef.current !== '') {
          lastHoverKeyRef.current = '';
          setGlobalHighlight(null);
          cancelHover();
        }
        return;
      }

      const hit = extractEnglishWordAtPoint(latestX, latestY, lessonMap);
      if (hit) {
        const key = `${hit.word}@${Math.round(hit.rect.left)}:${Math.round(hit.rect.top)}`;
        if (lastHoverKeyRef.current !== key) {
          lastHoverKeyRef.current = key;
          setGlobalHighlight(hit);
          openOnHoverRect(hit.word, hit.rect, hit.sentenceContext);
        }
      } else if (lastHoverKeyRef.current !== '') {
        lastHoverKeyRef.current = '';
        setGlobalHighlight(null);
        cancelHover();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      latestX = e.clientX;
      latestY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(processMouseMove);
      }
    };

    const onGlobalClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const sel = window.getSelection?.()?.toString().trim();
      if (sel && sel.length > 0) return;

      const target = e.target as HTMLElement | null;
      if (!target || !target.isConnected) return;
      if (
        popoverRef.current &&
        (popoverRef.current.contains(target) || e.composedPath().includes(popoverRef.current))
      ) {
        return;
      }
      if (target.closest('[data-word-token="true"]')) return;
      // Never hijack clicks on real interactive UI controls (buttons, Listen buttons, links, inputs, tabs)
      if (target.closest(INTERACTIVE_SKIP_SELECTOR)) {
        clearTimers();
        lastHoverKeyRef.current = '';
        setGlobalHighlight(null);
        setPopover(null);
        return;
      }

      const hit = extractEnglishWordAtPoint(e.clientX, e.clientY, lessonMap);
      if (hit) {
        setGlobalHighlight(hit);
        openOnClickRect(hit.word, hit.rect, hit.sentenceContext);
      }
    };

    const onGlobalScroll = () => {
      if (lastHoverKeyRef.current !== '') {
        lastHoverKeyRef.current = '';
        setGlobalHighlight(null);
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('click', onGlobalClick);
    window.addEventListener('scroll', onGlobalScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('click', onGlobalClick);
      window.removeEventListener('scroll', onGlobalScroll);
    };
  }, [lessonMap, clearTimers, openOnHoverRect, cancelHover, openOnClickRect]);

  // Close on outside click, Escape, or scroll
  useEffect(() => {
    if (!popover) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !target.isConnected) return;
      if (
        popoverRef.current &&
        (popoverRef.current.contains(target) || e.composedPath().includes(popoverRef.current))
      ) {
        return;
      }
      if (target.closest('[data-word-token="true"]')) return;
      clearTimers();
      setPopover(null);
      setGlobalHighlight(null);
      lastHoverKeyRef.current = '';
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearTimers();
        setPopover(null);
        setGlobalHighlight(null);
        lastHoverKeyRef.current = '';
      }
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
  }, [popover, clearTimers]);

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

  // Clamp floating popover inside viewport (reserving room for mobile/tablet bottom nav)
  const popoverStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!popover || typeof window === 'undefined') return undefined;
    const hasDualPron = (popover.entry?.pronunciations?.length ?? 0) > 1;
    const hasMultiSense = !hasDualPron && (popover.entry?.senses?.length ?? 0) > 1;
    const cardWidth = Math.min(hasDualPron ? 344 : hasMultiSense ? 328 : 304, window.innerWidth - 24);
    const centerX = popover.rect.left + popover.rect.width / 2;
    const left = Math.max(12, Math.min(centerX - cardWidth / 2, window.innerWidth - cardWidth - 12));
    const bottomSafe = window.innerWidth < 1024 ? 84 : 16;
    const spaceBelow = window.innerHeight - bottomSafe - popover.rect.bottom;
    const minNeeded = hasDualPron ? 255 : hasMultiSense ? 235 : 185;
    const showAbove = spaceBelow < minNeeded && popover.rect.top > minNeeded;
    if (showAbove) {
      const bottom = Math.max(bottomSafe, window.innerHeight - popover.rect.top + 8);
      return { width: cardWidth, left, bottom };
    }
    const maxTop = Math.max(
      12,
      window.innerHeight - bottomSafe - (hasDualPron ? 220 : hasMultiSense ? 200 : 160)
    );
    const top = Math.min(popover.rect.bottom + 8, maxTop);
    return { width: cardWidth, left, top };
  }, [popover]);

  const resolvedContextual = useMemo(
    () =>
      popover
        ? resolvePopoverSenses(popover.displayWord, popover.entry, popover.sentenceContext)
        : null,
    [popover]
  );

  const orderedPronunciations = useMemo(() => {
    const list = popover?.entry?.pronunciations;
    if (!list || list.length < 2) return list;
    const preferredVariant = resolvedContextual?.oxfordVariantOverride;
    if (!preferredVariant) return list;
    return [...list].sort((a, b) =>
      a.oxfordVariant === preferredVariant ? -1 : b.oxfordVariant === preferredVariant ? 1 : 0
    );
  }, [popover?.entry?.pronunciations, resolvedContextual?.oxfordVariantOverride]);

  return (
    <WordLookupContext.Provider value={contextValue}>
      {children}

      {globalHighlight && (
        <div
          aria-hidden="true"
          style={{
            left: globalHighlight.rect.left - 2,
            top: globalHighlight.rect.top - 1,
            width: globalHighlight.rect.width + 4,
            height: globalHighlight.rect.bottom - globalHighlight.rect.top + 2,
          }}
          className="fixed z-40 pointer-events-none rounded-xs bg-[#10A37F]/10 border-b-2 border-dotted border-[#10A37F]/80 transition-opacity duration-100"
        />
      )}

      {popover && popoverStyle && (
        <div
          ref={popoverRef}
          data-word-lookup-popover="true"
          role="dialog"
          aria-label={`Word lookup: ${popover.displayWord}`}
          style={popoverStyle}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={() => {
            if (hoverCloseTimerRef.current !== null) {
              window.clearTimeout(hoverCloseTimerRef.current);
              hoverCloseTimerRef.current = null;
            }
          }}
          onMouseLeave={() => {
            if (!popover.pinned) cancelHover();
          }}
          className="fixed z-50 max-h-[min(400px,58vh)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl shadow-slate-900/15 dark:shadow-black/40 p-3.5 space-y-2.5 text-left"
        >
          {/* Header: word + active POS + close */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-base font-bold text-slate-900 dark:text-white leading-tight break-words">
                  {popover.displayWord}
                </span>
                {(() => {
                  if (orderedPronunciations && orderedPronunciations.length > 1) {
                    return (
                      <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded border bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 leading-tight">
                        {languageMode === 'en' ? '2 pronunciations' : '2 cách đọc'}
                      </span>
                    );
                  }
                  const activePosRaw =
                    resolvedContextual?.primary.pos ||
                    popover.entry?.partOfSpeech;
                  const singlePosCode =
                    mapStringPosToVocabPos(activePosRaw) || popover.entry?.posCode;
                  if (singlePosCode) {
                    return (
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded border leading-tight ${
                          VOCAB_POS_META[singlePosCode].badgeClass
                        }`}
                      >
                        {formatPosBadge(singlePosCode, languageMode)}
                      </span>
                    );
                  }
                  if (activePosRaw) {
                    const label =
                      activePosRaw === 'contraction'
                        ? languageMode === 'en'
                          ? 'contraction'
                          : 'viết tắt'
                        : activePosRaw;
                    return (
                      <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded border leading-tight text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                        {label}
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>
              {!(orderedPronunciations && orderedPronunciations.length > 1) && (
                (resolvedContextual?.ipaOverride || popover.entry?.ipa) ? (
                  <div className="text-xs font-mono text-[#0D8A6B] dark:text-emerald-400 mt-0.5">
                    {resolvedContextual?.ipaOverride || popover.entry?.ipa}
                  </div>
                ) : popover.loading ? (
                  <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>{languageMode === 'en' ? 'Looking up…' : 'Đang tra IPA & nghĩa…'}</span>
                  </div>
                ) : null
              )}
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

          {/* Dual-pronunciation heteronym view (context-matched pronunciation ranked first) */}
          {orderedPronunciations && orderedPronunciations.length > 1 ? (
            <div className="space-y-2">
              {orderedPronunciations.map((variant, idx) => {
                const isContextMatch =
                  idx === 0 &&
                  resolvedContextual?.oxfordVariantOverride === variant.oxfordVariant;
                return (
                  <div
                    key={`${variant.pos}-${variant.oxfordVariant}-${idx}`}
                    className={`rounded-xl border p-2.5 space-y-1.5 ${
                      isContextMatch
                        ? 'bg-[#ECFDF5]/70 dark:bg-emerald-950/35 border-[#A7F3D0] dark:border-emerald-800/80'
                        : 'bg-slate-50/90 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shrink-0">
                          {variant.posShort}
                        </span>
                        <span className="text-xs font-mono font-semibold text-[#0D8A6B] dark:text-emerald-400 truncate">
                          {variant.ipa}
                        </span>
                        {isContextMatch && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-bold rounded bg-[#10A37F]/15 text-[#047857] dark:text-emerald-300">
                            {languageMode === 'en' ? 'In this sentence' : 'Trong câu này'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setPopover((prev) => (prev ? { ...prev, pinned: true } : prev));
                            speakText(popover.displayWord, {
                              rate: 1.0,
                              speaker: 'A',
                              oxfordVariant: variant.oxfordVariant,
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/70 hover:bg-[#D1FAE5] dark:hover:bg-emerald-900/70 border border-[#A7F3D0] dark:border-emerald-800 rounded-lg transition-colors"
                          title={
                            languageMode === 'en'
                              ? `Listen (${variant.pos}: ${variant.ipa})`
                              : `Nghe dạng ${variant.pos} (${variant.ipa})`
                          }
                        >
                          <Volume2 className="w-3 h-3 shrink-0" />
                          <span>{languageMode === 'en' ? 'Listen' : 'Nghe'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPopover((prev) => (prev ? { ...prev, pinned: true } : prev));
                            speakText(popover.displayWord, {
                              rate: 0.75,
                              speaker: 'A',
                              oxfordVariant: variant.oxfordVariant,
                            });
                          }}
                          className="px-1.5 py-1 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors"
                          title={languageMode === 'en' ? 'Slow speed (0.75x)' : 'Nghe chậm 0.75x'}
                        >
                          0.75x
                        </button>
                      </div>
                    </div>
                    <div className="text-[11px] leading-snug">
                      {languageMode === 'en' ? (
                        <>
                          <p className="text-slate-700 dark:text-slate-200 font-medium">{variant.en}</p>
                          {peekVi && (
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">VI: {variant.vi}</p>
                          )}
                        </>
                      ) : (
                        <>
                          <p className="text-slate-800 dark:text-slate-100 font-semibold">{variant.vi}</p>
                          <p className="text-slate-500 dark:text-slate-400 mt-0.5">{variant.en}</p>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
              {languageMode === 'en' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPeekVi((prev) => !prev);
                    setPopover((prev) => (prev ? { ...prev, pinned: true } : prev));
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors"
                >
                  <Eye className="w-3 h-3" />
                  <span>{peekVi ? 'Hide VI hints' : 'Show VI hints'}</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Context-first primary meaning + collapsible secondary meanings */}
              {resolvedContextual ? (
                <div className="space-y-2 text-xs leading-snug">
                  <div
                    className={`rounded-xl border px-2.5 py-2 space-y-1.5 ${
                      resolvedContextual.isContextSpecific || resolvedContextual.isLessonVocab
                        ? 'bg-[#ECFDF5]/75 dark:bg-emerald-950/35 border-[#A7F3D0] dark:border-emerald-800/80'
                        : 'bg-slate-50/85 dark:bg-slate-800/55 border-slate-200/75 dark:border-slate-700/75'
                    }`}
                  >
                    {(resolvedContextual.isContextSpecific || resolvedContextual.isLessonVocab) ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#047857] dark:text-emerald-300">
                          <Sparkles className="w-2.5 h-2.5" />
                          {resolvedContextual.isLessonVocab
                            ? languageMode === 'en'
                              ? 'In this lesson'
                              : 'Trong bài học này'
                            : languageMode === 'en'
                              ? 'In this sentence'
                              : 'Nghĩa trong câu này'}
                        </span>
                        {resolvedContextual.contextCue && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/85 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 border border-emerald-200/80 dark:border-emerald-800/70">
                            “{resolvedContextual.contextCue}”
                          </span>
                        )}
                      </div>
                    ) : popover.loading && popover.sentenceContext ? (
                      <div className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                        <span>
                          {languageMode === 'en' ? 'Matching sentence…' : 'Đang khớp nghĩa theo câu…'}
                        </span>
                      </div>
                    ) : null}

                    {languageMode === 'en' ? (
                      <>
                        {resolvedContextual.primary.meaningEn ? (
                          <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                            {resolvedContextual.primary.meaningEn}
                          </p>
                        ) : resolvedContextual.primary.meaningVi ? (
                          <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                            VI: {resolvedContextual.primary.meaningVi}
                          </p>
                        ) : null}

                        {resolvedContextual.primary.meaningVi && resolvedContextual.primary.meaningEn && (
                          peekVi ? (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 pt-0.5">
                              VI: {resolvedContextual.primary.meaningVi}
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPeekVi(true);
                                setPopover((prev) => (prev ? { ...prev, pinned: true } : prev));
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#00897B] dark:hover:text-emerald-400 transition-colors pt-0.5"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Show VI meaning</span>
                            </button>
                          )
                        )}
                      </>
                    ) : (
                      <>
                        {resolvedContextual.primary.meaningVi && (
                          <p className="text-slate-900 dark:text-white font-semibold leading-relaxed">
                            {resolvedContextual.primary.meaningVi}
                          </p>
                        )}
                        {resolvedContextual.primary.meaningEn && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                            {resolvedContextual.primary.meaningEn}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  {/* Secondary / other common meanings tucked neatly behind a toggle */}
                  {resolvedContextual.secondary.length > 0 && (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowOtherSenses((prev) => !prev);
                          setPopover((prev) => (prev ? { ...prev, pinned: true } : prev));
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                      >
                        {showOtherSenses ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                        <span>
                          {languageMode === 'en'
                            ? showOtherSenses
                              ? 'Hide other meanings'
                              : `Other meaning${resolvedContextual.secondary.length > 1 ? 's' : ''} (${resolvedContextual.secondary.length})`
                            : showOtherSenses
                              ? 'Ẩn nghĩa khác'
                              : `Xem nghĩa khác (${resolvedContextual.secondary.length})`}
                        </span>
                      </button>

                      {showOtherSenses && (
                        <div className="space-y-1.5">
                          {resolvedContextual.secondary.map((sense, idx) => {
                            const code = mapStringPosToVocabPos(sense.pos);
                            const badgeText = code
                              ? formatPosBadge(code, languageMode)
                              : sense.pos;
                            const badgeCls = code
                              ? VOCAB_POS_META[code].badgeClass
                              : 'text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
                            return (
                              <div
                                key={`${sense.pos}-${idx}`}
                                className="rounded-xl bg-slate-50/75 dark:bg-slate-800/45 border border-slate-200/70 dark:border-slate-700/70 px-2.5 py-1.5 space-y-1"
                              >
                                {badgeText && (
                                  <span
                                    className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded border leading-tight ${badgeCls}`}
                                  >
                                    {badgeText}
                                  </span>
                                )}
                                {languageMode === 'en' ? (
                                  <>
                                    {sense.meaningEn ? (
                                      <p className="text-slate-700 dark:text-slate-200 font-medium">
                                        {sense.meaningEn}
                                      </p>
                                    ) : sense.meaningVi ? (
                                      <p className="text-slate-700 dark:text-slate-200 font-medium">
                                        VI: {sense.meaningVi}
                                      </p>
                                    ) : null}
                                    {peekVi && sense.meaningEn && sense.meaningVi && (
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        VI: {sense.meaningVi}
                                      </p>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {sense.meaningVi && (
                                      <p className="text-slate-800 dark:text-slate-100 font-medium">
                                        {sense.meaningVi}
                                      </p>
                                    )}
                                    {sense.meaningEn && (
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        {sense.meaningEn}
                                      </p>
                                    )}
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : popover.loading ? (
                <p className="text-xs text-slate-400">
                  {languageMode === 'en' ? 'Loading definition…' : 'Đang tra nghĩa…'}
                </p>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {languageMode === 'en'
                    ? 'Tap Listen to hear how this word sounds.'
                    : 'Bấm Nghe để luyện phát âm từ này.'}
                </p>
              )}

              {/* Audio actions */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakText(popover.displayWord, {
                      rate: 1.0,
                      speaker: 'A',
                      oxfordVariant: resolvedContextual?.oxfordVariantOverride,
                    })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#D1FAE5] dark:hover:bg-emerald-900/70 border border-[#A7F3D0] dark:border-emerald-800 rounded-xl transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{languageMode === 'en' ? 'Listen' : 'Nghe phát âm'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakText(popover.displayWord, {
                      rate: 0.75,
                      speaker: 'A',
                      oxfordVariant: resolvedContextual?.oxfordVariantOverride,
                    })
                  }
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                  title={languageMode === 'en' ? 'Slow speed (0.75x)' : 'Nghe chậm 0.75x'}
                >
                  0.75x
                </button>
              </div>
            </>
          )}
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

  // Preserve inline IPA phoneme spans like /eɪ/, /m/, /h/, /th/ as plain non-lookup text,
  // while tokenizing multi-word lesson phrases and English words around them.
  const ipaSpanPattern = '/[^/\\s]{1,20}/';
  const wordPattern = "[A-Za-z]+(?:['’\\-][A-Za-z]+)*";
  const phrasePart =
    lessonPhrases.length > 0
      ? lessonPhrases.map((p) => `\\b${escapeRegExp(p).replace(/\\ /g, '\\s+')}\\b`).join('|')
      : '';
  const regex = new RegExp(
    phrasePart
      ? `(${ipaSpanPattern}|${phrasePart}|${wordPattern})`
      : `(${ipaSpanPattern}|${wordPattern})`,
    'gi'
  );

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index) });
    }
    const matchedText = match[0];
    if (matchedText.startsWith('/') && matchedText.endsWith('/')) {
      segments.push({ text: matchedText });
    } else {
      const isPhrase = matchedText.includes(' ');
      segments.push({
        text: matchedText,
        lookup: matchedText,
        isPhrase,
      });
    }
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
                ctx.openOnHover(seg.lookup!, e.currentTarget, text);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') {
                ctx.cancelHover();
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              ctx.openOnClick(seg.lookup!, e.currentTarget, text);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                ctx.openOnClick(seg.lookup!, e.currentTarget, text);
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
