import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Hash,
  Headphones,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  ListChecks,
  ListOrdered,
  Loader2,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Mic,
  Presentation,
  Radio,
  RotateCcw,
  Scale,
  Users,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LanguageMode, LessonDay } from '../types/curriculum';
import { LabTabId, LessonDifficultyProfile } from '../utils/levelProfile';
import { formatPosCompact, resolveVocabPos } from '../utils/vocabPos';
import { formatSpeakerLabel } from '../utils/speakerLabel';
import { prefetchSpeech, speakText, stopSpeaking } from '../utils/speech';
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
import {
  buildImpliedMeaning,
  buildInfoTransferTask,
  buildMakeDecision,
  buildMissingInfoTask,
  buildNumbersSpelling,
  buildOddOneOut,
  buildSequenceOrdering,
  buildSoundDiscrimination,
  buildStorytellingTask,
  buildStructuredPresentation,
  buildTrueFalseNg,
} from '../utils/extendedPracticeBuilders';
import { InlineSpeakRecorder, RecordedTake } from './InlineSpeakRecorder';
import { ExtendedListeningPanels } from './ExtendedListeningPanels';
import { ExtendedSpeakingPanels } from './ExtendedSpeakingPanels';
import {
  buildHandsFreePlaylistFromLesson,
  HandsFreeReflexModal,
} from './HandsFreeReflexModal';
import { ConfettiBurst } from './ConfettiBurst';
import {
  playGentleNudge,
  playMiniFanfare,
  playSoftTick,
  playSuccessPop,
} from '../utils/feedbackFx';

interface AdaptivePracticeLabProps {
  lesson: LessonDay;
  profile: LessonDifficultyProfile;
  languageMode: LanguageMode;
  onPracticeActivity?: () => void;
  onContinueToRecord?: () => void;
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
  l6_numbers: { code: 'L6', vi: 'Nghe số & đánh vần', en: 'Numbers & Spelling', icon: Hash },
  l7_sound: { code: 'L7', vi: 'Phân biệt âm & nối âm', en: 'Sound & Linking', icon: AudioLines },
  l9_order: { code: 'L9', vi: 'Nghe sắp thứ tự', en: 'Sequence Order', icon: ListOrdered },
  l11_tfng: { code: 'L11', vi: 'Đúng / Sai / Không nhắc', en: 'True · False · NG', icon: CheckSquare },
  l_odd_one: { code: 'ODD', vi: 'Tìm ý khác loại', en: 'Odd One Out', icon: Filter },
  l_decision: { code: 'L12', vi: 'Nghe & ra quyết định', en: 'Make a Decision', icon: Scale },
  l13_implied: { code: 'L13', vi: 'Nghe hiểu hàm ý', en: 'Implied Meaning', icon: Lightbulb },
  s1_qa: { code: 'S1', vi: 'Hỏi–đáp cá nhân', en: 'Personal Q&A', icon: MessageCircle },
  s2_photo: { code: 'S2', vi: 'Nói theo ảnh', en: 'Photo Talk', icon: Mic },
  s3_pair: { code: 'S3', vi: 'Thảo luận cặp', en: 'Pair Task', icon: Users },
  s4_discuss: { code: 'S4', vi: 'Thảo luận mở rộng', en: 'Extended Opinion', icon: MessagesSquare },
  s8_missing: { code: 'S8', vi: 'Hỏi tìm tin thiếu', en: 'Missing Info', icon: HelpCircle },
  s9_story: { code: 'S9', vi: 'Kể chuyện 4 bước', en: '4-Step Story', icon: BookOpen },
  s10_transfer: { code: 'S10', vi: 'Chuyển đổi thông tin', en: 'Info Transfer', icon: FileText },
  s12_present: { code: 'S12', vi: 'Trình bày & Q&A', en: 'Brief & Q&A', icon: Presentation },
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

  if (card.kind === 'quantity') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center px-3 bg-gradient-to-br from-slate-50 to-amber-50/70 dark:from-slate-900 dark:to-slate-800">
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

