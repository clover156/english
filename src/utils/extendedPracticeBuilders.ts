import { LessonDay } from '../types/curriculum';
import { LessonDifficultyProfile } from './levelProfile';
import { deterministicShuffle, getLessonScene, SceneAsset } from './practiceBuilders';

function seedHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickSeeded<T>(arr: T[], seed: string): T {
  return arr[seedHash(seed) % arr.length];
}

function cleanPhrase(raw: string): string {
  return raw
    .split('/')[0]
    .replace(/\[[^\]]+\]|\([^)]+\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getDistinctAudioLines(lesson: LessonDay): Array<{ text: string; speaker: 'A' | 'B'; speakerLabel?: string }> {
  const seen = new Set<string>();
  const out: Array<{ text: string; speaker: 'A' | 'B'; speakerLabel?: string }> = [];
  for (const b of lesson.audioScript || []) {
    const t = b.text.trim();
    const norm = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (t.length >= 3 && !seen.has(norm)) {
      seen.add(norm);
      out.push({ text: t, speaker: b.speaker, speakerLabel: b.speakerLabel });
    }
  }
  return out;
}

function getLessonSentences(lesson: LessonDay): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (raw?: string) => {
    const t = (raw || '').trim();
    if (!t || t.split(/\s+/).length < 2) return;
    if (/[·→]|->/.test(t)) return;
    const norm = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!seen.has(norm)) {
      seen.add(norm);
      out.push(t);
    }
  };
  for (const b of lesson.audioScript || []) push(b.text);
  for (const p of lesson.patterns || []) {
    const isStrippedSkeleton =
      p.template?.includes('[') &&
      p.template.replace(/\[([^\]]+)\]/g, '$1').replace(/\s*(?:…|\.\.\.)\s*$/, '.').trim().toLowerCase() ===
        (p.exampleEn || '').trim().toLowerCase();
    if (!isStrippedSkeleton) push(p.exampleEn);
  }
  for (const v of lesson.vocab || []) push(v.exampleEn);
  return out;
}

// ============================================================
// 1. FIND THE ODD ONE OUT (100% Lesson-Grounded · A0–A2)
// ============================================================
export interface OddOneOutChoice {
  id: string;
  letter: string;
  audioText: string;
  displayHintVi: string;
  isOdd: boolean;
}

export interface OddOneOutItem {
  id: string;
  index: number;
  promptEn: string;
  promptVi: string;
  explanationEn: string;
  explanationVi: string;
  choices: OddOneOutChoice[];
}

interface OutsiderWord {
  en: string;
  vi: string;
  catKey: string;
  catEn: string;
  catVi: string;
}

// Simple, universally recognizable concrete words used strictly as the single contrasting outsider
const SIMPLE_OUTSIDERS: OutsiderWord[] = [
  { en: 'umbrella', vi: 'cái ô / cây dù', catKey: 'weather', catEn: 'Weather & Rain', catVi: 'Thời tiết' },
  { en: 'banana', vi: 'quả chuối', catKey: 'food', catEn: 'Fruit & Food', catVi: 'Đồ ăn' },
  { en: 'bicycle', vi: 'xe đạp', catKey: 'directions', catEn: 'Transport', catVi: 'Phương tiện' },
  { en: 'elephant', vi: 'con voi', catKey: 'animals', catEn: 'Animals', catVi: 'Động vật' },
  { en: 'guitar', vi: 'đàn ghi-ta', catKey: 'hobbies', catEn: 'Music & Instruments', catVi: 'Âm nhạc' },
  { en: 'passport', vi: 'hộ chiếu', catKey: 'airport', catEn: 'Airport Travel', catVi: 'Sân bay' },
  { en: 'hospital', vi: 'bệnh viện', catKey: 'health', catEn: 'Health & Clinic', catVi: 'Y tế' },
  { en: 'kitchen', vi: 'nhà bếp', catKey: 'home', catEn: 'Rooms at Home', catVi: 'Nhà cửa' },
];

function pickCleanOutsider(lesson: LessonDay, sceneKey: SceneAsset['key'], salt: string, excludeWords: Set<string>): OutsiderWord {
  const corpus = [
    lesson.title.en,
    lesson.subtitle.en,
    lesson.vocab.map((v) => `${v.word} ${v.exampleEn}`).join(' '),
    lesson.audioScript.map((a) => a.text).join(' '),
  ]
    .join(' ')
    .toLowerCase();

  const safe = SIMPLE_OUTSIDERS.filter(
    (o) =>
      o.catKey !== sceneKey &&
      !corpus.includes(o.en.toLowerCase()) &&
      !excludeWords.has(o.en.toLowerCase())
  );
  return pickSeeded(safe.length > 0 ? safe : SIMPLE_OUTSIDERS, `${lesson.id}-${salt}`);
}

