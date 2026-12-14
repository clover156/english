import { LessonDay } from '../types/curriculum';
import { getWeekTheme } from '../components/LessonIllustration';
import { LessonDifficultyProfile, NoteFillTier } from './levelProfile';

export interface SceneAsset {
  key:
    | 'hello'
    | 'routine'
    | 'food'
    | 'shopping'
    | 'directions'
    | 'past'
    | 'office'
    | 'phone'
    | 'meeting'
    | 'fix'
    | 'milestone'
    | 'family'
    | 'home'
    | 'skills'
    | 'hobbies'
    | 'live'
    | 'weather';
  src: string;
  labelEn: string;
  labelVi: string;
  keywords: string[];
  contrastKey: SceneAsset['key'];
}

export const LOCAL_SCENES: SceneAsset[] = [
  {
    key: 'hello',
    src: '/assets/lessons/hello.jpg',
    labelEn: 'Meeting Someone New',
    labelVi: 'Gặp gỡ & làm quen',
    keywords: ['hello', 'nice to meet', 'introduce', 'introduction', 'greet', 'greeting', 'welcome', 'stranger', 'first time', 'small talk', 'làm quen', 'chào hỏi', 'giới thiệu'],
    contrastKey: 'phone',
  },
  {
    key: 'food',
    src: '/assets/lessons/food.jpg',
    labelEn: 'Café & Eating Out',
    labelVi: 'Quán cà phê & ăn uống',
    keywords: ['coffee', 'tea', 'food', 'eat', 'drink', 'lunch', 'dinner', 'breakfast', 'menu', 'order', 'restaurant', 'cafe', 'café', 'cook', 'meal', 'taste', 'dish', 'kitchen', 'ăn uống', 'quán cà phê', 'nhà hàng'],
    contrastKey: 'shopping',
  },
  {
    key: 'routine',
    src: '/assets/lessons/routine.jpg',
    labelEn: 'Daily Routine & Schedule',
    labelVi: 'Nhịp sinh hoạt hằng ngày',
    keywords: ['morning', 'wake up', 'sleep', 'routine', 'schedule', 'habit', 'daily life', 'daily routine', 'commute', 'clock', 'alarm', 'balance', 'time management', 'đời sống', 'hằng ngày', 'sinh hoạt', 'lịch trình'],
    contrastKey: 'hobbies',
  },
  {
    key: 'shopping',
    src: '/assets/lessons/shopping.jpg',
    labelEn: 'Shopping & Smart Choices',
    labelVi: 'Mua sắm & chọn lựa',
    keywords: ['buy', 'shopping', 'shop', 'price', 'cost', 'discount', 'budget', 'pay', 'cash', 'card', 'store', 'market', 'size', 'receipt', 'refund', 'spend', 'money', 'bill', 'utility', 'mua sắm', 'giá cả'],
    contrastKey: 'food',
  },
  {
    key: 'directions',
    src: '/assets/lessons/directions.jpg',
    labelEn: 'Travel & Getting Around',
    labelVi: 'Đi lại & du lịch',
    keywords: ['street', 'bus', 'train', 'airport', 'hotel', 'flight', 'map', 'turn left', 'turn right', 'directions', 'station', 'travel', 'trip', 'traffic', 'route', 'luggage', 'passport', 'du lịch', 'đi lại', 'chỉ đường', 'sân bay'],
    contrastKey: 'home',
  },
  {
    key: 'past',
    src: '/assets/lessons/past.jpg',
    labelEn: 'Past Stories & Reflections',
    labelVi: 'Kỷ niệm & trải nghiệm đã qua',
    keywords: ['yesterday', 'last week', 'last year', 'remember', 'memory', 'story', 'experience', 'history', 'used to', 'happened', 'kỷ niệm', 'quá khứ', 'trải nghiệm'],
    contrastKey: 'milestone',
  },
  {
    key: 'office',
    src: '/assets/lessons/office.jpg',
    labelEn: 'Focused Desk & Remote Work',
    labelVi: 'Làm việc độc lập tại bàn',
    keywords: ['office', 'laptop', 'email', 'deadline', 'project', 'task', 'report', 'client', 'remote work', 'desk', 'document', 'draft', 'policy', 'memo', 'proposal', 'writing', 'báo cáo', 'văn phòng', 'công sở'],
    contrastKey: 'meeting',
  },
  {
    key: 'phone',
    src: '/assets/lessons/phone.jpg',
    labelEn: 'Phone & Video Calls',
    labelVi: 'Gọi điện & trao đổi từ xa',
    keywords: ['phone call', 'call', 'phone', 'message', 'text', 'zoom', 'video call', 'voice', 'signal', 'mute', 'ring', 'contact', 'hotline', 'gọi điện', 'tin nhắn'],
    contrastKey: 'meeting',
  },
  {
    key: 'meeting',
    src: '/assets/lessons/meeting.jpg',
    labelEn: 'Team Discussion & Alignment',
    labelVi: 'Thảo luận trực tiếp cùng nhóm',
    keywords: ['meeting', 'team', 'agenda', 'discuss', 'discussion', 'agree', 'disagree', 'opinion', 'stakeholder', 'align', 'decision', 'assumption', 'blind spot', 'feedback', 'sync', 'negotiate', 'debate', 'consensus', 'cuộc họp', 'thảo luận', 'tranh luận'],
    contrastKey: 'office',
  },
  {
    key: 'fix',
    src: '/assets/lessons/fix.jpg',
    labelEn: 'Handling an Unexpected Issue',
    labelVi: 'Xử lý sự cố phát sinh',
    keywords: ['problem', 'issue', 'fix', 'bug', 'broken', 'delay', 'mistake', 'error', 'risk', 'solution', 'complaint', 'apologize', 'repair', 'urgent', 'backup', 'bottleneck', 'emergency', 'emergencies', 'unexpected', 'troubleshoot', 'sự cố', 'khẩn cấp', 'phàn nàn', 'bất ngờ'],
    contrastKey: 'directions',
  },
  {
    key: 'family',
    src: '/assets/lessons/family.jpg',
    labelEn: 'Family & Close Friends',
    labelVi: 'Gia đình & bạn bè thân thiết',
    keywords: ['family', 'parent', 'mother', 'father', 'sister', 'brother', 'friend', 'child', 'kid', 'wedding', 'birthday', 'party', 'relationship', 'support', 'gia đình', 'bạn bè'],
    contrastKey: 'home',
  },
  {
    key: 'home',
    src: '/assets/lessons/home.jpg',
    labelEn: 'Home & Living Space',
    labelVi: 'Nhà cửa & không gian sống',
    keywords: ['home', 'house', 'apartment', 'room', 'rent', 'neighbor', 'furniture', 'bedroom', 'living room', 'housing', 'nhà cửa', 'căn hộ', 'chỗ ở'],
    contrastKey: 'directions',
  },
  {
    key: 'skills',
    src: '/assets/lessons/skills.jpg',
    labelEn: 'Learning, Career & Interviews',
    labelVi: 'Học tập, phỏng vấn & phát triển kỹ năng',
    keywords: ['learn', 'study', 'skill', 'course', 'practice', 'book', 'read', 'research', 'career', 'interview', 'resume', 'training', 'mentor', 'data', 'academic', 'evidence', 'học thuật', 'phỏng vấn', 'kỹ năng', 'nghề nghiệp'],
    contrastKey: 'hobbies',
  },
  {
    key: 'hobbies',
    src: '/assets/lessons/hobbies.jpg',
    labelEn: 'Free Time & Recharging',
    labelVi: 'Thư giãn & sở thích cá nhân',
    keywords: ['hobby', 'hobbies', 'music', 'movie', 'sport', 'gym', 'weekend', 'relax', 'art', 'photo', 'game', 'guitar', 'sở thích', 'giải trí', 'cuối tuần'],
    contrastKey: 'routine',
  },
  {
    key: 'live',
    src: '/assets/lessons/live.jpg',
    labelEn: 'Speaking & Presenting Live',
    labelVi: 'Trình bày & thuyết trình trước nhóm',
    keywords: ['present', 'presentation', 'pitch', 'audience', 'stage', 'slide', 'storytelling', 'demo', 'podcast', 'media', 'publish', 'creator', 'public speaking', 'keynote', 'thuyết trình', 'trình bày'],
    contrastKey: 'phone',
  },
  {
    key: 'weather',
    src: '/assets/lessons/weather.jpg',
    labelEn: 'Weather & Outdoor Plans',
    labelVi: 'Thời tiết & hoạt động ngoài trời',
    keywords: ['weather', 'rain', 'sunny', 'cold', 'hot', 'wind', 'season', 'climate', 'environment', 'outdoor', 'umbrella', 'storm', 'thời tiết', 'khí hậu', 'môi trường'],
    contrastKey: 'home',
  },
  {
    key: 'milestone',
    src: '/assets/lessons/milestone.jpg',
    labelEn: 'Planning Goals & Next Steps',
    labelVi: 'Đặt mục tiêu & kế hoạch tiếp theo',
    keywords: ['goal', 'plan', 'future', 'milestone', 'progress', 'achieve', 'success', 'vision', 'strategy', 'long-term', 'growth', 'priority', 'mục tiêu', 'kế hoạch', 'chiến lược'],
    contrastKey: 'past',
  },
];

const SCENE_BY_KEY: Record<SceneAsset['key'], SceneAsset> = Object.fromEntries(
  LOCAL_SCENES.map((s) => [s.key, s])
) as Record<SceneAsset['key'], SceneAsset>;

export function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(lowerText: string, kw: string): boolean {
  if (/[^\x00-\x7f]/.test(kw) || kw.includes(' ')) {
    return lowerText.includes(kw);
  }
  const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i');
  return re.test(lowerText);
}

function detectSceneForText(
  text: string,
  fallbackKey: SceneAsset['key'],
  titleText = ''
): SceneAsset {
  const lower = text.toLowerCase();
  const lowerTitle = titleText.toLowerCase();
  let best: SceneAsset | null = null;
  let bestScore = 0;
  for (const scene of LOCAL_SCENES) {
    let score = 0;
    for (const kw of scene.keywords) {
      const weight = kw.includes(' ') ? 3 : 2;
      if (lowerTitle && matchesKeyword(lowerTitle, kw)) {
        score += weight * 3;
      } else if (matchesKeyword(lower, kw)) {
        score += weight;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = scene;
    }
  }
  return best || SCENE_BY_KEY[fallbackKey] || LOCAL_SCENES[0];
}

export function getLessonScene(lesson: LessonDay): SceneAsset {
  const weekThemeKey = getWeekTheme(lesson.weekNumber).key;
  const titleText = `${lesson.title.en} ${lesson.title.vi}`;
  const bodyText = [
    lesson.vocab.map((v) => `${v.word} ${v.meaningVi}`).join(' '),
    lesson.audioScript.slice(0, 2).map((b) => b.text).join(' '),
  ].join(' ');
  return detectSceneForText(bodyText, weekThemeKey, titleText);
}

// ============================================================
// INFLECTION-AWARE VOCAB MATCHER & CEFR-CALIBRATED BLANKING (L3)
// ============================================================
const IRREGULAR_FORMS: Record<string, string[]> = {
  be: ['be', 'am', 'is', 'are', 'was', 'were', 'been', 'being'],
  have: ['have', 'has', 'had', 'having'],
  do: ['do', 'does', 'did', 'done', 'doing'],
  go: ['go', 'goes', 'went', 'gone', 'going'],
  take: ['take', 'takes', 'took', 'taken', 'taking'],
  make: ['make', 'makes', 'made', 'making'],
  give: ['give', 'gives', 'gave', 'given', 'giving'],
  get: ['get', 'gets', 'got', 'gotten', 'getting'],
  come: ['come', 'comes', 'came', 'coming'],
  keep: ['keep', 'keeps', 'kept', 'keeping'],
  hold: ['hold', 'holds', 'held', 'holding'],
  bring: ['bring', 'brings', 'brought', 'bringing'],
  build: ['build', 'builds', 'built', 'building'],
  find: ['find', 'finds', 'found', 'finding'],
  run: ['run', 'runs', 'ran', 'running'],
  set: ['set', 'sets', 'setting'],
  put: ['put', 'puts', 'putting'],
  cut: ['cut', 'cuts', 'cutting'],
  fall: ['fall', 'falls', 'fell', 'fallen', 'falling'],
  break: ['break', 'breaks', 'broke', 'broken', 'breaking'],
  speak: ['speak', 'speaks', 'spoke', 'spoken', 'speaking'],
  write: ['write', 'writes', 'wrote', 'written', 'writing'],
  choose: ['choose', 'chooses', 'chose', 'chosen', 'choosing'],
  draw: ['draw', 'draws', 'drew', 'drawn', 'drawing'],
  drive: ['drive', 'drives', 'drove', 'driven', 'driving'],
  feel: ['feel', 'feels', 'felt', 'feeling'],
  hear: ['hear', 'hears', 'heard', 'hearing'],
  leave: ['leave', 'leaves', 'left', 'leaving'],
  meet: ['meet', 'meets', 'met', 'meeting'],
  pay: ['pay', 'pays', 'paid', 'paying'],
  say: ['say', 'says', 'said', 'saying'],
  see: ['see', 'sees', 'saw', 'seen', 'seeing'],
  sell: ['sell', 'sells', 'sold', 'selling'],
  send: ['send', 'sends', 'sent', 'sending'],
  show: ['show', 'shows', 'showed', 'shown', 'showing'],
  stand: ['stand', 'stands', 'stood', 'standing'],
  tell: ['tell', 'tells', 'told', 'telling'],
  think: ['think', 'thinks', 'thought', 'thinking'],
  understand: ['understand', 'understands', 'understood', 'understanding'],
  win: ['win', 'wins', 'won', 'winning'],
  lead: ['lead', 'leads', 'led', 'leading'],
  grow: ['grow', 'grows', 'grew', 'grown', 'growing'],
  rise: ['rise', 'rises', 'rose', 'risen', 'rising'],
  lose: ['lose', 'loses', 'lost', 'losing'],
  spend: ['spend', 'spends', 'spent', 'spending'],
  catch: ['catch', 'catches', 'caught', 'catching'],
  teach: ['teach', 'teaches', 'taught', 'teaching'],
  buy: ['buy', 'buys', 'bought', 'buying'],
  know: ['know', 'knows', 'knew', 'known', 'knowing'],
  begin: ['begin', 'begins', 'began', 'begun', 'beginning'],
  let: ['let', 'lets', 'letting'],
  sit: ['sit', 'sits', 'sat', 'sitting'],
  read: ['read', 'reads', 'reading'],
};

function buildInflectedTokenPattern(rawWord: string): string {
  const lower = rawWord.toLowerCase();
  if (IRREGULAR_FORMS[lower]) {
    return `(?:${IRREGULAR_FORMS[lower].map(escapeRegExp).join('|')})`;
  }
  const esc = escapeRegExp(rawWord);
  if (lower.length < 3) return esc;
  if (lower.endsWith('y') && !/[aeiou]y$/.test(lower)) {
    const stem = escapeRegExp(rawWord.slice(0, -1));
    return `(?:${esc}(?:s|ing)?|${stem}(?:ies|ied|ier|iest))`;
  }
  if (lower.endsWith('e') && !lower.endsWith('ee')) {
    const stem = escapeRegExp(rawWord.slice(0, -1));
    return `(?:${esc}(?:s|d|r|st)?|${stem}ing)`;
  }
  return `${esc}(?:s|es|ed|ing|er|est)?`;
}

function buildVocabMatchRegex(phrase: string): RegExp {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return new RegExp(`\\b(${buildInflectedTokenPattern(words[0])})\\b`, 'i');
  }
  const parts = words.map((w, idx) => {
    if (idx === 0 || idx === words.length - 1) {
      return buildInflectedTokenPattern(w);
    }
    return escapeRegExp(w);
  });
  return new RegExp(`\\b(${parts.join('\\s+')})\\b`, 'i');
}

const BASIC_STOPWORDS = new Set([
  'the', 'and', 'that', 'this', 'these', 'those', 'with', 'from', 'have', 'been', 'were',
  'they', 'them', 'their', 'there', 'here', 'what', 'when', 'where', 'which', 'whose',
  'whom', 'while', 'would', 'could', 'should', 'might', 'shall', 'must', 'about', 'above',
  'below', 'under', 'over', 'into', 'onto', 'upon', 'around', 'before', 'after', 'during',
  'between', 'through', 'without', 'within', 'against', 'toward', 'towards', 'across',
  'along', 'behind', 'beside', 'beyond', 'since', 'until', 'unless', 'whether', 'because',
  'although', 'though', 'however', 'therefore', 'instead', 'otherwise', 'moreover',
  'every', 'each', 'either', 'neither', 'other', 'another', 'others', 'some', 'many',
  'much', 'more', 'most', 'less', 'least', 'few', 'several', 'whole', 'both', 'half',
  'something', 'anything', 'nothing', 'everything', 'someone', 'anyone', 'noone',
  'everyone', 'somebody', 'anybody', 'nobody', 'everybody', 'somewhere', 'anywhere',
  'sometimes', 'always', 'usually', 'often', 'never', 'seldom', 'rarely', 'already',
  'still', 'just', 'only', 'even', 'also', 'almost', 'nearly', 'quite', 'rather', 'pretty',
  'really', 'actually', 'very', 'enough', 'maybe', 'perhaps', 'probably', 'certainly',
  'clearly', 'simply', 'quickly', 'slowly', 'gently', 'quietly', 'easily', 'early',
  'later', 'again', 'today', 'tomorrow', 'yesterday', 'tonight', 'first', 'second',
  'third', 'fourth', 'last', 'next', 'once', 'twice', 'times', 'thing', 'things',
  'people', 'person', 'place', 'places', 'handful', 'number', 'kind', 'sort', 'type',
  'part', 'parts', 'point', 'case', 'fact', 'idea', 'way', 'ways', 'same', 'different',
  'good', 'great', 'nice', 'fine', 'best', 'better', 'worse', 'worst', 'right', 'wrong',
  'true', 'false', 'real', 'sure', 'free', 'full', 'high', 'long', 'short', 'small',
  'large', 'big', 'little', 'young', 'old', 'new', 'own', 'able', 'ready', 'happy',
  'sorry', 'thank', 'thanks', 'please', 'hello', 'okay', 'well', 'then', 'than',
  'make', 'makes', 'made', 'making', 'take', 'takes', 'took', 'taken', 'taking',
  'give', 'gives', 'gave', 'given', 'giving', 'come', 'comes', 'came', 'coming',
  'know', 'knows', 'knew', 'known', 'knowing', 'think', 'thinks', 'thought', 'thinking',
  'want', 'wants', 'wanted', 'need', 'needs', 'needed', 'look', 'looks', 'looked',
  'going', 'doing', 'being', 'having', 'getting', 'saying', 'using', 'trying',
  'working', 'asking', 'telling', 'seeing', 'feeling', 'leaving', 'calling', 'keeping',
  'putting', 'showing', 'hearing', 'moving', 'living', 'start', 'starts',
  'started', 'begin', 'begins', 'keep', 'keeps', 'seem', 'seems', 'seemed', 'become',
  'becomes', 'became', 'mean', 'means', 'meant', 'help', 'helps', 'helped', 'talk',
  'talks', 'talked', 'turn', 'turns', 'turned', 'play', 'plays', 'played', 'move',
  'live', 'lives', 'lived', 'work', 'works', 'worked', 'call', 'calls', 'called',
  'find', 'finds', 'found', 'hear', 'heard', 'leave', 'left', 'feel', 'felt',
  'bring', 'brought', 'hold', 'held', 'tell', 'told', 'show', 'showed',
  'yours', 'ours', 'mine', 'theirs', 'myself', 'yourself', 'himself', 'herself',
  'itself', 'ourselves', 'themselves', 'you', 'her', 'his', 'she', 'him', 'its',
  'who', 'why', 'how', 'one', 'two', 'three', 'did', 'had', 'has', 'was', 'are',
  'can', 'may', 'does', 'didn', 'doesn', 'don', 'isn', 'aren', 'wasn', 'weren',
  'haven', 'hasn', 'hadn', 'won', 'wouldn', 'couldn', 'shouldn', 'cannot', 'will',
  "don't", "didn't", "doesn't", "isn't", "aren't", "wasn't", "weren't", "won't",
  "can't", "couldn't", "wouldn't", "shouldn't", "haven't", "hasn't", "hadn't",
  'your', 'our', 'not', 'but', 'for', 'all', 'any', 'out', 'off',
  'down', 'back', 'away', 'around', 'here', 'ever', 'else', 'too', 'yet', 'nor',
]);