  if (card.kind === 'place' || card.kind === 'item') {
    const iconStroke = 'stroke-slate-800 dark:stroke-slate-100';
    const iconFill = 'fill-slate-800 dark:fill-slate-100';
    const accentBg =
      card.accent === 'sky'
        ? 'from-sky-50/80 to-slate-100/90 dark:from-slate-900 dark:to-sky-950/40'
        : card.accent === 'amber'
          ? 'from-amber-50/80 to-slate-100/90 dark:from-slate-900 dark:to-amber-950/40'
          : 'from-teal-50/80 to-slate-100/90 dark:from-slate-900 dark:to-emerald-950/40';

    const renderPlacePictogram = (key?: string) => {
      switch (key) {
        case 'meeting_room':
          // Conference table + 3 people seated around it
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <circle cx="32" cy="14" r="5" className={iconFill} />
              <path d="M23 26c0-4 4-6 9-6s9 2 9 6" fill="none" className={iconStroke} strokeWidth="3" strokeLinecap="round" />
              <circle cx="14" cy="24" r="4.2" className={iconFill} />
              <path d="M8 35c0-3.5 3-5 6-5s6 1.5 6 5" fill="none" className={iconStroke} strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="50" cy="24" r="4.2" className={iconFill} />
              <path d="M44 35c0-3.5 3-5 6-5s6 1.5 6 5" fill="none" className={iconStroke} strokeWidth="2.8" strokeLinecap="round" />
              <rect x="14" y="37" width="36" height="8" rx="3" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" />
              <line x1="21" y1="45" x2="21" y2="54" className={iconStroke} strokeWidth="3" strokeLinecap="round" />
              <line x1="43" y1="45" x2="43" y2="54" className={iconStroke} strokeWidth="3" strokeLinecap="round" />
            </svg>
          );
        case 'restroom':
          // International restroom pictogram (two figures + divider)
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <circle cx="20" cy="15" r="4.5" className={iconFill} />
              <path d="M15 24h10l2 14h-4v13h-6V38h-4z" className={iconFill} />
              <line x1="32" y1="12" x2="32" y2="52" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="44" cy="15" r="4.5" className={iconFill} />
              <path d="M40 24h8l5 16h-5v11h-8V40h-5z" className={iconFill} />
            </svg>
          );
        case 'elevator':
          // Elevator box with up/down arrows
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="12" y="14" width="28" height="38" rx="4" fill="none" className={iconStroke} strokeWidth="3" />
              <circle cx="26" cy="26" r="4" className={iconFill} />
              <path d="M19 42c0-5 3.5-8 7-8s7 3 7 8" fill="none" className={iconStroke} strokeWidth="3" strokeLinecap="round" />
              <path d="M48 27l5-8 5 8z" className="fill-[#00897B] dark:fill-emerald-400" />
              <path d="M48 37l5 8 5-8z" className={iconFill} />
            </svg>
          );
        case 'reception':
          // Concierge service bell on desk
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <line x1="28" y1="18" x2="36" y2="18" className={iconStroke} strokeWidth="3.5" strokeLinecap="round" />
              <line x1="32" y1="18" x2="32" y2="24" className={iconStroke} strokeWidth="3" />
              <path d="M16 42a16 16 0 0 1 32 0z" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3.2" strokeLinejoin="round" />
              <line x1="10" y1="48" x2="54" y2="48" className={iconStroke} strokeWidth="4" strokeLinecap="round" />
            </svg>
          );
        case 'cafeteria':
          // Steaming coffee cup
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M22 14c0 3 2 4 2 7M31 12c0 3 2 4 2 7M40 14c0 3 2 4 2 7" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M15 26h28v13a11 11 0 0 1-11 11h-6a11 11 0 0 1-11-11z" fill="none" className={iconStroke} strokeWidth="3.2" strokeLinejoin="round" />
              <path d="M43 29h4a5 5 0 0 1 0 10h-4" fill="none" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" />
              <line x1="12" y1="54" x2="48" y2="54" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" />
            </svg>
          );
        case 'printer':
          // Office printer with paper
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M20 22v-9h24v9" fill="none" className={iconStroke} strokeWidth="3" strokeLinejoin="round" />
              <rect x="11" y="22" width="42" height="20" rx="4" fill="none" className={iconStroke} strokeWidth="3" />
              <rect x="20" y="35" width="24" height="16" rx="2" className="fill-white dark:fill-slate-950 stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" />
              <circle cx="44" cy="29" r="2.2" className="fill-[#00897B] dark:fill-emerald-400" />
            </svg>
          );
        case 'lobby':
          // Main entrance double glass doors
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="13" y="12" width="38" height="40" rx="3" fill="none" className={iconStroke} strokeWidth="3" />
              <line x1="32" y1="12" x2="32" y2="52" className={iconStroke} strokeWidth="2.8" />
              <line x1="27" y1="30" x2="27" y2="36" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinecap="round" />
              <line x1="37" y1="30" x2="37" y2="36" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinecap="round" />
              <line x1="8" y1="52" x2="56" y2="52" className={iconStroke} strokeWidth="3" strokeLinecap="round" />
            </svg>
          );
        case 'exit':
          // Exit door + outward arrow
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M34 12H15a3 3 0 0 0-3 3v34a3 3 0 0 0 3 3h19" fill="none" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M26 32h26M44 23l9 9-9 9" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          );
        case 'pharmacy':
          // Medical cross inside rounded square
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="12" y="12" width="40" height="40" rx="9" fill="none" className={iconStroke} strokeWidth="3" />
              <path d="M32 21v22M21 32h22" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="5.5" strokeLinecap="round" />
            </svg>
          );
        case 'post_office':
          // Mail envelope
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="10" y="18" width="44" height="28" rx="4" fill="none" className={iconStroke} strokeWidth="3.2" />
              <path d="M12 20l20 15 20-15" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          );
        case 'train_station':
          // Modern train front + tracks
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="17" y="12" width="30" height="33" rx="6" fill="none" className={iconStroke} strokeWidth="3.2" />
              <rect x="22" y="18" width="20" height="12" rx="2" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.6" />
              <circle cx="24" cy="38" r="2.3" className={iconFill} />
              <circle cx="40" cy="38" r="2.3" className={iconFill} />
              <path d="M22 45l-5 8M42 45l5 8M18 50h28" fill="none" className={iconStroke} strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          );
        case 'bus_stop':
          // City bus front
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="13" y="14" width="38" height="32" rx="5" fill="none" className={iconStroke} strokeWidth="3.2" />
              <line x1="13" y1="31" x2="51" y2="31" className={iconStroke} strokeWidth="2.6" />
              <circle cx="22" cy="39" r="2.5" className="fill-[#00897B] dark:fill-emerald-400" />
              <circle cx="42" cy="39" r="2.5" className="fill-[#00897B] dark:fill-emerald-400" />
              <line x1="20" y1="46" x2="20" y2="52" className={iconStroke} strokeWidth="4" strokeLinecap="round" />
              <line x1="44" y1="46" x2="44" y2="52" className={iconStroke} strokeWidth="4" strokeLinecap="round" />
            </svg>
          );
        case 'library':
          // Open book
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M32 18c-5-4-13-4-20-2v30c7-2 15-2 20 2m0-30c5-4 13-4 20-2v30c-7-2-15-2-20 2m0-30v30" fill="none" className={iconStroke} strokeWidth="3" strokeLinejoin="round" />
              <line x1="18" y1="25" x2="26" y2="25" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="38" y1="25" x2="46" y2="25" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          );
        case 'bank':
          // Classical pillared bank building
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <polygon points="32,12 11,24 53,24" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinejoin="round" />
              <line x1="18" y1="26" x2="18" y2="46" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" />
              <line x1="27" y1="26" x2="27" y2="46" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" />
              <line x1="37" y1="26" x2="37" y2="46" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" />
              <line x1="46" y1="26" x2="46" y2="46" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" />
              <line x1="10" y1="50" x2="54" y2="50" className={iconStroke} strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          );
        case 'supermarket':
          // Shopping cart
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M10 16h8l6 24h24l5-16H20" fill="none" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="26" cy="49" r="3.5" className="fill-[#00897B] dark:fill-emerald-400" />
              <circle cx="44" cy="49" r="3.5" className="fill-[#00897B] dark:fill-emerald-400" />
            </svg>
          );
        case 'bakery':
          // Croissant / bread loaf
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M12 39c0-11 9-19 20-19s20 8 20 19a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z" fill="none" className={iconStroke} strokeWidth="3.2" strokeLinejoin="round" />
              <path d="M24 23l-3 11M34 21l-2 13M43 24l-2 10" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          );
        case 'item_shoes':
          // Clean side-profile sneaker / running shoe
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M10 42h44a3 3 0 0 0 3-3v-2c0-4-3-6-9-7l-11-3-8-10-4 3c-2 2-5 2-8 0l-3-2-4 13v8a3 3 0 0 0 3 3z" fill="none" className={iconStroke} strokeWidth="3" strokeLinejoin="round" />
              <path d="M10 46h46" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M29 24l5-2M32 28l5-2M36 32l4-1.5" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          );
        case 'item_shirt':
          // Classic collared T-shirt / shirt
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M23 14l9 5 9-5 12 8-6 10-6-4v22H23V28l-6 4-6-10 12-8z" fill="none" className={iconStroke} strokeWidth="3" strokeLinejoin="round" />
              <path d="M25 15a7 7 0 0 0 14 0" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          );
        case 'item_jacket':
          // Zippered winter jacket with collar & pockets
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M24 12h16l12 9-4 26-7-2V29l-1 22H24l-1-22v16l-7 2-4-26 12-9z" fill="none" className={iconStroke} strokeWidth="3" strokeLinejoin="round" />
              <line x1="32" y1="18" x2="32" y2="51" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M26 39h3M35 39h3" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          );
        case 'item_dress':
          // A-line dress
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M24 12l3 10h10l3-10M24 12l-4 12 5 6-10 22h34L39 30l5-6-4-12" fill="none" className={iconStroke} strokeWidth="3" strokeLinejoin="round" />
              <line x1="25" y1="30" x2="39" y2="30" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          );
        case 'item_bag':
          // Everyday backpack / bag
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M25 18v-3a7 7 0 0 1 14 0v3" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinecap="round" />
              <rect x="16" y="18" width="32" height="34" rx="8" fill="none" className={iconStroke} strokeWidth="3" />
              <rect x="22" y="34" width="20" height="12" rx="3" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.6" />
              <line x1="26" y1="26" x2="38" y2="26" className={iconStroke} strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          );
        case 'item_wallet':
          // Bifold wallet with clasp
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="11" y="18" width="40" height="28" rx="5" fill="none" className={iconStroke} strokeWidth="3" />
              <path d="M39 27h14v10H39a5 5 0 0 1 0-10z" className="fill-white dark:fill-slate-950 stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.8" />
              <circle cx="43" cy="32" r="2" className="fill-[#00897B] dark:fill-emerald-400" />
            </svg>
          );
        case 'item_umbrella':
          // Open umbrella
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M11 33a21 21 0 0 1 42 0z" fill="none" className={iconStroke} strokeWidth="3" strokeLinejoin="round" />
              <path d="M32 12v35a5 5 0 0 1-10 0" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinecap="round" />
            </svg>
          );
        case 'item_laptop':
          // Open sleek laptop
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="14" y="16" width="36" height="24" rx="3" fill="none" className={iconStroke} strokeWidth="3" />
              <path d="M8 45h48l-4-5H12z" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinejoin="round" />
            </svg>
          );
        case 'item_headphones':
          // Over-ear headphones
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M14 35v-3a18 18 0 0 1 36 0v3" fill="none" className={iconStroke} strokeWidth="3.2" strokeLinecap="round" />
              <rect x="11" y="33" width="9" height="16" rx="4" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" />
              <rect x="44" y="33" width="9" height="16" rx="4" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" />
            </svg>
          );
        case 'item_sunglasses':
          // Classic sunglasses
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M8 29h48" fill="none" className={iconStroke} strokeWidth="3" strokeLinecap="round" />
              <path d="M11 29h17v6a8 8 0 0 1-8 8h-1a8 8 0 0 1-8-8v-6z" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinejoin="round" />
              <path d="M36 29h17v6a8 8 0 0 1-8 8h-1a8 8 0 0 1-8-8v-6z" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="3" strokeLinejoin="round" />
              <path d="M11 29l4-8h4M53 29l-4-8h-4" fill="none" className={iconStroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          );
        case 'item_notebook':
          // Spiral notebook with lined cover
          return (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <rect x="17" y="12" width="32" height="40" rx="4" fill="none" className={iconStroke} strokeWidth="3" />
              <path d="M13 20h7M13 28h7M13 36h7M13 44h7" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M26 24h15M26 32h15M26 40h10" fill="none" className="stroke-[#00897B] dark:stroke-emerald-400" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          );
        default:
          return <MapPin className="w-11 h-11 text-[#00897B] dark:text-emerald-400" />;
      }
    };

    return (
      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${accentBg}`}>
        <div className="w-20 h-20 rounded-2xl bg-white/95 dark:bg-slate-950/90 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center">
          {renderPlacePictogram(card.iconKey)}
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
  onPracticeActivity,
  onContinueToRecord,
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

  // Extended practical 3L+3S activity datasets (built lazily only when scheduled)
  const oddOneOut = useMemo(
    () => (profile.labTabs.includes('l_odd_one') ? buildOddOneOut(lesson) : []),
    [lesson, profile.labTabs]
  );

  const soundDrill = useMemo(
    () => (profile.labTabs.includes('l7_sound') ? buildSoundDiscrimination(lesson, profile) : []),
    [lesson, profile]
  );

  const numbersSpelling = useMemo(
    () => (profile.labTabs.includes('l6_numbers') ? buildNumbersSpelling(lesson) : []),
    [lesson, profile.labTabs]
  );

  const sequenceTask = useMemo(
    () => (profile.labTabs.includes('l9_order') ? buildSequenceOrdering(lesson) : null),
    [lesson, profile.labTabs]
  );

  const tfngTask = useMemo(
    () => (profile.labTabs.includes('l11_tfng') ? buildTrueFalseNg(lesson) : null),
    [lesson, profile.labTabs]
  );

  const decisionTask = useMemo(
    () => (profile.labTabs.includes('l_decision') ? buildMakeDecision(lesson, profile) : null),
    [lesson, profile]
  );

  const impliedMeaning = useMemo(
    () => (profile.labTabs.includes('l13_implied') ? buildImpliedMeaning(lesson, profile) : []),
    [lesson, profile]
  );

  const missingInfoTask = useMemo(
    () => (profile.labTabs.includes('s8_missing') ? buildMissingInfoTask(lesson, profile) : null),
    [lesson, profile]
  );

  const storyTask = useMemo(
    () => (profile.labTabs.includes('s9_story') ? buildStorytellingTask(lesson, profile) : null),
    [lesson, profile]
  );

  const transferTask = useMemo(
    () => (profile.labTabs.includes('s10_transfer') ? buildInfoTransferTask(lesson, profile) : null),
    [lesson, profile]
  );

  const presentationTask = useMemo(
    () =>
      profile.labTabs.includes('s12_present') ? buildStructuredPresentation(lesson, profile) : null,
    [lesson, profile]
  );

  const availableTabs = useMemo(() => {
    return profile.labTabs.filter((tab) => {
      if (tab === 'l1_photo') return photoListening.length > 0;
      if (tab === 'l2_mcq') return shortMcq.length > 0;
      if (tab === 'l3_notes') return blanks.length >= 2;
      if (tab === 'l5_match') return matching.turns.length >= 3;
      if (tab === 'l6_numbers') return numbersSpelling.length > 0;
      if (tab === 'l7_sound') return soundDrill.length > 0;
      if (tab === 'l9_order') return Boolean(sequenceTask && sequenceTask.shuffledSteps.length >= 3);
      if (tab === 'l11_tfng') return Boolean(tfngTask && tfngTask.statements.length >= 3);
      if (tab === 'l_odd_one') return oddOneOut.length > 0;
      if (tab === 'l_decision') return Boolean(decisionTask && decisionTask.options.length >= 2);
      if (tab === 'l13_implied') return impliedMeaning.length > 0;
      if (tab === 's1_qa') return personalQa.length > 0;
      if (tab === 's2_photo') return !!photoSpeaking;
      if (tab === 's3_pair') return !!pairTask;
      if (tab === 's4_discuss') return extendedDiscuss.length > 0;
      if (tab === 's8_missing') return Boolean(missingInfoTask);
      if (tab === 's9_story') return Boolean(storyTask);
      if (tab === 's10_transfer') return Boolean(transferTask);
      if (tab === 's12_present') return Boolean(presentationTask);
      return false;
    });
  }, [
    profile.labTabs,
    photoListening.length,
    shortMcq.length,
    blanks.length,
    matching.turns.length,
    numbersSpelling.length,
    soundDrill.length,
    sequenceTask,
    tfngTask,
    oddOneOut.length,
    decisionTask,
    impliedMeaning.length,
    personalQa.length,
    photoSpeaking,
    pairTask,
    extendedDiscuss.length,
    missingInfoTask,
    storyTask,
    transferTask,
    presentationTask,
  ]);

  const defaultTab: LabTabId = availableTabs[0] || 'l3_notes';
  const [activeTab, setActiveTab] = useState<LabTabId>(defaultTab);

  // Audio playback & listen counts
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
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

  // Extended Listening completion flags (reported up from ExtendedListeningPanels)
  const [extListeningDone, setExtListeningDone] = useState<Partial<Record<LabTabId, boolean>>>({});

  const handleExtListeningComplete = useCallback((tab: LabTabId, done: boolean) => {
    setExtListeningDone((prev) => (prev[tab] === done ? prev : { ...prev, [tab]: done }));
  }, []);

  const stopAudioState = useCallback(() => {
    stopSpeaking();
    setPlayingId(null);
    setLoadingAudioId(null);
  }, []);

  // Speaking shared state (T3 Target Chunks + Scaffolding Peek + Local Voice Recordings per turn)
  const [usedChunks, setUsedChunks] = useState<Record<string, boolean>>({});
  const [showScaffoldPeek, setShowScaffoldPeek] = useState(profile.scaffolding !== 'none');
  const [recordedTakes, setRecordedTakes] = useState<Record<string, RecordedTake>>({});
  const recordedTakesRef = useRef<Record<string, RecordedTake>>({});
  recordedTakesRef.current = recordedTakes;

  // S1 / S3 / S4 active step selectors & smooth-scroll refs
  const [s1Index, setS1Index] = useState(0);
  const [s3TurnIndex, setS3TurnIndex] = useState(0);
  const [s3ChosenOptId, setS3ChosenOptId] = useState<string | null>(null);
  const [s3PlayingJumpIn, setS3PlayingJumpIn] = useState(false);
  const [s3JumpInHeard, setS3JumpInHeard] = useState(false);
  const [s3ShowJumpInScript, setS3ShowJumpInScript] = useState(false);
  const [s4Index, setS4Index] = useState(0);
  const s1CardRef = useRef<HTMLDivElement | null>(null);
  const s4CardRef = useRef<HTMLDivElement | null>(null);

  const scrollToRefSmooth = useCallback((ref: React.RefObject<HTMLDivElement | null>) => {
    window.requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const headerOffset = 92;
      const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  }, []);

  const goToS1Question = useCallback(
    (nextIdx: number) => {
      stopAudioState();
      setS1Index(nextIdx);
      scrollToRefSmooth(s1CardRef);
    },
    [stopAudioState, scrollToRefSmooth]
  );

  const goToS4Question = useCallback(
    (nextIdx: number) => {
      stopAudioState();
      setS4Index(nextIdx);
      scrollToRefSmooth(s4CardRef);
    },
    [stopAudioState, scrollToRefSmooth]
  );
  const [showHandsFreeModal, setShowHandsFreeModal] = useState(false);
  const [photoFallbacks, setPhotoFallbacks] = useState<Record<number, boolean>>({});
  const [labConfetti, setLabConfetti] = useState(false);
  const labConfettiTimerRef = useRef<number | null>(null);
  const labSectionRef = useRef<HTMLElement | null>(null);
  const jumpInCancelRef = useRef(false);

  const handsFreePlaylist = useMemo(
    () => buildHandsFreePlaylistFromLesson(lesson),
    [lesson]
  );

  const playS3JumpInIntro = () => {
    if (!pairTask || pairTask.jumpInLines.length === 0) return;
    if (s3PlayingJumpIn) {
      jumpInCancelRef.current = true;
      stopSpeaking();
      setS3PlayingJumpIn(false);
      return;
    }
    stopSpeaking();
    setPlayingId(null);
    setLoadingAudioId(null);
    jumpInCancelRef.current = false;
    setS3PlayingJumpIn(true);

    const runLine = (idx: number) => {
      if (jumpInCancelRef.current) return;
      if (idx >= pairTask.jumpInLines.length) {
        setS3PlayingJumpIn(false);
        setS3JumpInHeard(true);
        return;
      }
      const line = pairTask.jumpInLines[idx];
      const next = pairTask.jumpInLines[idx + 1];
      if (next) prefetchSpeech(next.textEn, { speaker: next.speaker });
      speakText(line.textEn, {
        speaker: line.speaker,
        rate: profile.defaultAudioSpeed,
        onEnd: () => {
          if (jumpInCancelRef.current) return;
          window.setTimeout(() => {
            if (!jumpInCancelRef.current) runLine(idx + 1);
          }, 280);
        },
      });
    };

    runLine(0);
  };

  const revokeAllTakes = (takes: Record<string, RecordedTake>) => {
    Object.values(takes).forEach((t) => {
      if (t.url) URL.revokeObjectURL(t.url);
    });
  };

  // Reset all state on lesson change
  useEffect(() => {
    jumpInCancelRef.current = true;
    revokeAllTakes(recordedTakesRef.current);
    setRecordedTakes({});
    setActiveTab(defaultTab);
    stopSpeaking();
    setPlayingId(null);
    setLoadingAudioId(null);
    setListenCounts({});
    setL1Picked({});
    setL2Picked({});
    setNoteInputs({});
    setNoteChecked(false);
    setActiveBlankId(blanks[0]?.id ?? null);
    setRevealedLetterIds({});
    setMatchSelections({});
    setMatchChecked(false);
    setExtListeningDone({});
    setUsedChunks({});
    setShowScaffoldPeek(profile.scaffolding !== 'none');
    setS1Index(0);
    setS3TurnIndex(0);
    setS3ChosenOptId(null);
    setS3PlayingJumpIn(false);
    setS3JumpInHeard(false);
    setS3ShowJumpInScript(false);
    setS4Index(0);
    setShowHandsFreeModal(false);
    setPhotoFallbacks({});
  }, [lesson.id, defaultTab, profile.scaffolding, blanks]);

  // Stop any playing prompt cleanly when switching tab or speaking turn
  useEffect(() => {
    jumpInCancelRef.current = true;
    setS3PlayingJumpIn(false);
    stopSpeaking();
    setPlayingId(null);
    setLoadingAudioId(null);
  }, [activeTab, s1Index, s3TurnIndex, s4Index]);

  // Prefetch partner & prompt audio for the active tab so clips play instantly
  useEffect(() => {
    const pace: 'slow' | 'natural' = profile.defaultAudioSpeed <= 0.88 ? 'slow' : 'natural';
    if (activeTab === 's3_pair' && pairTask) {
      pairTask.turns.forEach((t) =>
        prefetchSpeech(t.partnerAudioEn, { speaker: 'B', pace })
      );
    } else if (activeTab === 's1_qa') {
      personalQa.forEach((q) => prefetchSpeech(q.questionEn, { speaker: 'B', pace }));
    } else if (activeTab === 's4_discuss') {
      extendedDiscuss.forEach((d) => prefetchSpeech(d.questionEn, { speaker: 'B', pace }));
    } else if (activeTab === 'l9_order' && sequenceTask) {
      prefetchSpeech(sequenceTask.audioText, { speaker: 'A', pace });
    } else if (activeTab === 'l11_tfng' && tfngTask) {
      prefetchSpeech(tfngTask.audioText, { speaker: 'A', pace });
    } else if (activeTab === 'l_decision' && decisionTask) {
      prefetchSpeech(decisionTask.audioText, { speaker: 'A', pace });
    } else if (activeTab === 'l13_implied' && impliedMeaning[0]) {
      prefetchSpeech(impliedMeaning[0].audioText, { speaker: 'B', pace });
    } else if (activeTab === 's10_transfer' && transferTask) {
      prefetchSpeech(transferTask.sourceAudioEn, { speaker: 'B', pace });
    } else if (activeTab === 's12_present' && presentationTask?.followUpQa) {
      prefetchSpeech(presentationTask.followUpQa.questionEn, { speaker: 'B', pace });
    }
  }, [
    activeTab,
    pairTask,
    personalQa,
    extendedDiscuss,
    sequenceTask,
    tfngTask,
    decisionTask,
    impliedMeaning,
    transferTask,
    presentationTask,
    profile.defaultAudioSpeed,
  ]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      revokeAllTakes(recordedTakesRef.current);
      if (labConfettiTimerRef.current) window.clearTimeout(labConfettiTimerRef.current);
    };
  }, []);

  const handleSaveTake = (taskKey: string, take: RecordedTake | null) => {
    if (take) playSuccessPop();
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
    if (playingId === id || loadingAudioId === id) {
      stopSpeaking();
      setPlayingId(null);
      setLoadingAudioId(null);
      return;
    }
    setPlayingId(id);
    setLoadingAudioId(null);
    speakText(text, {
      rate: profile.defaultAudioSpeed,
      speaker,
      onLoading: () => {
        setLoadingAudioId(id);
      },
      onStart: () => {
        setLoadingAudioId(null);
        setPlayingId(id);
      },
      onEnd: () => {
        setLoadingAudioId(null);
        setPlayingId(null);
        setListenCounts((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
      },
      onError: () => {
        setLoadingAudioId(null);
        setPlayingId(null);
      },
    });
  };

  const switchToTab = (tabId: LabTabId, scrollToLabTop = true) => {
    playSoftTick();
    stopSpeaking();
    setPlayingId(null);
    setActiveTab(tabId);
    if (scrollToLabTop) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const el = labSectionRef.current;
          if (!el) return;
          const headerOffset = 128;
          const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
          window.scrollTo({ top: targetTop, behavior: 'smooth' });
        });
      });
    }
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
    const s8Spoken = missingInfoTask
      ? missingInfoTask.rows
          .filter((r) => r.isMissing)
          .some((r) => Boolean(recordedTakes[`s8-${r.id}`]))
      : false;
    const s9Spoken = Boolean(recordedTakes['s9-story']);
    const s10Spoken = Boolean(recordedTakes['s10-transfer']);
    const s12Spoken = Boolean(recordedTakes['s12-main'] || recordedTakes['s12-qa']);

    return {
      l1_photo:
        photoListening.length > 0 &&
        photoListening.every((item) => Boolean(l1Picked[item.id])),
      l2_mcq:
        shortMcq.length > 0 && shortMcq.every((item) => Boolean(l2Picked[item.id])),
      l3_notes: noteChecked,
      l5_match: matchChecked,
      l6_numbers: Boolean(extListeningDone.l6_numbers),
      l7_sound: Boolean(extListeningDone.l7_sound),
      l9_order: Boolean(extListeningDone.l9_order),
      l11_tfng: Boolean(extListeningDone.l11_tfng),
      l_odd_one: Boolean(extListeningDone.l_odd_one),
      l_decision: Boolean(extListeningDone.l_decision),
      l13_implied: Boolean(extListeningDone.l13_implied),
      s1_qa: s1Spoken,
      s2_photo: s2Spoken,
      s3_pair: s3Spoken,
      s4_discuss: s4Spoken,
      s8_missing: s8Spoken,
      s9_story: s9Spoken,
      s10_transfer: s10Spoken,
      s12_present: s12Spoken,
    };
  }, [
    photoListening,
    l1Picked,
    shortMcq,
    l2Picked,
    noteChecked,
    matchChecked,
    extListeningDone,
    personalQa,
    pairTask,
    extendedDiscuss,
    missingInfoTask,
    recordedTakes,
  ]);

  const completedTabCount = useMemo(
    () => Object.values(completedTabs).filter(Boolean).length,
    [completedTabs]
  );
  const prevCompletedTabCountRef = useRef(0);
  const prevLessonIdForActivityRef = useRef(lesson.id);

  useEffect(() => {
    if (prevLessonIdForActivityRef.current !== lesson.id) {
      prevLessonIdForActivityRef.current = lesson.id;
      prevCompletedTabCountRef.current = completedTabCount;
      setLabConfetti(false);
      return;
    }
    if (completedTabCount > prevCompletedTabCountRef.current) {
      onPracticeActivity?.();
      if (availableTabs.length > 0 && completedTabCount >= availableTabs.length) {
        playMiniFanfare();
        setLabConfetti(true);
        if (labConfettiTimerRef.current) window.clearTimeout(labConfettiTimerRef.current);
        labConfettiTimerRef.current = window.setTimeout(() => setLabConfetti(false), 2400);
      }
    }
    prevCompletedTabCountRef.current = completedTabCount;
  }, [completedTabCount, availableTabs.length, lesson.id, onPracticeActivity]);

  const activeTabIdx = availableTabs.indexOf(activeTab);
  const prevTabId = activeTabIdx > 0 ? availableTabs[activeTabIdx - 1] : null;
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

  // Shared Activity Step Footer: Previous + Step Counter + Next (always scrolls cleanly to top of next activity)
  const renderNextTabStep = (emphasize = false) => {
    if (!prevTabId && !nextTabId) return null;
    const prevMeta = prevTabId ? TAB_META[prevTabId] : null;
    const nextMeta = nextTabId ? TAB_META[nextTabId] : null;
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          {prevTabId && prevMeta && (
            <button
              type="button"
              onClick={() => switchToTab(prevTabId, true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>{languageMode === 'en' ? prevMeta.en : prevMeta.vi}</span>
            </button>
          )}
        </div>

        {nextTabId && nextMeta ? (
          <button
            type="button"
            onClick={() => switchToTab(nextTabId, true)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all ${
              emphasize
                ? 'bg-[#00897B] hover:bg-[#00796B] text-white shadow-xs'
                : 'bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 shadow-2xs'
            }`}
          >
            <span>
              {languageMode === 'en'
                ? `Next: ${nextMeta.en}`
                : `Tiếp: ${nextMeta.vi}`}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        ) : onContinueToRecord ? (
          <button
            type="button"
            onClick={() => onContinueToRecord()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white shadow-xs transition-colors"
          >
            <span>
              {languageMode === 'en'
                ? 'Next: Record & Finish'
                : 'Sang Bước 3 · Thu âm & Chốt bài'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00897B] dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{languageMode === 'en' ? 'Lab complete' : 'Xong phòng luyện'}</span>
          </span>
        )}
      </div>
    );
  };

  // Shared T3 Target Chunks Checklist (used inside S1, S2, S3, S4)
  const renderTargetChunksChecklist = () => (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {languageMode === 'en'
            ? `Use ${profile.targetChunkCount} lesson phrases`
            : `Dùng ${profile.targetChunkCount} cụm của bài`}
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
      ref={labSectionRef}
      aria-label="Level-Adaptive Listening and Speaking Lab"
      className="scroll-mt-32 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      <ConfettiBurst active={labConfetti} durationMs={2200} />
      {/* Compact Top Bar: Tabs + Step Counter */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#00897B] dark:text-emerald-400">
              {profile.stageCode}
            </span>
            <span className="text-xs text-slate-400" aria-hidden="true">·</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? profile.scaffoldingLabel.en : profile.scaffoldingLabel.vi}
            </span>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {languageMode === 'en'
              ? `Step ${activeTabIdx + 1} / ${availableTabs.length}`
              : `Bước ${activeTabIdx + 1} / ${availableTabs.length}`}
          </span>
        </div>

        {/* Dynamic Numbered Activity Tabs (1 clean scrollable row on mobile, wraps cleanly on desktop) */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-2xl w-full sm:w-fit max-w-full overflow-x-auto no-scrollbar sm:flex-wrap border border-slate-200/70 dark:border-slate-700/70">
          {availableTabs.map((tabId, idx) => {
            const meta = TAB_META[tabId];
            const Icon = meta.icon;
            const isActive = activeTab === tabId;
            const isDone = completedTabs[tabId];
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => switchToTab(tabId, false)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs'
                    : isDone
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/40 text-[#047857] dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/70'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-900/60'
                }`}
              >
                {isDone ? (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-emerald-400 dark:text-emerald-600' : 'text-[#16A34A] dark:text-emerald-400'
                    }`}
                  />
                ) : (
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="font-mono text-[10px] opacity-75">{idx + 1}.</span>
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
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en'
              ? 'Listen and tap the matching photo.'
              : 'Nghe rồi chọn ảnh đúng.'}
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
                          onClick={() => {
                            if (opt.isCorrect) playSuccessPop();
                            else playGentleNudge();
                            setL1Picked((prev) => ({ ...prev, [item.id]: opt.id }));
                          }}
                          className={`group text-left rounded-xl overflow-hidden border-2 transition-all bg-white dark:bg-slate-900 ${
                            showRight
                              ? 'border-[#16A34A] ring-2 ring-emerald-200 dark:ring-emerald-900/60'
                              : showWrong
                                ? 'border-[#DC2626] opacity-85'
                                : 'border-slate-200 dark:border-slate-800 hover:border-[#00897B]'
                          }`}
                        >
                          <div className="relative h-32 sm:h-36 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            {opt.visualCard ? (
                              renderVisualFactCard(opt.visualCard, languageMode)
                            ) : (
                              <img
                                src={opt.src}
                                alt={
                                  isAnswered
                                    ? languageMode === 'en'
                                      ? opt.labelEn
                                      : opt.labelVi
                                    : `Option ${String.fromCharCode(65 + oi)}`
                                }
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                                loading="lazy"
                              />
                            )}
                            <span className="absolute top-2 left-2 w-6 h-6 rounded-lg bg-slate-900/75 text-white text-xs font-mono font-bold inline-flex items-center justify-center">
                              {String.fromCharCode(65 + oi)}
                            </span>
                          </div>
                          {isAnswered && (
                            <div className="px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug border-t border-slate-100 dark:border-slate-800">
                              {languageMode === 'en' ? opt.labelEn : opt.labelVi}
                            </div>
                          )}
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
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en'
              ? 'Listen and pick the best answer.'
              : 'Nghe rồi chọn đáp án đúng.'}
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
                          onClick={() => {
                            if (opt.isCorrect) playSuccessPop();
                            else playGentleNudge();
                            setL2Picked((prev) => ({ ...prev, [item.id]: opt.id }));
                          }}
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
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en'
              ? 'Listen and fill in the missing words.'
              : 'Nghe từng câu và điền từ còn thiếu.'}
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
              const trimmedAnswer = b.answer.trim();
              const wordCount = trimmedAnswer.split(/\s+/).filter(Boolean).length;
              const letterCount = trimmedAnswer.replace(/[^A-Za-z0-9]/g, '').length;
              const blankMask = trimmedAnswer
                .split(/\s+/)
                .filter(Boolean)
                .map((word, wIdx) =>
                  Array.from(word)
                    .map((ch, cIdx) => {
                      if (!/[A-Za-z0-9]/.test(ch)) return ch;
                      if (hintRevealed && wIdx === 0 && cIdx === 0) return ch;
                      return '_';
                    })
                    .join(' ')
                    .replace(/\s*(['’-])\s*/g, '$1')
                )
                .join('   ');
              const blankWidthClass =
                blankMask.length <= 9
                  ? 'w-28 sm:w-32'
                  : blankMask.length <= 15
                    ? 'w-40 sm:w-44'
                    : blankMask.length <= 21
                      ? 'w-52 sm:w-56'
                      : blankMask.length <= 29
                        ? 'w-60 sm:w-72'
                        : 'w-full sm:w-80';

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
                      {wordCount > 1 ? (
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          · {wordCount} {languageMode === 'en' ? 'words' : 'từ'}
                        </span>
                      ) : letterCount > 0 ? (
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          · {letterCount} {languageMode === 'en' ? 'letters' : 'ký tự'}
                        </span>
                      ) : null}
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
                          ? `${b.answer[0]}… (${
                              wordCount > 1
                                ? `${wordCount} ${languageMode === 'en' ? 'w' : 'từ'}`
                                : `${letterCount} ${languageMode === 'en' ? 'letters' : 'ký tự'}`
                            })`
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
                      placeholder={blankMask}
                      aria-label={`Blank ${idx + 1} (${letterCount} letters)`}
                      className={`inline-block px-2.5 py-1 text-sm font-semibold rounded-lg border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:font-mono placeholder:tracking-normal placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#00897B] ${blankWidthClass}`}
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
                onClick={() => {
                  const score = blanks.filter(
                    (b) => normalizeAnswer(noteInputs[b.id] || '') === normalizeAnswer(b.answer)
                  ).length;
                  if (score >= Math.ceil(blanks.length * 0.7)) playSuccessPop();
                  else playSoftTick();
                  setNoteChecked(true);
                }}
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
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en'
              ? 'Listen and match each speaker to the right letter.'
              : 'Nghe từng lượt nói và nối với chữ cái tương ứng.'}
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
                        {formatSpeakerLabel(turn.speakerLabel, languageMode, turn.speaker)}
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
                onClick={() => {
                  const score = matching.turns.filter(
                    (t) => matchSelections[t.id] === t.correctOptionId
                  ).length;
                  if (score >= Math.ceil(matching.turns.length * 0.7)) playSuccessPop();
                  else playSoftTick();
                  setMatchChecked(true);
                }}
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
          {/* Hands-Free Mode Shortcut */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 px-3.5 py-2">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 min-w-0">
              <Radio className="w-3.5 h-3.5 text-[#00897B] shrink-0" />
              <span>
                {languageMode === 'en'
                  ? 'Hands-Free · No mic, no grading'
                  : 'Chế độ Rảnh tay · Không micro, không chấm điểm'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                stopAudioState();
                setShowHandsFreeModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{languageMode === 'en' ? 'Hands-Free Mode' : 'Bật Rảnh tay'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div ref={s1CardRef} className="space-y-2.5 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {personalQa.map((q, idx) => {
                  const spoken = Boolean(recordedTakes[`s1-${q.id}`]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToS1Question(idx)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                        s1Index === idx
                          ? 'bg-[#00897B] text-white shadow-2xs'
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
              <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                {s1Index + 1} / {personalQa.length}
              </span>
            </div>

            {(() => {
              const current = personalQa[s1Index] || personalQa[0];
              const takeKey = `s1-${current.id}`;
              const s1TargetSec = Math.min(35, Math.max(20, profile.soloSpeakingSec));
              const hasDistinctSample =
                Boolean(current.sampleAnswerEn?.trim()) &&
                current.sampleAnswerEn.trim().toLowerCase() !==
                  current.starterFrameEn.trim().toLowerCase();
              return (
                <div className="bg-[#FAFAFB] dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-snug">
                        {current.questionEn}
                      </p>
                      {languageMode !== 'en' && (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {current.questionVi}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => playClip(current.id, current.questionEn, 'B')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
                    >
                      {loadingAudioId === current.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {loadingAudioId === current.id
                          ? languageMode === 'en'
                            ? 'Loading…'
                            : 'Đang tải…'
                          : playingId === current.id
                            ? languageMode === 'en'
                              ? 'Stop'
                              : 'Dừng'
                            : languageMode === 'en'
                              ? 'Listen'
                              : 'Nghe hỏi'}
                      </span>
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
                    onStartSpeaking={() => {
                      setPlayingId(null);
                      setLoadingAudioId(null);
                    }}
                    aiContext={{
                      promptEn: current.questionEn,
                      lessonTitle: lesson.title.en,
                      cefrLevel: profile.stageCode,
                      targetChunks: targetVocab.map((v) => v.word),
                      activityType: 'S1 Personal Q&A',
                      sampleHintEn: current.sampleAnswerEn || current.starterFrameEn,
                    }}
                  />

                  <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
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
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 space-y-1 text-xs">
                        <p className="text-slate-700 dark:text-slate-200">
                          <strong className="text-[#00897B] dark:text-emerald-400">
                            {languageMode === 'en' ? 'Starter:' : 'Khung mở đầu:'}
                          </strong>{' '}
                          {current.starterFrameEn}
                        </p>
                        {profile.scaffolding === 'full' && hasDistinctSample && (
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
                      onClick={() => goToS1Question(Math.max(0, s1Index - 1))}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 disabled:opacity-40"
                    >
                      {languageMode === 'en' ? 'Previous' : 'Câu trước'}
                    </button>
                    {s1Index < personalQa.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToS1Question(s1Index + 1)}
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
          </div>

          {renderTargetChunksChecklist()}
          {renderNextTabStep(completedTabs.s1_qa)}
        </div>
      )}

      {/* ============================================================
          S2: SOLO PHOTO SPEAKING WITH LIVE SPEAK RECORDER + T3
         ============================================================ */}
      {activeTab === 's2_photo' && photoSpeaking && (
        <div className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {languageMode === 'en'
              ? `Speak for ~${profile.soloSpeakingSec}s about the ${photoSpeaking.photos.length === 2 ? 'photos' : 'photo'}.`
              : `Quan sát ảnh và nói khoảng ${profile.soloSpeakingSec} giây.`}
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
          S3: JUMP-IN MID-CONVERSATION PAIR TASK (HEAR 12s SNAG -> STEP IN 3 TURNS)
         ============================================================ */}
      {activeTab === 's3_pair' && pairTask && (
        <div className="space-y-4">
          {/* 10-15s Jump-In Opening Context Card (Hear the snag unfolding right before stepping in) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#00897B] dark:text-emerald-400">
                  <span>
                    {languageMode === 'en'
                      ? 'Jump In Mid-Conversation · ~12s opener'
                      : 'Vào cuộc giữa chừng · Nghe 12 giây đầu rồi chốt việc'}
                  </span>
                  {s3JumpInHeard && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#047857] dark:text-emerald-300">
                        {languageMode === 'en' ? 'Heard ✓' : 'Đã nghe ✓'}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {languageMode === 'en' ? pairTask.jumpInTitleEn : pairTask.jumpInTitleVi}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {languageMode === 'en' ? pairTask.scenarioEn : pairTask.scenarioVi}
                </p>
              </div>

              <button
                type="button"
                onClick={playS3JumpInIntro}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>
                  {s3PlayingJumpIn
                    ? languageMode === 'en'
                      ? 'Stop opener'
                      : 'Dừng nghe'
                    : languageMode === 'en'
                      ? 'Hear 12s snag'
                      : 'Nghe nửa đầu (12s)'}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800/80">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en'
                  ? `Hear snag → Pick 1 option → 3 turns with ${pairTask.partnerName}.`
                  : `Nghe tình huống → Chọn 1 phương án → Nói 3 lượt với ${pairTask.partnerName}.`}
              </span>
              <button
                type="button"
                onClick={() => setS3ShowJumpInScript((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#00897B] whitespace-nowrap shrink-0"
              >
                {s3ShowJumpInScript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>
                  {s3ShowJumpInScript
                    ? languageMode === 'en'
                      ? 'Hide lines'
                      : 'Ẩn lời thoại'
                    : languageMode === 'en'
                      ? 'Read lines'
                      : 'Xem lời thoại'}
                </span>
              </button>
            </div>

            {s3ShowJumpInScript && (
              <div className="space-y-1.5 pt-1">
                {pairTask.jumpInLines.map((line, i) => (
                  <div
                    key={i}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3 py-2 text-xs"
                  >
                    <span className="font-bold text-[#00897B] dark:text-emerald-400 mr-1.5">
                      {line.name}:
                    </span>
                    <span className="text-slate-800 dark:text-slate-100">“{line.textEn}”</span>
                    {languageMode !== 'en' && (
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">{line.textVi}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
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
                      {loadingAudioId === `s3-turn-${turn.step}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {loadingAudioId === `s3-turn-${turn.step}`
                          ? languageMode === 'en'
                            ? 'Loading…'
                            : 'Đang tải…'
                          : playingId === `s3-turn-${turn.step}`
                            ? languageMode === 'en'
                              ? 'Stop'
                              : 'Dừng'
                            : languageMode === 'en'
                              ? 'Listen'
                              : 'Nghe'}
                      </span>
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
                    onStartSpeaking={() => {
                      setPlayingId(null);
                      setLoadingAudioId(null);
                    }}
                    aiContext={{
                      promptEn: `${pairTask.scenarioEn} Partner ${pairTask.partnerName} asks: "${turn.partnerAudioEn}" Goal: ${turn.yourGoalEn}`,
                      lessonTitle: lesson.title.en,
                      cefrLevel: profile.stageCode,
                      targetChunks: targetVocab.map((v) => v.word),
                      activityType: 'S3 Pair Discussion',
                      sampleHintEn: turn.frameEn,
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

          {/* Task Resolution Confirmation Card once learner closes the 3-turn situation */}
          {completedTabs.s3_pair && (
            <div className="rounded-xl border border-[#A7F3D0] dark:border-emerald-800/80 bg-[#F0FDF9] dark:bg-emerald-950/30 p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#047857] dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#047857] dark:text-emerald-300">
                  {languageMode === 'en' ? 'Situation resolved!' : 'Chốt việc thành công!'}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {languageMode === 'en' ? pairTask.resolvedOutcomeEn : pairTask.resolvedOutcomeVi}
                </p>
              </div>
            </div>
          )}

          {renderTargetChunksChecklist()}
          {renderNextTabStep(completedTabs.s3_pair)}
        </div>
      )}

      {/* ============================================================
          S4: EXTENDED DISCUSSION — OPINION, REASONS & PUSHBACK + LIVE RECORDER
         ============================================================ */}
      {activeTab === 's4_discuss' && extendedDiscuss.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 px-3.5 py-2">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 min-w-0">
              <Radio className="w-3.5 h-3.5 text-[#00897B] shrink-0" />
              <span>
                {languageMode === 'en'
                  ? 'Hands-Free · No mic, no grading'
                  : 'Chế độ Rảnh tay · Không micro, không chấm điểm'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                stopAudioState();
                setShowHandsFreeModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{languageMode === 'en' ? 'Hands-Free Mode' : 'Bật Rảnh tay'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div ref={s4CardRef} className="space-y-2.5 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {extendedDiscuss.map((item, idx) => {
                  const spoken = Boolean(recordedTakes[`s4-${item.id}`]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goToS4Question(idx)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                        s4Index === idx
                          ? 'bg-[#00897B] text-white shadow-2xs'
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
              <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                {s4Index + 1} / {extendedDiscuss.length}
              </span>
            </div>

            {(() => {
              const current = extendedDiscuss[s4Index] || extendedDiscuss[0];
              const takeKey = `s4-${current.id}`;
              const sec = current.targetSec || profile.followUpSec || 35;
              return (
                <div className="bg-[#FAFAFB] dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-snug">
                        {current.questionEn}
                      </p>
                      {languageMode !== 'en' && (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {current.questionVi}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => playClip(current.id, current.questionEn, 'B')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00897B] hover:bg-[#00796B] text-white shrink-0"
                    >
                      {loadingAudioId === current.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {loadingAudioId === current.id
                          ? languageMode === 'en'
                            ? 'Loading…'
                            : 'Đang tải…'
                          : playingId === current.id
                            ? languageMode === 'en'
                              ? 'Stop'
                              : 'Dừng'
                            : languageMode === 'en'
                              ? 'Listen'
                              : 'Nghe hỏi'}
                      </span>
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
                    onStartSpeaking={() => {
                      setPlayingId(null);
                      setLoadingAudioId(null);
                    }}
                    aiContext={{
                      promptEn: current.questionEn,
                      lessonTitle: lesson.title.en,
                      cefrLevel: profile.stageCode,
                      targetChunks: targetVocab.map((v) => v.word),
                      activityType: 'S4 Extended Discussion',
                      sampleHintEn: current.angleHintsEn[0] || lesson.patterns[0]?.exampleEn,
                    }}
                  />

                  <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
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
                      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 list-disc list-inside">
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
                      onClick={() => goToS4Question(Math.max(0, s4Index - 1))}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 disabled:opacity-40"
                    >
                      {languageMode === 'en' ? 'Previous' : 'Câu trước'}
                    </button>
                    {s4Index < extendedDiscuss.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToS4Question(s4Index + 1)}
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
          </div>

          {renderTargetChunksChecklist()}
          {renderNextTabStep(completedTabs.s4_discuss)}
        </div>
      )}

      {/* Extended Listening Formats (Odd One Out, L6, L7, L9, L11, Make a Decision, L13 Implied) */}
      <ExtendedListeningPanels
        activeTab={activeTab}
        lessonId={lesson.id}
        languageMode={languageMode}
        profile={profile}
        playingId={playingId}
        loadingAudioId={loadingAudioId}
        listenCounts={listenCounts}
        playClip={playClip}
        oddOneOut={oddOneOut}
        soundDrill={soundDrill}
        numbersSpelling={numbersSpelling}
        sequenceTask={sequenceTask}
        tfngTask={tfngTask}
        decisionTask={decisionTask}
        impliedMeaning={impliedMeaning}
        onCompleteChange={handleExtListeningComplete}
        renderNextTabStep={renderNextTabStep}
      />

      {/* Extended Speaking Formats (S8 Missing Info, S9 Story, S10 Info Transfer, S12 Brief & Q&A) */}
      <ExtendedSpeakingPanels
        activeTab={activeTab}
        lesson={lesson}
        languageMode={languageMode}
        profile={profile}
        playingId={playingId}
        loadingAudioId={loadingAudioId}
        playClip={playClip}
        stopAudioState={stopAudioState}
        recordedTakes={recordedTakes}
        onSaveTake={handleSaveTake}
        targetChunkWords={targetVocab.map((v) => v.word)}
        missingInfoTask={missingInfoTask}
        storyTask={storyTask}
        transferTask={transferTask}
        presentationTask={presentationTask}
        renderTargetChunksChecklist={renderTargetChunksChecklist}
        renderNextTabStep={renderNextTabStep}
      />
      {showHandsFreeModal && handsFreePlaylist.length > 0 && (
        <HandsFreeReflexModal
          items={handsFreePlaylist}
          sourceLabel={
            languageMode === 'en'
              ? `Week ${lesson.weekNumber} · Day ${lesson.dayNumber}`
              : `Tuần ${lesson.weekNumber} · Ngày ${lesson.dayNumber}`
          }
          languageMode={languageMode}
          onClose={() => setShowHandsFreeModal(false)}
          onCompleteSession={() => onPracticeActivity?.()}
        />
      )}
    </section>
  );
};