export function buildOddOneOut(lesson: LessonDay): OddOneOutItem[] {
  const scene = getLessonScene(lesson);
  const items: OddOneOutItem[] = [];
  const usedOutsiders = new Set<string>();

  // Item 1: 3 vocabulary words/phrases from TODAY'S lesson vs 1 unmistakable outsider
  const lessonVocab = lesson.vocab
    .map((v) => ({ en: cleanPhrase(v.word), vi: v.meaningVi.split(/[;(]/)[0].trim() }))
    .filter((v) => v.en.length >= 2);

  if (lessonVocab.length >= 3) {
    const pickedVocab = lessonVocab.slice(0, 3);
    const outsider = pickCleanOutsider(lesson, scene.key, 'odd-1', usedOutsiders);
    usedOutsiders.add(outsider.en.toLowerCase());

    const rawChoices = deterministicShuffle(
      [
        ...pickedVocab.map((v, i) => ({
          id: `odd1-s-${i}`,
          audioText: v.en,
          displayHintVi: v.vi,
          isOdd: false,
        })),
        {
          id: 'odd1-out',
          audioText: outsider.en,
          displayHintVi: outsider.vi,
          isOdd: true,
        },
      ],
      `${lesson.id}-odd-set1`
    ).map((c, idx) => ({ ...c, letter: String.fromCharCode(65 + idx) }));

    items.push({
      id: `${lesson.id}-odd-1`,
      index: 1,
      promptEn: `Which ONE does NOT belong to today’s lesson (“${lesson.title.en}”)?`,
      promptVi: `Nghe 4 từ/cụm sau. Cụm nào KHÔNG thuộc bài học hôm nay (“${lesson.title.vi}”)?`,
      explanationEn: `Three phrases come directly from “${lesson.title.en}”. Only “${outsider.en}” belongs to ${outsider.catEn}.`,
      explanationVi: `3 cụm nằm trong bài “${lesson.title.vi}”. Riêng “${outsider.en}” (${outsider.vi}) thuộc nhóm ${outsider.catVi}.`,
      choices: rawChoices,
    });
  }

  // Item 2: Question vs. Statement contrast built 100% from THIS lesson's own real sentences!
  const sentences = getLessonSentences(lesson);
  const questions = sentences.filter((s) => s.endsWith('?'));
  const statements = sentences.filter((s) => !s.endsWith('?') && s.split(/\s+/).length >= 3);

  if (questions.length >= 1 && statements.length >= 3) {
    const qOne = questions[0];
    const sThree = statements.slice(0, 3);
    const rawChoices = deterministicShuffle(
      [
        ...sThree.map((s, i) => ({
          id: `odd2-st-${i}`,
          audioText: s,
          displayHintVi: 'Câu kể / câu trả lời trong bài',
          isOdd: false,
        })),
        {
          id: 'odd2-q-out',
          audioText: qOne,
          displayHintVi: 'Câu hỏi trong bài',
          isOdd: true,
        },
      ],
      `${lesson.id}-odd-set2`
    ).map((c, idx) => ({ ...c, letter: String.fromCharCode(65 + idx) }));

    items.push({
      id: `${lesson.id}-odd-2`,
      index: items.length + 1,
      promptEn: 'Listen to 4 lines from today’s lesson. Which ONE is a question instead of a statement?',
      promptVi: 'Nghe 4 câu trong bài hôm nay. Câu nào là CÂU HỎI (khác 3 câu trả lời còn lại)?',
      explanationEn: `“${qOne}” asks a question, while the other three lines give statements or answers from today’s lesson.`,
      explanationVi: `“${qOne}” là câu hỏi, còn 3 câu kia đều là câu khẳng định/trả lời trong bài.`,
      choices: rawChoices,
    });
  } else if (lessonVocab.length >= 4) {
    // Second vocab-focused item using remaining lesson words vs another clean outsider
    const secondSet = [...lessonVocab.slice(1, 4)];
    const outsider2 = pickCleanOutsider(lesson, scene.key, 'odd-2', usedOutsiders);
    usedOutsiders.add(outsider2.en.toLowerCase());

    const rawChoices = deterministicShuffle(
      [
        ...secondSet.map((v, i) => ({
          id: `odd2-v-${i}`,
          audioText: v.en,
          displayHintVi: v.vi,
          isOdd: false,
        })),
        {
          id: 'odd2-v-out',
          audioText: outsider2.en,
          displayHintVi: outsider2.vi,
          isOdd: true,
        },
      ],
      `${lesson.id}-odd-set2v`
    ).map((c, idx) => ({ ...c, letter: String.fromCharCode(65 + idx) }));

    items.push({
      id: `${lesson.id}-odd-2`,
      index: items.length + 1,
      promptEn: `Spot the word that is unrelated to “${lesson.title.en}”.`,
      promptVi: `Chọn 1 từ KHÔNG liên quan tới chủ điểm “${lesson.title.vi}”.`,
      explanationEn: `Three items are key vocabulary in today’s lesson; “${outsider2.en}” is from ${outsider2.catEn}.`,
      explanationVi: `3 cụm là từ vựng trọng tâm hôm nay; riêng “${outsider2.en}” thuộc nhóm ${outsider2.catVi}.`,
      choices: rawChoices,
    });
  }

  return items;
}

// ============================================================
// 2. L7: SOUND DISCRIMINATION & CONNECTED SPEECH (100% Lesson-Grounded)
// ============================================================
export interface SoundDrillItem {
  id: string;
  index: number;
  mode: 'minimal_pair' | 'connected_speech';
  focusTagEn: string;
  focusTagVi: string;
  audioText: string;
  questionEn: string;
  questionVi: string;
  options: Array<{
    id: string;
    labelEn: string;
    ipa?: string;
    meaningVi: string;
    isCorrect: boolean;
  }>;
  tipEn: string;
  tipVi: string;
}

interface LessonPairEntry {
  matchRe: RegExp;
  focusEn: string;
  focusVi: string;
  target: { w: string; ipa: string; vi: string };
  contrast: { w: string; ipa: string; vi: string };
  tipEn: string;
  tipVi: string;
}

// Used ONLY when the target word actually appears inside THIS lesson's own sentences!
const LESSON_SOUND_CONTRASTS: LessonPairEntry[] = [
  {
    matchRe: /\bthirteen\b/i,
    focusEn: 'Numbers: -teen vs -ty',
    focusVi: 'Trọng âm -teen vs -ty',
    target: { w: 'thirteen', ipa: '/ˌθɜːrˈtiːn/', vi: '13 (nhấn cuối)' },
    contrast: { w: 'thirty', ipa: '/ˈθɜːr.t̬i/', vi: '30 (nhấn đầu)' },
    tipEn: 'ThirTEEN stresses the second syllable; THIRty stresses the first.',
    tipVi: 'ThirTEEN nhấn mạnh âm sau, còn THIRty nhấn âm đầu.',
  },
  {
    matchRe: /\bthirty\b/i,
    focusEn: 'Numbers: -ty vs -teen',
    focusVi: 'Trọng âm -ty vs -teen',
    target: { w: 'thirty', ipa: '/ˈθɜːr.t̬i/', vi: '30 (nhấn đầu)' },
    contrast: { w: 'thirteen', ipa: '/ˌθɜːrˈtiːn/', vi: '13 (nhấn cuối)' },
    tipEn: 'THIRty hits strong on syllable 1 and drops gently on -ty.',
    tipVi: 'THIRty nhấn rõ âm đầu và hạ nhẹ đuôi -ty.',
  },
  {
    matchRe: /\bfourteen\b/i,
    focusEn: 'Numbers: -teen vs -ty',
    focusVi: 'Trọng âm -teen vs -ty',
    target: { w: 'fourteen', ipa: '/ˌfɔːrˈtiːn/', vi: '14 (nhấn cuối)' },
    contrast: { w: 'forty', ipa: '/ˈfɔːr.t̬i/', vi: '40 (nhấn đầu)' },
    tipEn: 'FourTEEN stretches the final /iːn/; FORty stresses the first syllable.',
    tipVi: 'FourTEEN kéo dài âm cuối /iːn/; FORty nhấn gọn âm đầu.',
  },
  {
    matchRe: /\bforty\b/i,
    focusEn: 'Numbers: -ty vs -teen',
    focusVi: 'Trọng âm -ty vs -teen',
    target: { w: 'forty', ipa: '/ˈfɔːr.t̬i/', vi: '40 (nhấn đầu)' },
    contrast: { w: 'fourteen', ipa: '/ˌfɔːrˈtiːn/', vi: '14 (nhấn cuối)' },
    tipEn: 'FORty stresses syllable 1 clearly, unlike fourTEEN.',
    tipVi: 'FORty nhấn rõ âm đầu, khác với fourTEEN kéo dài âm sau.',
  },
  {
    matchRe: /\bfifteen\b/i,
    focusEn: 'Numbers: -teen vs -ty',
    focusVi: 'Trọng âm -teen vs -ty',
    target: { w: 'fifteen', ipa: '/ˌfɪfˈtiːn/', vi: '15 (nhấn cuối)' },
    contrast: { w: 'fifty', ipa: '/ˈfɪf.ti/', vi: '50 (nhấn đầu)' },
    tipEn: 'FifTEEN stresses -TEEN; FIFty stresses FIF-.',
    tipVi: 'FifTEEN nhấn -TEEN, còn FIFty nhấn âm đầu FIF-.',
  },
  {
    matchRe: /\bfifty\b/i,
    focusEn: 'Numbers: -ty vs -teen',
    focusVi: 'Trọng âm -ty vs -teen',
    target: { w: 'fifty', ipa: '/ˈfɪf.ti/', vi: '50 (nhấn đầu)' },
    contrast: { w: 'fifteen', ipa: '/ˌfɪfˈtiːn/', vi: '15 (nhấn cuối)' },
    tipEn: 'FIFty puts primary stress on the first syllable.',
    tipVi: 'FIFty nhấn mạnh âm đầu FIF- và lướt nhẹ -ty.',
  },
  {
    matchRe: /\byears old\b/i,
    focusEn: 'Linking /z/ + /oʊld/',
    focusVi: 'Nối âm /z/ ở “years old”',
    target: { w: 'years old', ipa: '/jɪrz oʊld/', vi: 'tuổi (có /z/ + /ld/)' },
    contrast: { w: 'year ago', ipa: '/jɪr əˈɡoʊ/', vi: 'năm trước' },
    tipEn: 'Buzz /z/ at the end of “years” and glide right into “old”.',
    tipVi: 'Rung nhẹ /z/ cuối “years” rồi nối mượt sang “old”.',
  },
  {
    matchRe: /\blive\b/i,
    focusEn: 'Short /ɪ/ vs Long /iː/',
    focusVi: 'Âm ngắn /ɪ/ vs Âm dài /iː/',
    target: { w: 'live', ipa: '/lɪv/', vi: 'sống ở' },
    contrast: { w: 'leave', ipa: '/liːv/', vi: 'rời đi' },
    tipEn: '“Live” uses a quick, relaxed /ɪ/; “leave” stretches /iː/.',
    tipVi: '“Live” đọc âm /ɪ/ ngắn gọn; “leave” kéo dài /iː/.',
  },
  {
    matchRe: /\bleave\b/i,
    focusEn: 'Long /iː/ vs Short /ɪ/',
    focusVi: 'Âm dài /iː/ vs Âm ngắn /ɪ/',
    target: { w: 'leave', ipa: '/liːv/', vi: 'rời đi' },
    contrast: { w: 'live', ipa: '/lɪv/', vi: 'sống ở' },
    tipEn: 'Stretch /iː/ clearly in “leave” so it doesn’t sound like “live”.',
    tipVi: 'Kéo nhẹ âm /iː/ ở “leave” để không nhầm sang “live”.',
  },
  {
    matchRe: /\bwork\b/i,
    focusEn: 'Vowel /ɜːr/ vs /ɔː/',
    focusVi: 'Phân biệt “work” và “walk”',
    target: { w: 'work', ipa: '/wɜːrk/', vi: 'làm việc' },
    contrast: { w: 'walk', ipa: '/wɔːk/', vi: 'đi bộ' },
    tipEn: 'Curl the tongue slightly back for /ɜːr/ in “work”.',
    tipVi: 'Cuộn nhẹ lưỡi cho âm /ɜːr/ trong “work” để khác “walk”.',
  },
  {
    matchRe: /\bwalk\b/i,
    focusEn: 'Vowel /ɔː/ vs /ɜːr/',
    focusVi: 'Phân biệt “walk” và “work”',
    target: { w: 'walk', ipa: '/wɔːk/', vi: 'đi bộ' },
    contrast: { w: 'work', ipa: '/wɜːrk/', vi: 'làm việc' },
    tipEn: 'Round lips for /ɔː/ in “walk” — the “l” is silent.',
    tipVi: 'Tròn môi cho âm /ɔː/ ở “walk”, chữ “l” hoàn toàn câm.',
  },
  {
    matchRe: /\bname\b/i,
    focusEn: 'Final /m/ vs /n/',
    focusVi: 'Khép môi âm cuối /m/',
    target: { w: 'name', ipa: '/neɪm/', vi: 'tên' },
    contrast: { w: 'main', ipa: '/meɪn/', vi: 'chính' },
    tipEn: 'Close both lips cleanly for final /m/ in “name”.',
    tipVi: 'Khép gọn hai môi cho âm /m/ cuối từ “name”.',
  },
  {
    matchRe: /\bmeet\b/i,
    focusEn: 'Long /iː/ + Final /t/',
    focusVi: 'Âm dài /iː/ và bật /t/',
    target: { w: 'meet', ipa: '/miːt/', vi: 'gặp gỡ' },
    contrast: { w: 'mid', ipa: '/mɪd/', vi: 'giữa' },
    tipEn: 'Keep /iː/ long and release a crisp /t/ in “meet”.',
    tipVi: 'Giữ nguyên âm /iː/ rõ và chạm nhẹ /t/ cuối “meet”.',
  },
  {
    matchRe: /\brice\b/i,
    focusEn: 'Final /s/ vs /t/',
    focusVi: 'Âm cuối /s/ trong “rice”',
    target: { w: 'rice', ipa: '/raɪs/', vi: 'cơm / gạo' },
    contrast: { w: 'right', ipa: '/raɪt/', vi: 'đúng / bên phải' },
    tipEn: 'Release a crisp /s/ hiss at the end of “rice”.',
    tipVi: 'Xì nhẹ âm /s/ ở cuối “rice” để không nghe thành “right”.',
  },
  {
    matchRe: /\bseat\b/i,
    focusEn: 'Long /iː/ vs Short /ɪ/',
    focusVi: 'Âm dài /iː/ vs Âm ngắn /ɪ/',
    target: { w: 'seat', ipa: '/siːt/', vi: 'chỗ ngồi' },
    contrast: { w: 'sit', ipa: '/sɪt/', vi: 'ngồi xuống' },
    tipEn: 'Stretch /iː/ in “seat”; keep “sit” short and relaxed.',
    tipVi: '“Seat” kéo dài /iː/; “sit” đọc gọn nhanh /ɪ/.',
  },
  {
    matchRe: /\bthree\b/i,
    focusEn: 'Dental /θ/ vs /t/',
    focusVi: 'Âm “th” /θ/ vs /t/',
    target: { w: 'three', ipa: '/θriː/', vi: 'số ba' },
    contrast: { w: 'tree', ipa: '/triː/', vi: 'cái cây' },
    tipEn: 'Place tongue tip gently between teeth for /θ/ in “three”.',
    tipVi: 'Đặt nhẹ đầu lưỡi giữa hai hàm răng rồi thổi hơi cho “three”.',
  },
  {
    matchRe: /\bcheap\b/i,
    focusEn: 'Long /iː/ + /tʃ/',
    focusVi: 'Âm /tʃ/ và /iː/ trong “cheap”',
    target: { w: 'cheap', ipa: '/tʃiːp/', vi: 'rẻ' },
    contrast: { w: 'chip', ipa: '/tʃɪp/', vi: 'khoai chiên / chip' },
    tipEn: 'Stretch /iː/ in “cheap” so it contrasts cleanly with “chip”.',
    tipVi: 'Kéo nhẹ /iː/ ở “cheap” để phân biệt với âm ngắn “chip”.',
  },
  {
    matchRe: /\bcoffee\b/i,
    focusEn: 'Syllable Stress & /f/',
    focusVi: 'Âm /f/ rõ trong “coffee”',
    target: { w: 'coffee', ipa: '/ˈkɔː.fi/', vi: 'cà phê' },
    contrast: { w: 'copy', ipa: '/ˈkɑː.pi/', vi: 'bản sao' },
    tipEn: 'Bite lower lip lightly for /f/ in “coffee”, not /p/ as in “copy”.',
    tipVi: 'Chạm nhẹ răng trên vào môi dưới tạo âm /f/ ở “coffee”, tránh đọc thành “copy”.',
  },
  {
    matchRe: /\bcan['’]?t\b/i,
    focusEn: 'Can vs Can’t Stress',
    focusVi: 'Nhấn rõ “can’t” vs “can”',
    target: { w: "can't", ipa: '/kænt/', vi: 'không thể (nhấn mạnh)' },
    contrast: { w: 'can', ipa: '/kən/', vi: 'có thể (đọc lướt)' },
    tipEn: '“Can’t” keeps a full stressed /æ/ vowel; positive “can” often reduces to /kən/.',
    tipVi: '“Can’t” luôn được nhấn rõ âm /æ/, còn “can” thường đọc lướt nhẹ /kən/.',
  },
];

interface LinkedMatchRule {
  re: RegExp;
  focusEn: string;
  focusVi: string;
  targetLabel: string;
  targetVi: string;
  distractorLabel: string;
  distractorVi: string;
  tipEn: string;
  tipVi: string;
}

const CONNECTED_SPEECH_RULES: LinkedMatchRule[] = [
  {
    re: /\bgoing to\b/i,
    focusEn: 'Linking: “going to” → gonna',
    focusVi: 'Giảm âm: “going to” → gonna',
    targetLabel: 'going to (future plan)',
    targetVi: 'sắp / dự định làm gì',
    distractorLabel: 'got to (obligation)',
    distractorVi: 'phải làm ngay',
    tipEn: 'In natural speech, “going to + verb” links smoothly into “gonna”.',
    tipVi: 'Khi nói tự nhiên, “going to + V” thường lướt gọn thành “gonna”.',
  },
  {
    re: /\bwant to\b/i,
    focusEn: 'Linking: “want to” → wanna',
    focusVi: 'Giảm âm: “want to” → wanna',
    targetLabel: 'want to (desire)',
    targetVi: 'muốn làm gì',
    distractorLabel: 'went to (past)',
    distractorVi: 'đã đi tới đâu',
    tipEn: 'Native speakers soften /t/ in “want to” into “wanna”.',
    tipVi: 'Âm /t/ trong “want to” thường nối nhẹ nghe như “wanna”.',
  },
  {
    re: /\bhave to\b/i,
    focusEn: 'Reduction: “have to” → hafta',
    focusVi: 'Giảm âm: “have to” → hafta',
    targetLabel: 'have to (must)',
    targetVi: 'phải làm gì',
    distractorLabel: 'had to (past)',
    distractorVi: 'đã phải làm (quá khứ)',
    tipEn: 'Before /t/, /v/ in “have to” softens into /f/: “hafta”.',
    tipVi: 'Trước âm /t/, âm /v/ trong “have to” đổi sang /f/ nghe như “hafta”.',
  },
  {
    re: /\bdid you\b/i,
    focusEn: 'Linking: “did you” → didja',
    focusVi: 'Nối âm: “did you” → didja',
    targetLabel: 'did you (past question)',
    targetVi: 'bạn đã ... chưa?',
    distractorLabel: 'do you (habit)',
    distractorVi: 'bạn có thường ... không?',
    tipEn: '/d/ + /j/ blends into a soft /dʒ/: “did you” → /ˈdɪdʒə/.',
    tipVi: 'Âm /d/ gặp /j/ nối mềm thành /dʒ/: “did you”.',
  },
  {
    re: /\bcould you\b|\bwould you\b/i,
    focusEn: 'Linking: “could/would you”',
    focusVi: 'Nối âm lịch sự “could/would you”',
    targetLabel: 'could you / would you (polite request)',
    targetVi: 'lời nhờ lịch sự',
    distractorLabel: 'should I (asking advice)',
    distractorVi: 'hỏi xin lời khuyên',
    tipEn: '/d/ + /j/ links softly into /dʒə/ in polite questions.',
    tipVi: 'Âm /d/ + /j/ nối liền êm thành /dʒə/ trong câu nhờ lịch sự.',
  },
  {
    re: /\bneed to\b/i,
    focusEn: 'Reduction: “need to”',
    focusVi: 'Lướt nhẹ “to” trong “need to”',
    targetLabel: 'need to (requirement)',
    targetVi: 'cần phải làm gì',
    distractorLabel: 'used to (past habit)',
    distractorVi: 'đã từng làm trước đây',
    tipEn: '“To” reduces to /tə/ right after “need”, keeping rhythm smooth.',
    tipVi: 'Từ “to” lướt nhẹ thành /tə/ ngay sau “need” để câu trôi chảy.',
  },
  {
    re: /\bkind of\b|\bsort of\b|\ba lot of\b/i,
    focusEn: 'Reduction of “of” → /ə/',
    focusVi: 'Lướt nhẹ “of” trong cụm từ',
    targetLabel: 'kind of / sort of / a lot of',
    targetVi: 'cụm giảm âm chứa “of”',
    distractorLabel: 'out of (running empty)',
    distractorVi: 'hết sạch / ra khỏi',
    tipEn: 'Unstressed “of” often drops /f/ before a consonant: “kinda”, “lotta”.',
    tipVi: 'Từ “of” không nhấn thường lướt rất nhẹ trước phụ âm.',
  },
];

export function buildSoundDiscrimination(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): SoundDrillItem[] {
  const sentences = getLessonSentences(lesson);
  const items: SoundDrillItem[] = [];
  const usedSentences = new Set<string>();
  const usedTargets = new Set<string>();

  // 1. For B1+, first harvest REAL connected-speech lines directly from THIS lesson's audioScript
  if (profile.stageIndex >= 2) {
    for (const rule of CONNECTED_SPEECH_RULES) {
      if (items.length >= 2) break;
      const line = sentences.find((s) => !usedSentences.has(s) && rule.re.test(s));
      if (!line) continue;
      usedSentences.add(line);
      const opts = deterministicShuffle(
        [
          { id: `cs-${items.length}-ok`, labelEn: rule.targetLabel, meaningVi: rule.targetVi, isCorrect: true },
          { id: `cs-${items.length}-no`, labelEn: rule.distractorLabel, meaningVi: rule.distractorVi, isCorrect: false },
        ],
        `${lesson.id}-l7-cs-${items.length}`
      );
      items.push({
        id: `${lesson.id}-l7-${items.length}`,
        index: items.length + 1,
        mode: 'connected_speech',
        focusTagEn: rule.focusEn,
        focusTagVi: rule.focusVi,
        audioText: line,
        questionEn: 'Listen to this line from today’s lesson. Which linked phrase did you hear?',
        questionVi: 'Nghe câu trích từ bài học hôm nay. Người nói đã dùng cụm nối âm nào?',
        options: opts,
        tipEn: rule.tipEn,
        tipVi: rule.tipVi,
      });
    }
  }

  // 2. Match minimal pairs that ACTUALLY appear in THIS lesson's sentences!
  for (const pair of LESSON_SOUND_CONTRASTS) {
    if (items.length >= 3) break;
    if (usedTargets.has(pair.target.w.toLowerCase())) continue;
    const contrastRe = new RegExp(`\\b${pair.contrast.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    // First prefer a lesson sentence that has the target word WITHOUT the contrast word (100% unambiguous!)
    const cleanLine = sentences.find(
      (s) => !usedSentences.has(s) && pair.matchRe.test(s) && !contrastRe.test(s)
    );
    // If the lesson drills both words side-by-side (e.g. "Thirteen. Thirty."), play ONLY the unambiguous target word!
    const pairDrillLine = !cleanLine
      ? sentences.find((s) => !usedSentences.has(s) && pair.matchRe.test(s))
      : undefined;

    if (!cleanLine && !pairDrillLine) continue;
    const audioLine = cleanLine || `${pair.target.w.charAt(0).toUpperCase()}${pair.target.w.slice(1)}.`;
    if (cleanLine) usedSentences.add(cleanLine);
    else if (pairDrillLine) usedSentences.add(pairDrillLine);

    usedTargets.add(pair.target.w.toLowerCase());
    usedTargets.add(pair.contrast.w.toLowerCase());

    const opts = deterministicShuffle(
      [
        { id: `mp-${items.length}-ok`, labelEn: pair.target.w, ipa: pair.target.ipa, meaningVi: pair.target.vi, isCorrect: true },
        { id: `mp-${items.length}-no`, labelEn: pair.contrast.w, ipa: pair.contrast.ipa, meaningVi: pair.contrast.vi, isCorrect: false },
      ],
      `${lesson.id}-l7-mp-${items.length}`
    );
    items.push({
      id: `${lesson.id}-l7-${items.length}`,
      index: items.length + 1,
      mode: 'minimal_pair',
      focusTagEn: pair.focusEn,
      focusTagVi: pair.focusVi,
      audioText: audioLine,
      questionEn: cleanLine
        ? 'Listen closely to this line from today’s lesson. Which word did the speaker say?'
        : 'Listen carefully to the word. Which one did you hear?',
      questionVi: cleanLine
        ? 'Nghe kỹ câu trích từ bài hôm nay. Người nói đã đọc chính xác từ nào?'
        : 'Nghe kỹ cách nhấn âm. Người nói vừa đọc từ nào trong cặp sau?',
      options: opts,
      tipEn: pair.tipEn,
      tipVi: pair.tipVi,
    });
  }

  // 3. Fill remaining slots (up to 3) using THIS lesson's own vocabulary words in THIS lesson's sentences!
  const lessonVocab = lesson.vocab.filter((v) => cleanPhrase(v.word).length >= 2);
  for (let i = 0; i < lessonVocab.length && items.length < 3; i += 1) {
    const v = lessonVocab[i];
    const targetWord = cleanPhrase(v.word);
    if (usedTargets.has(targetWord.toLowerCase())) continue;

    const line =
      sentences.find((s) => !usedSentences.has(s) && s.toLowerCase().includes(targetWord.toLowerCase())) ||
      v.exampleEn?.trim();
    if (!line || usedSentences.has(line)) continue;

    const distractorVocab = lessonVocab.find(
      (ov, oi) => oi !== i && !line.toLowerCase().includes(cleanPhrase(ov.word).toLowerCase())
    );
    if (!distractorVocab) continue;

    usedSentences.add(line);
    usedTargets.add(targetWord.toLowerCase());

    const distWord = cleanPhrase(distractorVocab.word);
    const pronTip = lesson.pronunciation?.[0];
    const opts = deterministicShuffle(
      [
        {
          id: `lv-${items.length}-ok`,
          labelEn: targetWord,
          ipa: v.ipa,
          meaningVi: v.meaningVi.split(/[;(]/)[0].trim(),
          isCorrect: true,
        },
        {
          id: `lv-${items.length}-no`,
          labelEn: distWord,
          ipa: distractorVocab.ipa,
          meaningVi: distractorVocab.meaningVi.split(/[;(]/)[0].trim(),
          isCorrect: false,
        },
      ],
      `${lesson.id}-l7-lv-${items.length}`
    );

    items.push({
      id: `${lesson.id}-l7-${items.length}`,
      index: items.length + 1,
      mode: profile.stageIndex >= 2 ? 'connected_speech' : 'minimal_pair',
      focusTagEn: pronTip ? `Lesson Sound: ${pronTip.target}` : `Key Phrase Recognition`,
      focusTagVi: pronTip ? `Âm trọng tâm: ${pronTip.target}` : `Nhận diện cụm từ bài học`,
      audioText: line,
      questionEn: 'Listen to the clip from today’s lesson. Which target phrase did you hear?',
      questionVi: 'Nghe đoạn đọc từ bài học hôm nay. Bạn nghe thấy cụm từ nào trong 2 lựa chọn sau?',
      options: opts,
      tipEn: pronTip?.howToFix.en || `Listen for the stressed syllables in “${targetWord}”.`,
      tipVi: pronTip?.howToFix.vi || `Chú ý trọng âm và âm cuối của cụm “${targetWord}”.`,
    });
  }

  // 4. Fallback for Review/Clinic days (Day 6) with empty vocab: use lesson's own distinct audio lines!
  if (items.length === 0 && sentences.length >= 2) {
    const pronTip = lesson.pronunciation?.[0];
    for (let i = 0; i < Math.min(2, sentences.length - 1); i += 1) {
      const targetLine = sentences[i];
      const otherLine = sentences[(i + 1) % sentences.length];
      if (!targetLine || !otherLine || targetLine.toLowerCase() === otherLine.toLowerCase()) continue;
      const opts = deterministicShuffle(
        [
          { id: `rv-${i}-ok`, labelEn: targetLine, meaningVi: 'Câu đúng vừa nghe', isCorrect: true },
          { id: `rv-${i}-no`, labelEn: otherLine, meaningVi: 'Câu khác trong bài', isCorrect: false },
        ],
        `${lesson.id}-l7-rv-${i}`
      );
      items.push({
        id: `${lesson.id}-l7-${items.length}`,
        index: items.length + 1,
        mode: 'minimal_pair',
        focusTagEn: pronTip ? `Review Focus: ${pronTip.target}` : 'Listening Accuracy Check',
        focusTagVi: pronTip ? `Ôn âm: ${pronTip.target}` : 'Nghe nhận diện chính xác',
        audioText: targetLine,
        questionEn: 'Listen closely. Which exact sentence from today’s review did you hear?',
        questionVi: 'Nghe kỹ và chọn đúng câu vừa được đọc trong bài ôn hôm nay.',
        options: opts,
        tipEn: pronTip?.howToFix.en || 'Focus on the stressed keywords and ending sounds.',
        tipVi: pronTip?.howToFix.vi || 'Nghe kỹ từ khóa được nhấn và âm cuối.',
      });
    }
  }

  return items;
}

// ============================================================
// 3. L6: NUMBERS, AGES, TIMES, PRICES & SPELLING (100% Lesson-Grounded)
// ============================================================
export interface NumberSpellingItem {
  id: string;
  index: number;
  kind: 'time_price' | 'code_phone' | 'spelling';
  badgeEn: string;
  badgeVi: string;
  audioText: string;
  promptEn: string;
  promptVi: string;
  placeholderEn: string;
  placeholderVi: string;
  answer: string;
  acceptedAnswers: string[];
}

const WORD_TO_NUM: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90,
};

function parseWordOrDigitNumber(raw: string): number | null {
  const clean = raw.toLowerCase().trim().replace(/\s+/g, '-');
  if (/^\d+$/.test(clean)) return Number(clean);
  if (WORD_TO_NUM[clean] !== undefined) return WORD_TO_NUM[clean];
  const parts = clean.split('-');
  if (parts.length === 2 && WORD_TO_NUM[parts[0]] && WORD_TO_NUM[parts[1]]) {
    return WORD_TO_NUM[parts[0]] + WORD_TO_NUM[parts[1]];
  }
  return null;
}

function spellOutForTts(word: string): string {
  return word.toUpperCase().split('').join(', ');
}

export function hasLessonNumericContent(lesson: LessonDay): boolean {
  const corpus = [
    lesson.title.en,
    lesson.goal.en,
    ...lesson.vocab.map((v) => `${v.word} ${v.exampleEn}`),
    ...lesson.audioScript.map((b) => b.text),
  ].join(' ');

  return (
    /\b(1[0-2]|0?[1-9]):[0-5]\d\b/.test(corpus) ||
    /\b\d+\s*(a\.?m\.?|p\.?m\.?|dollars?|euros?|pounds?|years?\s+old|minutes?|hours?|percent|%)\b/i.test(corpus) ||
    /[$£€]\s*\d+/.test(corpus) ||
    /\b(thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)(?:-(?:one|two|three|four|five|six|seven|eight|nine))?\b/i.test(corpus)
  );
}

export function buildNumbersSpelling(lesson: LessonDay): NumberSpellingItem[] {
  const sentences = getLessonSentences(lesson);
  const items: NumberSpellingItem[] = [];
  const usedSentences = new Set<string>();
  const usedAnswers = new Set<string>();

  // 1. Extract concrete times (e.g., "6:30", "5:30 PM", "9 a.m.") directly from THIS lesson
  for (const s of sentences) {
    if (items.length >= 2) break;
    if (usedSentences.has(s)) continue;
    const tm = /\b(1[0-2]|0?[1-9]):([0-5]\d)\s*(a\.?m\.?|p\.?m\.?)?/i.exec(s);
    if (tm) {
      const timeStr = `${Number(tm[1])}:${tm[2]}`;
      const mer = tm[3] ? tm[3].replace(/\./g, '').toUpperCase() : '';
      if (usedAnswers.has(timeStr)) continue;
      usedSentences.add(s);
      usedAnswers.add(timeStr);
      items.push({
        id: `${lesson.id}-l6-${items.length + 1}`,
        index: items.length + 1,
        kind: 'time_price',
        badgeEn: 'Time in Lesson',
        badgeVi: 'Giờ trong bài',
        audioText: s,
        promptEn: 'Listen to the line from today’s lesson and write the exact time.',
        promptVi: 'Nghe câu trích từ bài học hôm nay và gõ đúng mốc giờ.',
        placeholderEn: 'e.g. 6:30',
        placeholderVi: 'VD: 6:30',
        answer: mer ? `${timeStr} ${mer}` : timeStr,
        acceptedAnswers: [
          timeStr,
          `0${timeStr}`,
          ...(mer ? [`${timeStr} ${mer.toLowerCase()}`, `${timeStr}${mer.toLowerCase()}`] : []),
        ],
      });
    }
  }

  // 2. Extract prices (e.g. "$15", "20 dollars") directly from THIS lesson
  for (const s of sentences) {
    if (items.length >= 2) break;
    if (usedSentences.has(s)) continue;
    const pm = /([$£€])\s*(\d+(?:\.\d{1,2})?)|\b(\d{1,4})\s*(dollars?|euros?|pounds?)\b/i.exec(s);
    if (pm) {
      const val = pm[2] || pm[3];
      const sym = pm[1] || '$';
      if (!val || usedAnswers.has(val)) continue;
      usedSentences.add(s);
      usedAnswers.add(val);
      items.push({
        id: `${lesson.id}-l6-${items.length + 1}`,
        index: items.length + 1,
        kind: 'time_price',
        badgeEn: 'Price in Lesson',
        badgeVi: 'Giá tiền trong bài',
        audioText: s,
        promptEn: 'Write the exact price mentioned in this line.',
        promptVi: 'Gõ chính xác số tiền bạn nghe được trong câu này.',
        placeholderEn: 'e.g. 25 or $25',
        placeholderVi: 'VD: 25 hoặc $25',
        answer: `${sym}${val}`,
        acceptedAnswers: [val, `${sym}${val}`, `${val} dollars`],
      });
    }
  }

  // 3. Extract ages & spoken/written numbers directly from THIS lesson (e.g., W1 D3 "twenty-six years old", "thirty", "fifteen")
  const numRegex =
    /\b(twenty-(?:one|two|three|four|five|six|seven|eight|nine)|thirty-(?:one|two|three|four|five|six|seven|eight|nine)|forty-(?:one|two|three|four|five|six|seven|eight|nine)|fifty-(?:one|two|three|four|five|six|seven|eight|nine)|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|\d{2,4})\b/i;

  for (const s of sentences) {
    if (items.length >= 3) break;
    if (usedSentences.has(s)) continue;
    const m = numRegex.exec(s);
    if (!m) continue;
    const rawWord = m[1];
    const parsed = parseWordOrDigitNumber(rawWord);
    if (parsed === null || usedAnswers.has(String(parsed))) continue;
    // Skip confusing 2-word drills like "Thirteen. Thirty." so there is always ONE unambiguous answer
    const allMatches = s.match(new RegExp(numRegex.source, 'gi')) || [];
    if (allMatches.length > 1) continue;

    usedSentences.add(s);
    usedAnswers.add(String(parsed));
    const isAge = /years?\s+old|brother|sister|age|i['’]?m\s+/i.test(s);
    items.push({
      id: `${lesson.id}-l6-${items.length + 1}`,
      index: items.length + 1,
      kind: 'code_phone',
      badgeEn: isAge ? 'Age & Number' : 'Key Number',
      badgeVi: isAge ? 'Tuổi & Số đếm' : 'Con số trong bài',
      audioText: s,
      promptEn: isAge
        ? 'Listen to this line from today’s lesson and type the exact age (digits or words).'
        : 'Listen to this line from today’s lesson and type the exact number you heard.',
      promptVi: isAge
        ? 'Nghe câu trích từ bài hôm nay và gõ đúng số tuổi bạn nghe được.'
        : 'Nghe câu trích từ bài hôm nay và gõ chính xác con số bạn nghe được.',
      placeholderEn: 'e.g. 26',
      placeholderVi: 'VD: 26',
      answer: String(parsed),
      acceptedAnswers: [
        String(parsed),
        rawWord.toLowerCase(),
        rawWord.toLowerCase().replace(/-/g, ' '),
        ...(isAge ? [`${parsed} years old`] : []),
      ],
    });
  }

  // 4. Add a spelling check using an actual key word from THIS lesson's vocabulary or audioScript
  if (items.length < 3) {
    const vocabSpell = lesson.vocab
      .map((v) => cleanPhrase(v.word).split(/\s+/)[0])
      .find((w) => /^[A-Za-z]{4,9}$/.test(w) && !usedAnswers.has(w.toLowerCase()));
    const audioSpell = !vocabSpell
      ? sentences
          .join(' ')
          .split(/[^A-Za-z]+/)
          .find((w) => w.length >= 5 && w.length <= 9 && !usedAnswers.has(w.toLowerCase()))
      : undefined;
    const spellCandidate = vocabSpell || audioSpell;
    if (spellCandidate) {
      const upper = spellCandidate.toUpperCase();
      usedAnswers.add(spellCandidate.toLowerCase());
      items.push({
        id: `${lesson.id}-l6-${items.length + 1}`,
        index: items.length + 1,
        kind: 'spelling',
        badgeEn: 'Lesson Word Spelling',
        badgeVi: 'Đánh vần từ trong bài',
        audioText: `Today’s key word is ${spellCandidate}. That is spelled ${spellOutForTts(upper)}.`,
        promptEn: 'Listen to the letter-by-letter spelling and type the lesson word.',
        promptVi: 'Nghe đánh vần từng chữ cái và gõ lại đúng từ vựng trong bài hôm nay.',
        placeholderEn: 'Type the word…',
        placeholderVi: 'Gõ từ vừa nghe…',
        answer: spellCandidate,
        acceptedAnswers: [spellCandidate.toLowerCase()],
      });
    }
  }

  return items;
}

// ============================================================
// 4. L9: LISTEN & ORDER SEQUENCE (100% Built from THIS Lesson's Audio!)
// ============================================================
export interface SequenceStep {
  id: string;
  correctOrder: number; // 1..4
  labelEn: string;
  labelVi: string;
}

export interface SequenceOrderingTask {
  id: string;
  contextEn: string;
  contextVi: string;
  audioText: string;
  shuffledSteps: SequenceStep[];
}

export function hasLessonSequenceFlow(lesson: LessonDay): boolean {
  const distinct = getDistinctAudioLines(lesson).filter((l) => l.text.split(/\s+/).length >= 4);
  return distinct.length >= 4;
}

export function buildSequenceOrdering(lesson: LessonDay): SequenceOrderingTask {
  // ALWAYS build strictly from THIS lesson's own chronological audioScript — NEVER pull unrelated restaurant/office templates!
  const distinctLong = getDistinctAudioLines(lesson).filter((l) => l.text.split(/\s+/).length >= 4);
  let chosenTexts = distinctLong.slice(0, 4).map((l) => l.text);

  if (chosenTexts.length < 4) {
    // Supplement cleanly from remaining distinct audio lines / patterns / vocab examples in THIS lesson only
    const extras = getLessonSentences(lesson).filter(
      (s) => !chosenTexts.some((c) => c.toLowerCase() === s.toLowerCase())
    );
    chosenTexts = [...chosenTexts, ...extras].slice(0, 4);
  }

  const audioText = chosenTexts.join(' ');
  const steps: SequenceStep[] = chosenTexts.map((line, idx) => {
    const trimmed = line.length > 82 ? `${line.slice(0, 79).trim()}…` : line;
    return {
      id: `${lesson.id}-seq-${idx + 1}`,
      correctOrder: idx + 1,
      labelEn: trimmed,
      labelVi: trimmed,
    };
  });

  let shuffled = deterministicShuffle(steps, `${lesson.id}-l9-dial`);
  if (shuffled.length >= 4 && shuffled.every((s, idx) => s.correctOrder === idx + 1)) {
    shuffled = [shuffled[2], shuffled[0], shuffled[3], shuffled[1]];
  }

  return {
    id: `${lesson.id}-l9`,
    contextEn: `Follow the conversation flow: ${lesson.title.en}`,
    contextVi: `Nghe diễn biến đoạn nói trong bài và xếp đúng thứ tự: ${lesson.title.vi}`,
    audioText,
    shuffledSteps: shuffled,
  };
}

// ============================================================
// 5. L11: TRUE / FALSE / NOT GIVEN (100% Lesson-Grounded · A2–C2)
// ============================================================
export type TfngAnswer = 'true' | 'false' | 'not_given';

export interface TfngStatement {
  id: string;
  statementEn: string;
  statementVi: string;
  correct: TfngAnswer;
  evidenceEn: string;
  evidenceVi: string;
}

export interface TfngTask {
  id: string;
  audioText: string;
  statements: TfngStatement[];
}

function flipStatementToFalse(lineEn: string): { en: string; vi: string } {
  const swaps: Array<[RegExp, string, string]> = [
    [/\balways\b/i, 'never', 'Đổi thành “never” (ngược với đoạn nghe)'],
    [/\bnever\b/i, 'always', 'Đổi thành “always” (ngược với đoạn nghe)'],
    [/\bevery day\b/i, 'only once a month', 'Đổi tần suất sang “chỉ 1 lần/tháng”'],
    [/\bmorning\b/i, 'late at night', 'Đổi thời điểm sang “đêm muộn”'],
    [/\bagree\b/i, 'strongly disagree', 'Đổi thành “phản đối mạnh mẽ”'],
    [/\bcan\b/i, 'cannot', 'Đổi thành “không thể”'],
    [/\bcannot\b|\bcan't\b/i, 'can easily', 'Đổi thành “có thể dễ dàng”'],
    [/\bwill\b/i, 'will not', 'Đổi thành “sẽ không”'],
    [/\bneed to\b/i, 'do not need to', 'Đổi thành “không cần”'],
    [/\blike\b/i, 'dislike', 'Đổi thành “không thích”'],
    [/\bgreat\b|\bgood\b|\bhelpful\b|\bnice\b/i, 'disappointing', 'Đổi sắc thái sang “gây thất vọng”'],
    [/\bfirst\b/i, 'last', 'Đổi thứ tự từ “đầu tiên” sang “cuối cùng”'],
    [/\bbefore\b/i, 'long after', 'Đổi mốc thời gian từ “trước” sang “sau rất lâu”'],
  ];

  for (const [re, rep, viNote] of swaps) {
    if (re.test(lineEn)) {
      const flipped = lineEn.replace(re, rep);
      return {
        en: flipped,
        vi: `Phát biểu sai lệch (${viNote}): "${flipped}"`,
      };
    }
  }

  return {
    en: `The speaker says they completely avoid what is described here: "${lineEn.slice(0, 72)}"`,
    vi: `Người nói khẳng định họ hoàn toàn tránh né ý sau: "${lineEn.slice(0, 72)}"`,
  };
}

function buildTopicNotGiven(lesson: LessonDay, audioText: string): { en: string; vi: string } {
  const lower = audioText.toLowerCase();
  const candidates = [
    {
      guard: /euro|500|price|cost/,
      en: `In this clip about “${lesson.title.en}”, the speaker mentions an exact fee of 500 euros.`,
      vi: `Trong đoạn nghe về “${lesson.title.vi}”, người nói nhắc đến khoản phí đúng 500 euro.`,
    },
    {
      guard: /tokyo|japan|flight/,
      en: `The speaker adds that this exact plan will take place in Tokyo next winter.`,
      vi: `Người nói bổ sung rằng kế hoạch này sẽ diễn ra tại Tokyo vào mùa đông tới.`,
    },
    {
      guard: /ten years|10 years|decade/,
      en: `The speaker states they have followed this exact habit for over ten years.`,
      vi: `Người nói cho biết họ đã duy trì chính xác điều này hơn 10 năm rồi.`,
    },
    {
      guard: /email|newsletter|pdf/,
      en: `The speaker promises to mail a printed 30-page manual by tomorrow morning.`,
      vi: `Người nói hứa sẽ gửi bưu điện một cuốn hướng dẫn in dài 30 trang vào sáng mai.`,
    },
  ];

  const safe = candidates.filter((c) => !c.guard.test(lower));
  const picked = pickSeeded(safe.length > 0 ? safe : candidates, `${lesson.id}-ng`);
  return { en: picked.en, vi: picked.vi };
}

export function buildTrueFalseNg(lesson: LessonDay): TfngTask {
  const usedBlocks = getDistinctAudioLines(lesson)
    .filter((b) => b.text.split(/\s+/).length >= 4)
    .slice(0, 5);
  const audioText = usedBlocks.map((b) => b.text).join(' ');
  const statements: TfngStatement[] = [];

  if (usedBlocks[0]) {
    statements.push({
      id: `${lesson.id}-tfng-1`,
      statementEn: usedBlocks[0].text,
      statementVi: `Theo đoạn nghe: "${usedBlocks[0].text}"`,
      correct: 'true',
      evidenceEn: `Stated directly in the clip: "${usedBlocks[0].text}"`,
      evidenceVi: `Được nêu trực tiếp trong bài nghe: "${usedBlocks[0].text}"`,
    });
  }

  const falseSource = usedBlocks[Math.min(2, usedBlocks.length - 1)] || usedBlocks[0];
  if (falseSource) {
    const flipped = flipStatementToFalse(falseSource.text);
    statements.push({
      id: `${lesson.id}-tfng-2`,
      statementEn: flipped.en,
      statementVi: flipped.vi,
      correct: 'false',
      evidenceEn: `Contradicted by the clip: "${falseSource.text}"`,
      evidenceVi: `Trái ngược với câu gốc nghe được: "${falseSource.text}"`,
    });
  }

  const ng = buildTopicNotGiven(lesson, audioText);
  statements.push({
    id: `${lesson.id}-tfng-3`,
    statementEn: ng.en,
    statementVi: ng.vi,
    correct: 'not_given',
    evidenceEn: 'This detail is never mentioned anywhere in today’s recording.',
    evidenceVi: 'Chi tiết này hoàn toàn không xuất hiện trong đoạn nghe hôm nay.',
  });

  if (usedBlocks[3]) {
    statements.push({
      id: `${lesson.id}-tfng-4`,
      statementEn: usedBlocks[3].text,
      statementVi: `Người nói cũng đề cập: "${usedBlocks[3].text}"`,
      correct: 'true',
      evidenceEn: `Confirmed in the recording: "${usedBlocks[3].text}"`,
      evidenceVi: `Khớp đúng nội dung nghe được: "${usedBlocks[3].text}"`,
    });
  }

  return {
    id: `${lesson.id}-l11`,
    audioText,
    statements: deterministicShuffle(statements, `${lesson.id}-l11-order`),
  };
}

// ============================================================
// 6. MAKE A DECISION + L10/L12 ACTION BRIEF (100% Lesson-Grounded · A2–C2)
// ============================================================
export interface DecisionOption {
  id: string;
  letter: string;
  titleEn: string;
  titleVi: string;
  specsEn: string[];
  specsVi: string[];
  isBest: boolean;
}

export interface MakeDecisionTask {
  id: string;
  scenarioTitleEn: string;
  scenarioTitleVi: string;
  audioText: string;
  questionEn: string;
  questionVi: string;
  options: DecisionOption[];
  reasonEn: string;
  reasonVi: string;
  actionQuestion?: {
    promptEn: string;
    promptVi: string;
    choices: Array<{ id: string; textEn: string; textVi: string; isCorrect: boolean }>;
  };
}

export function buildMakeDecision(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): MakeDecisionTask {
  const lines = getDistinctAudioLines(lesson).slice(0, 5);
  const audioText = lines.map((l) => l.text).join(' ') || lesson.goal.en;
  const v0 = lesson.vocab[0];
  const v1 = lesson.vocab[1] || v0;
  const v2 = lesson.vocab[2] || v1;
  const k0 = cleanPhrase(v0?.word || lesson.title.en);
  const k1 = cleanPhrase(v1?.word || 'clear plan');
  const k2 = cleanPhrase(v2?.word || 'next step');
  const m0 = v0?.meaningVi.split(/[;(]/)[0].trim() || lesson.title.vi;
  const m1 = v1?.meaningVi.split(/[;(]/)[0].trim() || lesson.goal.vi;

  const rawOptions: Omit<DecisionOption, 'id' | 'letter'>[] = [
    {
      titleEn: `Aligned Plan: Focus on “${k0}” & “${k1}”`,
      titleVi: `Phương án khớp bài: Tập trung “${k0}” & “${k1}”`,
      specsEn: [
        `Directly applies the key phrase “${k0}”`,
        `Addresses “${k1}” from the conversation`,
        `Matches today’s goal: ${lesson.goal.en.slice(0, 72)}`,
      ],
      specsVi: [
        `Áp dụng đúng trọng tâm: ${k0} (${m0})`,
        `Giải quyết đúng ý: ${k1} (${m1})`,
        `Sát mục tiêu bài nghe hôm nay`,
      ],
      isBest: true,
    },
    {
      titleEn: `Rushed Shortcut: Skip “${k0}” completely`,
      titleVi: `Phương án vội vàng: Bỏ qua hoàn toàn “${k0}”`,
      specsEn: [
        `Ignores the core point about ${k0}`,
        `Leaves ${k2} unresolved`,
        'Rushes to close without verifying key details',
      ],
      specsVi: [
        `Bỏ sót ý chính về ${k0}`,
        `Chưa xử lý phần ${k2}`,
        'Chốt vội mà chưa xác nhận lại chi tiết',
      ],
      isBest: false,
    },
    {
      titleEn: `Indefinite Delay: Cancel & revisit next year`,
      titleVi: `Phương án trì hoãn: Hủy bỏ và để sang năm`,
      specsEn: [
        'Cancels the plan discussed in the clip',
        `Fails to act on ${k1}`,
        'No concrete follow-up step or timeline',
      ],
      specsVi: [
        'Hủy toàn bộ nội dung vừa bàn trong đoạn nghe',
        `Không có hành động cho ${k1}`,
        'Không chốt bước tiếp theo hay mốc thời gian',
      ],
      isBest: false,
    },
  ];

  const options = deterministicShuffle(rawOptions, `${lesson.id}-dec-opts`).map((o, idx) => ({
    id: `${lesson.id}-dec-opt-${idx}`,
    letter: String.fromCharCode(65 + idx),
    ...o,
  }));

  const closingLine = lines[lines.length - 1]?.text || lesson.patterns[0]?.exampleEn || lesson.goal.en;

  const task: MakeDecisionTask = {
    id: `${lesson.id}-l-decision`,
    scenarioTitleEn: `Decision Brief: ${lesson.title.en}`,
    scenarioTitleVi: `Tình huống chốt phương án: ${lesson.title.vi}`,
    audioText,
    questionEn: `Based on today’s clip (“${lesson.title.en}”), which response fits the speakers’ actual priorities?`,
    questionVi: `Dựa trên đoạn nghe hôm nay (“${lesson.title.vi}”), phương án nào sát đúng trọng tâm người nói nêu ra?`,
    options,
    reasonEn: `The recording directly emphasizes “${k0}” and “${k1}”, matching the goal: ${lesson.goal.en}`,
    reasonVi: `Đoạn nghe tập trung trực tiếp vào “${k0}” (${m0}) và “${k1}” (${m1}), khớp với mục tiêu bài hôm nay.`,
  };

  if (profile.stageIndex >= 2) {
    const rawChoices = deterministicShuffle(
      [
        {
          id: 'act-ok',
          textEn: `Follow through on: “${closingLine.slice(0, 88)}”`,
          textVi: `Bám sát kết luận trong đoạn nghe: “${closingLine.slice(0, 88)}”`,
          isCorrect: true,
        },
        {
          id: 'act-no-0',
          textEn: 'Drop the discussion and switch to an unrelated project immediately',
          textVi: 'Bỏ ngang toàn bộ nội dung vừa bàn để chuyển sang việc không liên quan',
          isCorrect: false,
        },
        {
          id: 'act-no-1',
          textEn: 'Refuse all suggestions from the clip and cancel follow-ups',
          textVi: 'Bác bỏ mọi gợi ý vừa nghe và hủy luôn bước theo dõi tiếp theo',
          isCorrect: false,
        },
      ],
      `${lesson.id}-dec-act`
    );
    task.actionQuestion = {
      promptEn: 'Key Takeaway (L12): Which next step aligns with the closing remark?',
      promptVi: 'Chốt hành động (L12): Bước tiếp theo nào khớp đúng với ý chốt của đoạn nghe?',
      choices: rawChoices,
    };
  }

  return task;
}

// ============================================================
// 7. L13: LISTENING FOR IMPLIED MEANING (100% Lesson-Grounded · A2+–C2)
// ============================================================
export interface ImpliedMeaningItem {
  id: string;
  index: number;
  contextEn: string;
  contextVi: string;
  audioText: string;
  questionEn: string;
  questionVi: string;
  options: Array<{ id: string; textEn: string; textVi: string; isCorrect: boolean }>;
  clueEn: string;
  clueVi: string;
}

function analyzeImpliedIntent(line: string, lesson: LessonDay): {
  okEn: string;
  okVi: string;
  wrong: Array<{ en: string; vi: string }>;
  clueEn: string;
  clueVi: string;
} {
  const matchedVocab = lesson.vocab.find((v) => {
    const kw = cleanPhrase(v.word).toLowerCase();
    return kw.length >= 3 && line.toLowerCase().includes(kw);
  });
  const kwNoteEn = matchedVocab
    ? ` (around “${cleanPhrase(matchedVocab.word)}”)`
    : '';
  const kwNoteVi = matchedVocab
    ? ` (“${cleanPhrase(matchedVocab.word)}” = ${matchedVocab.meaningVi.split(/[;(]/)[0].trim()})`
    : '';

  if (/\b(but|however|though|although|yet|instead|still|trade-off|risk|blind spot|unless|provided)\b/i.test(line)) {
    return {
      okEn: `Raising a polite caution, contrast, or hidden condition${kwNoteEn}.`,
      okVi: `Đang khéo léo chỉ ra điểm đánh đổi, rủi ro hoặc điều kiện cần lưu ý${kwNoteVi}.`,
      wrong: [
        { en: 'Giving unconditional praise with zero concerns.', vi: 'Khen ngợi tuyệt đối mà không có bất kỳ lo ngại nào.' },
        { en: 'Changing the subject to a completely unrelated topic.', vi: 'Chuyển hẳn sang một chủ đề khác không liên quan.' },
      ],
      clueEn: 'Contrast/hedging markers (but, though, yet, however, provided) signal a nuanced caveat.',
      clueVi: 'Các từ nối đối lập/rào đón (but, though, yet, however…) báo hiệu một lưu ý hay phản biện mềm.',
    };
  }
  if (line.trim().endsWith('?')) {
    return {
      okEn: `Probing for clearer facts, alignment, or a specific commitment${kwNoteEn}.`,
      okVi: `Đang chủ động hỏi xoáy để làm rõ thông tin hoặc chốt cam kết cụ thể${kwNoteVi}.`,
      wrong: [
        { en: 'Closing the conversation without expecting any reply.', vi: 'Kết thúc cuộc nói chuyện mà không cần phản hồi.' },
        { en: 'Admitting they completely forgot the topic.', vi: 'Thừa nhận đã quên hoàn toàn chủ đề đang bàn.' },
      ],
      clueEn: 'Direct questions in dialogue steer the listener toward concrete details or agreement.',
      clueVi: 'Câu hỏi trực tiếp trong hội thoại nhằm dẫn dắt đối phương chốt chi tiết rõ ràng.',
    };
  }
  if (/\b(should|could|let['’]?s|recommend|suggest|try|need to|better to|worth|prioritize)\b/i.test(line)) {
    return {
      okEn: `Steering the conversation toward a practical action or recommendation${kwNoteEn}.`,
      okVi: `Đang gợi mở một hướng xử lý thực tế hoặc đề xuất bước đi cụ thể${kwNoteVi}.`,
      wrong: [
        { en: 'Complaining about the past with no proposed solution.', vi: 'Chỉ phàn nàn chuyện cũ mà không đề xuất cách giải quyết.' },
        { en: 'Refusing to take any responsibility or action.', vi: 'Từ chối tham gia hay thực hiện bất kỳ hành động nào.' },
      ],
      clueEn: 'Action modals (should, could, let’s, need to) signal a constructive proposal.',
      clueVi: 'Động từ đề xuất (should, could, let’s, need to…) cho thấy người nói đang đưa ra phương án.',
    };
  }
  return {
    okEn: `Highlighting a key insight or real-world point directly tied to “${lesson.title.en}”${kwNoteEn}.`,
    okVi: `Đang nhấn mạnh một nhận định cốt lõi gắn trực tiếp với bài “${lesson.title.vi}”${kwNoteVi}.`,
    wrong: [
      { en: 'Politely refusing an invitation to meet later.', vi: 'Đang từ chối khéo một lời mời gặp mặt.' },
      { en: 'Expressing frustration over a cancelled order.', vi: 'Đang bức xúc vì một đơn hàng bị hủy.' },
    ],
    clueEn: matchedVocab
      ? `Notice how “${cleanPhrase(matchedVocab.word)}” frames the speaker’s real stance.`
      : 'Listen to the stressed content words that carry the speaker’s main stance.',
    clueVi: matchedVocab
      ? `Chú ý cách người nói dùng cụm “${cleanPhrase(matchedVocab.word)}” để thể hiện lập trường.`
      : 'Nghe kỹ các từ khóa được nhấn giọng để nắm đúng sắc thái người nói.',
  };
}

export function buildImpliedMeaning(
  lesson: LessonDay,
  _profile: LessonDifficultyProfile
): ImpliedMeaningItem[] {
  const lines = getDistinctAudioLines(lesson).filter((l) => l.text.split(/\s+/).length >= 6);
  const picked = (lines.length >= 3 ? lines : getDistinctAudioLines(lesson)).slice(0, 3);

  return picked.map((line, idx) => {
    const analysis = analyzeImpliedIntent(line.text, lesson);
    const opts = deterministicShuffle(
      [
        { id: `imp-${idx}-ok`, textEn: analysis.okEn, textVi: analysis.okVi, isCorrect: true },
        ...analysis.wrong.map((w, wi) => ({
          id: `imp-${idx}-w-${wi}`,
          textEn: w.en,
          textVi: w.vi,
          isCorrect: false,
        })),
      ],
      `${lesson.id}-l13-opt-${idx}`
    );

    return {
      id: `${lesson.id}-l13-${idx}`,
      index: idx + 1,
      contextEn: `From today’s dialogue: ${lesson.title.en}`,
      contextVi: `Trích từ hội thoại bài hôm nay: ${lesson.title.vi}`,
      audioText: line.text,
      questionEn: 'What is the speaker really signaling in this remark?',
      questionVi: 'Người nói đang thật sự muốn truyền đạt sắc thái/ý định gì qua câu này?',
      options: opts,
      clueEn: analysis.clueEn,
      clueVi: analysis.clueVi,
    };
  });
}

// ============================================================
// 8. S8: IDENTIFY MISSING INFORMATION (100% Built from THIS Lesson's Q&A!)
// ============================================================
export interface InfoGapRow {
  id: string;
  fieldEn: string;
  fieldVi: string;
  givenValueEn?: string;
  givenValueVi?: string;
  isMissing: boolean;
  askPromptEn?: string;
  askPromptVi?: string;
  starterQuestionEn?: string;
  partnerAnswerAudioEn?: string;
  revealedValueEn?: string;
  revealedValueVi?: string;
}

export interface MissingInfoTask {
  id: string;
  cardTitleEn: string;
  cardTitleVi: string;
  partnerName: string;
  scenarioEn: string;
  scenarioVi: string;
  rows: InfoGapRow[];
}

function inferFieldLabelsFromQuestion(qEn: string, fallbackIdx: number): { en: string; vi: string } {
  const q = qEn.toLowerCase();
  if (/how old|age/.test(q)) return { en: 'Age', vi: 'Tuổi' };
  if (/your name|who/.test(q)) return { en: 'Name', vi: 'Tên' };
  if (/where.*from/.test(q)) return { en: 'Hometown / Country', vi: 'Quê quán / Quốc gia' };
  if (/where.*live/.test(q)) return { en: 'City', vi: 'Nơi sống' };
  if (/what do you do|job|work/.test(q)) return { en: 'Job / Role', vi: 'Nghề nghiệp' };
  if (/what time|when/.test(q)) return { en: 'Time / Schedule', vi: 'Thời gian' };
  if (/how much|price|cost/.test(q)) return { en: 'Price', vi: 'Giá tiền' };
  if (/where is|location|address/.test(q)) return { en: 'Location', vi: 'Địa điểm' };
  if (/order|drink|eat|food/.test(q)) return { en: 'Choice / Order', vi: 'Món chọn' };
  return { en: `Key Detail ${fallbackIdx}`, vi: `Thông tin ${fallbackIdx}` };
}

export function buildMissingInfoTask(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): MissingInfoTask {
  const partnerName = lesson.rolePlay?.partnerName || 'Linh';
  const maxMissing = profile.stageIndex === 0 ? 2 : 3;

  const missingCandidates: Array<{
    fieldEn: string;
    fieldVi: string;
    askPromptEn: string;
    askPromptVi: string;
    starterQuestionEn: string;
    partnerAnswerAudioEn: string;
    revealedValueEn: string;
    revealedValueVi: string;
  }> = [];

  const seenQ = new Set<string>();
  const addCandidate = (
    qEn: string,
    aEn: string,
    fieldEn?: string,
    fieldVi?: string,
    aVi?: string
  ) => {
    const cleanQ = qEn.trim();
    const cleanA = aEn.trim();
    if (!cleanQ || !cleanA) return;
    const norm = cleanQ.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seenQ.has(norm)) return;
    seenQ.add(norm);
    const inferred = inferFieldLabelsFromQuestion(cleanQ, missingCandidates.length + 1);
    missingCandidates.push({
      fieldEn: fieldEn || inferred.en,
      fieldVi: fieldVi || inferred.vi,
      askPromptEn: `Ask ${partnerName} aloud using today’s question: "${cleanQ}"`,
      askPromptVi: `Hỏi ${partnerName} bằng tiếng Anh theo mẫu hôm nay: "${cleanQ}"`,
      starterQuestionEn: cleanQ,
      partnerAnswerAudioEn: cleanA,
      revealedValueEn: cleanA,
      revealedValueVi: aVi || cleanA,
    });
  };

  // 1. Harvest authored Speed Drill Q&A from THIS lesson
  for (const sd of lesson.speedDrill || []) {
    if (missingCandidates.length >= maxMissing) break;
    addCandidate(sd.questionEn, sd.modelAnswerEn);
  }

  // 2. Harvest direct Q -> A turns from THIS lesson's audioScript
  for (let i = 0; i < lesson.audioScript.length - 1 && missingCandidates.length < maxMissing; i += 1) {
    const cur = lesson.audioScript[i].text.trim();
    const next = lesson.audioScript[i + 1].text.trim();
    if (cur.endsWith('?') && !next.endsWith('?') && next.split(/\s+/).length >= 2) {
      addCandidate(cur, next);
    }
  }

  // 3. Harvest Q&A embedded in vocab examples (e.g. "How old are you? — I'm twenty-six.")
  for (const v of lesson.vocab) {
    if (missingCandidates.length >= maxMissing) break;
    if (v.exampleEn.includes('?') && /[—–-]/.test(v.exampleEn)) {
      const [qPart, aPart] = v.exampleEn.split(/\?\s*[—–-]?\s*/);
      if (qPart && aPart) {
        addCandidate(`${qPart.trim()}?`, aPart.trim(), cleanPhrase(v.word), v.meaningVi.split(/[;(]/)[0].trim(), v.exampleVi);
      }
    }
  }

  // 4. Fill remaining slots from THIS lesson's patterns & vocab examples (100% on-topic!)
  for (const v of lesson.vocab) {
    if (missingCandidates.length >= maxMissing) break;
    const kw = cleanPhrase(v.word);
    const meanVi = v.meaningVi.split(/[;(]/)[0].trim();
    const isQuestionWord = kw.endsWith('?');
    const qEn = isQuestionWord
      ? kw
      : `Could you tell me about ${kw.toLowerCase()}?`;
    const aEn = v.exampleEn.trim();
    if (aEn && !aEn.endsWith('?')) {
      addCandidate(qEn, aEn, kw, meanVi, v.exampleVi || meanVi);
    }
  }

  const rows: InfoGapRow[] = [
    {
      id: `${lesson.id}-gap-topic`,
      fieldEn: 'Lesson Topic',
      fieldVi: 'Chủ đề hôm nay',
      givenValueEn: lesson.title.en,
      givenValueVi: lesson.title.vi,
      isMissing: false,
    },
    ...(lesson.patterns[0]
      ? [
          {
            id: `${lesson.id}-gap-pattern`,
            fieldEn: 'Core Pattern',
            fieldVi: 'Mẫu câu chính',
            givenValueEn: lesson.patterns[0].template,
            givenValueVi: lesson.patterns[0].exampleVi || lesson.patterns[0].template,
            isMissing: false,
          },
        ]
      : []),
    ...missingCandidates.slice(0, maxMissing).map((c, idx) => ({
      id: `${lesson.id}-gap-m-${idx}`,
      fieldEn: c.fieldEn,
      fieldVi: c.fieldVi,
      isMissing: true,
      askPromptEn: c.askPromptEn,
      askPromptVi: c.askPromptVi,
      starterQuestionEn: c.starterQuestionEn,
      partnerAnswerAudioEn: c.partnerAnswerAudioEn,
      revealedValueEn: c.revealedValueEn,
      revealedValueVi: c.revealedValueVi,
    })),
  ];

  return {
    id: `${lesson.id}-s8`,
    cardTitleEn: `Info Check · ${lesson.title.en}`,
    cardTitleVi: `Hỏi điền thông tin · ${lesson.title.vi}`,
    partnerName,
    scenarioEn: `Ask ${partnerName} aloud using today’s questions to fill in the missing rows below.`,
    scenarioVi: `Bấm micro hỏi ${partnerName} bằng mẫu câu của bài hôm nay để điền đủ các ô còn trống.`,
    rows,
  };
}

// ============================================================
// 9. S9: 4-STEP GUIDED STORYTELLING (A1+–B2 · Never A0)
// ============================================================
export interface StoryBeat {
  step: number;
  labelEn: string;
  labelVi: string;
  connectorEn: string;
  promptEn: string;
  promptVi: string;
}

export interface StorytellingTask {
  id: string;
  titleEn: string;
  titleVi: string;
  targetSec: number;
  beats: StoryBeat[];
  modelOpeningEn: string;
}

export function buildStorytellingTask(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): StorytellingTask {
  const kw1 = cleanPhrase(lesson.vocab[0]?.word || lesson.title.en);
  const kw2 = cleanPhrase(lesson.vocab[1]?.word || lesson.vocab[0]?.word || 'key detail');
  const patternExample = lesson.patterns[0]?.exampleEn || `Today I want to share a quick moment about ${lesson.title.en.toLowerCase()}.`;
  const isUpper = profile.stageIndex >= 2;

  return {
    id: `${lesson.id}-s9`,
    titleEn: `4-Step Mini Story: ${lesson.title.en}`,
    titleVi: `Kể ngắn theo 4 bước gắn với bài: ${lesson.title.vi}`,
    targetSec: Math.min(75, Math.max(35, profile.soloSpeakingSec)),
    modelOpeningEn: patternExample,
    beats: [
      {
        step: 1,
        labelEn: 'Context',
        labelVi: 'Bối cảnh',
        connectorEn: isUpper ? 'Recently / A while back,' : 'First / Usually,',
        promptEn: `Set the scene connected to “${lesson.title.en}” (who, when, where).`,
        promptVi: `Nêu nhanh bối cảnh gắn với “${lesson.title.vi}” (ai, khi nào, ở đâu).`,
      },
      {
        step: 2,
        labelEn: 'Main Moment',
        labelVi: 'Chi tiết chính',
        connectorEn: isUpper ? 'At first / Before long,' : 'Next / Then,',
        promptEn: `Describe what happened using “${kw1}”.`,
        promptVi: `Kể diễn biến chính và lồng cụm “${kw1}”.`,
      },
      {
        step: 3,
        labelEn: 'Detail / Turning Point',
        labelVi: 'Điểm đáng nhớ',
        connectorEn: isUpper ? 'However / Interestingly,' : 'After that / Also,',
        promptEn: `Add one specific detail or reaction using “${kw2}”.`,
        promptVi: `Thêm một chi tiết cụ thể hoặc phản ứng của bạn (gợi ý: “${kw2}”).`,
      },
      {
        step: 4,
        labelEn: 'Wrap-up',
        labelVi: 'Chốt lại',
        connectorEn: isUpper ? 'In the end / Looking back,' : 'Finally / So,',
        promptEn: 'Wrap up the result and what you felt or learned.',
        promptVi: 'Chốt kết quả cuối cùng và cảm nhận của bạn.',
      },
    ],
  };
}

// ============================================================
// 10. S10: INFORMATION TRANSFER — LISTEN/READ & RETELL (A2+–C2)
// ============================================================
export interface InfoTransferTask {
  id: string;
  audienceEn: string;
  audienceVi: string;
  sourceAudioEn: string;
  headlineEn: string;
  headlineVi: string;
  facts: Array<{ labelEn: string; labelVi: string; valueEn: string; valueVi: string }>;
  missionEn: string;
  missionVi: string;
  paraphraseTipsEn: string[];
  targetSec: number;
  hideNotesByDefault: boolean;
}

export function buildInfoTransferTask(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): InfoTransferTask {
  const v1 = cleanPhrase(lesson.vocab[0]?.word || 'key priority');
  const v2 = cleanPhrase(lesson.vocab[1]?.word || 'practical change');
  const v3 = cleanPhrase(lesson.vocab[2]?.word || 'clear follow-up');
  const distinct = getDistinctAudioLines(lesson);
  const line1 = distinct[0]?.text || `Today’s focus is ${lesson.title.en}.`;
  const line2 = distinct[1]?.text || lesson.patterns[0]?.exampleEn || `The key point is ${v1}.`;
  const line3 = distinct[2]?.text || lesson.patterns[1]?.exampleEn || `Next, we focus on ${v2}.`;
  const isAdvanced = profile.stageIndex >= 4;

  const sourceAudioEn = `${line1} ${line2} ${line3}`;

  return {
    id: `${lesson.id}-s10`,
    audienceEn: isAdvanced
      ? 'Brief a busy director in 60–90 seconds (executive summary)'
      : 'Update a teammate who missed the conversation (45–60 seconds)',
    audienceVi: isAdvanced
      ? 'Tóm tắt lại cho sếp/đối tác bận rộn trong 60–90 giây bằng lời của chính bạn'
      : 'Thuật lại ngắn gọn cho đồng nghiệp/bạn bè vắng mặt (45–60 giây)',
    sourceAudioEn,
    headlineEn: lesson.title.en,
    headlineVi: lesson.title.vi,
    facts: [
      {
        labelEn: 'Goal',
        labelVi: 'Mục tiêu',
        valueEn: lesson.goal.en,
        valueVi: lesson.goal.vi,
      },
      {
        labelEn: 'Key Point 1',
        labelVi: 'Ý chính 1',
        valueEn: line1,
        valueVi: line1,
      },
      {
        labelEn: 'Key Point 2',
        labelVi: 'Ý chính 2',
        valueEn: line2,
        valueVi: line2,
      },
      {
        labelEn: 'Focus Terms',
        labelVi: 'Từ khóa cần chuyển tải',
        valueEn: `${v1} · ${v2} · ${v3}`,
        valueVi: `${v1} · ${v2} · ${v3}`,
      },
    ],
    missionEn: isAdvanced
      ? 'Listen to the source brief, hide the notes, and synthesize the core takeaway in your own words.'
      : 'Listen to the source clip or scan the 4 facts below, then retell the main message in your own words.',
    missionVi: isAdvanced
      ? 'Nghe bản tin nguồn, ẩn ghi chú và tổng hợp lại ý cốt lõi bằng lời của bạn.'
      : 'Nghe đoạn nguồn hoặc xem nhanh 4 dòng dữ liệu rồi thuật lại tự nhiên bằng lời của bạn.',
    paraphraseTipsEn: isAdvanced
      ? [
          'Open with the bottom line: "To sum up the core issue…"',
          'Connect cause & impact: "What this means in practice is…"',
          'Close with one clear next step: "My recommendation is that we…"',
        ]
      : [
          'Start smoothly: "Basically, the main update is…"',
          'Highlight the key detail: "The important part to note is…"',
          'End clearly: "So the next step is to…"',
        ],
    targetSec: Math.min(90, Math.max(45, profile.soloSpeakingSec)),
    hideNotesByDefault: profile.stageIndex >= 4,
  };
}

// ============================================================
// 11. S12 / S13: STRUCTURED PRESENTATION (PREP / STAR) + TOUGH Q&A (B1–C2)
// ============================================================
export interface StructuredPresentationTask {
  id: string;
  framework: 'PREP' | 'STAR';
  topicEn: string;
  topicVi: string;
  targetSec: number;
  blocks: Array<{
    code: string;
    nameEn: string;
    nameVi: string;
    guideEn: string;
    guideVi: string;
    starterEn: string;
  }>;
  followUpQa?: {
    interviewerName: string;
    questionEn: string;
    questionVi: string;
    targetSec: number;
    tacticEn: string;
    tacticVi: string;
  };
}

export function buildStructuredPresentation(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): StructuredPresentationTask {
  const useStar = (lesson.weekNumber + lesson.dayNumber) % 2 === 1;
  const kw1 = cleanPhrase(lesson.vocab[0]?.word || 'core approach');
  const kw2 = cleanPhrase(lesson.vocab[1]?.word || 'real impact');
  const isAdvanced = profile.stageIndex >= 4;

  const blocks = useStar
    ? [
        {
          code: 'S',
          nameEn: 'Situation',
          nameVi: 'Tình huống',
          guideEn: `Set the real context related to "${lesson.title.en}".`,
          guideVi: `Nêu ngắn gọn bối cảnh thật gắn với "${lesson.title.vi}".`,
          starterEn: 'A recent situation I handled involved…',
        },
        {
          code: 'T',
          nameEn: 'Task',
          nameVi: 'Mục tiêu / Thách thức',
          guideEn: 'Explain what you needed to achieve and why it mattered.',
          guideVi: 'Nêu rõ vấn đề hoặc mục tiêu bạn cần giải quyết.',
          starterEn: 'My main responsibility was to…',
        },
        {
          code: 'A',
          nameEn: 'Action',
          nameVi: 'Hành động cụ thể',
          guideEn: `Walk through 2 clear steps you took (try using "${kw1}").`,
          guideVi: `Kể 2 bước hành động cụ thể bạn đã làm (lồng cụm "${kw1}").`,
          starterEn: 'First, I decided to… and then I…',
        },
        {
          code: 'R',
          nameEn: 'Result',
          nameVi: 'Kết quả & Bài học',
          guideEn: `Share the measurable outcome or takeaway ("${kw2}").`,
          guideVi: `Chốt kết quả đo được hoặc bài học rút ra ("${kw2}").`,
          starterEn: 'As a result, we managed to…',
        },
      ]
    : [
        {
          code: 'P',
          nameEn: 'Point',
          nameVi: 'Luận điểm chính',
          guideEn: `State your clear stance on "${lesson.title.en}" in 1 sentence.`,
          guideVi: `Nêu thẳng quan điểm chính của bạn về "${lesson.title.vi}" trong 1 câu.`,
          starterEn: isAdvanced
            ? 'My core view on this is that…'
            : 'In my view, the most effective approach is…',
        },
        {
          code: 'R',
          nameEn: 'Reason',
          nameVi: 'Lý do thuyết phục',
          guideEn: `Explain WHY it matters using "${kw1}".`,
          guideVi: `Giải thích 1–2 lý do chính (gợi ý dùng "${kw1}").`,
          starterEn: 'The main reason is that…',
        },
        {
          code: 'E',
          nameEn: 'Example',
          nameVi: 'Ví dụ thực tế',
          guideEn: `Back it up with a concrete work or daily example ("${kw2}").`,
          guideVi: `Đưa 1 ví dụ cụ thể trong công việc hoặc đời sống ("${kw2}").`,
          starterEn: 'For instance, in my own experience…',
        },
        {
          code: 'P',
          nameEn: 'Point (Wrap-up)',
          nameVi: 'Chốt lại thông điệp',
          guideEn: 'Restate your takeaway crisply with one call to action.',
          guideVi: 'Nhấn lại thông điệp cuối cùng để người nghe nhớ ngay.',
          starterEn: 'So overall, that is why I recommend…',
        },
      ];

  const qaPrompts = [
    {
      name: 'Director Claire',
      en: `Fair point on ${lesson.title.en.toLowerCase()}—but what if someone says your approach takes too much time right now?`,
      vi: `Quan điểm về "${lesson.title.vi}" khá hay—nhưng nếu có người phản biện rằng cách này tốn thời gian lúc này thì bạn đáp sao?`,
      tacticEn: 'Acknowledge the concern first ("That is a valid concern…"), then offer a small low-risk step.',
      tacticVi: 'Ghi nhận lo ngại trước ("That is a valid concern…"), rồi đề xuất bước thử nhỏ ít rủi ro.',
    },
    {
      name: 'Client Marcus',
      en: `What is the biggest risk around ${kw1}, and how would you handle it smoothly?`,
      vi: `Rủi ro lớn nhất liên quan tới "${kw1}" là gì, và bạn xử lý ra sao cho gọn?`,
      tacticEn: 'Name one realistic risk transparently, then immediately pair it with a concrete safeguard.',
      tacticVi: 'Chỉ thẳng 1 rủi ro thực tế, rồi nối ngay biện pháp phòng ngừa cụ thể.',
    },
    {
      name: 'Lead Reviewer Linh',
      en: `If you only had one week to show progress on ${lesson.title.en.toLowerCase()}, what single step comes first?`,
      vi: `Nếu chỉ có 1 tuần để chứng minh hiệu quả về "${lesson.title.vi}", bạn ưu tiên làm bước nào đầu tiên?`,
      tacticEn: 'Prioritize clearly: state the #1 highest-impact action and explain why it unlocks the rest.',
      tacticVi: 'Chốt dứt khoát 1 ưu tiên quan trọng nhất và nêu lý do ngắn gọn.',
    },
  ];

  const qa = pickSeeded(qaPrompts, `${lesson.id}-s12-qa`);

  return {
    id: `${lesson.id}-s12`,
    framework: useStar ? 'STAR' : 'PREP',
    topicEn: useStar
      ? `Deliver a structured STAR story connected to: ${lesson.title.en}`
      : `Deliver a crisp PREP mini-presentation on: ${lesson.title.en}`,
    topicVi: useStar
      ? `Trình bày câu chuyện thực tế theo khung STAR gắn với: ${lesson.title.vi}`
      : `Trình bày bài nói ngắn mạch lạc theo khung PREP về: ${lesson.title.vi}`,
    targetSec: Math.min(120, Math.max(60, profile.soloSpeakingSec)),
    blocks,
    followUpQa:
      profile.stageIndex >= 3
        ? {
            interviewerName: qa.name,
            questionEn: qa.en,
            questionVi: qa.vi,
            targetSec: profile.followUpSec || 35,
            tacticEn: qa.tacticEn,
            tacticVi: qa.tacticVi,
          }
        : undefined,
  };
}