const SENTENCE_STARTER_BLOCK = new Set([
  'every', 'sometimes', 'usually', 'often', 'always', 'never', 'other', 'another',
  'once', 'when', 'while', 'after', 'before', 'because', 'although', 'though',
  'however', 'actually', 'basically', 'honestly', 'frankly', 'maybe', 'perhaps',
  'today', 'yesterday', 'tomorrow', 'first', 'second', 'third', 'finally', 'then',
  'next', 'meanwhile', 'instead', 'otherwise', 'overall', 'still', 'just', 'even',
  'good', 'great', 'many', 'most', 'some', 'several', 'both', 'neither', 'either',
]);

export interface NoteBlankItem {
  id: string;
  blockIndex: number;
  speaker: 'A' | 'B';
  speakerLabel: string;
  fullText: string;
  beforeBlank: string;
  answer: string;
  afterBlank: string;
  meaningHintVi?: string;
}

export function buildNoteBlanks(
  lesson: LessonDay,
  maxBlanks: number,
  tier: NoteFillTier = 'practical'
): {
  blanks: NoteBlankItem[];
  wordBank: string[];
} {
  const blanks: NoteBlankItem[] = [];
  const usedAnswers = new Set<string>();

  const expandedVocab: Array<{ clean: string; meaningVi: string; wordCount: number }> = [];
  for (const v of lesson.vocab) {
    const parts = v.word.split('/').map((p) =>
      p.replace(/\[[^\]]+\]|\([^)]+\)|[?!.,]+$/g, '').trim()
    );
    for (const part of parts) {
      const wc = part.split(/\s+/).filter(Boolean).length;
      if (part.length >= 3 && wc <= 3) {
        expandedVocab.push({ clean: part, meaningVi: v.meaningVi, wordCount: wc });
      }
    }
  }
  expandedVocab.sort((a, b) => b.wordCount - a.wordCount || b.clean.length - a.clean.length);

  const isAdvancedTier = tier === 'collocation' || tier === 'nuance';
  const minWordLen = tier === 'basic' ? 4 : tier === 'practical' ? 5 : 6;

  const candidateLines: Array<{
    idSuffix: string;
    blockIndex: number;
    speaker: 'A' | 'B';
    speakerLabel: string;
    text: string;
  }> = lesson.audioScript.map((b) => ({
    idSuffix: `b${b.index}`,
    blockIndex: b.index,
    speaker: b.speaker,
    speakerLabel: b.speakerLabel || `Speaker ${b.speaker}`,
    text: b.text.trim(),
  }));

  lesson.vocab.forEach((v, idx) => {
    const ex = v.exampleEn?.trim();
    if (ex && ex.split(/\s+/).length >= 5 && !candidateLines.some((c) => c.text === ex)) {
      candidateLines.push({
        idSuffix: `v${idx}`,
        blockIndex: 100 + idx,
        speaker: idx % 2 === 0 ? 'A' : 'B',
        speakerLabel: idx % 2 === 0 ? 'Speaker A' : 'Speaker B',
        text: ex,
      });
    }
  });

  const pickBestBlankInLine = (text: string) => {
    let bestScore = -1;
    let bestMatch: { index: number; text: string; meaningVi?: string } | null = null;

    for (const v of expandedVocab) {
      const normKey = v.clean.toLowerCase();
      if (usedAnswers.has(normKey)) continue;
      const re = buildVocabMatchRegex(v.clean);
      const m = re.exec(text);
      if (m && m.index !== undefined) {
        const matched = m[1];
        if (usedAnswers.has(matched.toLowerCase())) continue;
        if (isAdvancedTier && !matched.includes(' ') && BASIC_STOPWORDS.has(matched.toLowerCase())) {
          continue;
        }
        const score = 120 + (v.wordCount > 1 ? 25 : 0) + matched.length * 2;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { index: m.index, text: matched, meaningVi: v.meaningVi };
        }
      }
    }

    if (bestMatch) return bestMatch;

    const numMatch = /\b(\d{1,2}:\d{2}(?:\s?[ap]m)?|\$\d+(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?%|\d+\s?(?:minutes?|hours?|days?|weeks?|months?|years?|dollars?|euros?))\b/i.exec(
      text
    );
    if (numMatch && numMatch.index !== undefined && !usedAnswers.has(numMatch[1].toLowerCase())) {
      return { index: numMatch.index, text: numMatch[1] };
    }

    if (tier !== 'basic') {
      const pairRegex = /\b([A-Za-z][a-z-]{3,})\s+([A-Za-z][a-z-]{3,})\b/g;
      for (const m of text.matchAll(pairRegex)) {
        if (m.index === undefined) continue;
        const w1 = m[1];
        const w2 = m[2];
        const l1 = w1.toLowerCase();
        const l2 = w2.toLowerCase();
        if (m.index === 0 && SENTENCE_STARTER_BLOCK.has(l1)) continue;
        if (BASIC_STOPWORDS.has(l1) || BASIC_STOPWORDS.has(l2)) continue;
        if (l1.endsWith('ly') || l2.endsWith('ly')) continue;
        const charAfter = text[m.index + m[0].length] || '';
        const charAfterW1 = text[m.index + w1.length] || '';
        if (charAfter === "'" || charAfter === '\u2019' || charAfterW1 === "'" || charAfterW1 === '\u2019') {
          continue;
        }
        const phrase = `${w1} ${w2}`;
        if (usedAnswers.has(phrase.toLowerCase())) continue;
        const score = 68 + phrase.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { index: m.index, text: phrase };
        }
      }
    }

    const wordMatches = Array.from(text.matchAll(/\b([A-Za-z][A-Za-z'-]{3,})\b/g));
    for (const m of wordMatches) {
      if (m.index === undefined) continue;
      const w = m[1];
      const lower = w.toLowerCase();
      if (w.length < minWordLen) continue;
      if (BASIC_STOPWORDS.has(lower)) continue;
      if (usedAnswers.has(lower)) continue;
      if (m.index === 0 && SENTENCE_STARTER_BLOCK.has(lower)) continue;
      if (isAdvancedTier && lower.endsWith('ly') && w.length < 9) continue;

      let score = 35 + w.length * 2.5;
      if (m.index === 0) score -= 22;
      if (lower.endsWith('ly')) score -= 12;
      if (w.includes('-')) score += 10;

      if (score > bestScore) {
        bestScore = score;
        bestMatch = { index: m.index, text: w };
      }
    }

    return bestMatch;
  };

  for (const line of candidateLines) {
    if (blanks.length >= maxBlanks) break;
    if (line.text.split(/\s+/).length < 4) continue;

    const chosen = pickBestBlankInLine(line.text);
    if (chosen) {
      usedAnswers.add(chosen.text.toLowerCase());
      for (const v of expandedVocab) {
        if (buildVocabMatchRegex(v.clean).test(chosen.text)) {
          usedAnswers.add(v.clean.toLowerCase());
        }
      }
      blanks.push({
        id: `${lesson.id}-blank-${line.idSuffix}`,
        blockIndex: line.blockIndex,
        speaker: line.speaker,
        speakerLabel: line.speakerLabel,
        fullText: line.text,
        beforeBlank: line.text.slice(0, chosen.index),
        answer: chosen.text,
        afterBlank: line.text.slice(chosen.index + chosen.text.length),
        meaningHintVi: chosen.meaningVi,
      });
    }
  }

  const bankItems = blanks.map((b) => b.answer);
  for (const v of expandedVocab) {
    if (bankItems.length >= blanks.length + 2) break;
    if (!bankItems.some((x) => x.toLowerCase() === v.clean.toLowerCase())) {
      bankItems.push(v.clean);
    }
  }

  return {
    blanks,
    wordBank: deterministicShuffle(bankItems, `${lesson.id}-bank`),
  };
}

// ============================================================
// L1: SHORT AUDIO -> PICK 1 OF 3 REAL PHOTOS
// ============================================================
export interface PhotoListeningOption {
  id: string;
  src: string;
  labelEn: string;
  labelVi: string;
  isCorrect: boolean;
}

export interface PhotoListeningItem {
  id: string;
  index: number;
  audioText: string;
  speaker: 'A' | 'B';
  questionEn: string;
  questionVi: string;
  options: PhotoListeningOption[];
}

export function buildPhotoListening(lesson: LessonDay): PhotoListeningItem[] {
  const weekThemeKey = getWeekTheme(lesson.weekNumber).key;
  const sources: Array<{ text: string; speaker: 'A' | 'B'; clueEn?: string; clueVi?: string }> = [];

  for (const block of lesson.audioScript) {
    if (block.text.trim().split(/\s+/).length >= 4) {
      sources.push({ text: block.text.trim(), speaker: block.speaker });
    }
  }
  for (const v of lesson.vocab) {
    if (v.exampleEn && v.exampleEn.split(/\s+/).length >= 4) {
      sources.push({
        text: v.exampleEn.trim(),
        speaker: 'A',
        clueEn: v.word,
        clueVi: v.meaningVi.split(/[;(]/)[0].trim(),
      });
    }
  }

  const pickedSources = sources.slice(0, 3);
  const usedCorrectKeys = new Set<SceneAsset['key']>();

  return pickedSources.map((src, idx) => {
    let matchedScene = detectSceneForText(src.text, weekThemeKey);
    if (usedCorrectKeys.has(matchedScene.key) && idx > 0) {
      const alt = LOCAL_SCENES.find(
        (s) =>
          !usedCorrectKeys.has(s.key) &&
          s.keywords.some((kw) => `${lesson.title.en} ${src.text}`.toLowerCase().includes(kw))
      );
      if (alt) matchedScene = alt;
    }
    usedCorrectKeys.add(matchedScene.key);

    const distractorPool = deterministicShuffle(
      LOCAL_SCENES.filter((s) => s.key !== matchedScene.key),
      `${lesson.id}-l1-d-${idx}`
    );
    const distractors = distractorPool.slice(0, 2);

    const rawOptions: PhotoListeningOption[] = [
      {
        id: `opt-correct-${idx}`,
        src: matchedScene.src,
        labelEn: src.clueEn ? `${matchedScene.labelEn} · ${src.clueEn}` : matchedScene.labelEn,
        labelVi: src.clueVi ? `${matchedScene.labelVi} · ${src.clueVi}` : matchedScene.labelVi,
        isCorrect: true,
      },
      ...distractors.map((d, di) => ({
        id: `opt-dist-${idx}-${di}`,
        src: d.src,
        labelEn: d.labelEn,
        labelVi: d.labelVi,
        isCorrect: false,
      })),
    ];

    return {
      id: `${lesson.id}-l1-${idx}`,
      index: idx + 1,
      audioText: src.text,
      speaker: src.speaker,
      questionEn: 'Listen to the short clip and pick the matching situation.',
      questionVi: 'Nghe đoạn ngắn và chọn bức ảnh khớp đúng tình huống.',
      options: deterministicShuffle(rawOptions, `${lesson.id}-l1-opt-${idx}`),
    };
  });
}

// ============================================================
// L2: SHORT AUDIO -> TEXT MULTIPLE CHOICE
// ============================================================
export interface ShortMcqItem {
  id: string;
  index: number;
  audioText: string;
  speaker: 'A' | 'B';
  questionEn: string;
  questionVi: string;
  options: Array<{ id: string; textEn: string; textVi: string; isCorrect: boolean }>;
  explanationEn: string;
  explanationVi: string;
}

const INTENT_POOL = [
  {
    key: 'question',
    match: /\?$/,
    en: 'Asking for clarification or specific information',
    vi: 'Hỏi làm rõ thông tin hoặc xin thêm chi tiết',
  },
  {
    key: 'contrast',
    match: /\b(but|however|although|though|instead|yet|whereas|while|on the other hand|trade-off|blind spot)\b/i,
    en: 'Pointing out a contrast, risk, or hidden downside',
    vi: 'Chỉ ra điểm đối lập, rủi ro hoặc góc khuất cần lưu ý',
  },
  {
    key: 'suggest',
    match: /\b(should|could|let's|why don't|how about|suggest|recommend|try|plan to|need to|can test)\b/i,
    en: 'Suggesting a practical action or next step',
    vi: 'Đề xuất một hành động hoặc bước tiếp theo cụ thể',
  },
  {
    key: 'reason',
    match: /\b(because|since|so that|therefore|that's why|creates|leads to|results in)\b/i,
    en: 'Explaining a cause, reason, or direct impact',
    vi: 'Giải thích nguyên nhân hoặc tác động trực tiếp',
  },
  {
    key: 'agree',
    match: /\b(agree|great idea|sounds good|makes sense|exactly|fair point|good point|glad|happy to)\b/i,
    en: 'Expressing agreement and building rapport',
    vi: 'Bày tỏ sự đồng thuận và giữ nhịp trao đổi tích cực',
  },
  {
    key: 'observe',
    match: /.*/,
    en: 'Sharing a real-world observation or personal habit',
    vi: 'Nêu một nhận định thực tế hoặc thói quen thường gặp',
  },
];

export function buildShortMcq(lesson: LessonDay): ShortMcqItem[] {
  const items: ShortMcqItem[] = [];
  const blocks = lesson.audioScript.filter((b) => b.text.trim().split(/\s+/).length >= 5);
  const usedTexts = new Set<string>();

  for (let i = 0; i < lesson.vocab.length && items.length < 2; i++) {
    const v = lesson.vocab[i];
    const clipText =
      blocks.find((b) => !usedTexts.has(b.text) && buildVocabMatchRegex(v.word.split('/')[0]).test(b.text))?.text ||
      v.exampleEn;
    if (!clipText || clipText.split(/\s+/).length < 4 || usedTexts.has(clipText)) continue;
    usedTexts.add(clipText);

    const correctMeaningVi = v.meaningVi.split(/[;(]/)[0].trim();
    const otherVocab = deterministicShuffle(
      lesson.vocab.filter((_, idx) => idx !== i),
      `${lesson.id}-l2-v-${i}`
    );

    const distractorMeanings: Array<{ en: string; vi: string }> = otherVocab.slice(0, 2).map((ov) => ({
      en: `Focuses mainly on “${ov.word}” (${ov.meaningVi.split(/[;(]/)[0].trim()})`,
      vi: `Nhấn mạnh ý về: ${ov.meaningVi.split(/[;(]/)[0].trim()}`,
    }));

    const fallbackDistractors = [
      {
        en: 'Cancels the appointment because of an unexpected trip',
        vi: 'Hủy lịch hẹn đột xuất vì có chuyến đi gấp',
      },
      {
        en: 'Asks to change the delivery address right away',
        vi: 'Đề nghị đổi địa chỉ giao hàng ngay lập tức',
      },
    ];
    while (distractorMeanings.length < 2) {
      distractorMeanings.push(fallbackDistractors[distractorMeanings.length]);
    }

    const options = deterministicShuffle(
      [
        {
          id: `l2-opt-c-${i}`,
          textEn: `Highlights “${v.word}” — ${correctMeaningVi}`,
          textVi: `Đang nói trực tiếp đến: ${correctMeaningVi}`,
          isCorrect: true,
        },
        ...distractorMeanings.map((d, di) => ({
          id: `l2-opt-d-${i}-${di}`,
          textEn: d.en,
          textVi: d.vi,
          isCorrect: false,
        })),
      ],
      `${lesson.id}-l2-o-${i}`
    );

    items.push({
      id: `${lesson.id}-l2-${items.length}`,
      index: items.length + 1,
      audioText: clipText,
      speaker: items.length % 2 === 0 ? 'A' : 'B',
      questionEn: 'What key point does the speaker emphasize in this clip?',
      questionVi: 'Người nói đang nhấn mạnh ý chính nào trong đoạn này?',
      options,
      explanationEn: `Key phrase heard: “${v.word}” (${v.meaningVi}).`,
      explanationVi: `Cụm từ khóa trong câu: “${v.word}” — ${v.meaningVi}.`,
    });
  }

  for (const b of blocks) {
    if (items.length >= 3) break;
    if (usedTexts.has(b.text)) continue;
    usedTexts.add(b.text);

    const matchedIntent = INTENT_POOL.find((p) => p.match.test(b.text)) || INTENT_POOL[INTENT_POOL.length - 1];
    const distIntents = deterministicShuffle(
      INTENT_POOL.filter((p) => p.key !== matchedIntent.key),
      `${lesson.id}-l2-int-${b.index}`
    ).slice(0, 2);

    const options = deterministicShuffle(
      [
        {
          id: `l2-int-c-${b.index}`,
          textEn: matchedIntent.en,
          textVi: matchedIntent.vi,
          isCorrect: true,
        },
        ...distIntents.map((d, di) => ({
          id: `l2-int-d-${b.index}-${di}`,
          textEn: d.en,
          textVi: d.vi,
          isCorrect: false,
        })),
      ],
      `${lesson.id}-l2-io-${b.index}`
    );

    items.push({
      id: `${lesson.id}-l2-${items.length}`,
      index: items.length + 1,
      audioText: b.text,
      speaker: b.speaker,
      questionEn: 'What is the speaker mainly doing in this remark?',
      questionVi: 'Mục đích chính của người nói trong lượt này là gì?',
      options,
      explanationEn: `Transcript: “${b.text}”`,
      explanationVi: `Câu đầy đủ: “${b.text}”`,
    });
  }

  return items;
}

// ============================================================
// L5: MULTI-SPEAKER / IDEA MATCHING
// ============================================================
export interface MatchingTurnItem {
  id: string;
  turnNumber: number;
  speaker: 'A' | 'B';
  speakerLabel: string;
  audioText: string;
  correctOptionId: string;
}

export interface MatchingOption {
  id: string;
  letter: string;
  labelEn: string;
  labelVi: string;
  isDistractor?: boolean;
}

function summarizeTurnForMatching(
  text: string,
  lesson: LessonDay,
  idx: number
): { labelEn: string; labelVi: string } {
  const clean = text.trim();
  const matchedVocab = lesson.vocab.find((v) => {
    const firstPart = v.word.split('/')[0].replace(/\[[^\]]+\]|\([^)]+\)|[?!.,]+$/g, '').trim();
    return firstPart.length >= 3 && buildVocabMatchRegex(firstPart).test(clean);
  });

  if (matchedVocab) {
    const cleanMeaning = matchedVocab.meaningVi.split(/[;(]/)[0].trim();
    const isQuestion = clean.endsWith('?');
    return {
      labelEn: isQuestion
        ? `Asks specifically about “${matchedVocab.word}”`
        : `Highlights the point around “${matchedVocab.word}”`,
      labelVi: isQuestion
        ? `Đặt câu hỏi liên quan đến: ${cleanMeaning}`
        : `Nêu ý chính về: ${cleanMeaning}`,
    };
  }

  const intent = INTENT_POOL.find((p) => p.match.test(clean)) || INTENT_POOL[INTENT_POOL.length - 1];
  const keywords = Array.from(clean.matchAll(/\b([A-Za-z]{5,})\b/g))
    .map((m) => m[1].toLowerCase())
    .filter((w) => !BASIC_STOPWORDS.has(w));
  const clue = keywords.slice(0, 2).join(' · ') || `point ${idx + 1}`;

  return {
    labelEn: `${intent.en} (${clue})`,
    labelVi: `${intent.vi} (${clue})`,
  };
}

export function buildMatchingTask(
  lesson: LessonDay,
  distractorCount: number
): { turns: MatchingTurnItem[]; options: MatchingOption[] } {
  const candidateBlocks = lesson.audioScript.filter((b) => b.text.trim().split(/\s+/).length >= 5);
  const targetCount = Math.min(candidateBlocks.length, distractorCount >= 1 ? 5 : 4);
  if (targetCount < 3) return { turns: [], options: [] };

  const picked = [];
  for (let i = 0; i < targetCount; i++) {
    const idx = Math.floor((i * candidateBlocks.length) / targetCount);
    picked.push(candidateBlocks[idx]);
  }

  const rawOptions: Omit<MatchingOption, 'letter'>[] = [];
  const turns: MatchingTurnItem[] = [];
  const usedLabels = new Set<string>();

  picked.forEach((block, i) => {
    const optId = `opt-${block.index}`;
    const summary = summarizeTurnForMatching(block.text, lesson, i);
    let labelEn = summary.labelEn;
    let labelVi = summary.labelVi;
    if (usedLabels.has(labelEn)) {
      labelEn = `${labelEn} (#${i + 1})`;
      labelVi = `${labelVi} (#${i + 1})`;
    }
    usedLabels.add(labelEn);

    rawOptions.push({ id: optId, labelEn, labelVi });
    turns.push({
      id: `turn-${block.index}`,
      turnNumber: i + 1,
      speaker: block.speaker,
      speakerLabel: block.speakerLabel || `Speaker ${block.speaker}`,
      audioText: block.text,
      correctOptionId: optId,
    });
  });

  const distractorPool: Array<{ labelEn: string; labelVi: string }> = [
    {
      labelEn: 'Cancels the entire plan due to lack of time',
      labelVi: 'Hủy toàn bộ kế hoạch vì không đủ thời gian',
    },
    {
      labelEn: 'Refuses to compromise and ends the conversation abruptly',
      labelVi: 'Từ chối nhượng bộ và dừng cuộc trao đổi đột ngột',
    },
    {
      labelEn: 'Postpones every decision until next year with no backup',
      labelVi: 'Hoãn mọi quyết định sang năm sau mà không có phương án dự phòng',
    },
  ];
  for (let d = 0; d < Math.min(distractorCount, distractorPool.length); d++) {
    rawOptions.push({
      id: `distractor-${d}`,
      labelEn: distractorPool[d].labelEn,
      labelVi: distractorPool[d].labelVi,
      isDistractor: true,
    });
  }

  const shuffled = deterministicShuffle(rawOptions, `${lesson.id}-match`).map((o, idx) => ({
    ...o,
    letter: String.fromCharCode(65 + idx),
  }));

  return { turns, options: shuffled };
}

// ============================================================
// HUMAN-WRITTEN REAL-WORLD SCENARIO BANK (NEVER QUOTES RAW TITLES!)
// ============================================================
interface DomainSpeakingPack {
  s1Questions: Array<{ en: string; vi: string; frameEn: string }>;
  s2SingleEn: string;
  s2SingleVi: string;
  s2CompareEn: string;
  s2CompareVi: string;
  s2GuideEn: string[];
  s2GuideVi: string[];
  s3Partner: string;
  s3ScenarioEn: string;
  s3ScenarioVi: string;
  s3Options: PairDiscussionOption[];
  s3Turns: Array<{
    partnerAudioEn: string;
    partnerVi: string;
    yourGoalEn: string;
    yourGoalVi: string;
    frameEn: string;
  }>;
  s4Prompts: Array<{
    tagEn: string;
    tagVi: string;
    questionEn: string;
    questionVi: string;
    anglesEn: string[];
  }>;
}

const DOMAIN_PACKS: Record<SceneAsset['key'], DomainSpeakingPack> = {
  hello: {
    s1Questions: [
      {
        en: 'When you meet someone new at work or a community event, what do you usually say first?',
        vi: 'Khi mới gặp một người ở chỗ làm hoặc buổi gặp gỡ, bạn thường mở lời bằng câu gì?',
        frameEn: 'Usually I smile and say “Hi, I’m … Nice to meet you.”',
      },
      {
        en: 'What is one easy topic you like to talk about when breaking the ice?',
        vi: 'Chủ đề nhẹ nhàng nào bạn hay hỏi để dễ bắt chuyện với người mới quen?',
        frameEn: 'I like asking about … because it feels relaxed and friendly.',
      },
      {
        en: 'Do you prefer meeting people one-on-one or in a bigger group? Why?',
        vi: 'Bạn thích trò chuyện 1–1 hay trong nhóm đông người hơn? Vì sao?',
        frameEn: 'I prefer … because I can …',
      },
    ],
    s2SingleEn: 'Describe what is happening in the photo: how are the people greeting each other, and what makes a good first impression in your experience?',
    s2SingleVi: 'Mô tả bức ảnh: mọi người đang chào hỏi nhau ra sao và theo bạn điều gì tạo nên ấn tượng đầu tiên tự nhiên, thiện cảm?',
    s2CompareEn: 'Compare meeting someone face-to-face versus connecting over a phone or video call for the first time. Where is it easier to build trust, and why?',
    s2CompareVi: 'So sánh lần đầu gặp gỡ trực tiếp với lần đầu nói chuyện qua điện thoại hoặc cuộc gọi video. Cách nào dễ tạo thiện cảm hơn và vì sao?',
    s2GuideEn: ['Compare the body language and warmth in both settings', 'Mention one advantage of quick calls vs. in-person chats', 'Share how you personally build rapport quickly'],
    s2GuideVi: ['So sánh sự tự nhiên và gần gũi ở hai bối cảnh', 'Nêu 1 điểm tiện của gọi điện và 1 điểm mạnh khi gặp trực tiếp', 'Chia sẻ cách bạn hay tạo không khí thoải mái khi mới quen'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'A new teammate is joining next Monday. You and Linh want to plan a simple welcome activity so everyone feels comfortable.',
    s3ScenarioVi: 'Thứ Hai tới có thành viên mới vào nhóm. Bạn và Linh cùng chọn một hoạt động chào đón nhẹ nhàng để mọi người dễ làm quen.',
    s3Options: [
      { id: 'a', titleEn: 'Morning coffee chat', titleVi: 'Uống cà phê sáng 20 phút', proEn: 'Relaxed, low pressure', conEn: 'Short if people have early calls', sceneSrc: '/assets/lessons/food.jpg' },
      { id: 'b', titleEn: 'Casual team lunch', titleVi: 'Ăn trưa thân mật cùng nhóm', proEn: 'Plenty of time to talk', conEn: 'Harder to match diets & schedules', sceneSrc: '/assets/lessons/family.jpg' },
      { id: 'c', titleEn: 'Quick 1-on-1 buddy intro', titleVi: 'Ghép 1 người hướng dẫn 1–1', proEn: 'Very practical on day one', conEn: 'Only meets one person at first', sceneSrc: '/assets/lessons/hello.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Hey, we have a new teammate starting Monday. Which of these three welcome ideas feels most natural to you?', partnerVi: 'Thứ Hai có bạn mới vào nhóm rồi. Trong 3 gợi ý chào đón này bạn thấy cách nào thoải mái nhất?', yourGoalEn: 'Pick one option and explain why it helps someone feel welcome.', yourGoalVi: 'Chọn 1 phương án và giải thích vì sao người mới sẽ thấy dễ hòa nhập.', frameEn: 'I like … best because it feels …' },
      { partnerAudioEn: 'Good point—though some people are shy in a big lunch on day one. What if we paired a quick coffee with a buddy check-in?', partnerVi: 'Cũng hợp lý, nhưng có người ngày đầu hơi ngại đi ăn nhóm đông. Hay mình kết hợp cà phê ngắn với 1 bạn hướng dẫn riêng?', yourGoalEn: 'Respond to Linh’s idea and suggest a realistic tweak.', yourGoalVi: 'Phản hồi ý của Linh và đề xuất chỉnh nhẹ cho hợp lý.', frameEn: 'That makes sense. Maybe we could …' },
      { partnerAudioEn: 'Love it. So let’s lock it in—what time should we invite everyone?', partnerVi: 'Ổn rồi đấy. Vậy mình chốt thời gian hẹn mọi người lúc mấy giờ nhé?', yourGoalEn: 'Confirm the final plan and time clearly.', yourGoalVi: 'Chốt gọn phương án cuối cùng và khung giờ.', frameEn: 'Let’s go with … around … so everyone can join.' },
    ],
    s4Prompts: [
      { tagEn: 'First Impressions', tagVi: 'Ấn tượng đầu tiên', questionEn: 'What makes someone immediately easy to talk to in a new workplace or city?', questionVi: 'Điều gì khiến một người ngay lập tức tạo cảm giác dễ gần khi ở môi trường mới?', anglesEn: ['Small habits like listening and remembering names', 'Tone of voice vs. perfect grammar', 'A real person who made you feel welcome'] },
      { tagEn: 'Online vs. In-Person', tagVi: 'Gặp trực tiếp & trực tuyến', questionEn: 'Do you think remote work makes it harder to form real friendships with coworkers?', questionVi: 'Theo bạn làm việc từ xa có khiến đồng nghiệp khó thân thiết với nhau hơn không?', anglesEn: ['Missing casual hallway chats', 'Ways remote teams still build genuine trust', 'Your personal preference'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says small talk is a waste of time and people should jump straight to business. How do you respond?', questionVi: 'Có người cho rằng trò chuyện xã giao rất tốn thời gian, cứ vào thẳng công việc là tốt nhất. Bạn phản hồi sao?', anglesEn: ['Acknowledge the value of efficiency', 'Explain how 2 minutes of rapport prevents friction later', 'Give a practical middle ground'] },
    ],
  },

  food: {
    s1Questions: [
      { en: 'What do you usually eat or drink when you want a quick, comfortable meal?', vi: 'Khi cần một bữa ăn nhanh gọn mà vẫn ngon miệng, bạn thường chọn món gì?', frameEn: 'When I’m busy, I usually grab … because …' },
      { en: 'Do you enjoy cooking at home or eating out with friends more?', vi: 'Bạn thích tự nấu ở nhà hay ra quán ăn cùng bạn bè hơn?', frameEn: 'I prefer … because it’s …' },
      { en: 'Tell me about a café or restaurant you like going back to.', vi: 'Kể ngắn về một quán ăn hoặc quán cà phê bạn rất hay quay lại.', frameEn: 'There’s a place near me that serves …' },
    ],
    s2SingleEn: 'Look at the café scene and talk about what makes a place enjoyable for catching up with friends or getting quiet work done.',
    s2SingleVi: 'Quan sát khung cảnh quán cà phê và chia sẻ: điều gì khiến một quán trở thành nơi lý tưởng để trò chuyện với bạn bè hoặc ngồi làm việc?',
    s2CompareEn: 'Compare grabbing a meal or coffee out versus shopping for fresh ingredients and cooking at home. How do cost, time, and quality balance out for you?',
    s2CompareVi: 'So sánh việc ra quán ăn uống với tự đi chợ mua nguyên liệu về nấu ở nhà. Bạn cân đối giữa chi phí, thời gian và chất lượng như thế nào?',
    s2GuideEn: ['Compare convenience and atmosphere in both scenes', 'Weigh budget and health over a busy week', 'Share your own weekday vs. weekend habit'],
    s2GuideVi: ['So sánh sự tiện lợi và không khí của hai lựa chọn', 'Cân nhắc chi phí và sức khỏe trong một tuần bận rộn', 'Chia sẻ thói quen ngày thường và cuối tuần của bạn'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh are choosing where to meet for dinner with two visiting friends tonight. Compare the 3 options and pick one.',
    s3ScenarioVi: 'Tối nay bạn và Linh hẹn ăn tối với hai người bạn ở xa mới tới. Cùng cân nhắc 3 lựa chọn dưới đây rồi chốt 1 chỗ nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Local street-food spot', titleVi: 'Quán đặc sản địa phương', proEn: 'Authentic flavors, affordable', conEn: 'Can be noisy and crowded', sceneSrc: '/assets/lessons/food.jpg' },
      { id: 'b', titleEn: 'Quiet neighborhood bistro', titleVi: 'Quán nhỏ yên tĩnh dễ trò chuyện', proEn: 'Easy to talk for hours', conEn: 'Higher bill per person', sceneSrc: '/assets/lessons/home.jpg' },
      { id: 'c', titleEn: 'Cook & host at home', titleVi: 'Mua đồ về nhà tự nấu', proEn: 'Warm, relaxed, no rush', conEn: 'Needs prep and cleanup', sceneSrc: '/assets/lessons/shopping.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Our friends get in at six. Out of these three dinner ideas, which one sounds best to you?', partnerVi: 'Sáu giờ hai bạn tới nơi rồi. Trong 3 chỗ ăn tối này bạn thấy chỗ nào hợp nhất?', yourGoalEn: 'Recommend one option and give a clear reason.', yourGoalVi: 'Chọn 1 phương án và nêu lý do rõ ràng.', frameEn: 'I’d go for … because …' },
      { partnerAudioEn: 'True, though they’ve been traveling all day and might want somewhere quiet to sit and catch up. What do you think?', partnerVi: 'Cũng đúng, nhưng hai bạn đi đường cả ngày sợ mệt và thích ngồi chỗ yên tĩnh nói chuyện hơn. Bạn thấy sao?', yourGoalEn: 'Weigh Linh’s point and adjust or defend your choice politely.', yourGoalVi: 'Phản hồi băn khoăn của Linh và điều chỉnh cho hợp tình hợp lý.', frameEn: 'Good point—in that case, maybe we should …' },
      { partnerAudioEn: 'Perfect. Should I book a table or pick up drinks on the way?', partnerVi: 'Ổn rồi đấy. Vậy mình đặt bàn trước hay ghé mua thêm đồ uống trên đường về?', yourGoalEn: 'Confirm the final plan and divide one simple task.', yourGoalVi: 'Chốt kế hoạch cuối cùng và chia nhanh 1 việc cần làm.', frameEn: 'Let’s book … for seven, and I’ll handle …' },
    ],
    s4Prompts: [
      { tagEn: 'Modern Eating Habits', tagVi: 'Thói quen ăn uống hiện đại', questionEn: 'With food delivery apps everywhere, is home cooking slowly disappearing among busy adults?', questionVi: 'Khi đặt đồ ăn qua app quá tiện, theo bạn thói quen tự nấu ăn ở người bận rộn có đang dần mất đi không?', anglesEn: ['Time savings vs. nutrition and cost', 'What keeps people cooking on weekends', 'Your own practical routine'] },
      { tagEn: 'Value vs. Experience', tagVi: 'Giá cả & trải nghiệm', questionEn: 'When is it genuinely worth paying more at a café or restaurant, and when is it just hype?', questionVi: 'Khi nào việc trả giá cao hơn cho một quán ăn/cà phê thật sự xứng đáng, và khi nào chỉ là do hiệu ứng mạng?', anglesEn: ['Service, ingredients, and quiet space', 'Social-media trends vs. real quality', 'A concrete example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A friend insists eating out every day saves more time than cooking. How would you push back calmly?', questionVi: 'Một người bạn khẳng định ăn ngoài mỗi ngày tiết kiệm thời gian hơn tự nấu rất nhiều. Bạn sẽ đáp lại sao cho thuyết phục?', anglesEn: ['Agree that weeknights can be tight', 'Point out hidden health and monthly budget costs', 'Suggest simple 15-minute batch prep'] },
    ],
  },

  routine: {
    s1Questions: [
      { en: 'What does a typical weekday morning look like for you?', vi: 'Một buổi sáng ngày thường của bạn thường diễn ra như thế nào?', frameEn: 'I usually wake up around … and the first thing I do is …' },
      { en: 'Which part of the day do you feel most focused and energetic?', vi: 'Khung giờ nào trong ngày bạn cảm thấy tỉnh táo và tập trung nhất?', frameEn: 'I’m most productive in the … because …' },
      { en: 'What is one small daily habit you’re trying to keep up this month?', vi: 'Tháng này bạn đang cố duy trì một thói quen nhỏ nào mỗi ngày?', frameEn: 'Lately I’ve been trying to … every day.' },
    ],
    s2SingleEn: 'Look at the daily-schedule scene and talk about how you organize a busy day without feeling rushed.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ cách bạn sắp xếp một ngày bận rộn để không bị cuốn theo công việc hay vội vàng.',
    s2CompareEn: 'Compare sticking to a structured daily routine versus keeping unstructured free time to recharge. Which helps you stay consistent over the long run?',
    s2CompareVi: 'So sánh giữa việc giữ lịch sinh hoạt kỷ luật mỗi ngày và dành khoảng trống tự do để thư giãn. Cách nào giúp bạn giữ phong độ bền lâu hơn?',
    s2GuideEn: ['Explain what a clear routine gives you', 'Explain why downtime matters just as much', 'Describe the balance that actually works in your week'],
    s2GuideVi: ['Nêu lợi ích của lịch trình rõ ràng', 'Giải thích vì sao thời gian nghỉ ngơi cũng quan trọng không kém', 'Chia sẻ cách cân bằng thực tế trong tuần của bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Both you and Minh have been feeling drained by mid-week. Compare 3 realistic routine tweaks and choose one to test together for two weeks.',
    s3ScenarioVi: 'Dạo này cả bạn và Minh đều thấy giữa tuần khá đuối sức. Cùng cân nhắc 3 điều chỉnh thói quen dưới đây để thử áp dụng trong 2 tuần tới.',
    s3Options: [
      { id: 'a', titleEn: '30-min morning walk', titleVi: 'Đi bộ 30 phút buổi sáng', proEn: 'Boosts energy before work starts', conEn: 'Means waking up earlier', sceneSrc: '/assets/lessons/routine.jpg' },
      { id: 'b', titleEn: 'Screen-free lunch break', titleVi: 'Nghỉ trưa 45 phút không nhìn màn hình', proEn: 'Easy to start right away', conEn: 'Hard during urgent deadlines', sceneSrc: '/assets/lessons/hobbies.jpg' },
      { id: 'c', titleEn: 'Prep tomorrow’s top 3 tasks', titleVi: 'Chốt sẵn 3 việc chính từ tối hôm trước', proEn: 'Saves mental energy in the morning', conEn: 'Takes discipline at the end of the day', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'I keep hitting a wall every Wednesday afternoon. Which of these three habits do you think would make the biggest difference?', partnerVi: 'Tuần nào đến chiều thứ Tư mình cũng bị hụt hơi. Trong 3 thói quen này bạn thấy cái nào hiệu quả nhất?', yourGoalEn: 'Pick one habit and explain why it fits a realistic schedule.', yourGoalVi: 'Chọn 1 thói quen và giải thích vì sao dễ duy trì ngoài đời thật.', frameEn: 'For me, … makes the biggest difference because …' },
      { partnerAudioEn: 'I like that, though sticking to it when work gets hectic is tough. How would we keep from dropping it on day four?', partnerVi: 'Mình cũng thích cách đó, nhưng lúc việc dồn sợ lại bỏ ngang sau mấy hôm. Làm sao để giữ được đều đặn nhỉ?', yourGoalEn: 'Suggest one simple safeguard to make the habit stick.', yourGoalVi: 'Đề xuất 1 mẹo nhỏ để không bị bỏ dở giữa chừng.', frameEn: 'To keep it realistic, we could …' },
      { partnerAudioEn: 'Deal. Let’s try it for two weeks—how should we check in next Friday?', partnerVi: 'Chốt nhé! Mình thử 2 tuần, thứ Sáu tuần sau kiểm tra lại tiến độ thế nào?', yourGoalEn: 'Agree on the final habit and a simple check-in.', yourGoalVi: 'Chốt thói quen và lịch rà lại đơn giản.', frameEn: 'Let’s commit to … and do a quick check-in …' },
    ],
    s4Prompts: [
      { tagEn: 'Consistency vs. Flexibility', tagVi: 'Kỷ luật & linh hoạt', questionEn: 'Why do so many well-planned routines fall apart after the first two weeks?', questionVi: 'Vì sao rất nhiều lịch trình sinh hoạt được lên rất đẹp nhưng lại vỡ kế hoạch chỉ sau 2 tuần?', anglesEn: ['Setting goals that are too strict', 'Unexpected work or family shifts', 'What actually makes a habit sustainable'] },
      { tagEn: 'Always-On Culture', tagVi: 'Nhịp sống luôn kết nối', questionEn: 'Should teams avoid sending non-urgent work messages after 7 p.m., or does flexibility matter more?', questionVi: 'Theo bạn các nhóm có nên hạn chế nhắn tin công việc không gấp sau 7 giờ tối, hay sự linh hoạt quan trọng hơn?', anglesEn: ['Mental recovery vs. global/flexible hours', 'Clear team expectations', 'Your own boundary'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone argues that strict routines kill creativity. How would you respond in 35 seconds?', questionVi: 'Có người cho rằng sinh hoạt quá khuôn khổ sẽ làm mất sự sáng tạo. Bạn phản hồi ra sao?', anglesEn: ['Agree that over-scheduling hurts', 'Show how predictable basics actually free up creative energy', 'Give a quick real example'] },
    ],
  },

  shopping: {
    s1Questions: [
      { en: 'Before buying something expensive, how do you usually decide if it’s worth it?', vi: 'Trước khi mua một món đồ giá cao, bạn thường cân nhắc thế nào để biết có đáng tiền không?', frameEn: 'Before buying, I usually compare … and check …' },
      { en: 'Do you prefer shopping online or checking things in person at a store?', vi: 'Bạn thích mua sắm online hay ra cửa hàng xem trực tiếp hơn?', frameEn: 'It depends—for … I prefer … because …' },
      { en: 'Have you ever returned an item or asked for a refund? How did it go?', vi: 'Bạn từng đổi trả hàng hoặc hoàn tiền chưa? Trải nghiệm đó diễn ra sao?', frameEn: 'Once I ordered … and when it arrived, …' },
    ],
    s2SingleEn: 'Look at the market scene and talk about what you pay attention to when choosing quality items on a reasonable budget.',
    s2SingleVi: 'Quan sát khung cảnh mua sắm và chia sẻ những yếu tố bạn ưu tiên khi chọn đồ vừa bền đẹp vừa hợp túi tiền.',
    s2CompareEn: 'Compare spending money on everyday items you buy versus experiences like dining out with friends. Which brings more long-term satisfaction for you?',
    s2CompareVi: 'So sánh việc chi tiền mua đồ dùng vật chất với chi cho trải nghiệm ăn uống, gặp gỡ. Khoản chi nào thường khiến bạn thấy đáng giá hơn?',
    s2GuideEn: ['Compare how both scenes reflect everyday spending choices', 'Weigh short-term excitement vs. lasting value', 'Share one smart spending rule you follow'],
    s2GuideVi: ['So sánh hai kiểu chi tiêu quen thuộc trong ảnh', 'Cân nhắc niềm vui nhất thời và giá trị lâu dài', 'Chia sẻ 1 nguyên tắc chi tiêu thông minh của riêng bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Your team needs new headphones and desk gear for daily calls on a fixed budget. Weigh the 3 buying options with Minh and decide.',
    s3ScenarioVi: 'Nhóm cần mua thêm tai nghe và thiết bị bàn làm việc phục vụ họp mỗi ngày với ngân sách giới hạn. Cùng Minh cân nhắc 3 phương án mua sắm.',
    s3Options: [
      { id: 'a', titleEn: 'Reliable mid-range gear', titleVi: 'Dòng tầm trung bền, dễ thay thế', proEn: 'Fits budget cleanly, solid warranty', conEn: 'Average noise cancellation', sceneSrc: '/assets/lessons/shopping.jpg' },
      { id: 'b', titleEn: 'Flagship premium model', titleVi: 'Dòng cao cấp dùng lâu dài', proEn: 'Great audio & comfort all day', conEn: 'Uses up almost the whole budget', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: 'Certified refurbished batch', titleVi: 'Hàng tân trang có bảo hành hãng', proEn: 'Saves 30–40% for higher specs', conEn: 'Limited stock and shorter return window', sceneSrc: '/assets/lessons/fix.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We’ve got a tight budget for the new call gear this quarter. Which option makes the most sense to you?', partnerVi: 'Quý này ngân sách mua thiết bị họp hơi chặt. Trong 3 phương án này bạn thấy chọn kiểu nào hợp lý nhất?', yourGoalEn: 'Pick one option and justify it with cost vs. durability.', yourGoalVi: 'Chọn 1 phương án và giải thích theo độ bền và chi phí.', frameEn: 'I’d lean toward … because in the long run …' },
      { partnerAudioEn: 'Fair enough, though if the mic quality isn’t great, we’ll end up replacing them in six months anyway. What’s your take?', partnerVi: 'Cũng đúng, nhưng nếu mic không ổn thì nửa năm sau lại phải mua lại. Bạn nghĩ sao?', yourGoalEn: 'Address Minh’s concern and propose a smart test or balance.', yourGoalVi: 'Giải tỏa băn khoăn của Minh và đề xuất cách kiểm tra trước.', frameEn: 'Good catch—to avoid that, we could test one unit first …' },
      { partnerAudioEn: 'Smart move. So what are we ordering today and what’s our backup?', partnerVi: 'Hợp lý đấy. Vậy hôm nay mình đặt trước loại nào và phương án dự phòng là gì?', yourGoalEn: 'Summarize the final purchasing decision clearly.', yourGoalVi: 'Chốt rõ quyết định mua sắm cuối cùng.', frameEn: 'Let’s order … first, and if it works well …' },
    ],
    s4Prompts: [
      { tagEn: 'Impulse Buying', tagVi: 'Mua sắm theo cảm hứng', questionEn: 'Why do flash sales and online reviews make it so easy to buy things we rarely use?', questionVi: 'Vì sao các đợt săn sale và đánh giá online dễ khiến người mua sắm những món ít khi dùng tới?', anglesEn: ['Artificial urgency and social proof', 'One practical trick to pause before checkout', 'Real example'] },
      { tagEn: 'Cheap vs. Durable', tagVi: 'Giá rẻ & độ bền', questionEn: 'In what categories is buying cheap actually more expensive in the long run?', questionVi: 'Ở những nhóm đồ nào thì chọn loại rẻ lúc đầu thực chất lại tốn kém hơn về lâu dài?', anglesEn: ['Work tools, shoes, appliances', 'Hidden repair or replacement time', 'Where budget options are totally fine'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says tracking personal expenses is stressful and unnecessary. How do you answer politely?', questionVi: 'Có người nói ghi chép chi tiêu hằng tháng rất áp lực và không cần thiết. Bạn trả lời khéo thế nào?', anglesEn: ['Agree that tracking every coffee is tiring', 'Show how a simple monthly check brings peace of mind', 'Suggest a lightweight alternative'] },
    ],
  },

  directions: {
    s1Questions: [
      { en: 'How do you usually get to work, school, or around your city?', vi: 'Bạn thường di chuyển đi làm, đi học hay đi lại trong thành phố bằng phương tiện gì?', frameEn: 'I usually take … because it’s …' },
      { en: 'When you visit a new city, do you rely on map apps or ask locals for tips?', vi: 'Khi tới một thành phố mới, bạn thường xem bản đồ hay hỏi người địa phương?', frameEn: 'I start with a map app, and if I’m unsure I ask …' },
      { en: 'Tell me briefly about a trip where your route or schedule changed unexpectedly.', vi: 'Kể ngắn về một chuyến đi mà lịch trình hoặc đường đi của bạn bị đổi ngoài dự kiến.', frameEn: 'Once when I was traveling to …, we had to …' },
    ],
    s2SingleEn: 'Look at the city travel scene and describe what makes getting around a busy city smooth—or frustrating—during peak hours.',
    s2SingleVi: 'Quan sát khung cảnh đường phố và chia sẻ điều gì giúp việc di chuyển trong thành phố đông đúc thuận tiện—hoặc dễ gây mệt mỏi—vào giờ cao điểm.',
    s2CompareEn: 'Compare being out on the move in a busy city versus staying settled in a calm home space. What trade-offs do you notice when balancing travel, commuting, and rest?',
    s2CompareVi: 'So sánh giữa việc di chuyển ngoài đường phố nhộn nhịp và nghỉ ngơi trong không gian yên tĩnh tại nhà. Bạn thấy đâu là điểm đánh đổi rõ nhất khi cân bằng giữa đi lại và nghỉ ngơi?',
    s2GuideEn: ['Contrast the energy and pace of both environments', 'Weigh convenience, commute time, and personal energy', 'Share how you handle busy travel or commute days'],
    s2GuideVi: ['Đối chiếu nhịp sống và cảm giác ở hai bối cảnh', 'Cân nhắc thời gian di chuyển, sự tiện lợi và năng lượng cá nhân', 'Chia sẻ cách bạn sắp xếp những ngày phải đi lại nhiều'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh are heading out on a weekend trip, and your flight just got delayed by four hours. Weigh the 3 backup plans and decide what to do.',
    s3ScenarioVi: 'Bạn và Linh đang chuẩn bị cho chuyến đi cuối tuần thì chuyến bay bất ngờ báo trễ 4 tiếng. Cùng cân nhắc 3 phương án dự phòng và chốt hướng xử lý.',
    s3Options: [
      { id: 'a', titleEn: 'Wait & keep the flight', titleVi: 'Chờ bay đúng chuyến đã đặt', proEn: 'No extra ticket cost, still fastest', conEn: 'Could delay further into late night', sceneSrc: '/assets/lessons/directions.jpg' },
      { id: 'b', titleEn: 'Switch to evening train', titleVi: 'Đổi sang đi tàu/xe ngay tối nay', proEn: 'Predictable departure, scenic ride', conEn: 'Longer travel time, refund hassle', sceneSrc: '/assets/lessons/past.jpg' },
      { id: 'c', titleEn: 'Rest nearby & go early', titleVi: 'Nghỉ đêm nay, sáng mai đi chuyến sớm', proEn: 'Arrive fresh instead of exhausted', conEn: 'Loses half a day at destination', sceneSrc: '/assets/lessons/home.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Four hours is a long wait—and who knows if it slips again. Out of these three options, which one would you pick?', partnerVi: 'Trễ 4 tiếng hơi lâu đấy, sợ còn trễ thêm nữa. Trong 3 phương án này bạn nghiêng về cách nào?', yourGoalEn: 'Pick one plan and explain your main priority (time, cost, or rest).', yourGoalVi: 'Chọn 1 phương án và nêu rõ bạn ưu tiên thời gian, chi phí hay sức khỏe.', frameEn: 'Honestly, I’d rather … because …' },
      { partnerAudioEn: 'I hear you, though our hotel already confirmed late check-in if we want it. Would you still switch, or grab dinner here and wait?', partnerVi: 'Mình hiểu, nhưng khách sạn vừa báo họ vẫn giữ phòng nhận muộn cho mình. Bạn vẫn muốn đổi hay ăn tối ở đây rồi chờ?', yourGoalEn: 'Weigh the new detail and negotiate the best compromise.', yourGoalVi: 'Cân nhắc thêm thông tin mới từ Linh và chốt phương án tối ưu.', frameEn: 'Oh, if the hotel is flexible, then maybe …' },
      { partnerAudioEn: 'Sounds like a plan. What’s the very first thing we should message or book right now?', partnerVi: 'Chốt vậy cho nhẹ đầu! Việc đầu tiên mình cần nhắn hoặc đặt ngay lúc này là gì?', yourGoalEn: 'Confirm the agreed backup plan and immediate next step.', yourGoalVi: 'Xác nhận phương án cuối cùng và bước đầu tiên cần làm ngay.', frameEn: 'Let’s stick with … First, I’ll call … while you …' },
    ],
    s4Prompts: [
      { tagEn: 'City Transit', tagVi: 'Giao thông đô thị', questionEn: 'What single improvement would make daily commuting noticeably better where you live?', questionVi: 'Theo bạn một cải thiện thực tế nào sẽ giúp việc đi lại hằng ngày ở nơi bạn sống dễ chịu hơn rõ rệt?', anglesEn: ['Public transit reliability vs. personal vehicles', 'Commute time impact on daily mood', 'A practical example from another city'] },
      { tagEn: 'Travel Planning', tagVi: 'Lên kế hoạch du lịch', questionEn: 'Is it better to plan every hour of a trip in advance or leave room for spontaneous stops?', questionVi: 'Đi du lịch thì lên lịch chi tiết từng khung giờ hay để lịch mở linh hoạt sẽ thú vị hơn?', anglesEn: ['Avoiding sold-out tickets vs. avoiding travel fatigue', 'Traveling solo vs. in a group', 'Your preferred middle ground'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A coworker says business trips are outdated now that video calls exist. How do you respond?', questionVi: 'Đồng nghiệp cho rằng đi công tác trực tiếp giờ không cần thiết nữa vì đã có họp video. Bạn phản hồi sao?', anglesEn: ['Agree that routine check-ins should stay online', 'Explain when in-person trust or site visits truly matter', 'Give a concise takeaway'] },
    ],
  },

  office: {
    s1Questions: [
      { en: 'What kind of tasks take up most of your focus during a normal workday or study week?', vi: 'Trong một tuần làm việc hoặc học tập bình thường, đầu việc nào chiếm nhiều thời gian của bạn nhất?', frameEn: 'Most of my week goes into … especially …' },
      { en: 'Do you work better in complete quiet or with a bit of background buzz?', vi: 'Bạn tập trung tốt hơn ở nơi thật yên tĩnh hay có chút không khí xung quanh?', frameEn: 'I focus much better when … because …' },
      { en: 'How do you keep track of deadlines when several things happen at once?', vi: 'Khi nhiều đầu việc dồn cùng lúc, bạn theo dõi hạn chót bằng cách nào?', frameEn: 'Whenever things pile up, I write down … and tackle … first.' },
    ],
    s2SingleEn: 'Look at the workspace photo and describe what helps you stay focused, organized, and calm when handling a tight deadline.',
    s2SingleVi: 'Quan sát góc làm việc trong ảnh và chia sẻ điều gì giúp bạn giữ sự tập trung, gọn gàng và bình tĩnh khi gặp việc gấp.',
    s2CompareEn: 'Compare focused solo work at a desk versus a live team discussion. Which environment leads to better outcomes for complex tasks, and when should you switch between them?',
    s2CompareVi: 'So sánh làm việc độc lập tại bàn với họp thảo luận trực tiếp cùng nhóm. Mỗi cách phù hợp với loại việc nào và khi nào nên chuyển đổi linh hoạt giữa hai cách?',
    s2GuideEn: ['Compare deep individual focus vs. fast team alignment', 'Mention one common bottleneck in each setting', 'Explain how you structure your own workday or project flow'],
    s2GuideVi: ['So sánh sự tập trung sâu khi làm một mình và tốc độ chốt ý khi họp nhóm', 'Nêu 1 bất cập hay gặp ở mỗi bối cảnh', 'Chia sẻ cách bạn sắp xếp công việc thực tế của mình'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Your team has a tight Friday deadline and too many open edits. Compare 3 realistic ways to organize the rest of the week with Minh and agree on one.',
    s3ScenarioVi: 'Nhóm có hạn bàn giao vào thứ Sáu nhưng còn quá nhiều đầu việc dở dang. Cùng Minh cân nhắc 3 cách sắp xếp dưới đây và chốt 1 hướng làm.',
    s3Options: [
      { id: 'a', titleEn: '2-hour morning focus block', titleVi: 'Chặn 2 tiếng sáng làm tập trung', proEn: 'Protects deep work from chat pings', conEn: 'Slower replies to quick questions', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'b', titleEn: 'Short daily 10-min sync', titleVi: 'Check-in nhanh 10 phút đầu ngày', proEn: 'Catches blockers immediately', conEn: 'Needs strict timekeeping', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'c', titleEn: 'Trim non-essential scope', titleVi: 'Cắt bớt hạng mục phụ sang tuần sau', proEn: 'Protects core quality on time', conEn: 'Requires quick client/manager sign-off', sceneSrc: '/assets/lessons/milestone.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Friday is coming up fast and the task list is still packed. Which of these three moves would you prioritize first?', partnerVi: 'Thứ Sáu sát rồi mà danh sách việc vẫn dày quá. Trong 3 hướng này bạn ưu tiên làm cách nào trước?', yourGoalEn: 'Pick one option and explain why it protects quality and timing.', yourGoalVi: 'Chọn 1 hướng làm và giải thích vì sao giúp giữ đúng tiến độ lẫn chất lượng.', frameEn: 'I’d start with … because right now our biggest risk is …' },
      { partnerAudioEn: 'Makes sense—though if we trim scope or mute chats, stakeholders might get nervous unless we update them early. How should we communicate that?', partnerVi: 'Hợp lý đấy, nhưng nếu cắt bớt việc hay tắt chat sợ quản lý/khách hàng lo lắng nếu không báo sớm. Mình trao đổi sao cho khéo?', yourGoalEn: 'Explain how to keep everyone informed without creating extra meetings.', yourGoalVi: 'Nêu cách cập nhật minh bạch mà không tốn thêm thời gian họp.', frameEn: 'Good call—we can send a crisp three-line update saying …' },
      { partnerAudioEn: 'That works for me. So let’s agree on the plan—who owns the first step this morning?', partnerVi: 'Ổn rồi đấy. Chốt lại phương án cuối cùng nhé—sáng nay ai sẽ lo bước đầu tiên?', yourGoalEn: 'Summarize the joint plan and next action cleanly.', yourGoalVi: 'Chốt gọn kế hoạch chung và bước hành động ngay sáng nay.', frameEn: 'So we’re going with … I’ll draft … while you …' },
    ],
    s4Prompts: [
      { tagEn: 'Clear Communication', tagVi: 'Diễn đạt rõ ràng trong công việc', questionEn: 'Why do workplace emails, reports, and updates often end up longer and more confusing than they need to be?', questionVi: 'Vì sao email, báo cáo hay tin nhắn công việc thường dễ bị dài dòng và khó nắm ý chính?', anglesEn: ['Writing before clarifying the core point', 'Fear of sounding too blunt vs. needing clarity', 'One habit that makes writing sharper'] },
      { tagEn: 'Hybrid & Remote Work', tagVi: 'Làm việc linh hoạt', questionEn: 'What works well in remote or hybrid work, and what quietly breaks down if teams aren’t careful?', questionVi: 'Làm việc từ xa hoặc kết hợp có điểm mạnh gì, và điều gì dễ âm thầm xuống cấp nếu nhóm không để ý?', anglesEn: ['Focus time and zero commute', 'Mentoring juniors and spotting unspoken friction', 'Practical rule for hybrid teams'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A teammate argues that spending extra time polishing a report or summary is pointless because nobody reads it closely. How do you respond?', questionVi: 'Một đồng nghiệp cho rằng dành thời gian trau chuốt bản tóm tắt hay báo cáo là phí công vì ít ai đọc kỹ. Bạn sẽ phản hồi sao?', anglesEn: ['Agree that nobody wants bloated 20-page docs', 'Explain how a crisp 1-page summary saves hours of back-and-forth', 'Offer a practical standard'] },
    ],
  },

  meeting: {
    s1Questions: [
      { en: 'In a group discussion or meeting, do you usually speak up early or listen first?', vi: 'Trong một buổi thảo luận nhóm hay cuộc họp, bạn thường phát biểu sớm hay nghe trước rồi mới góp ý?', frameEn: 'I usually listen for a minute first so I can …' },
      { en: 'What makes a meeting feel productive instead of a waste of time?', vi: 'Điều gì khiến một cuộc họp mang lại kết quả thật thay vì chỉ mất thời gian?', frameEn: 'A meeting feels worthwhile when there’s a clear …' },
      { en: 'How do you politely disagree when you see a flaw in someone’s plan?', vi: 'Khi thấy điểm chưa ổn trong kế hoạch của người khác, bạn thường góp ý thế nào cho khéo?', frameEn: 'I usually start by agreeing with …, then ask …' },
    ],
    s2SingleEn: 'Look at the team meeting photo and describe what makes people feel heard and aligned during a real group conversation.',
    s2SingleVi: 'Quan sát buổi thảo luận trong ảnh và chia sẻ điều gì giúp mọi người cảm thấy được lắng nghe và dễ đồng thuận hơn.',
    s2CompareEn: 'Compare hammering out a decision in a live team discussion versus working through the details quietly at your own desk first. Which approach prevents costly mistakes better?',
    s2CompareVi: 'So sánh việc họp nhóm trực tiếp để chốt quyết định với việc mỗi người chuẩn bị kỹ tài liệu tại bàn trước. Cách nào giúp tránh sai sót tốn kém tốt hơn?',
    s2GuideEn: ['Compare speed of alignment vs. depth of individual thinking', 'Point out what gets missed if you only do one of them', 'Recommend a practical sequence for real teams'],
    s2GuideVi: ['So sánh tốc độ thống nhất ý kiến và chiều sâu khi tự suy nghĩ độc lập', 'Chỉ ra rủi ro nếu chỉ làm một trong hai cách', 'Đề xuất trình tự kết hợp hiệu quả trong thực tế'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Two parts of your team disagree on how to roll out a new process next month. Weigh 3 ways to move forward with Minh and pick the smartest path.',
    s3ScenarioVi: 'Hai bộ phận trong nhóm đang có ý kiến khác nhau về cách triển khai quy trình mới vào tháng tới. Cùng Minh cân nhắc 3 hướng xử lý để chốt phương án chung.',
    s3Options: [
      { id: 'a', titleEn: '15-min focused alignment call', titleVi: 'Họp nhanh 15 phút chốt điểm nghẽn', proEn: 'Clears misunderstanding face-to-face', conEn: 'Can drift if there’s no clear agenda', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'b', titleEn: '1-page pros/cons memo first', titleVi: 'Gửi bảng so sánh 1 trang trước', proEn: 'Gives quiet thinkers time to weigh in', conEn: 'Tone can feel cold in writing', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: 'Run a 1-week pilot test', titleVi: 'Chạy thử 1 tuần trên phạm vi nhỏ', proEn: 'Real data settles opinions quickly', conEn: 'Takes a bit of setup up front', sceneSrc: '/assets/lessons/fix.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Both teams have fair concerns, and we need a call by tomorrow. Which of these three options gives us the cleanest path forward?', partnerVi: 'Hai bên đều có lý lẽ riêng mà ngày mai phải chốt rồi. Trong 3 hướng này bạn thấy cách nào gỡ nút thắt gọn nhất?', yourGoalEn: 'Choose one approach and explain how it surfaces real trade-offs.', yourGoalVi: 'Chọn 1 hướng đi và giải thích vì sao giúp nhìn rõ vấn đề hơn.', frameEn: 'I’d lean toward … because it lets us …' },
      { partnerAudioEn: 'Fair point, though I’m worried a few quiet assumptions might still stay unspoken if we move too fast. How would we catch those?', partnerVi: 'Hợp lý đấy, nhưng mình sợ nếu chốt gấp quá thì vài giả định ngầm vẫn bị bỏ sót. Mình kiểm tra thế nào cho chắc?', yourGoalEn: 'Respond constructively and suggest one concrete safeguard.', yourGoalVi: 'Phản hồi khéo và đề xuất 1 bước rà soát thực tế.', frameEn: 'That’s a great point. Before finalizing, we could ask everyone …' },
      { partnerAudioEn: 'That feels solid. Let’s align on the final call and our first step right after this.', partnerVi: 'Nghe thuyết phục rồi. Vậy chốt lại quyết định cuối cùng và bước đầu tiên mình triển khai nhé.', yourGoalEn: 'Wrap up the joint decision cleanly.', yourGoalVi: 'Tóm gọn quyết định chung và bước đầu tiên.', frameEn: 'So we agree on … First, let’s … and review the results …' },
    ],
    s4Prompts: [
      { tagEn: 'Unspoken Assumptions', tagVi: 'Những điểm dễ bị bỏ sót', questionEn: 'Why do smart groups still miss obvious risks when everyone seems to agree quickly?', questionVi: 'Vì sao ngay cả nhóm rất giỏi đôi khi vẫn bỏ sót rủi ro rõ ràng khi mọi người đồng thuận quá nhanh?', anglesEn: ['Social pressure to stay polite', 'Rushing toward a deadline without testing assumptions', 'One question leaders can ask to surface blind spots'] },
      { tagEn: 'Constructive Pushback', tagVi: 'Phản biện mang tính xây dựng', questionEn: 'How can you challenge a colleague’s or manager’s idea honestly without making them feel attacked?', questionVi: 'Làm thế nào để phản biện thẳng thắn ý tưởng của đồng nghiệp hoặc cấp trên mà không khiến họ thấy bị công kích?', anglesEn: ['Separating the idea from the person', 'Asking curious questions instead of blunt statements', 'A real example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A colleague says debating trade-offs just slows teams down and a leader should simply decide. How do you answer in 35 seconds?', questionVi: 'Đồng nghiệp cho rằng bàn bạc đánh đổi chỉ làm chậm tiến độ, cứ để một người quyết luôn cho nhanh. Bạn phản hồi sao?', anglesEn: ['Agree that endless debate stalls execution', 'Show how 10 minutes of honest input saves weeks of rework', 'Land on a clear rule: debate briefly, then commit'] },
    ],
  },

  phone: {
    s1Questions: [
      { en: 'Do you prefer calling someone directly or sending a quick text message?', vi: 'Khi cần trao đổi nhanh, bạn thích gọi điện trực tiếp hay nhắn tin hơn?', frameEn: 'Usually I text first, unless … then I call.' },
      { en: 'What do you say when a phone signal drops or you miss a word on a call?', vi: 'Khi sóng yếu hoặc nghe không rõ trong cuộc gọi, bạn thường nói gì để hỏi lại tự nhiên?', frameEn: 'I usually say, “Sorry, you broke up for a second—could you repeat that?”' },
      { en: 'How do you keep a short work or customer call polite and to the point?', vi: 'Làm sao để một cuộc gọi công việc vừa lịch sự vừa đi thẳng vào trọng tâm?', frameEn: 'I like to start with … and finish by confirming …' },
    ],
    s2SingleEn: 'Look at the phone-call scene and talk about when a quick call beats back-and-forth messaging—and when texting is better.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ: khi nào một cuộc gọi ngắn hiệu quả hơn nhắn tin qua lại, và khi nào nhắn tin lại tiện hơn?',
    s2CompareEn: 'Compare resolving an important issue over a phone/video call versus sitting together in a meeting room. What cues do you gain or lose in each?',
    s2CompareVi: 'So sánh việc xử lý một vấn đề quan trọng qua cuộc gọi với ngồi trao đổi trực tiếp trong phòng họp. Mỗi cách có điểm mạnh và hạn chế gì?',
    s2GuideEn: ['Compare speed and convenience vs. clarity and body language', 'Mention how misunderstandings happen over audio-only calls', 'Explain your own rule for choosing call vs. in-person'],
    s2GuideVi: ['So sánh sự nhanh gọn và khả năng đọc thái độ, biểu cảm', 'Nêu lý do cuộc gọi dễ gây hiểu nhầm nếu không tóm tắt lại', 'Chia sẻ nguyên tắc chọn gọi điện hay gặp trực tiếp của bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'A key client sent a confused message about a delivery date. Decide with Minh the best way to clear it up right now.',
    s3ScenarioVi: 'Một khách hàng quan trọng vừa nhắn tin tỏ ý băn khoăn về lịch bàn giao. Cùng Minh chọn cách liên hệ và giải thích rõ ràng nhất ngay bây giờ.',
    s3Options: [
      { id: 'a', titleEn: '5-min phone call + recap email', titleVi: 'Gọi nhanh 5 phút + gửi email chốt lại', proEn: 'Warm, immediate, leaves a paper trail', conEn: 'Needs to catch them at a good time', sceneSrc: '/assets/lessons/phone.jpg' },
      { id: 'b', titleEn: 'Screen-share video walkthrough', titleVi: 'Gọi video ngắn chia sẻ màn hình', proEn: 'Shows exact timeline visually', conEn: 'Takes scheduling', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'c', titleEn: 'Short structured email reply', titleVi: 'Trả lời email gọn theo gạch đầu dòng', proEn: 'Client can read anytime', conEn: 'Can feel impersonal if they’re upset', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'The client sounds a bit frustrated about the timeline. Which of these three ways should we use to respond?', partnerVi: 'Khách có vẻ hơi lo lắng về lịch bàn giao rồi. Trong 3 cách này mình nên liên hệ kiểu nào?', yourGoalEn: 'Pick one method and explain why it builds calm and clarity.', yourGoalVi: 'Chọn 1 cách liên hệ và giải thích vì sao giúp khách yên tâm nhanh nhất.', frameEn: 'I think … works best here because …' },
      { partnerAudioEn: 'Good call. What if they don’t pick up right away—should we leave a voice note or send a short written update immediately?', partnerVi: 'Hợp lý đấy. Nếu gọi mà khách chưa nghe máy ngay thì mình để lại lời nhắn hay gửi luôn bản tóm tắt ngắn?', yourGoalEn: 'Propose a smooth fallback step.', yourGoalVi: 'Đề xuất bước xử lý dự phòng thật gọn.', frameEn: 'If they don’t answer, let’s immediately send …' },
      { partnerAudioEn: 'Perfect. What are the two key facts we must confirm so there’s zero confusion left?', partnerVi: 'Ok luôn. Hai thông tin quan trọng nhất mình cần chốt rõ để không còn hiểu nhầm nữa là gì?', yourGoalEn: 'Confirm the final communication plan clearly.', yourGoalVi: 'Chốt rõ kế hoạch liên hệ và nội dung xác nhận.', frameEn: 'We’ll confirm the exact date and … right away.' },
    ],
    s4Prompts: [
      { tagEn: 'Phone Anxiety', tagVi: 'Tâm lý ngại gọi điện', questionEn: 'Why do many younger professionals prefer texting even when a two-minute phone call would solve the issue faster?', questionVi: 'Vì sao nhiều người trẻ vẫn thích nhắn tin ngay cả khi một cuộc gọi 2 phút có thể giải quyết xong ngay?', anglesEn: ['Wanting time to phrase answers carefully', 'Having a written record', 'When calling is still the smartest move'] },
      { tagEn: 'Voice & Tone', tagVi: 'Giọng nói & sắc thái', questionEn: 'On a phone call with no facial expressions, what small speaking habits make you sound confident and trustworthy?', questionVi: 'Khi gọi điện không thấy mặt nhau, những thói quen nói nhỏ nào giúp giọng bạn nghe tự tin và đáng tin cậy?', anglesEn: ['Pacing and brief pauses', 'Summarizing agreed points before hanging up', 'Calm tone under pressure'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone claims voice notes are always better than written messages. How would you push back politely?', questionVi: 'Có người cho rằng gửi tin nhắn thoại lúc nào cũng tiện hơn gõ chữ. Bạn phản hồi khéo thế nào?', anglesEn: ['Acknowledge it’s fast for the sender', 'Point out it’s harder for the receiver to skim or search later', 'Suggest when each format fits'] },
    ],
  },

  fix: {
    s1Questions: [
      { en: 'When a device, Wi-Fi, or plan breaks down at the worst moment, what do you do first?', vi: 'Khi thiết bị, mạng hay kế hoạch gặp trục trặc đúng lúc gấp, việc đầu tiên bạn làm là gì?', frameEn: 'First I try to stay calm and check …' },
      { en: 'Tell me about a small everyday problem you managed to fix recently.', vi: 'Kể ngắn về một sự cố nhỏ gần đây bạn đã tự xoay xở xử lý được.', frameEn: 'Recently … stopped working, so I …' },
      { en: 'When do you try fixing something yourself, and when do you call for help?', vi: 'Khi nào bạn tự xử lý, và khi nào bạn nhờ hỗ trợ luôn cho nhanh?', frameEn: 'If it’s simple I try …, but if … I call for help.' },
    ],
    s2SingleEn: 'Look at the troubleshooting scene and talk about how to explain a technical or practical problem clearly so someone can help you fast.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ cách mô tả một sự cố kỹ thuật hoặc trục trặc thật rõ ràng để người khác có thể hỗ trợ bạn nhanh nhất.',
    s2CompareEn: 'Compare fixing an urgent breakdown on the spot versus stepping back to build long-term skills and systems so it doesn’t happen again. How do you balance both?',
    s2CompareVi: 'So sánh giữa việc xử lý nhanh sự cố ngay tại chỗ và đầu tư học hỏi, chỉnh quy trình để lỗi không lặp lại. Theo bạn nên cân bằng hai việc này ra sao?',
    s2GuideEn: ['Contrast immediate damage control vs. root-cause prevention', 'Explain the risk of only doing quick patches', 'Share a practical example from work or daily life'],
    s2GuideVi: ['Đối chiếu giữa chữa cháy trước mắt và xử lý tận gốc', 'Nêu rủi ro nếu chỉ vá lỗi tạm thời hết lần này tới lần khác', 'Chia sẻ 1 ví dụ thực tế từ công việc hoặc đời sống'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'An hour before an important demo, a key file won’t load and the audio setup is glitching. Decide with Minh on the smartest recovery plan.',
    s3ScenarioVi: 'Chỉ còn 1 tiếng nữa là tới buổi trình bày quan trọng nhưng file chính bị lỗi và âm thanh chập chờn. Cùng Minh chọn phương án ứng phó an toàn nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Switch to clean backup slides', titleVi: 'Chuyển sang bản dự phòng đơn giản', proEn: 'Guaranteed to run smoothly on time', conEn: 'Skips live interactive demo', sceneSrc: '/assets/lessons/live.jpg' },
      { id: 'b', titleEn: 'Call IT for a 20-min fix', titleVi: 'Nhờ kỹ thuật xử lý gấp trong 20 phút', proEn: 'Keeps full demo if fixed fast', conEn: 'Risky if the bug runs deeper', sceneSrc: '/assets/lessons/fix.jpg' },
      { id: 'c', titleEn: 'Push start time by 15 mins', titleVi: 'Xin lùi giờ bắt đầu 15 phút', proEn: 'Buys breathing room to test audio', conEn: 'Inconvenient for busy guests', sceneSrc: '/assets/lessons/phone.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We’ve got sixty minutes and the main file is still acting up. Which recovery option do you trust most?', partnerVi: 'Còn đúng một tiếng nữa mà file vẫn lỗi. Trong 3 phương án ứng phó này bạn tin tưởng cách nào nhất?', yourGoalEn: 'Pick the safest move and explain your reasoning calmly.', yourGoalVi: 'Chọn phương án an toàn nhất và giải thích bình tĩnh, rõ ràng.', frameEn: 'Under time pressure, I’d go with … because …' },
      { partnerAudioEn: 'Smart—though the client really wanted to see the live walkthrough. Could we give IT fifteen minutes while we prep the backup in parallel?', partnerVi: 'Hợp lý đấy, nhưng khách rất mong xem phần chạy thử trực tiếp. Hay mình cho kỹ thuật 15 phút xử lý song song với việc chuẩn bị bản dự phòng?', yourGoalEn: 'Evaluate the parallel plan and set a firm cutoff time.', yourGoalVi: 'Đánh giá phương án song song và chốt mốc giờ dừng rõ ràng.', frameEn: 'Yes, let’s set a hard cutoff at …—if it’s not stable by then, we switch.' },
      { partnerAudioEn: 'Agreed. Who’s updating the host and who’s testing the mic?', partnerVi: 'Chốt nhé! Ai báo trước cho người điều phối và ai kiểm tra lại mic đây?', yourGoalEn: 'Confirm roles and wrap up decisively.', yourGoalVi: 'Phân việc gọn và chốt dứt khoát.', frameEn: 'I’ll test … while you … so we’re ready five minutes early.' },
    ],
    s4Prompts: [
      { tagEn: 'Staying Calm Under Pressure', tagVi: 'Bình tĩnh khi có sự cố', questionEn: 'What separates someone who handles unexpected setbacks well from someone who panics?', questionVi: 'Điều gì tạo nên khác biệt giữa người xử lý sự cố rất vững vàng và người dễ hoảng khi có trục trặc?', anglesEn: ['Separating what you can control right now', 'Clear communication over blaming', 'Having a simple fallback ready'] },
      { tagEn: 'Learning from Mistakes', tagVi: 'Rút kinh nghiệm từ lỗi sai', questionEn: 'Why do teams sometimes hide small mistakes until they turn into major crises?', questionVi: 'Vì sao ở nhiều nơi, lỗi nhỏ hay bị giấu đi cho tới khi trở thành sự cố lớn?', anglesEn: ['Blame culture vs. psychological safety', 'Early transparency saves cost', 'How leaders set the tone'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says preparing backup plans wastes time because things rarely go wrong. How do you respond?', questionVi: 'Có người nói chuẩn bị phương án dự phòng là tốn công vì hiếm khi xảy ra lỗi. Bạn sẽ phản hồi sao?', anglesEn: ['Acknowledge you shouldn’t over-prepare for every tiny thing', 'Focus backups on high-stakes moments only', 'Share a brief example where a 5-minute backup saved the day'] },
    ],
  },

  home: {
    s1Questions: [
      { en: 'What is your favorite corner of your home or room, and why?', vi: 'Góc nào trong nhà hoặc phòng mà bạn thích nhất? Vì sao?', frameEn: 'My favorite spot is … because it’s …' },
      { en: 'What matters more to you in a place to live: quiet surroundings or being close to everything?', vi: 'Khi chọn chỗ ở, bạn ưu tiên sự yên tĩnh hay gần trung tâm tiện đi lại hơn?', frameEn: 'For me, … matters more because …' },
      { en: 'If you could change one small thing about your current living space, what would it be?', vi: 'Nếu được sửa hoặc thêm một chi tiết nhỏ cho không gian sống hiện tại, bạn sẽ chọn gì?', frameEn: 'I’d love to add / change … so that …' },
    ],
    s2SingleEn: 'Look at the home scene and describe what makes a living space feel genuinely comfortable and practical for daily life.',
    s2SingleVi: 'Quan sát không gian sống trong ảnh và chia sẻ điều gì khiến một ngôi nhà hay căn phòng thật sự dễ chịu và tiện nghi hằng ngày.',
    s2CompareEn: 'Compare a peaceful home environment versus the energy of city streets and transit right outside. How does location shape your daily routine and mood?',
    s2CompareVi: 'So sánh không gian yên bình tại nhà với nhịp sống năng động ngoài đường phố. Vị trí nơi ở ảnh hưởng thế nào tới nhịp sinh hoạt và tâm trạng của bạn?',
    s2GuideEn: ['Compare calm personal space vs. easy access to city life', 'Weigh commute time, noise, and rent/budget', 'Share what kind of neighborhood suits you best right now'],
    s2GuideVi: ['So sánh sự yên tĩnh riêng tư với tiện ích gần trung tâm', 'Cân nhắc thời gian đi lại, độ ồn và chi phí', 'Chia sẻ kiểu khu vực sống hợp với bạn nhất lúc này'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh are helping a friend pick a new apartment for the next year. Compare the 3 options and recommend the best fit.',
    s3ScenarioVi: 'Bạn và Linh đang góp ý giúp một người bạn chọn căn hộ thuê cho năm tới. Cùng cân nhắc 3 lựa chọn dưới đây nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Compact central studio', titleVi: 'Phòng nhỏ ngay trung tâm', proEn: '10-min commute, cafés everywhere', conEn: 'Small space, street noise', sceneSrc: '/assets/lessons/directions.jpg' },
      { id: 'b', titleEn: 'Bright quiet apartment farther out', titleVi: 'Căn hộ thoáng yên tĩnh xa hơn chút', proEn: 'More space, great natural light', conEn: '35-min commute each way', sceneSrc: '/assets/lessons/home.jpg' },
      { id: 'c', titleEn: 'Shared 2-bedroom with a friend', titleVi: 'Ở ghép căn 2 phòng ngủ với bạn thân', proEn: 'Splits rent & bills nicely', conEn: 'Less privacy on busy weeks', sceneSrc: '/assets/lessons/family.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Our friend works hybrid—three days in the office, two at home. Which apartment option would you recommend first?', partnerVi: 'Bạn mình làm việc kết hợp: 3 ngày lên văn phòng, 2 ngày ở nhà. Bạn sẽ khuyên chọn căn nào nhất?', yourGoalEn: 'Recommend one place based on work-from-home needs.', yourGoalVi: 'Gợi ý 1 căn hộ phù hợp nhất với lịch làm việc kết hợp.', frameEn: 'Since they work from home twice a week, I’d suggest …' },
      { partnerAudioEn: 'Good point, though spending an hour in traffic three days a week can get exhausting too. What’s the main trade-off you’d warn them about?', partnerVi: 'Cũng đúng, nhưng đi làm mất hơn tiếng cả đi lẫn về 3 ngày/tuần cũng hơi mệt. Bạn sẽ lưu ý họ điểm đánh đổi nào?', yourGoalEn: 'Weigh commute fatigue vs. home comfort honestly.', yourGoalVi: 'Phân tích thẳng điểm đánh đổi giữa quãng đường đi lại và độ thoải mái ở nhà.', frameEn: 'True—the trade-off is … so they should check …' },
      { partnerAudioEn: 'Makes total sense. Let’s send them one clear recommendation before they sign tomorrow.', partnerVi: 'Hợp lý rồi. Vậy mình chốt 1 lời khuyên rõ ràng để nhắn cho bạn trước khi ký hợp đồng ngày mai nhé.', yourGoalEn: 'Give a crisp final recommendation with one viewing tip.', yourGoalVi: 'Chốt lời khuyên cuối cùng kèm 1 lưu ý nhỏ khi đi xem phòng.', frameEn: 'Let’s recommend … and remind them to check …' },
    ],
    s4Prompts: [
      { tagEn: 'Living Space & Focus', tagVi: 'Không gian sống & tinh thần', questionEn: 'How much does the space you live in affect your mood, sleep, and daily productivity?', questionVi: 'Không gian sống ảnh hưởng nhiều tới mức nào đến tâm trạng, giấc ngủ và hiệu suất mỗi ngày của bạn?', anglesEn: ['Light, clutter, and quiet', 'Separating rest area from work desk', 'Small low-cost changes that help'] },
      { tagEn: 'Rent vs. Own', tagVi: 'Thuê nhà & mua nhà', questionEn: 'In big cities today, is renting for flexibility smarter than stretching your budget to buy early?', questionVi: 'Ở các thành phố lớn hiện nay, thuê nhà để giữ sự linh hoạt có hợp lý hơn việc cố mua nhà sớm không?', anglesEn: ['Mobility and lower financial stress', 'Long-term stability and rising prices', 'What depends on life stage'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says minimalism is overrated and a home should be filled with memories and things you love. How do you respond?', questionVi: 'Có người nói lối sống tối giản bị thổi phồng, nhà ở cứ có nhiều đồ kỷ niệm mới ấm cúng. Bạn đáp lại sao?', anglesEn: ['Agree that sterile empty rooms feel cold', 'Distinguish meaningful keepsakes from daily clutter', 'Find the cozy balance'] },
    ],
  },

  family: {
    s1Questions: [
      { en: 'How do you usually spend time with family or close friends on weekends?', vi: 'Cuối tuần bạn thường dành thời gian bên gia đình hoặc bạn thân bằng hoạt động gì?', frameEn: 'On weekends we usually … together.' },
      { en: 'Who is someone in your life you always call when you have good news?', vi: 'Khi có tin vui, người đầu tiên bạn thường muốn gọi điện chia sẻ là ai?', frameEn: 'Whenever I have good news, I call … because …' },
      { en: 'What is one small tradition or meal your family enjoys together?', vi: 'Gia đình bạn có thói quen nhỏ hay bữa ăn chung nào rất đáng nhớ không?', frameEn: 'In my family, we always …' },
    ],
    s2SingleEn: 'Look at the family and friends photo and talk about what keeps close relationships strong even when everyone gets busy.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ điều gì giúp tình cảm gia đình và bạn bè luôn gắn kết ngay cả khi ai cũng bận rộn.',
    s2CompareEn: 'Compare spending meaningful time with family and friends versus dedicating extra hours to work at your desk. How do you protect personal relationships during busy seasons?',
    s2CompareVi: 'So sánh việc dành thời gian trọn vẹn cho gia đình, bạn bè với việc dồn thêm giờ cho công việc. Bạn giữ cân bằng các mối quan hệ thân thiết ra sao vào những giai đoạn bận rộn?',
    s2GuideEn: ['Contrast connection and support vs. career focus', 'Describe what happens when one side crowds out the other', 'Share one practical habit that keeps you connected'],
    s2GuideVi: ['Đối chiếu giữa sự gắn kết tình cảm và nhịp độ công việc', 'Nêu hệ quả khi một bên lấn át hoàn toàn bên kia', 'Chia sẻ 1 thói quen nhỏ giúp bạn luôn giữ kết nối với người thân'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'It’s a close friend’s birthday this Sunday and everyone has different schedules. Compare 3 simple ways to celebrate with Linh and choose one.',
    s3ScenarioVi: 'Chủ nhật này là sinh nhật một người bạn thân nhưng lịch mọi người khá lệch nhau. Cùng Linh cân nhắc 3 cách tổ chức gọn ấm áp nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Cozy dinner at home', titleVi: 'Bữa tối ấm cúng tại nhà', proEn: 'Personal, relaxed, easy to chat', conEn: 'Needs cooking & tidying up', sceneSrc: '/assets/lessons/family.jpg' },
      { id: 'b', titleEn: 'Sunday morning brunch', titleVi: 'Ăn sáng muộn & cà phê Chủ nhật', proEn: 'Fits busy evening schedules', conEn: 'Early for night owls', sceneSrc: '/assets/lessons/food.jpg' },
      { id: 'c', titleEn: 'Afternoon park picnic', titleVi: 'Picnic nhẹ buổi chiều ngoài trời', proEn: 'Casual, people can drop in anytime', conEn: 'Depends on the weather', sceneSrc: '/assets/lessons/weather.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Sunday is coming up and half the group is busy in the evening. Which celebration idea fits everyone best?', partnerVi: 'Chủ nhật tới rồi mà nửa nhóm lại bận buổi tối. Trong 3 gợi ý này bạn thấy cách nào hợp với mọi người nhất?', yourGoalEn: 'Suggest one option and explain why it fits the group.', yourGoalVi: 'Chọn 1 phương án và nêu lý do phù hợp với cả nhóm.', frameEn: 'I’d pick … because everyone can …' },
      { partnerAudioEn: 'Nice idea—what if it rains or someone runs late? Should we have a simple backup ready?', partnerVi: 'Ý hay đấy—nhỡ trời mưa hoặc có bạn tới trễ thì mình có phương án dự phòng gọn nào không?', yourGoalEn: 'Offer a relaxed, practical backup plan.', yourGoalVi: 'Đề xuất phương án dự phòng thật nhẹ nhàng.', frameEn: 'If that happens, we can easily move to …' },
      { partnerAudioEn: 'Sounds warm and stress-free. I’ll message the group—anything else we should bring?', partnerVi: 'Nghe ấm cúng mà không bị áp lực. Mình nhắn vào nhóm nhé—mình cần chuẩn bị thêm gì không?', yourGoalEn: 'Wrap up the final plan warmly.', yourGoalVi: 'Chốt gọn kế hoạch và 1 món đồ cần chuẩn bị.', frameEn: 'Let’s lock in … and I’ll pick up a cake on the way.' },
    ],
    s4Prompts: [
      { tagEn: 'Staying Close as Adults', tagVi: 'Giữ kết nối khi trưởng thành', questionEn: 'Why does keeping friendships alive take more intentional effort once people start working full-time?', questionVi: 'Vì sao khi đi làm rồi, việc giữ liên lạc với bạn bè thân lại cần chủ động nhiều hơn trước?', anglesEn: ['Different schedules and energy levels', 'Quality of catch-ups over frequency', 'One simple habit that works'] },
      { tagEn: 'Generational Gaps', tagVi: 'Khác biệt thế hệ', questionEn: 'What helps different generations in a family understand each other better when they disagree on life choices?', questionVi: 'Điều gì giúp các thế hệ trong gia đình hiểu nhau hơn khi khác quan điểm về công việc hay lối sống?', anglesEn: ['Listening for the care behind the advice', 'Sharing clear reasons calmly', 'Respecting boundaries'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says staying in touch through social media updates is just as good as calling or meeting. How do you respond?', questionVi: 'Có người cho rằng theo dõi nhau qua mạng xã hội cũng đủ thân rồi, không cần gọi điện hay gặp mặt nhiều. Bạn trả lời sao?', anglesEn: ['Agree social media helps keep light contact', 'Explain why real two-way conversation builds genuine trust', 'Suggest a simple 10-minute call habit'] },
    ],
  },

  skills: {
    s1Questions: [
      { en: 'What new skill have you been practicing lately—at work, school, or in daily life?', vi: 'Gần đây bạn đang rèn thêm kỹ năng mới nào trong công việc, học tập hay đời sống?', frameEn: 'Lately I’ve been working on … because …' },
      { en: 'How do you usually learn best: watching examples, reading, or jumping straight into practice?', vi: 'Bạn thường tiếp thu nhanh nhất theo cách nào: xem ví dụ, đọc tài liệu hay thực hành luôn?', frameEn: 'I learn fastest when I … instead of just …' },
      { en: 'What helps you stay motivated when learning something challenging?', vi: 'Điều gì giúp bạn giữ động lực khi học một thứ hơi khó hoặc dễ nản?', frameEn: 'What keeps me going is …' },
    ],
    s2SingleEn: 'Look at the study and skill-building scene and talk about one practical habit that helps you actually apply what you learn.',
    s2SingleVi: 'Quan sát khung cảnh học tập trong ảnh và chia sẻ một thói quen thực tế giúp bạn dùng được ngay kiến thức vừa học thay vì chỉ ghi chép.',
    s2CompareEn: 'Compare spending your free hours building new career or study skills versus unwinding with a creative hobby. How do you keep self-improvement sustainable without burning out?',
    s2CompareVi: 'So sánh hai cách dùng thời gian cá nhân trong ảnh: học nâng cao kỹ năng mới và thư giãn với sở thích cá nhân. Bạn cân bằng hai việc này thế nào để tiến bộ bền vững mà không bị kiệt sức?',
    s2GuideEn: ['Compare focused learning energy vs. mental recovery', 'Explain why rest often improves retention and performance', 'Share your realistic weekly rhythm'],
    s2GuideVi: ['So sánh năng lượng tập trung khi học và khoảng nghỉ để tái tạo sức', 'Giải thích vì sao nghỉ ngơi hợp lý lại giúp tiếp thu tốt hơn', 'Chia sẻ nhịp phân bổ thực tế trong tuần của bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'You and Minh want to level up a core professional skill over the next three months while working full-time. Compare 3 realistic learning formats and pick one.',
    s3ScenarioVi: 'Bạn và Minh muốn nâng cấp một kỹ năng chuyên môn trong 3 tháng tới song song với lịch làm việc. Cùng cân nhắc 3 cách học thực tế dưới đây để chọn 1 hướng.',
    s3Options: [
      { id: 'a', titleEn: 'Small weekly peer practice', titleVi: 'Luyện cùng nhóm nhỏ mỗi tuần', proEn: 'Real feedback and accountability', conEn: 'Needs fixed weekly time', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'b', titleEn: 'Learn on a real work project', titleVi: 'Áp dụng thẳng vào dự án thực tế', proEn: 'Immediate practical results', conEn: 'Less structured fundamentals', sceneSrc: '/assets/lessons/skills.jpg' },
      { id: 'c', titleEn: 'Short weekend intensive', titleVi: 'Khóa chuyên sâu ngắn cuối tuần', proEn: 'Clear roadmap and mentor', conEn: 'Easy to forget without daily use', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We’ve got three months and busy weekdays. Which of these three learning setups feels most realistic to stick with?', partnerVi: 'Mình có 3 tháng mà ngày thường khá bận. Trong 3 cách học này bạn thấy kiểu nào thực tế và dễ theo đến cùng nhất?', yourGoalEn: 'Choose one format and explain why it turns knowledge into real skill.', yourGoalVi: 'Chọn 1 cách học và giải thích vì sao giúp biến kiến thức thành kỹ năng thật.', frameEn: 'I’d go with … because practicing regularly beats …' },
      { partnerAudioEn: 'Good point—though without feedback from someone experienced, it’s easy to repeat the same blind spots. How should we fix that?', partnerVi: 'Chuẩn đấy, nhưng nếu tự làm mà không có người góp ý thì dễ lặp lại lỗi cũ. Mình khắc phục chỗ đó thế nào?', yourGoalEn: 'Suggest a practical feedback loop.', yourGoalVi: 'Đề xuất một cách nhận góp ý ngắn gọn, thực tế.', frameEn: 'To catch blind spots, we could share one short review every …' },
      { partnerAudioEn: 'Deal. Let’s commit to one clear milestone for the first month—what should it be?', partnerVi: 'Chốt nhé! Vậy cột mốc cụ thể sau tháng đầu tiên mình đặt ra là gì?', yourGoalEn: 'Define one concrete, measurable 30-day goal.', yourGoalVi: 'Chốt 1 mục tiêu cụ thể, đo được sau 30 ngày.', frameEn: 'By the end of month one, let’s aim to …' },
    ],
    s4Prompts: [
      { tagEn: 'Theory vs. Practice', tagVi: 'Lý thuyết & thực hành', questionEn: 'Why do people often understand a concept in theory—or in a textbook—yet freeze when using it in real life?', questionVi: 'Vì sao nhiều người hiểu rất rõ lý thuyết trên sách vở nhưng khi vào tình huống thật lại bị khựng?', anglesEn: ['Passive recognition vs. active recall under time pressure', 'Fear of making small mistakes aloud', 'One practical way to bridge the gap'] },
      { tagEn: 'Evaluating Information', tagVi: 'Đánh giá thông tin & nguồn tin', questionEn: 'With AI tools and endless online articles, what habits help you separate trustworthy evidence from polished guesswork?', questionVi: 'Khi công cụ AI và bài viết mạng tràn ngập, thói quen nào giúp bạn phân biệt dữ liệu đáng tin với thông tin chỉ nghe có vẻ hợp lý?', anglesEn: ['Checking primary sources and sample size', 'Noticing bias or missing counter-evidence', 'A real situation from work or study'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone argues that AI tools will soon make learning strong communication or language skills unnecessary. How do you respond?', questionVi: 'Có người cho rằng công cụ dịch và AI rồi sẽ khiến việc tự học ngôn ngữ và kỹ năng diễn đạt không còn cần thiết nữa. Bạn phản hồi sao?', anglesEn: ['Acknowledge AI is a helpful drafting aid', 'Explain why live human trust, tone, and instant nuance can’t be outsourced', 'Give a crisp closing point'] },
    ],
  },

  hobbies: {
    s1Questions: [
      { en: 'What do you like doing to unwind after a tiring week?', vi: 'Sau một tuần làm việc hoặc học tập mệt mỏi, bạn thích làm gì để nạp lại năng lượng?', frameEn: 'To recharge, I usually … because it helps me …' },
      { en: 'Have you picked up any fun hobby or interest over the past year?', vi: 'Trong năm qua bạn có thử thêm sở thích hay hoạt động giải trí mới nào không?', frameEn: 'Recently I got into … and I love how …' },
      { en: 'Do you prefer active hobbies outdoors or relaxing indoor ones?', vi: 'Bạn thích các hoạt động vận động ngoài trời hay thư giãn nhẹ nhàng trong nhà hơn?', frameEn: 'I usually lean toward … especially when …' },
    ],
    s2SingleEn: 'Look at the leisure photo and talk about why making time for a hobby matters even during busy months.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ vì sao việc dành thời gian cho sở thích cá nhân vẫn rất cần thiết ngay cả vào những tháng bận rộn.',
    s2CompareEn: 'Compare relaxing with a personal hobby versus keeping a tightly structured daily schedule. How do you protect free time without falling behind on responsibilities?',
    s2CompareVi: 'So sánh khoảng thời gian thư giãn với sở thích cá nhân và nhịp lịch trình bận rộn hằng ngày. Bạn giữ thời gian riêng cho bản thân thế nào để không bị chậm việc?',
    s2GuideEn: ['Compare mental recharge vs. daily productivity', 'Explain how hobbies reduce burnout', 'Share one weekend habit you look forward to'],
    s2GuideVi: ['So sánh cảm giác thư giãn và nhịp làm việc hiệu quả', 'Giải thích vì sao sở thích giúp tránh quá tải', 'Chia sẻ 1 hoạt động cuối tuần bạn luôn mong chờ'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh both have a free Saturday afternoon and want to get away from screens. Compare 3 relaxed ideas and pick one.',
    s3ScenarioVi: 'Chiều thứ Bảy này cả bạn và Linh đều rảnh và muốn tạm rời xa màn hình. Cùng chọn 1 trong 3 hoạt động nhẹ nhàng dưới đây nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Walk & coffee in the park', titleVi: 'Đi dạo công viên & uống cà phê', proEn: 'Fresh air, zero prep, budget-friendly', conEn: 'Tough if it’s too hot or rainy', sceneSrc: '/assets/lessons/weather.jpg' },
      { id: 'b', titleEn: 'Hands-on craft or cooking class', titleVi: 'Tham gia workshop làm đồ thủ công / nấu ăn', proEn: 'Learn something fun and tangible', conEn: 'Needs booking ahead', sceneSrc: '/assets/lessons/hobbies.jpg' },
      { id: 'c', titleEn: 'Local museum or film screening', titleVi: 'Xem triển lãm hoặc phim cuối tuần', proEn: 'Great conversation starter, indoors', conEn: 'Less time to chat during the show', sceneSrc: '/assets/lessons/past.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'I really need a screen-free Saturday afternoon. Which of these three sounds most refreshing to you?', partnerVi: 'Chiều thứ Bảy này mình muốn tạm rời màn hình hẳn một buổi. Trong 3 gợi ý này bạn thấy cái nào thư giãn nhất?', yourGoalEn: 'Pick your favorite idea and explain why.', yourGoalVi: 'Chọn hoạt động bạn thích nhất và nêu lý do.', frameEn: 'I’d love to try … because …' },
      { partnerAudioEn: 'Sounds fun—though the forecast says there’s a chance of rain around three. Should we pick an indoor backup just in case?', partnerVi: 'Nghe hay đấy, nhưng dự báo thời tiết báo tầm 3 giờ có thể mưa. Mình chọn sẵn phương án trong nhà phòng hờ nhé?', yourGoalEn: 'Agree on a smooth weather backup.', yourGoalVi: 'Chốt thêm phương án trong nhà nếu trời mưa.', frameEn: 'Smart thinking—if it rains, let’s head to … instead.' },
      { partnerAudioEn: 'Awesome! What time works best for you to meet up?', partnerVi: 'Quá ổn! Mấy giờ gặp nhau thì đẹp nhất nhỉ?', yourGoalEn: 'Confirm the plan and meeting time.', yourGoalVi: 'Chốt hoạt động và giờ hẹn.', frameEn: 'Let’s meet at … and keep the afternoon easy.' },
    ],
    s4Prompts: [
      { tagEn: 'Screen-Free Rest', tagVi: 'Nghỉ ngơi thật sự', questionEn: 'Why does scrolling on a phone often leave people feeling more tired than actually resting?', questionVi: 'Vì sao lướt điện thoại lúc rảnh thường lại khiến nhiều người thấy mệt hơn thay vì được nghỉ ngơi thật sự?', anglesEn: ['Constant noise and comparison', 'Active rest (walks, music, crafts) vs. passive scrolling', 'Your own reset habit'] },
      { tagEn: 'Turning Hobbies into Work', tagVi: 'Biến sở thích thành công việc', questionEn: 'Does turning a hobby into a side business make life more fulfilling, or does it take the joy out of it?', questionVi: 'Biến sở thích thành công việc kiếm thêm tiền có làm cuộc sống thú vị hơn không, hay dễ làm mất niềm vui ban đầu?', anglesEn: ['Doing what you enjoy vs. dealing with deadlines and clients', 'Keeping at least one hobby purely for fun', 'A real example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says every free hour should go toward self-improvement rather than “unproductive” hobbies. How do you respond?', questionVi: 'Có người nói mọi giờ rảnh nên dùng để học hỏi phát triển bản thân thay vì chơi mấy sở thích không sinh lợi. Bạn trả lời sao?', anglesEn: ['Agree that learning is valuable', 'Explain how genuine play prevents burnout and sparks fresh ideas', 'Conclude warmly'] },
    ],
  },

  live: {
    s1Questions: [
      { en: 'How do you usually feel right before speaking in front of a group or presenting an idea?', vi: 'Trước khi phát biểu trước nhóm hoặc trình bày một ý tưởng, bạn thường cảm thấy thế nào?', frameEn: 'Right before starting I feel …, so I usually …' },
      { en: 'What makes a speaker or presenter interesting to listen to?', vi: 'Điều gì khiến bạn muốn lắng nghe một người trình bày từ đầu đến cuối?', frameEn: 'I love speakers who … instead of just reading slides.' },
      { en: 'Tell me one quick tip you use to keep an explanation clear and simple.', vi: 'Bạn có mẹo nhỏ nào giúp giải thích một vấn đề phức tạp trở nên dễ hiểu hơn không?', frameEn: 'I try to give one concrete example first …' },
    ],
    s2SingleEn: 'Look at the presentation scene and talk about how to hook an audience in the first 30 seconds without sounding stiff.',
    s2SingleVi: 'Quan sát khung cảnh thuyết trình trong ảnh và chia sẻ cách mở đầu 30 giây đầu tiên sao cho tự nhiên, thu hút mà không bị cứng.',
    s2CompareEn: 'Compare presenting live to an audience in a room versus pitching your idea over a remote call. How do you adapt your pacing, visuals, and tone?',
    s2CompareVi: 'So sánh việc trình bày trực tiếp trước khán giả trong phòng với thuyết trình qua cuộc gọi trực tuyến. Bạn điều chỉnh tốc độ nói, hình ảnh và cách tương tác ra sao?',
    s2GuideEn: ['Compare reading room energy vs. keeping remote listeners engaged', 'Mention one common mistake speakers make in each format', 'Share how you handle tough Q&A smoothly'],
    s2GuideVi: ['So sánh việc đọc phản ứng trực tiếp trong phòng và giữ sự tập trung qua màn hình', 'Nêu 1 lỗi hay gặp ở mỗi hình thức', 'Chia sẻ cách bạn xử lý phần hỏi–đáp tự tin'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'You and Minh have 10 minutes next week to pitch a new idea to leadership. Compare 3 opening styles and choose the strongest one.',
    s3ScenarioVi: 'Tuần sau bạn và Minh có 10 phút trình bày đề xuất mới trước ban quản lý. Cùng chọn 1 trong 3 cách mở đầu thuyết phục nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Real customer story first', titleVi: 'Mở bằng câu chuyện thật của người dùng', proEn: 'Memorable, builds instant empathy', conEn: 'Needs tight pacing so it doesn’t run long', sceneSrc: '/assets/lessons/live.jpg' },
      { id: 'b', titleEn: 'Lead with 3 key numbers', titleVi: 'Đi thẳng vào 3 con số cốt lõi', proEn: 'Sharp, respects executive time', conEn: 'Can feel dry without context', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: '2-minute live walkthrough', titleVi: 'Demo trực tiếp 2 phút rồi giải thích', proEn: 'Shows real value immediately', conEn: 'Needs solid tech check beforehand', sceneSrc: '/assets/lessons/meeting.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We only have ten minutes before Q&A starts. Which opening grabs attention fastest without wasting time?', partnerVi: 'Mình chỉ có 10 phút trước phần hỏi–đáp thôi. Cách mở đầu nào hút sự chú ý nhanh nhất mà không dài dòng?', yourGoalEn: 'Pick one opening style and explain why it fits senior listeners.', yourGoalVi: 'Chọn 1 cách mở đầu và giải thích vì sao hiệu quả với người nghe bận rộn.', frameEn: 'I’d open with … because in the first minute they want to know …' },
      { partnerAudioEn: 'I like that—though what if someone interrupts with a tough budget question halfway through? How should we handle it?', partnerVi: 'Ý hay đấy—nhưng nhỡ đang nói giữa chừng có người hỏi thẳng về ngân sách thì mình xử lý sao cho mượt?', yourGoalEn: 'Suggest a calm, poised way to handle mid-talk interruptions.', yourGoalVi: 'Đề xuất cách đáp khéo khi bị ngắt lời hỏi khó.', frameEn: 'If they ask early, we can give a one-line headline and say …' },
      { partnerAudioEn: 'Smooth! Let’s lock in our structure and do one quick dry run tomorrow.', partnerVi: 'Mượt rồi đấy! Vậy chốt bố cục cuối cùng và ngày mai chạy thử 1 lượt nhé.', yourGoalEn: 'Confirm the presentation flow and split the roles.', yourGoalVi: 'Chốt bố cục bài nói và phân vai hai người.', frameEn: 'Great—I’ll cover the opening and …, then hand over to you for …' },
    ],
    s4Prompts: [
      { tagEn: 'Story vs. Data', tagVi: 'Câu chuyện & dữ liệu', questionEn: 'When persuading a skeptical audience, what carries more weight: hard data or a vivid real-world story?', questionVi: 'Khi thuyết phục người nghe còn đang hoài nghi, dữ liệu cứng hay câu chuyện thực tế có sức nặng hơn?', anglesEn: ['Data builds credibility, stories make it stick', 'Combining both in one short arc', 'A memorable presentation you saw'] },
      { tagEn: 'Handling Tough Questions', tagVi: 'Xử lý câu hỏi khó', questionEn: 'When a speaker doesn’t know the exact answer to a live question, what is the smartest way to respond?', questionVi: 'Khi đang trình bày mà gặp câu hỏi chưa có ngay số liệu chính xác, cách trả lời khôn ngoan nhất là gì?', anglesEn: ['Why bluffing ruins trust immediately', 'Owning the gap and promising a clear follow-up', 'Buying a calm 2-second pause'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A colleague says great work speaks for itself and presentation skills are just polish. How do you respond?', questionVi: 'Đồng nghiệp cho rằng làm việc tốt tự khắc sẽ được công nhận, kỹ năng trình bày chỉ là bề nổi. Bạn đáp lại sao?', anglesEn: ['Agree that substance must come first', 'Explain how unclear framing buries good work', 'Give a concise real-world takeaway'] },
    ],
  },

  weather: {
    s1Questions: [
      { en: 'What kind of weather puts you in the best mood for getting out?', vi: 'Kiểu thời tiết nào khiến bạn thấy dễ chịu và muốn ra ngoài nhất?', frameEn: 'I love it when the weather is … because …' },
      { en: 'How do you usually adjust your weekend plans when it suddenly rains?', vi: 'Khi cuối tuần bất ngờ đổ mưa, bạn thường đổi sang kế hoạch gì?', frameEn: 'If it starts raining, I usually … instead.' },
      { en: 'Which season of the year do you enjoy most where you live?', vi: 'Ở nơi bạn sống, mùa nào trong năm bạn thích nhất?', frameEn: 'My favorite time of year is … because …' },
    ],
    s2SingleEn: 'Look at the outdoor weather photo and talk about how weather shapes daily routines, outfits, and weekend plans where you live.',
    s2SingleVi: 'Quan sát khung cảnh thời tiết trong ảnh và chia sẻ thời tiết ở nơi bạn sống ảnh hưởng thế nào đến lịch sinh hoạt và kế hoạch cuối tuần.',
    s2CompareEn: 'Compare making outdoor plans in changing weather versus relaxing indoors at home. Which setting do you enjoy more, and how do you prepare for sudden shifts?',
    s2CompareVi: 'So sánh hoạt động ngoài trời khi thời tiết thay đổi với thư giãn trong nhà. Bạn thích không gian nào hơn và thường chuẩn bị phương án dự phòng ra sao?',
    s2GuideEn: ['Compare outdoor energy vs. indoor comfort', 'Mention practical effects of heat or heavy rain', 'Share your go-to rainy-day plan'],
    s2GuideVi: ['So sánh sự thoáng đãng ngoài trời và sự thoải mái trong nhà', 'Nêu ảnh hưởng thực tế của nắng nóng hay mưa lớn', 'Chia sẻ kế hoạch yêu thích của bạn vào ngày mưa'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh planned an outdoor picnic tomorrow, but heavy rain is now in the forecast. Compare 3 backup plans and decide.',
    s3ScenarioVi: 'Bạn và Linh hẹn đi chơi ngoài trời ngày mai nhưng dự báo lại có mưa lớn. Cùng chọn 1 trong 3 phương án đổi lịch cho hợp lý nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Move to a cozy café', titleVi: 'Đổi sang ngồi quán cà phê ấm cúng', proEn: 'Zero stress, easy to reach', conEn: 'Less active than outdoors', sceneSrc: '/assets/lessons/food.jpg' },
      { id: 'b', titleEn: 'Cook together at home', titleVi: 'Tụ tập nấu ăn nhẹ tại nhà', proEn: 'Comfortable and budget-friendly', conEn: 'Needs quick grocery stop', sceneSrc: '/assets/lessons/home.jpg' },
      { id: 'c', titleEn: 'Reschedule to next Sunday', titleVi: 'Dời sang Chủ nhật tuần sau', proEn: 'Keeps the outdoor picnic intact', conEn: 'Some friends might be busy then', sceneSrc: '/assets/lessons/weather.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Looks like heavy rain all afternoon tomorrow. Which backup plan do you prefer?', partnerVi: 'Chiều mai dự báo mưa to rồi. Trong 3 phương án dự phòng này bạn nghiêng về cái nào?', yourGoalEn: 'Choose one backup and explain why it keeps the day fun.', yourGoalVi: 'Chọn 1 phương án dự phòng và nêu lý do.', frameEn: 'Let’s switch to … because …' },
      { partnerAudioEn: 'Good idea—should we let everyone know tonight so nobody gets stuck in the rain?', partnerVi: 'Hợp lý đấy—tối nay mình báo mọi người luôn cho chủ động nhé?', yourGoalEn: 'Agree and suggest one practical detail to share.', yourGoalVi: 'Đồng ý và thêm 1 chi tiết cần nhắn rõ (địa điểm / giờ).', frameEn: 'Definitely—let’s message the group with the new address and time.' },
      { partnerAudioEn: 'Awesome, see you tomorrow then!', partnerVi: 'Ok luôn, hẹn gặp bạn ngày mai nhé!', yourGoalEn: 'Confirm the final plan warmly.', yourGoalVi: 'Chốt gọn kế hoạch ngày mai.', frameEn: 'Sounds great—see you at …!' },
    ],
    s4Prompts: [
      { tagEn: 'Climate & Daily Life', tagVi: 'Thời tiết & đời sống đô thị', questionEn: 'Have you noticed hotter summers or more unpredictable rain affecting everyday routines in your city?', questionVi: 'Bạn có thấy nắng nóng hay mưa bất chợt gần đây ảnh hưởng rõ hơn tới sinh hoạt hằng ngày trong thành phố không?', anglesEn: ['Commuting, outdoor sports, energy bills', 'Practical city adaptations (trees, shade, drainage)', 'Personal adjustments'] },
      { tagEn: 'Individual vs. Policy', tagVi: 'Cá nhân & chính sách', questionEn: 'When it comes to protecting the environment, how much difference do everyday personal habits make compared to company and city policies?', questionVi: 'Trong việc bảo vệ môi trường, thói quen hằng ngày của mỗi cá nhân tác động đến đâu so với chính sách của doanh nghiệp và thành phố?', anglesEn: ['Scale of systemic infrastructure vs. consumer demand', 'Where both reinforce each other', 'One realistic green habit'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says green choices are too expensive for ordinary families. How do you respond constructively?', questionVi: 'Có người cho rằng sống xanh tốn kém quá so với thu nhập của nhiều gia đình. Bạn phản hồi sao cho thấu đáo?', anglesEn: ['Validate the real cost of eco-labeled products', 'Highlight green habits that actually save money (less waste, transit, energy)', 'Keep it practical, not preachy'] },
    ],
  },

  past: {
    s1Questions: [
      { en: 'What is a small highlight from last week that made you smile?', vi: 'Tuần vừa rồi có chuyện nhỏ nào khiến bạn thấy vui hoặc hài lòng không?', frameEn: 'Last week I … and it felt really good because …' },
      { en: 'Tell me about a trip or event from the past that taught you something useful.', vi: 'Kể ngắn về một chuyến đi hoặc sự kiện trước đây giúp bạn rút ra bài học hay.', frameEn: 'A while ago I …, and I learned that …' },
      { en: 'What is one thing you do differently now compared to two years ago?', vi: 'So với hai năm trước, có thói quen hay suy nghĩ nào của bạn đã thay đổi rõ không?', frameEn: 'Two years ago I used to …, whereas now I …' },
    ],
    s2SingleEn: 'Look at the photo and share a real experience or memory it reminds you of—what happened and what stayed with you?',
    s2SingleVi: 'Quan sát bức ảnh và kể một trải nghiệm hoặc kỷ niệm thật mà nó gợi nhớ—chuyện gì đã xảy ra và điều gì đọng lại trong bạn?',
    s2CompareEn: 'Compare looking back at past experiences to extract lessons versus focusing ahead on your next milestone. How do you reflect without getting stuck in old mistakes?',
    s2CompareVi: 'So sánh việc nhìn lại trải nghiệm cũ để rút kinh nghiệm với việc tập trung cho mục tiêu sắp tới. Bạn nhìn lại quá khứ thế nào để tiến lên nhanh hơn thay vì bị mắc kẹt vào lỗi cũ?',
    s2GuideEn: ['Contrast reflection with forward momentum', 'Give one example of a setback that turned useful later', 'Share how you review progress periodically'],
    s2GuideVi: ['Đối chiếu giữa việc rút kinh nghiệm và bước tiếp về phía trước', 'Nêu 1 lần vấp váp nhưng lại giúp bạn làm tốt hơn sau đó', 'Chia sẻ cách bạn tự nhìn lại sau mỗi chặng'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Your team just wrapped up a big project that had both wins and bumps. Decide with Minh how to run a helpful 30-minute wrap-up review.',
    s3ScenarioVi: 'Nhóm vừa hoàn thành một dự án lớn với cả điểm làm tốt lẫn vài trục trặc. Cùng Minh chọn cách tổng kết 30 phút sao cho nhẹ nhàng và hữu ích nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Keep / Fix / Try board', titleVi: 'Bảng 3 cột: Giữ lại · Sửa · Thử mới', proEn: 'Clear, structured, forward-looking', conEn: 'Needs honest participation', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'b', titleEn: 'Anonymous 5-min form first', titleVi: 'Thu góp ý ẩn danh 5 phút trước họp', proEn: 'Surfaces honest feedback safely', conEn: 'Less live nuance at first', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: 'Casual coffee debrief', titleVi: 'Ngồi cà phê trao đổi cởi mở', proEn: 'Relaxed, celebrates the team win', conEn: 'Easy to forget writing down actions', sceneSrc: '/assets/lessons/food.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We wrapped the project—now I want a quick review that feels useful, not like finger-pointing. Which format do you like best?', partnerVi: 'Xong dự án rồi, mình muốn họp tổng kết gọn để rút kinh nghiệm thật chứ không đổ lỗi. Bạn thích kiểu nào nhất?', yourGoalEn: 'Choose one review format and explain why it encourages honesty.', yourGoalVi: 'Chọn 1 hình thức tổng kết và nêu lý do giúp mọi người góp ý thoải mái.', frameEn: 'I’d pick … because it keeps the focus on …' },
      { partnerAudioEn: 'Good point. Should we limit it to just three concrete improvements so we actually follow through next time?', partnerVi: 'Hợp lý đấy. Mình chỉ chốt tối đa 3 điểm cải thiện cụ thể để lần sau áp dụng được thật nhé?', yourGoalEn: 'Agree and suggest how to assign ownership cleanly.', yourGoalVi: 'Đồng ý và gợi ý cách theo dõi để không bỏ quên.', frameEn: 'Yes, three clear actions with one owner each is way more realistic.' },
      { partnerAudioEn: 'Perfect. Let’s send the invite for Thursday morning!', partnerVi: 'Chuẩn rồi! Vậy mình gửi lịch sáng thứ Năm nhé.', yourGoalEn: 'Confirm the wrap-up plan clearly.', yourGoalVi: 'Chốt gọn kế hoạch buổi tổng kết.', frameEn: 'Sounds good—let’s keep it to 30 minutes and end by celebrating the win.' },
    ],
    s4Prompts: [
      { tagEn: 'Hindsight & Growth', tagVi: 'Nhìn lại để trưởng thành', questionEn: 'Why do people often learn more from a messy setback than from an easy success?', questionVi: 'Vì sao người ta thường học được nhiều từ một lần gặp trục trặc hơn là từ một chiến thắng dễ dàng?', anglesEn: ['Easy wins hide lucky timing or weak habits', 'Setbacks force real reflection', 'One personal lesson that stuck'] },
      { tagEn: 'Memory & Perspective', tagVi: 'Góc nhìn theo thời gian', questionEn: 'How does stepping back for a few weeks change the way you judge a stressful decision?', questionVi: 'Khoảng lùi vài tuần giúp bạn nhìn lại một quyết định căng thẳng khác đi như thế nào?', anglesEn: ['Emotions cool down', 'Seeing patterns rather than single incidents', 'How to simulate that perspective earlier'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says looking back is pointless and you should only focus on what’s next. How do you answer?', questionVi: 'Có người cho rằng nhìn lại quá khứ là vô ích, chỉ cần tập trung vào việc sắp tới. Bạn phản hồi sao?', anglesEn: ['Agree dwelling on regret wastes energy', 'Show how a brief review stops you repeating the exact same error', 'Keep the balance short and forward-looking'] },
    ],
  },

  milestone: {
    s1Questions: [
      { en: 'What is one realistic goal you want to reach over the next three months?', vi: 'Trong 3 tháng tới, bạn đang đặt một mục tiêu thực tế nào cho bản thân?', frameEn: 'Over the next three months, I’d like to …' },
      { en: 'How do you usually break a big goal into small weekly steps?', vi: 'Bạn thường chia nhỏ một mục tiêu lớn thành các bước hằng tuần như thế nào?', frameEn: 'I break it down into … so it doesn’t feel overwhelming.' },
      { en: 'What small win are you proud of achieving recently?', vi: 'Gần đây có một thành quả nhỏ nào khiến bạn thấy tự hào về mình không?', frameEn: 'Recently I managed to … and I’m proud of that because …' },
    ],
    s2SingleEn: 'Look at the milestone scene and talk about a goal you’re working toward and the next concrete step you’ll take this week.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ một mục tiêu bạn đang theo đuổi cùng bước đi cụ thể nhất bạn sẽ làm ngay trong tuần này.',
    s2CompareEn: 'Compare setting ambitious future milestones versus reviewing past progress to see how far you’ve come. Why do both matter for staying motivated?',
    s2CompareVi: 'So sánh việc đặt cột mốc mục tiêu cho tương lai với việc nhìn lại chặng đường đã qua. Vì sao cả hai đều quan trọng để giữ động lực bền bỉ?',
    s2GuideEn: ['Compare forward ambition with acknowledging real progress', 'Mention how unrealistic targets cause burnout', 'Share your own practical planning style'],
    s2GuideVi: ['So sánh khát vọng tiến lên và việc ghi nhận bước tiến thật của bản thân', 'Nêu lý do mục tiêu quá xa vời dễ gây nản', 'Chia sẻ cách đặt kế hoạch hợp với bạn nhất'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'You and Minh are setting priorities for the next quarter, but there’s only time to do one major initiative really well. Weigh the 3 options and decide.',
    s3ScenarioVi: 'Bạn và Minh đang chốt ưu tiên cho quý tới, nhưng nguồn lực chỉ đủ làm thật tốt một trọng tâm lớn. Cùng cân nhắc 3 hướng dưới đây để chọn.',
    s3Options: [
      { id: 'a', titleEn: 'Polish core experience first', titleVi: 'Làm thật tốt sản phẩm/dịch vụ cốt lõi', proEn: 'Boosts retention and word of mouth', conEn: 'Less flashy short-term headline', sceneSrc: '/assets/lessons/milestone.jpg' },
      { id: 'b', titleEn: 'Launch one bold new offer', titleVi: 'Ra mắt một hướng mới táo bạo', proEn: 'Opens fresh growth quickly', conEn: 'Higher risk and learning curve', sceneSrc: '/assets/lessons/live.jpg' },
      { id: 'c', titleEn: 'Streamline internal workflow', titleVi: 'Tối ưu lại quy trình làm việc nội bộ', proEn: 'Saves hours every single week', conEn: 'Clients don’t see it immediately', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We can only back one big priority well next quarter. Which of these three moves gives us the strongest long-term payoff?', partnerVi: 'Quý tới mình chỉ đủ sức dồn lực cho 1 ưu tiên lớn thôi. Trong 3 hướng này bạn thấy cách nào tạo giá trị bền nhất?', yourGoalEn: 'Pick one strategic focus and defend the trade-off clearly.', yourGoalVi: 'Chọn 1 ưu tiên và phân tích rõ điểm đánh đổi.', frameEn: 'If we can only pick one, I’d back … because …' },
      { partnerAudioEn: 'Makes sense—though leadership might ask what happens to the other two areas. How should we frame that honestly?', partnerVi: 'Hợp lý đấy, nhưng nếu cấp trên hỏi hai mảng còn lại thì sao, mình trình bày thế nào cho thuyết phục?', yourGoalEn: 'Explain clearly what stays maintained while the top goal leads.', yourGoalVi: 'Giải thích rõ mảng nào vẫn duy trì ổn định trong khi dồn lực cho ưu tiên chính.', frameEn: 'We can be upfront: we’ll maintain … at baseline while focusing full energy on …' },
      { partnerAudioEn: 'Crystal clear. What’s the single metric that will tell us in 60 days whether we made the right call?', partnerVi: 'Rất rõ ràng. Chỉ số nào sau 60 ngày sẽ cho thấy mình đã chọn đúng hướng?', yourGoalEn: 'Name one concrete success signal to wrap up.', yourGoalVi: 'Chốt 1 dấu hiệu đo lường cụ thể sau 60 ngày.', frameEn: 'We’ll know it’s working if … improves by …' },
    ],
    s4Prompts: [
      { tagEn: 'Long-Term Focus', tagVi: 'Tầm nhìn dài hạn', questionEn: 'Why is saying “no” to good ideas often harder—and more important—than saying “yes”?', questionVi: 'Vì sao việc nói “không” với những ý tưởng khá hay thường khó hơn—nhưng lại quan trọng hơn—việc nhận làm thêm?', anglesEn: ['Spreading effort too thin lowers quality everywhere', 'Polite ways to defer good ideas', 'A real example from work or study'] },
      { tagEn: 'Measuring Real Progress', tagVi: 'Đo lường tiến bộ thật', questionEn: 'How can you tell the difference between being genuinely productive and just staying busy all day?', questionVi: 'Làm sao phân biệt giữa việc thật sự tạo ra kết quả và chỉ bận rộn suốt cả ngày?', anglesEn: ['Outcomes vs. hours spent', 'Weekly priority check', 'Practical example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says five-year plans are useless because the world changes too fast. How do you respond in 40 seconds?', questionVi: 'Có người cho rằng lập kế hoạch dài hạn là vô ích vì mọi thứ thay đổi quá nhanh. Bạn phản hồi sao?', anglesEn: ['Agree rigid 5-year scripts break quickly', 'Explain how a clear direction plus 90-day check-ins gives both agility and purpose', 'Close cleanly'] },
    ],
  },
};

// ============================================================
// S1: PERSONAL Q&A (A0 -> Early B1)
// ============================================================
export interface PersonalQaItem {
  id: string;
  questionEn: string;
  questionVi: string;
  starterFrameEn: string;
  sampleAnswerEn: string;
}

export function buildPersonalQa(lesson: LessonDay, profile: LessonDifficultyProfile): PersonalQaItem[] {
  const scene = getLessonScene(lesson);
  const pack = DOMAIN_PACKS[scene.key] || DOMAIN_PACKS.hello;
  const p0 = lesson.patterns[0]?.exampleEn || lesson.vocab[0]?.exampleEn || '';
  const p1 = lesson.patterns[1]?.exampleEn || lesson.vocab[1]?.exampleEn || p0;

  return pack.s1Questions.map((q, idx) => ({
    id: `${lesson.id}-s1-${idx + 1}`,
    questionEn: q.en,
    questionVi: q.vi,
    starterFrameEn: q.frameEn,
    sampleAnswerEn: idx === 0 ? p0 : idx === 1 ? p1 : lesson.dailyMission.voicePromptEn || p0,
  }));
}

// ============================================================
// S2: SOLO SPEAKING BY 1 OR 2 REAL PHOTOS (A2 -> C2)
// ============================================================
export interface PhotoSpeakingTask {
  photos: Array<{ src: string; fallbackSrc: string; captionEn: string; captionVi: string }>;
  promptEn: string;
  promptVi: string;
  guidePointsEn: string[];
  guidePointsVi: string[];
}

export function buildPhotoSpeaking(lesson: LessonDay, profile: LessonDifficultyProfile): PhotoSpeakingTask {
  const primaryScene = getLessonScene(lesson);
  const pack = DOMAIN_PACKS[primaryScene.key] || DOMAIN_PACKS.meeting;

  const photos = [
    {
      src: primaryScene.src,
      fallbackSrc: primaryScene.src,
      captionEn: `Scene A · ${primaryScene.labelEn}`,
      captionVi: `Ảnh A · ${primaryScene.labelVi}`,
    },
  ];

  if (profile.photoCountForS2 === 2) {
    const contrastScene = SCENE_BY_KEY[primaryScene.contrastKey] || LOCAL_SCENES[8];
    photos.push({
      src: contrastScene.src,
      fallbackSrc: contrastScene.src,
      captionEn: `Scene B · ${contrastScene.labelEn}`,
      captionVi: `Ảnh B · ${contrastScene.labelVi}`,
    });

    return {
      photos,
      promptEn: `${pack.s2CompareEn} (${profile.soloSpeakingSec}s — weave in today’s key phrases naturally.)`,
      promptVi: `${pack.s2CompareVi} (Nói trong ${profile.soloSpeakingSec} giây, lồng ghép tự nhiên các cụm từ của bài.)`,
      guidePointsEn: pack.s2GuideEn,
      guidePointsVi: pack.s2GuideVi,
    };
  }

  return {
    photos,
    promptEn: `${pack.s2SingleEn} (${profile.soloSpeakingSec}s)`,
    promptVi: `${pack.s2SingleVi} (Nói trong ${profile.soloSpeakingSec} giây)`,
    guidePointsEn: [
      'Describe what is happening in the scene in 1–2 sentences',
      'Share how it connects to your own routine, work, or study',
      'Use at least 2–3 key phrases from today’s lesson',
    ],
    guidePointsVi: [
      'Mô tả nhanh điều đang diễn ra trong ảnh bằng 1–2 câu',
      'Liên hệ với trải nghiệm đời sống, công việc hoặc học tập của bạn',
      'Lồng ghép tự nhiên ít nhất 2–3 cụm từ trong bài hôm nay',
    ],
  };
}

// ============================================================
// S3: PAIR DISCUSSION TASK BY OPTIONS / PHOTOS (A1+ -> Mid C1)
// ============================================================
export interface PairDiscussionOption {
  id: string;
  titleEn: string;
  titleVi: string;
  proEn: string;
  conEn: string;
  sceneSrc: string;
}

export interface PairDiscussionTask {
  scenarioEn: string;
  scenarioVi: string;
  partnerName: string;
  options: PairDiscussionOption[];
  turns: Array<{
    step: number;
    partnerAudioEn: string;
    partnerVi: string;
    yourGoalEn: string;
    yourGoalVi: string;
    frameEn: string;
  }>;
}

export function buildPairDiscussion(lesson: LessonDay, _profile: LessonDifficultyProfile): PairDiscussionTask {
  const scene = getLessonScene(lesson);
  const pack = DOMAIN_PACKS[scene.key] || DOMAIN_PACKS.meeting;

  return {
    scenarioEn: pack.s3ScenarioEn,
    scenarioVi: pack.s3ScenarioVi,
    partnerName: pack.s3Partner,
    options: pack.s3Options,
    turns: pack.s3Turns.map((t, idx) => ({
      step: idx + 1,
      ...t,
    })),
  };
}

// ============================================================
// S4: EXTENDED OPINION, REASONS & PUSHBACK (B1+ -> C2)
// ============================================================
export interface ExtendedDiscussionPrompt {
  id: string;
  tagEn: string;
  tagVi: string;
  questionEn: string;
  questionVi: string;
  angleHintsEn: string[];
  targetSec: number;
}

export function buildExtendedDiscussion(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): ExtendedDiscussionPrompt[] {
  const sec = profile.followUpSec || 35;
  const scene = getLessonScene(lesson);
  const pack = DOMAIN_PACKS[scene.key] || DOMAIN_PACKS.meeting;

  return pack.s4Prompts.map((p, idx) => ({
    id: `${lesson.id}-s4-${idx + 1}`,
    tagEn: p.tagEn,
    tagVi: p.tagVi,
    questionEn: p.questionEn,
    questionVi: p.questionVi,
    angleHintsEn: p.anglesEn,
    targetSec: sec,
  }));
}
