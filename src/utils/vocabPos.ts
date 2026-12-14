import { LanguageMode, VocabPos } from '../types/curriculum';

export interface VocabPosMeta {
  code: VocabPos;
  shortLabel: string;
  labelVi: string;
  labelEn: string;
  usageVi: string;
  usageEn: string;
  badgeClass: string;
}

export const VOCAB_POS_META: Record<VocabPos, VocabPosMeta> = {
  n: {
    code: 'n',
    shortLabel: 'n',
    labelVi: 'Danh từ',
    labelEn: 'noun',
    usageVi: 'Đứng làm chủ ngữ, tân ngữ hoặc đứng sau a/an/the, tính từ, từ sở hữu (my, your…).',
    usageEn: 'Used as a subject or object, often after a/an/the, an adjective, or a possessive.',
    badgeClass:
      'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 border-sky-200/80 dark:border-sky-800/70',
  },
  'n-phr': {
    code: 'n-phr',
    shortLabel: 'n.phr',
    labelVi: 'Cụm danh từ',
    labelEn: 'noun phrase',
    usageVi: 'Dùng trọn cụm như một danh từ (làm chủ ngữ, tân ngữ hoặc sau a/an/the, tính từ sở hữu).',
    usageEn: 'Functions as a complete noun unit (subject, object, or after a/an/the/possessive).',
    badgeClass:
      'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 border-sky-200/80 dark:border-sky-800/70',
  },
  v: {
    code: 'v',
    shortLabel: 'v',
    labelVi: 'Động từ',
    labelEn: 'verb',
    usageVi: 'Đứng sau chủ ngữ (S + V), nhớ chia theo thì hoặc đứng sau to / can / will / should.',
    usageEn: 'Follows a subject (S + V); inflect for tense or use in base form after to/modals.',
    badgeClass:
      'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/70',
  },
  'phr-v': {
    code: 'phr-v',
    shortLabel: 'phr.v',
    labelVi: 'Cụm động từ',
    labelEn: 'verb phrase',
    usageVi: 'Đứng sau chủ ngữ như động từ; chỉ chia động từ đứng đầu và giữ nguyên giới từ/từ đi kèm.',
    usageEn: 'Acts like a verb after a subject; inflect the main verb and keep its particles intact.',
    badgeClass:
      'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/70',
  },
  adj: {
    code: 'adj',
    shortLabel: 'adj',
    labelVi: 'Tính từ',
    labelEn: 'adjective',
    usageVi: 'Đứng trước danh từ (adj + N) hoặc đứng sau động từ nối (be, feel, look, seem, sound).',
    usageEn: 'Placed before a noun (adj + N) or after linking verbs (be, feel, look, seem, sound).',
    badgeClass:
      'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/70',
  },
  'adj-phr': {
    code: 'adj-phr',
    shortLabel: 'adj.phr',
    labelVi: 'Cụm tính từ',
    labelEn: 'adj phrase',
    usageVi: 'Thường đứng sau be / seem / become để miêu tả chủ ngữ, giữ nguyên giới từ đi kèm.',
    usageEn: 'Usually follows be / seem / become to describe a subject; keep its preposition.',
    badgeClass:
      'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/70',
  },
  adv: {
    code: 'adv',
    shortLabel: 'adv',
    labelVi: 'Trạng từ',
    labelEn: 'adverb',
    usageVi: 'Bổ nghĩa cho động từ, tính từ hoặc đặt đầu/cuối câu để nêu cách thức, mức độ, thời gian.',
    usageEn: 'Modifies a verb, adjective, or whole sentence to show manner, degree, or time.',
    badgeClass:
      'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/60 border-violet-200/80 dark:border-violet-800/70',
  },
  prep: {
    code: 'prep',
    shortLabel: 'prep',
    labelVi: 'Giới từ',
    labelEn: 'preposition',
    usageVi: 'Đứng trước danh từ, đại từ hoặc V-ing để chỉ nơi chốn, thời gian, nguyên nhân, cách thức.',
    usageEn: 'Placed before a noun, pronoun, or -ing verb to show place, time, or relation.',
    badgeClass:
      'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/70',
  },
  conj: {
    code: 'conj',
    shortLabel: 'conj',
    labelVi: 'Liên từ',
    labelEn: 'conjunction',
    usageVi: 'Dùng để nối hai từ, hai cụm từ hoặc hai mệnh đề thành câu hoàn chỉnh.',
    usageEn: 'Connects two words, phrases, or clauses smoothly in a sentence.',
    badgeClass:
      'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/70',
  },
  pron: {
    code: 'pron',
    shortLabel: 'pron',
    labelVi: 'Đại từ',
    labelEn: 'pronoun',
    usageVi: 'Thay thế cho danh từ để làm chủ ngữ hoặc tân ngữ mà không cần lặp lại tên người/vật.',
    usageEn: 'Replaces a noun as the subject or object of a sentence.',
    badgeClass:
      'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/70',
  },
  det: {
    code: 'det',
    shortLabel: 'det',
    labelVi: 'Từ hạn định',
    labelEn: 'determiner',
    usageVi: 'Đứng ngay trước danh từ để xác định số lượng, sở hữu hoặc phạm vi (a, the, my, some…).',
    usageEn: 'Sits directly before a noun to specify quantity, ownership, or reference.',
    badgeClass:
      'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/70',
  },
  modal: {
    code: 'modal',
    shortLabel: 'modal',
    labelVi: 'Động từ khuyết thiếu',
    labelEn: 'modal verb',
    usageVi: 'Đứng trước động từ nguyên mẫu (can / should / must + V nguyên mẫu), không thêm -s/-ed.',
    usageEn: 'Always followed by a base verb (can / should / must + V) without -s or -ed.',
    badgeClass:
      'text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border-teal-200/80 dark:border-teal-800/70',
  },
  excl: {
    code: 'excl',
    shortLabel: 'excl',
    labelVi: 'Thán từ',
    labelEn: 'exclamation',
    usageVi: 'Dùng độc lập để chào hỏi, cảm ơn, xin lỗi hoặc bật phản ứng tự nhiên trong hội thoại.',
    usageEn: 'Used standalone for greetings, thanks, apologies, or quick spoken reactions.',
    badgeClass:
      'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200/80 dark:border-rose-800/70',
  },
  num: {
    code: 'num',
    shortLabel: 'num',
    labelVi: 'Số từ',
    labelEn: 'number',
    usageVi: 'Dùng để đếm số lượng, chỉ thứ tự, giờ giấc hoặc đứng trước danh từ đếm được.',
    usageEn: 'Used for counting, order, telling time, or quantifying a noun.',
    badgeClass:
      'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200/90 dark:border-slate-700',
  },
  idiom: {
    code: 'idiom',
    shortLabel: 'idiom',
    labelVi: 'Thành ngữ',
    labelEn: 'idiom',
    usageVi: 'Cụm cố định mang nghĩa bóng — dùng nguyên cụm theo ngữ cảnh, không dịch rời từng từ.',
    usageEn: 'Fixed figurative expression — keep the whole wording intact in context.',
    badgeClass:
      'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200/80 dark:border-rose-800/70',
  },
  phrase: {
    code: 'phrase',
    shortLabel: 'phrase',
    labelVi: 'Cụm từ',
    labelEn: 'phrase',
    usageVi: 'Cụm diễn đạt tự nhiên — học và dùng nguyên khối trong câu để bật phản xạ nhanh.',
    usageEn: 'Natural spoken chunk — use the whole phrase together for fluent speech.',
    badgeClass:
      'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200/90 dark:border-slate-700',
  },
};

export function formatPosBadge(pos: VocabPos, languageMode: LanguageMode): string {
  const meta = VOCAB_POS_META[pos];
  if (languageMode === 'en') {
    return meta.labelEn;
  }
  return `${meta.shortLabel} · ${meta.labelVi}`;
}

export function formatPosCompact(pos: VocabPos, languageMode: LanguageMode): string {
  const meta = VOCAB_POS_META[pos];
  return languageMode === 'en' ? `(${meta.shortLabel})` : `(${meta.shortLabel})`;
}

// ---------------------------------------------------------------------------
// Closed-class & curated exact word overrides
// ---------------------------------------------------------------------------
const EXACT_POS: Record<string, VocabPos> = {
  // Exclamations & greetings
  hello: 'excl',
  hi: 'excl',
  hey: 'excl',
  bye: 'excl',
  goodbye: 'excl',
  thanks: 'excl',
  'thank you': 'excl',
  welcome: 'excl',
  please: 'adv',
  sorry: 'adj',
  'excuse me': 'phrase',
  yes: 'excl',
  yeah: 'excl',
  yep: 'excl',
  nope: 'excl',
  no: 'excl',
  wow: 'excl',
  oops: 'excl',
  cheers: 'excl',
  congratulations: 'excl',
  'good morning': 'phrase',
  'good afternoon': 'phrase',
  'good evening': 'phrase',
  'good night': 'phrase',

  // Pronouns
  i: 'pron',
  you: 'pron',
  he: 'pron',
  she: 'pron',
  it: 'pron',
  we: 'pron',
  they: 'pron',
  me: 'pron',
  him: 'pron',
  her: 'pron',
  us: 'pron',
  them: 'pron',
  myself: 'pron',
  yourself: 'pron',
  himself: 'pron',
  herself: 'pron',
  itself: 'pron',
  ourselves: 'pron',
  themselves: 'pron',
  someone: 'pron',
  somebody: 'pron',
  something: 'pron',
  anyone: 'pron',
  anybody: 'pron',
  anything: 'pron',
  everyone: 'pron',
  everybody: 'pron',
  everything: 'pron',
  nobody: 'pron',
  nothing: 'pron',
  who: 'pron',
  whom: 'pron',
  what: 'pron',
  mine: 'pron',
  yours: 'pron',
  ours: 'pron',
  theirs: 'pron',

  // Determiners / Articles
  a: 'det',
  an: 'det',
  the: 'det',
  my: 'det',
  your: 'det',
  his: 'det',
  our: 'det',
  their: 'det',
  its: 'det',
  this: 'det',
  that: 'det',
  these: 'det',
  those: 'det',
  some: 'det',
  any: 'det',
  every: 'det',
  each: 'det',
  either: 'det',
  neither: 'det',
  both: 'det',
  all: 'det',
  many: 'det',
  much: 'det',
  few: 'det',
  several: 'det',
  another: 'det',
  whose: 'det',
  which: 'det',

  // Modals
  can: 'modal',
  could: 'modal',
  will: 'modal',
  would: 'modal',
  should: 'modal',
  must: 'modal',
  may: 'modal',
  might: 'modal',
  shall: 'modal',
  'ought to': 'modal',

  // Prepositions
  in: 'prep',
  on: 'prep',
  at: 'prep',
  to: 'prep',
  for: 'prep',
  of: 'prep',
  with: 'prep',
  without: 'prep',
  from: 'prep',
  by: 'prep',
  about: 'prep',
  into: 'prep',
  onto: 'prep',
  over: 'prep',
  under: 'prep',
  above: 'prep',
  below: 'prep',
  beneath: 'prep',
  beside: 'prep',
  between: 'prep',
  among: 'prep',
  amid: 'prep',
  amidst: 'prep',
  through: 'prep',
  throughout: 'prep',
  during: 'prep',
  across: 'prep',
  against: 'prep',
  along: 'prep',
  around: 'prep',
  behind: 'prep',
  beyond: 'prep',
  inside: 'prep',
  outside: 'prep',
  near: 'prep',
  opposite: 'prep',
  toward: 'prep',
  towards: 'prep',
  upon: 'prep',
  via: 'prep',
  within: 'prep',
  despite: 'prep',
  unlike: 'prep',
  until: 'prep',
  till: 'prep',
  since: 'prep',
  'next to': 'prep',
  'in front of': 'prep',
  'because of': 'prep',
  'instead of': 'prep',
  'according to': 'prep',
  'due to': 'prep',
  'prior to': 'prep',
  'thanks to': 'prep',
  'in spite of': 'prep',
  'regardless of': 'prep',
  'apart from': 'prep',
  'aside from': 'prep',

  // Conjunctions
  and: 'conj',
  or: 'conj',
  but: 'conj',
  so: 'conj',
  yet: 'conj',
  nor: 'conj',
  because: 'conj',
  although: 'conj',
  though: 'conj',
  whereas: 'conj',
  while: 'conj',
  whilst: 'conj',
  unless: 'conj',
  whether: 'conj',
  if: 'conj',
  when: 'conj',
  whenever: 'conj',
  wherever: 'conj',
  however: 'adv',
  nevertheless: 'adv',
  nonetheless: 'adv',
  furthermore: 'adv',
  moreover: 'adv',
  therefore: 'adv',
  consequently: 'adv',
  meanwhile: 'adv',
  otherwise: 'adv',
  instead: 'adv',
  'even though': 'conj',
  'as long as': 'conj',
  'as soon as': 'conj',
  'provided that': 'conj',
  'so that': 'conj',
  'in order to': 'conj',
  'even if': 'conj',

  // Numbers
  zero: 'num',
  one: 'num',
  two: 'num',
  three: 'num',
  four: 'num',
  five: 'num',
  six: 'num',
  seven: 'num',
  eight: 'num',
  nine: 'num',
  ten: 'num',
  eleven: 'num',
  twelve: 'num',
  thirteen: 'num',
  fourteen: 'num',
  fifteen: 'num',
  sixteen: 'num',
  seventeen: 'num',
  eighteen: 'num',
  nineteen: 'num',
  twenty: 'num',
  thirty: 'num',
  forty: 'num',
  fifty: 'num',
  sixty: 'num',
  seventy: 'num',
  eighty: 'num',
  ninety: 'num',
  hundred: 'num',
  thousand: 'num',
  million: 'num',
  billion: 'num',
  first: 'num',
  second: 'num',
  third: 'num',

  // Non-ly adverbs
  always: 'adv',
  never: 'adv',
  often: 'adv',
  sometimes: 'adv',
  usually: 'adv',
  seldom: 'adv',
  already: 'adv',
  still: 'adv',
  soon: 'adv',
  now: 'adv',
  then: 'adv',
  here: 'adv',
  there: 'adv',
  where: 'adv',
  why: 'adv',
  how: 'adv',
  everywhere: 'adv',
  somewhere: 'adv',
  anywhere: 'adv',
  nowhere: 'adv',
  abroad: 'adv',
  ahead: 'adv',
  apart: 'adv',
  aside: 'adv',
  away: 'adv',
  beforehand: 'adv',
  downstairs: 'adv',
  upstairs: 'adv',
  indoors: 'adv',
  outdoors: 'adv',
  downtown: 'adv',
  overnight: 'adv',
  overseas: 'adv',
  underground: 'adv',
  together: 'adv',
  aloud: 'adv',
  almost: 'adv',
  altogether: 'adv',
  enough: 'adv',
  even: 'adv',
  ever: 'adv',
  forever: 'adv',
  maybe: 'adv',
  perhaps: 'adv',
  rather: 'adv',
  somehow: 'adv',
  somewhat: 'adv',
  thus: 'adv',
  too: 'adv',
  very: 'adv',
  indeed: 'adv',
  once: 'adv',
  twice: 'adv',
  today: 'adv',
  tomorrow: 'adv',
  yesterday: 'adv',
  tonight: 'adv',
  nowadays: 'adv',
  afterward: 'adv',
  afterwards: 'adv',
  verbatim: 'adv',
  'vice versa': 'adv',
  piecemeal: 'adv',
  anew: 'adv',
  awry: 'adv',
  astray: 'adv',
  hitherto: 'adv',
  thereby: 'adv',
  wherein: 'adv',
  whereby: 'adv',

  // Common idioms
  'in a nutshell': 'idiom',
  'best of both worlds': 'idiom',
  'on the same page': 'idiom',
  'out of the blue': 'idiom',
  'off the record': 'idiom',
  'under the weather': 'idiom',
  'under the radar': 'idiom',
  'on the fence': 'idiom',
  'in the loop': 'idiom',
  'out of the loop': 'idiom',
  'in the long run': 'idiom',
  'in the short run': 'idiom',
  'in the dark': 'idiom',
  'on thin ice': 'idiom',
  'piece of cake': 'idiom',
  'break the ice': 'idiom',
  'hit the nail on the head': 'idiom',
  'cut corners': 'idiom',
  'move the needle': 'idiom',
  'silver lining': 'idiom',
  'elephant in the room': 'idiom',
  'devil’s advocate': 'idiom',
  "devil's advocate": 'idiom',
  'rule of thumb': 'idiom',
  'double-edged sword': 'idiom',
  'tip of the iceberg': 'idiom',
  'at the end of the day': 'idiom',
  'from scratch': 'idiom',
  'by the book': 'idiom',
  'behind the scenes': 'idiom',
  'back to square one': 'idiom',
  'burn the midnight oil': 'idiom',
  'call it a day': 'idiom',
  'bite the bullet': 'idiom',
  'play it by ear': 'idiom',
  'read between the lines': 'idiom',
  'go the extra mile': 'idiom',
  'think outside the box': 'idiom',
  'on the same wavelength': 'idiom',
  'catch someone off guard': 'idiom',
  'take with a grain of salt': 'idiom',
  'take for granted': 'idiom',
  'take something for granted': 'idiom',
  'in a vacuum': 'idiom',
  'more often than not': 'idiom',
  'the bottom line': 'idiom',
  'bottom line': 'n-phr',
  'blind spot': 'n-phr',
};

// Words ending in -ly that are NOT adverbs
const NON_ADVERB_LY = new Set([
  'friendly', 'lovely', 'lonely', 'lively', 'likely', 'unlikely', 'daily', 'weekly',
  'monthly', 'yearly', 'hourly', 'early', 'timely', 'untimely', 'costly', 'deadly',
  'elderly', 'orderly', 'disorderly', 'scholarly', 'stately', 'worldly', 'silly', 'ugly',
  'holy', 'jolly', 'chilly', 'hilly', 'oily', 'curly', 'smelly', 'manly', 'womanly',
  'brotherly', 'sisterly', 'fatherly', 'motherly', 'cowardly', 'leisurely', 'miserly',
  'northerly', 'southerly', 'easterly', 'westerly', 'ghostly', 'ghastly', 'beastly',
  'kingly', 'queenly', 'princely', 'saintly', 'sickly', 'prickly', 'bubbly', 'wobbly',
  'cuddly', 'wrinkly', 'gnarly', 'surly', 'burly', 'pearly', 'steely', 'woolly', 'only',
  'apply', 'reply', 'supply', 'rely', 'imply', 'comply', 'multiply', 'fly', 'butterfly',
  'ally', 'rally', 'tally', 'bully', 'gully', 'belly', 'jelly', 'folly', 'holly', 'dolly',
  'trolley', 'valley', 'volley', 'alley', 'pulley', 'galley', 'medley', 'parsley', 'barley',
  'turkey', 'monkey', 'donkey', 'honey', 'money', 'journey', 'chimney', 'kidney', 'attorney',
  'hockey', 'jockey', 'whiskey', 'assembly', 'family', 'monopoly', 'anomaly', 'homily',
  'lily', 'ply', 'sly', 'shy', 'dry', 'fry', 'try', 'cry', 'pry', 'wry', 'spry', 'italy',
  'july', 'ugliness',
]);

// Known single-word verbs that often start verb phrases / phrasal verbs
const COMMON_VERBS = new Set([
  'accept', 'account', 'achieve', 'acknowledge', 'act', 'adapt', 'add', 'address', 'adjust',
  'admit', 'adopt', 'advance', 'advise', 'affect', 'afford', 'agree', 'aim', 'align', 'allow',
  'alter', 'amplify', 'analyze', 'analyse', 'announce', 'answer', 'anticipate', 'apologize',
  'appeal', 'appear', 'apply', 'appoint', 'appreciate', 'approach', 'approve', 'argue', 'arise',
  'arrange', 'arrive', 'articulate', 'ask', 'assess', 'assign', 'assist', 'assume', 'assure',
  'attach', 'attack', 'attain', 'attempt', 'attend', 'attract', 'attribute', 'audit', 'avoid',
  'back', 'bail', 'balance', 'ban', 'bank', 'bargain', 'base', 'be', 'bear', 'beat', 'become',
  'begin', 'behave', 'believe', 'belong', 'bend', 'benefit', 'bet', 'bid', 'bind', 'bite',
  'blame', 'blend', 'block', 'blow', 'blur', 'boil', 'bolster', 'bond', 'book', 'boost',
  'borrow', 'bother', 'bounce', 'branch', 'break', 'breathe', 'bridge', 'brief', 'bring',
  'broaden', 'browse', 'brush', 'budget', 'buffer', 'build', 'bump', 'bundle', 'burn', 'burst',
  'buy', 'bypass', 'calculate', 'calibrate', 'call', 'calm', 'cancel', 'capture', 'care',
  'carry', 'carve', 'cast', 'catch', 'categorize', 'cause', 'cease', 'celebrate', 'center',
  'challenge', 'champion', 'change', 'channel', 'charge', 'chart', 'chase', 'chat', 'check',
  'cheer', 'chew', 'chip', 'choose', 'circle', 'cite', 'claim', 'clamp', 'clarify', 'clash',
  'classify', 'clean', 'clear', 'click', 'climb', 'cling', 'clip', 'close', 'cloud', 'coach',
  'coalesce', 'code', 'codify', 'coexist', 'collaborate', 'collapse', 'collect', 'collide',
  'combine', 'come', 'comfort', 'command', 'commence', 'comment', 'commit', 'communicate',
  'compare', 'compel', 'compensate', 'compete', 'compile', 'complain', 'complement', 'complete',
  'complicate', 'comply', 'compose', 'compound', 'comprehend', 'compress', 'compromise',
  'compute', 'conceal', 'concede', 'conceive', 'concentrate', 'concern', 'conclude', 'concur',
  'condemn', 'condense', 'conduct', 'confer', 'confess', 'confide', 'configure', 'confine',
  'confirm', 'conflict', 'conform', 'confront', 'confuse', 'connect', 'conquer', 'consent',
  'conserve', 'consider', 'consist', 'consolidate', 'constitute', 'constrain', 'construct',
  'consult', 'consume', 'contact', 'contain', 'contemplate', 'contend', 'contest', 'continue',
  'contract', 'contradict', 'contrast', 'contribute', 'control', 'convene', 'converge',
  'converse', 'convert', 'convey', 'convince', 'cook', 'cool', 'cooperate', 'coordinate',
  'cope', 'copy', 'correct', 'correlate', 'correspond', 'corroborate', 'cost', 'count',
  'counter', 'counteract', 'couple', 'cover', 'crack', 'craft', 'crash', 'crave', 'create',
  'credit', 'creep', 'criticize', 'critique', 'crop', 'cross', 'crowd', 'crunch', 'crush',
  'cry', 'culminate', 'cultivate', 'curb', 'cure', 'curl', 'cut', 'cycle', 'damage', 'dampen',
  'dance', 'dare', 'date', 'deal', 'debate', 'debug', 'decay', 'deceive', 'decide', 'decipher',
  'declare', 'decline', 'decode', 'decompose', 'decorate', 'decrease', 'decree', 'dedicate',
  'deduce', 'deduct', 'deem', 'deepen', 'default', 'defeat', 'defend', 'defer', 'define',
  'deflect', 'degrade', 'delay', 'delegate', 'delete', 'deliberate', 'deliver', 'delve',
  'demand', 'demonstrate', 'demystify', 'denote', 'denounce', 'deny', 'depart', 'depend',
  'depict', 'deplete', 'deploy', 'deposit', 'depreciate', 'depress', 'deprive', 'derail',
  'derive', 'descend', 'describe', 'deserve', 'design', 'designate', 'desire', 'destroy',
  'detach', 'detail', 'detain', 'detect', 'deter', 'deteriorate', 'determine', 'detract',
  'develop', 'deviate', 'devise', 'devote', 'devour', 'diagnose', 'dial', 'dictate', 'die',
  'differ', 'differentiate', 'diffuse', 'dig', 'digest', 'dilute', 'diminish', 'dine', 'dip',
  'direct', 'disagree', 'disappear', 'disappoint', 'disarm', 'discard', 'discern', 'discharge',
  'discipline', 'disclose', 'disconnect', 'discontinue', 'discount', 'discourage', 'discover',
  'discredit', 'discriminate', 'discuss', 'disengage', 'disguise', 'dislike', 'dismantle',
  'dismiss', 'disobey', 'dispatch', 'dispel', 'dispense', 'disperse', 'displace', 'display',
  'dispose', 'disprove', 'dispute', 'disqualify', 'disregard', 'disrupt', 'dissect',
  'disseminate', 'dissent', 'dissolve', 'distill', 'distinguish', 'distort', 'distract',
  'distribute', 'distrust', 'disturb', 'dive', 'diverge', 'diversify', 'divert', 'divide',
  'divorce', 'divulge', 'do', 'document', 'dodge', 'dominate', 'donate', 'double', 'doubt',
  'download', 'downplay', 'downsize', 'draft', 'drag', 'drain', 'dramatize', 'draw', 'dread',
  'dream', 'dress', 'drift', 'drill', 'drink', 'drive', 'drop', 'drown', 'dry', 'dub', 'duck',
  'dump', 'duplicate', 'dwindle', 'earn', 'ease', 'eat', 'echo', 'eclipse', 'economize', 'edge',
  'edit', 'educate', 'effect', 'elaborate', 'elapse', 'elect', 'elevate', 'elicit', 'eliminate',
  'elude', 'email', 'emanate', 'embark', 'embed', 'embody', 'embrace', 'emerge', 'emit',
  'emphasize', 'employ', 'empower', 'empty', 'emulate', 'enable', 'enact', 'encapsulate',
  'enclose', 'encode', 'encompass', 'encounter', 'encourage', 'encroach', 'encrypt', 'end',
  'endanger', 'endorse', 'endow', 'endure', 'enforce', 'engage', 'engineer', 'engrave',
  'enhance', 'enjoy', 'enlarge', 'enlighten', 'enlist', 'enrich', 'enroll', 'ensue', 'ensure',
  'entail', 'enter', 'entertain', 'entice', 'entitle', 'entrench', 'entrust', 'enumerate',
  'envelop', 'envision', 'equal', 'equate', 'equip', 'eradicate', 'erase', 'erect', 'erode',
  'err', 'erupt', 'escalate', 'escape', 'escort', 'espouse', 'establish', 'estimate', 'estrange',
  'evacuate', 'evade', 'evaluate', 'evaporate', 'even', 'evict', 'evidence', 'evoke', 'evolve',
  'exacerbate', 'exact', 'exaggerate', 'examine', 'exceed', 'excel', 'except', 'exchange',
  'excite', 'exclaim', 'exclude', 'excuse', 'execute', 'exemplify', 'exempt', 'exercise',
  'exert', 'exhale', 'exhaust', 'exhibit', 'exile', 'exist', 'exit', 'expand', 'expect',
  'expedite', 'expel', 'expend', 'experience', 'experiment', 'expire', 'explain', 'explode',
  'exploit', 'explore', 'export', 'expose', 'expound', 'express', 'expropriate', 'extend',
  'extinguish', 'extol', 'extort', 'extract', 'extrapolate', 'fabricate', 'face', 'facilitate',
  'factor', 'fade', 'fail', 'faint', 'fake', 'fall', 'falsify', 'falter', 'familiarize', 'fan',
  'fancy', 'fare', 'farm', 'fascinate', 'fashion', 'fasten', 'fathom', 'fatigue', 'fault',
  'favor', 'favour', 'fax', 'fear', 'feast', 'feature', 'feed', 'feel', 'feign', 'fend',
  'ferment', 'ferry', 'fetch', 'fiddle', 'field', 'fight', 'figure', 'file', 'fill', 'film',
  'filter', 'finalize', 'finance', 'find', 'fine', 'finesse', 'finish', 'fire', 'firm', 'fish',
  'fit', 'fix', 'flag', 'flame', 'flank', 'flap', 'flare', 'flash', 'flatten', 'flatter',
  'flaunt', 'flee', 'flex', 'flick', 'flinch', 'fling', 'flip', 'flirt', 'float', 'flock',
  'flog', 'flood', 'floor', 'flop', 'flounder', 'flourish', 'flout', 'flow', 'fluctuate',
  'flush', 'flutter', 'fly', 'foam', 'focus', 'fog', 'foil', 'fold', 'follow', 'foment',
  'fool', 'foot', 'forage', 'forbid', 'force', 'forecast', 'forego', 'foresee', 'foreshadow',
  'forestall', 'forfeit', 'forge', 'forget', 'forgive', 'forgo', 'fork', 'form', 'formalize',
  'format', 'formulate', 'forsake', 'fortify', 'forward', 'foster', 'foul', 'found', 'founder',
  'fracture', 'frame', 'franchise', 'free', 'freeze', 'frequent', 'fret', 'frighten', 'frisk',
  'front', 'frown', 'frustrate', 'fry', 'fuel', 'fulfill', 'fulfil', 'fumble', 'fume', 'function',
  'fund', 'funnel', 'furnish', 'further', 'fuse', 'fuss', 'gag', 'gain', 'gallop', 'galvanize',
  'gamble', 'gape', 'garble', 'garden', 'garner', 'gasp', 'gather', 'gauge', 'gaze', 'gear',
  'generalize', 'generate', 'gesture', 'get', 'ghost', 'giggle', 'gild', 'give', 'glance',
  'glare', 'glaze', 'gleam', 'glean', 'glide', 'glimpse', 'glint', 'glisten', 'glitter', 'gloat',
  'glorify', 'gloss', 'glow', 'glue', 'gnaw', 'go', 'goad', 'gobble', 'google', 'gossip',
  'gouge', 'govern', 'grab', 'grace', 'grade', 'graduate', 'graft', 'grant', 'grapple', 'grasp',
  'grate', 'gratify', 'gravitate', 'graze', 'grease', 'greet', 'grieve', 'grill', 'grimace',
  'grin', 'grind', 'grip', 'gripe', 'groan', 'groom', 'grope', 'ground', 'group', 'grovel',
  'grow', 'growl', 'grumble', 'grunt', 'guarantee', 'guard', 'guess', 'guide', 'gulp', 'gush',
  'gust', 'gut', 'guzzle', 'hack', 'haggle', 'hail', 'halt', 'halve', 'hammer', 'hamper',
  'hamstring', 'hand', 'handicap', 'handle', 'hang', 'hanker', 'happen', 'harass', 'harbor',
  'harbour', 'harden', 'harm', 'harmonize', 'harness', 'harp', 'harrow', 'harvest', 'hash',
  'hassle', 'hasten', 'hatch', 'hate', 'haul', 'haunt', 'have', 'hawk', 'hazard', 'haze',
  'head', 'headline', 'heal', 'heap', 'hear', 'hearten', 'heat', 'heave', 'heckle', 'hector',
  'hedge', 'heed', 'heighten', 'help', 'hem', 'herald', 'herd', 'hesitate', 'hew', 'hibernate',
  'hiccup', 'hide', 'highlight', 'hijack', 'hike', 'hinder', 'hinge', 'hint', 'hire', 'hiss',
  'hit', 'hitch', 'hive', 'hoard', 'hobble', 'hock', 'hog', 'hoist', 'hold', 'hole', 'hollow',
  'home', 'homogenize', 'hone', 'honk', 'honor', 'honour', 'hoodwink', 'hook', 'hoop', 'hoot',
  'hop', 'hope', 'horn', 'horrify', 'horse', 'hose', 'host', 'hound', 'house', 'hover', 'howl',
  'huddle', 'huff', 'hug', 'hum', 'humanize', 'humble', 'humiliate', 'humor', 'humour', 'hump',
  'hunch', 'hunger', 'hunt', 'hurdle', 'hurl', 'hurry', 'hurt', 'hurtle', 'husband', 'hush',
  'hustle', 'hybridize', 'hydrate', 'hype', 'hypnotize', 'hypothesize', 'ice', 'idealize',
  'identify', 'idle', 'idolize', 'ignite', 'ignore', 'illuminate', 'illustrate', 'imagine',
  'imbibe', 'imbue', 'imitate', 'immerse', 'immigrate', 'immobilize', 'immortalize', 'impact',
  'impair', 'impale', 'impart', 'impeach', 'impede', 'impel', 'impend', 'imperil', 'impersonate',
  'impinge', 'implant', 'implement', 'implicate', 'implode', 'implore', 'imply', 'import',
  'impose', 'impound', 'impoverish', 'impress', 'imprint', 'imprison', 'improve', 'improvise',
  'impugn', 'impute', 'inaugurate', 'incapacitate', 'incarcerate', 'incense', 'incentivize',
  'inch', 'incinerate', 'incite', 'incline', 'include', 'incorporate', 'increase', 'incriminate',
  'incubate', 'inculcate', 'incur', 'indemnify', 'indent', 'index', 'indicate', 'indict',
  'individualize', 'indoctrinate', 'induce', 'induct', 'indulge', 'industrialize', 'infect',
  'infer', 'infest', 'infiltrate', 'inflame', 'inflate', 'inflect', 'inflict', 'influence',
  'inform', 'infringe', 'infuriate', 'infuse', 'ingest', 'ingrain', 'ingratiate', 'inhabit',
  'inhale', 'inherit', 'inhibit', 'initial', 'initialize', 'initiate', 'inject', 'injure',
  'ink', 'inlay', 'innovate', 'inoculate', 'input', 'inquire', 'inscribe', 'insert', 'insinuate',
  'insist', 'inspect', 'inspire', 'install', 'instantiate', 'instigate', 'instill', 'instil',
  'institute', 'institutionalize', 'instruct', 'insulate', 'insult', 'insure', 'integrate',
  'intend', 'intensify', 'interact', 'intercede', 'intercept', 'interchange', 'interconnect',
  'interest', 'interface', 'interfere', 'interject', 'interlace', 'interlink', 'interlock',
  'intermingle', 'intern', 'internalize', 'internationalize', 'interpolate', 'interpose',
  'interpret', 'interrelate', 'interrogate', 'interrupt', 'intersect', 'intersperse',
  'intertwine', 'intervene', 'interview', 'interweave', 'intimate', 'intimidate', 'intone',
  'intoxicate', 'intrigue', 'introduce', 'intrude', 'intuit', 'inundate', 'invade', 'invalidate',
  'inveigh', 'invent', 'inventory', 'invert', 'invest', 'investigate', 'invigorate', 'invite',
  'invoice', 'invoke', 'involve', 'ionize', 'irk', 'iron', 'irradiate', 'irrigate', 'irritate',
  'isolate', 'issue', 'itch', 'itemize', 'iterate', 'jab', 'jabber', 'jack', 'jail', 'jam',
  'jangle', 'jar', 'jargon', 'jaunt', 'jaw', 'jazz', 'jeer', 'jell', 'jeopardize', 'jerk',
  'jest', 'jet', 'jettison', 'jibe', 'jiggle', 'jilt', 'jingle', 'jinx', 'jitter', 'jive',
  'job', 'jockey', 'jog', 'join', 'joint', 'joke', 'jolt', 'jostle', 'jot', 'journey', 'joust',
  'joyride', 'judge', 'juggle', 'juice', 'jumble', 'jump', 'junk', 'justify', 'jut', 'juxtapose',
  'keel', 'keen', 'keep', 'kennel', 'key', 'keyboard', 'kick', 'kid', 'kidnap', 'kill', 'kindle',
  'kink', 'kiss', 'kit', 'kite', 'knead', 'knee', 'kneel', 'knell', 'knife', 'knight', 'knit',
  'knock', 'knot', 'know', 'knuckle', 'kowtow', 'label', 'labor', 'labour', 'lace', 'lacerate',
  'lack', 'lacquer', 'ladle', 'lag', 'lam', 'lambaste', 'lament', 'laminate', 'lampoon', 'lance',
  'land', 'landscape', 'languish', 'lap', 'lapse', 'lard', 'lash', 'lasso', 'last', 'latch',
  'lather', 'laud', 'laugh', 'launch', 'launder', 'lavish', 'lay', 'layer', 'laze', 'leach',
  'lead', 'leaf', 'league', 'leak', 'lean', 'leap', 'leapfrog', 'learn', 'lease', 'leash',
  'leave', 'lecture', 'leer', 'legalize', 'legislate', 'legitimize', 'legitimate', 'lend',
  'lengthen', 'lessen', 'let', 'letter', 'level', 'lever', 'leverage', 'levitate', 'levy',
  'liase', 'liaise', 'libel', 'liberalize', 'liberate', 'license', 'lick', 'lie', 'lift',
  'light', 'lighten', 'like', 'liken', 'lilt', 'limit', 'limp', 'line', 'linger', 'link',
  'lionize', 'liquefy', 'liquidate', 'lisp', 'list', 'listen', 'litigate', 'litter', 'live',
  'liven', 'load', 'loaf', 'loan', 'loathe', 'lob', 'lobby', 'localize', 'locate', 'lock',
  'lodge', 'loft', 'log', 'loiter', 'loll', 'long', 'look', 'loom', 'loop', 'loose', 'loosen',
  'loot', 'lop', 'lope', 'lord', 'lose', 'lounge', 'louse', 'love', 'lower', 'lubricate', 'luck',
  'lug', 'lull', 'lumber', 'lump', 'lunch', 'lunge', 'lurch', 'lure', 'lurk', 'lust', 'lynch',
  'macerate', 'machine', 'madden', 'magnetize', 'magnify', 'mail', 'maim', 'mainstream',
  'maintain', 'major', 'make', 'malign', 'malinger', 'maltreat', 'man', 'manacle', 'manage',
  'mandate', 'maneuver', 'manoeuvre', 'mangle', 'manhandle', 'manicure', 'manifest', 'manipulate',
  'manufacture', 'manure', 'map', 'mar', 'maraud', 'marble', 'march', 'marginalize', 'marinate',
  'mark', 'market', 'maroon', 'marry', 'marshal', 'marvel', 'mash', 'mask', 'masquerade', 'mass',
  'massacre', 'massage', 'master', 'mastermind', 'masticate', 'mat', 'match', 'mate',
  'materialize', 'matriculate', 'matter', 'mature', 'maul', 'maunder', 'maximize', 'mean',
  'meander', 'measure', 'mechanize', 'meddle', 'mediate', 'medicate', 'meditate', 'meet', 'meld',
  'mellow', 'melodramatize', 'melt', 'memorialize', 'memorize', 'menace', 'mend', 'mention',
  'mentor', 'meow', 'merchandize', 'merchandise', 'merge', 'merit', 'mesh', 'mesmerize', 'mess',
  'message', 'metabolize', 'metamorphose', 'mete', 'meter', 'methodize', 'mew', 'microblog',
  'micromanage', 'microwave', 'miff', 'migrate', 'militarize', 'militate', 'milk', 'mill',
  'mime', 'mimic', 'mince', 'mind', 'mine', 'mingle', 'miniaturize', 'minimize', 'minister',
  'minor', 'mint', 'minus', 'mire', 'mirror', 'misalign', 'misallocate', 'misapply',
  'misapprehend', 'misappropriate', 'misbehave', 'miscalculate', 'miscarry', 'miscast',
  'mischaracterize', 'misclassify', 'miscommunicate', 'misconceive', 'misconduct', 'misconstrue',
  'miscount', 'misdiagnose', 'misdirect', 'misfile', 'misfire', 'misguide', 'mishandle',
  'mishear', 'misidentify', 'misinform', 'misinterpret', 'misjudge', 'mislabel', 'mislay',
  'mislead', 'mismanage', 'mismatch', 'misname', 'misplace', 'misplay', 'misprice', 'misprint',
  'mispronounce', 'misquote', 'misread', 'misreport', 'misrepresent', 'miss', 'misshape',
  'misspell', 'misspend', 'misstate', 'mist', 'mistake', 'mistime', 'mistreat', 'mistrust',
  'misunderstand', 'misuse', 'mitigate', 'mix', 'moan', 'mob', 'mobilize', 'mock', 'model',
  'moderate', 'modernize', 'modify', 'modulate', 'moisten', 'mold', 'mould', 'molest', 'mollify',
  'molt', 'monetize', 'monitor', 'monkey', 'monopolize', 'moo', 'mooch', 'moor', 'moot', 'mop',
  'mope', 'moralize', 'morph', 'mortgage', 'mortify', 'mosey', 'mothball', 'mother', 'motion',
  'motivate', 'motor', 'motorize', 'mottle', 'mount', 'mourn', 'mouse', 'mouth', 'move', 'mow',
  'muck', 'muddle', 'muddy', 'muff', 'muffle', 'mug', 'mulch', 'mull', 'multicast', 'multiply',
  'multitask', 'mumble', 'mummify', 'munch', 'murder', 'murmur', 'muscle', 'muse', 'mush',
  'mushroom', 'muster', 'mutate', 'mute', 'mutilate', 'mutiny', 'mutter', 'muzzle', 'mystify',
  'mythologize', 'nab', 'nag', 'nail', 'name', 'nap', 'narrate', 'narrow', 'nasalize',
  'nationalize', 'naturalize', 'nauseate', 'navigate', 'near', 'neaten', 'necessitate', 'neck',
  'need', 'needle', 'negate', 'neglect', 'negotiate', 'neigh', 'neighbor', 'neighbour', 'nest',
  'nestle', 'net', 'nettle', 'network', 'neuter', 'neutralize', 'nibble', 'nick', 'nickname',
  'niggle', 'nip', 'nitpick', 'nix', 'nobble', 'nod', 'nominate', 'normalize', 'nose', 'nosh',
  'notarize', 'notch', 'note', 'notice', 'notify', 'nourish', 'nudge', 'nuke', 'nullify',
  'numb', 'number', 'nurse', 'nurture', 'nuzzle', 'obey', 'obfuscate', 'object', 'objectify',
  'obligate', 'oblige', 'obliterate', 'obscure', 'observe', 'obsess', 'obstruct', 'obtain',
  'obtrude', 'obviate', 'occasion', 'occlude', 'occupy', 'occur', 'offend', 'offer', 'offset',
  'ogle', 'oil', 'okay', 'ok', 'omit', 'onboard', 'ooze', 'open', 'operate', 'opine', 'oppose',
  'oppress', 'opt', 'optimize', 'option', 'orbit', 'orchestrate', 'ordain', 'order', 'organize',
  'orient', 'orientate', 'originate', 'ornament', 'orphan', 'oscillate', 'ossify', 'ostracize',
  'oust', 'out', 'outbid', 'outclass', 'outdistance', 'outdo', 'outface', 'outfit', 'outflank',
  'outgrow', 'outlast', 'outlaw', 'outline', 'outlive', 'outmaneuver', 'outnumber', 'outpace',
  'outperform', 'outplay', 'outpoint', 'outpost', 'output', 'outrage', 'outrank', 'outrun',
  'outsell', 'outshine', 'outsmart', 'outsource', 'outspend', 'outstay', 'outstrip', 'outvote',
  'outweigh', 'outwit', 'overachieve', 'overact', 'overarch', 'overawe', 'overbalance',
  'overbear', 'overbid', 'overbook', 'overbuild', 'overburden', 'overbuy', 'overcall',
  'overcapitalize', 'overcharge', 'overcloud', 'overcome', 'overcompensate', 'overcomplicate',
  'overcook', 'overcorrect', 'overcrowd', 'overdo', 'overdose', 'overdraft', 'overdraw',
  'overdress', 'overdrive', 'overeat', 'overemphasize', 'overestimate', 'overexert',
  'overexpose', 'overextend', 'overfeed', 'overflow', 'overfly', 'overgeneralize', 'overgrow',
  'overhang', 'overhaul', 'overhear', 'overheat', 'overindulge', 'overinvest', 'overjoy',
  'overlap', 'overlay', 'overleap', 'overlie', 'overload', 'overlook', 'overmaster', 'overmatch',
  'overpay', 'overplay', 'overpopulate', 'overpower', 'overpraise', 'overprice', 'overprint',
  'overproduce', 'overpromise', 'overprotect', 'overrate', 'overreach', 'overreact', 'override',
  'overrule', 'overrun', 'oversaw', 'oversee', 'oversell', 'overshadow', 'overshoot',
  'oversimplify', 'oversleep', 'overspend', 'overspill', 'overstate', 'overstay', 'overstep',
  'overstimulate', 'overstock', 'overstrain', 'overstress', 'overstretch', 'overstuff',
  'oversubscribe', 'oversupply', 'overtake', 'overtax', 'overthink', 'overthrow', 'overtime',
  'overtip', 'overtone', 'overtop', 'overtrain', 'overtrump', 'overturn', 'overuse', 'overvalue',
  'overwhelm', 'overwinter', 'overwork', 'overwrite', 'owe', 'own', 'oxidize', 'oxygenate',
  'pace', 'pacify', 'pack', 'package', 'pad', 'paddle', 'padlock', 'page', 'paginate', 'pain',
  'paint', 'pair', 'pal', 'palaver', 'pale', 'pall', 'palliate', 'palm', 'palpate', 'palpitate',
  'pamper', 'pan', 'pander', 'panel', 'panic', 'pant', 'pantomime', 'paper', 'parachute',
  'parade', 'paragon', 'parallel', 'paralyze', 'paraphrase', 'parboil', 'parcel', 'parch',
  'pardon', 'pare', 'parent', 'park', 'parlay', 'parley', 'parody', 'parole', 'parrot', 'parry',
  'parse', 'part', 'partake', 'participate', 'particularize', 'partition', 'partner', 'party',
  'pass', 'paste', 'pasteurize', 'pasture', 'pat', 'patch', 'patent', 'patrol', 'patronize',
  'patter', 'pattern', 'pause', 'pave', 'paw', 'pawn', 'pay', 'peak', 'peal', 'peck', 'pedal',
  'peddle', 'pee', 'peek', 'peel', 'peep', 'peer', 'peeve', 'peg', 'pelt', 'pen', 'penalize',
  'pencil', 'pend', 'penetrate', 'pension', 'people', 'pep', 'pepper', 'perceive', 'perch',
  'percolate', 'perfect', 'perforate', 'perform', 'perfume', 'perish', 'perjure', 'perk',
  'perm', 'permeate', 'permit', 'permute', 'perpetrate', 'perpetuate', 'perplex', 'persecute',
  'persevere', 'persist', 'personalize', 'personify', 'perspire', 'persuade', 'pertain',
  'perturb', 'peruse', 'pervade', 'pervert', 'pester', 'pet', 'peter', 'petition', 'petrify',
  'pettifog', 'phase', 'philosophize', 'phone', 'photocopy', 'photograph', 'photoshop',
  'phrase', 'pick', 'picket', 'pickle', 'picnic', 'picture', 'piddle', 'piece', 'pierce', 'pig',
  'pigeonhole', 'piggyback', 'pike', 'pile', 'pilfer', 'pill', 'pillage', 'pillar', 'pillory',
  'pillow', 'pilot', 'pimp', 'pin', 'pinch', 'pine', 'ping', 'pinion', 'pink', 'pinnacle',
  'pinpoint', 'pioneer', 'pip', 'pipe', 'pique', 'pirate', 'pirouette', 'piss', 'pit', 'pitch',
  'pitchfork', 'pity', 'pivot', 'pixelate', 'placate', 'place', 'plagiarize', 'plague', 'plait',
  'plan', 'plane', 'plank', 'plant', 'plaster', 'plasticize', 'plate', 'plateau', 'platform',
  'play', 'plead', 'please', 'pleat', 'pledge', 'plight', 'plod', 'plonk', 'plop', 'plot',
  'plough', 'plow', 'pluck', 'plug', 'plumb', 'plume', 'plummet', 'plump', 'plunder', 'plunge',
  'plunk', 'pluralize', 'ply', 'poach', 'pocket', 'pockmark', 'pod', 'podcast', 'point', 'poise',
  'poison', 'poke', 'polarize', 'pole', 'poleax', 'police', 'polish', 'poll', 'pollinate',
  'pollute', 'polymerize', 'pommel', 'ponder', 'pong', 'pontificate', 'pony', 'pooh', 'pool',
  'poop', 'pop', 'popularize', 'populate', 'pore', 'port', 'portend', 'portion', 'portray',
  'pose', 'posit', 'position', 'possess', 'post', 'postdate', 'postmark', 'postpone',
  'postulate', 'posture', 'pot', 'potter', 'pouch', 'poultice', 'pounce', 'pound', 'pour',
  'pout', 'powder', 'power', 'practice', 'practise', 'praise', 'prance', 'prank', 'prate',
  'prattle', 'pray', 'preach', 'prearrange', 'precede', 'precipitate', 'preclude', 'preconceive',
  'precondition', 'predate', 'predestine', 'predetermine', 'predicate', 'predict', 'predispose',
  'predominate', 'preempt', 'preen', 'preexist', 'prefabricate', 'preface', 'prefer', 'prefix',
  'preheat', 'prejudge', 'prejudice', 'preload', 'premeditate', 'premier', 'premiere', 'premise',
  'preoccupy', 'preordain', 'prep', 'prepackage', 'prepare', 'prepay', 'preplan', 'preponderate',
  'prepossess', 'preprogram', 'prerecord', 'preregister', 'presage', 'prescribe', 'prescreen',
  'preselect', 'present', 'preserve', 'preset', 'preside', 'press', 'pressure', 'pressurize',
  'presume', 'presuppose', 'pretend', 'pretest', 'prettify', 'prevail', 'prevaricate', 'prevent',
  'preview', 'prey', 'price', 'prick', 'prickle', 'pride', 'prim', 'prime', 'primp', 'print',
  'prioritize', 'prise', 'privatize', 'privilege', 'prize', 'probe', 'proceed', 'process',
  'proclaim', 'procrastinate', 'procreate', 'procure', 'prod', 'produce', 'profane', 'profess',
  'proffer', 'profile', 'profit', 'program', 'programme', 'progress', 'prohibit', 'project',
  'proliferate', 'prolong', 'promenade', 'promise', 'promote', 'prompt', 'promulgate', 'pronounce',
  'proof', 'proofread', 'prop', 'propagate', 'propel', 'prophesy', 'propitiate', 'proportion',
  'propose', 'proposition', 'propound', 'prorate', 'proscribe', 'prosecute', 'proselytize',
  'prospect', 'prosper', 'prostitute', 'prostrate', 'protect', 'protest', 'protract', 'protrude',
  'prove', 'provide', 'provision', 'provoke', 'prowl', 'prune', 'pry', 'psyche', 'psychoanalyze',
  'publicize', 'publish', 'pucker', 'puddle', 'puff', 'puke', 'pule', 'pull', 'pullulate',
  'pulp', 'pulsate', 'pulse', 'pulverize', 'pummel', 'pump', 'pun', 'punch', 'punctuate',
  'puncture', 'punish', 'punt', 'pup', 'pupate', 'purchase', 'puree', 'purge', 'purify', 'purl',
  'purloin', 'purple', 'purport', 'purpose', 'purr', 'purse', 'pursue', 'purvey', 'push',
  'pussyfoot', 'put', 'putrefy', 'putt', 'putter', 'putty', 'puzzle', 'pyramid', 'quack',
  'quadruple', 'quaff', 'quail', 'quake', 'qualify', 'quantify', 'quarantine', 'quarrel',
  'quarry', 'quarter', 'quarterback', 'quash', 'quaver', 'queer', 'quell', 'quench', 'query',
  'quest', 'question', 'queue', 'quibble', 'quicken', 'quiet', 'quieten', 'quill', 'quilt',
  'quip', 'quirk', 'quit', 'quiver', 'quiz', 'quote', 'rabbit', 'race', 'rack', 'racket',
  'radiate', 'radicalize', 'radio', 'raffle', 'raft', 'rag', 'rage', 'raid', 'rail', 'railroad',
  'rain', 'raise', 'rake', 'rally', 'ram', 'ramble', 'ramify', 'ramp', 'rampage', 'ranch',
  'randomize', 'range', 'rank', 'rankle', 'ransack', 'ransom', 'rant', 'rap', 'rape', 'rappel',
  'rarefy', 'rasp', 'rat', 'ratchet', 'rate', 'ratify', 'ration', 'rationalize', 'rattle',
  'ravage', 'rave', 'ravel', 'ravish', 'ray', 'raze', 'razor', 'reabsorb', 'reach', 'react',
  'reactivate', 'read', 'readapt', 'readjust', 'readmit', 'ready', 'reaffirm', 'realign',
  'realize', 'reallocate', 'ream', 'reanimate', 'reap', 'reappear', 'reapply', 'reappoint',
  'reappraise', 'rear', 'rearm', 'rearrange', 'reason', 'reassemble', 'reassert', 'reassess',
  'reassign', 'reassure', 'reattach', 'reawake', 'reawaken', 'rebalance', 'rebate', 'rebel',
  'rebind', 'reboot', 'reborn', 'rebound', 'rebrand', 'rebuff', 'rebuild', 'rebuke', 'rebut',
  'recalculate', 'recalibrate', 'recall', 'recant', 'recap', 'recapitalize', 'recapitulate',
  'recapture', 'recast', 'recede', 'receipt', 'receive', 'recess', 'recharge', 'recite',
  'reckon', 'reclaim', 'reclassify', 'recline', 'recode', 'recognize', 'recoil', 'recollect',
  'recombine', 'recommence', 'recommend', 'recommit', 'recompense', 'reconcile', 'recondition',
  'reconfigure', 'reconfirm', 'reconnect', 'reconnoiter', 'reconquer', 'reconsider',
  'reconstitute', 'reconstruct', 'reconvene', 'reconvert', 'record', 'recount', 'recoup',
  'recover', 'recreate', 'recriminate', 'recross', 'recruit', 'rectify', 'recuperate', 'recur',
  'recycle', 'redact', 'redden', 'redeem', 'redefine', 'redeploy', 'redesign', 'redevelop',
  'redirect', 'rediscover', 'redistribute', 'redo', 'redouble', 'redound', 'redraft', 'redraw',
  'redress', 'reduce', 'reduplicate', 'reef', 'reek', 'reel', 'reelect', 'reemerge', 'reemploy',
  'reenact', 'reengage', 'reengineer', 'reenter', 'reequip', 'reestablish', 'reevaluate',
  'reexamine', 'refashion', 'refer', 'referee', 'reference', 'refill', 'refinance', 'refine',
  'refinish', 'refit', 'reflect', 'refloat', 'refocus', 'refold', 'reforest', 'reform',
  'reformat', 'reformulate', 'refract', 'refrain', 'reframe', 'refresh', 'refrigerate', 'refuel',
  'refund', 'refurbish', 'refurnish', 'refuse', 'refute', 'regain', 'regale', 'regard',
  'regenerate', 'regiment', 'register', 'regress', 'regret', 'regroup', 'regrow', 'regularize',
  'regulate', 'regurgitate', 'rehabilitate', 'rehash', 'rehear', 'rehearse', 'reheat', 'rehire',
  'rehouse', 'reign', 'reignite', 'reimagine', 'reimburse', 'reimpose', 'rein', 'reincarnate',
  'reinforce', 'reinject', 'reinsert', 'reinstate', 'reinsure', 'reintegrate', 'reinterpret',
  'reintroduce', 'reinvent', 'reinvest', 'reinvestigate', 'reinvigorate', 'reissue', 'reiterate',
  'reject', 'rejig', 'rejigger', 'rejoice', 'rejoin', 'rejuvenate', 'rekindle', 'relabel',
  'relapse', 'relate', 'relaunch', 'relax', 'relay', 'release', 'relegate', 'relent', 'relight',
  'reline', 'relinquish', 'relish', 'relive', 'reload', 'relocate', 'rely', 'remain', 'remake',
  'remand', 'remap', 'remark', 'remarket', 'remarry', 'remaster', 'rematch', 'remediate',
  'remedy', 'remember', 'remind', 'reminisce', 'remit', 'remix', 'remodel', 'remold',
  'remonstrate', 'remortgage', 'remount', 'remove', 'remunerate', 'rename', 'rend', 'render',
  'rendezvous', 'renege', 'renegotiate', 'renew', 'renounce', 'renovate', 'rent', 'reopen',
  'reorder', 'reorganize', 'reorient', 'repack', 'repackage', 'repaint', 'repair', 'repatriate',
  'repay', 'repeal', 'repeat', 'repel', 'repent', 'rephrase', 'replace', 'replant', 'replay',
  'replenish', 'replicate', 'reply', 'repoint', 'report', 'repose', 'reposition', 'repossess',
  'reprehend', 'represent', 'repress', 'reprieve', 'reprimand', 'reprint', 'reproach',
  'reprocess', 'reproduce', 'reprogram', 'reprove', 'repudiate', 'repugn', 'repulse',
  'repurpose', 'repute', 'request', 'require', 'requisition', 'requite', 'reread', 'reroute',
  'rerun', 'resale', 'reschedule', 'rescind', 'rescue', 'research', 'reseat', 'resell',
  'resemble', 'resent', 'reserve', 'reset', 'resettle', 'reshape', 'reshoot', 'reshuffle',
  'reside', 'resign', 'resist', 'resize', 'reskill', 'resolve', 'resonate', 'resort', 'resound',
  'resource', 'respect', 'respire', 'respond', 'rest', 'restart', 'restate', 'restock',
  'restore', 'restrain', 'restrict', 'restring', 'restructure', 'resubmit', 'result', 'resume',
  'resupply', 'resurface', 'resurrect', 'resuscitate', 'retail', 'retain', 'retake', 'retaliate',
  'retard', 'retch', 'retell', 'retest', 'rethink', 'retire', 'retitle', 'retool', 'retort',
  'retouch', 'retrace', 'retract', 'retrain', 'retranslate', 'retransmit', 'retread', 'retreat',
  'retrench', 'retrieve', 'retrofit', 'retry', 'return', 'retype', 'reunify', 'reunite',
  'reupholster', 'reuse', 'rev', 'revalue', 'revamp', 'reveal', 'revel', 'revenge', 'reverberate',
  'revere', 'reverse', 'revert', 'review', 'revile', 'revise', 'revisit', 'revitalize', 'revive',
  'revoke', 'revolt', 'revolutionize', 'revolve', 'reward', 'rewire', 'reword', 'rework',
  'rewrite', 'rhapsodize', 'rhyme', 'rib', 'rice', 'rick', 'ricochet', 'rid', 'riddle', 'ride',
  'ridge', 'ridicule', 'riff', 'rifle', 'rift', 'rig', 'right', 'rightsize', 'rigidify', 'rile',
  'rim', 'ring', 'rinse', 'riot', 'rip', 'ripen', 'riposte', 'ripple', 'rise', 'risk', 'rival',
  'rivet', 'roam', 'roar', 'roast', 'rob', 'robe', 'rock', 'rocket', 'roil', 'roll', 'romance',
  'romanticize', 'romp', 'roof', 'rook', 'room', 'roost', 'root', 'rope', 'rot', 'rotate',
  'rouge', 'rough', 'roughen', 'roughhouse', 'round', 'rouse', 'roust', 'rout', 'route', 'rove',
  'row', 'rub', 'rubberneck', 'rubberstamp', 'rubbish', 'ruck', 'ruddle', 'rue', 'ruffle',
  'ruin', 'rule', 'rumble', 'ruminate', 'rummage', 'rumor', 'rumour', 'rumple', 'run', 'rupture',
  'rush', 'rust', 'rusticate', 'rustle', 'rut', 'sabotage', 'sack', 'sacrifice', 'sadden',
  'saddle', 'safeguard', 'sag', 'sail', 'saint', 'salaam', 'salt', 'salute', 'salvage', 'salve',
  'sample', 'sanctify', 'sanction', 'sand', 'sandbag', 'sandblast', 'sandpaper', 'sandwich',
  'sanitize', 'sap', 'sashay', 'sass', 'sate', 'satiate', 'satirize', 'satisfy', 'saturate',
  'sauce', 'saunter', 'saute', 'savage', 'save', 'savor', 'savour', 'saw', 'say', 'scab',
  'scaffold', 'scald', 'scale', 'scallop', 'scalp', 'scam', 'scamper', 'scan', 'scandalize',
  'scant', 'scapegoat', 'scar', 'scare', 'scarf', 'scarify', 'scarp', 'scatter', 'scavenge',
  'scent', 'schedule', 'scheme', 'schlep', 'schmooze', 'school', 'scintillate', 'scissor',
  'scoff', 'scold', 'scoop', 'scoot', 'scope', 'scorch', 'score', 'scorn', 'scotch', 'scour',
  'scourge', 'scout', 'scowl', 'scrabble', 'scram', 'scramble', 'scrap', 'scrape', 'scratch',
  'scrawl', 'scream', 'screech', 'screen', 'screw', 'scribble', 'scribe', 'scrimmage', 'scrimp',
  'script', 'scroll', 'scrounge', 'scrub', 'scrunch', 'scruple', 'scrutinize', 'scud', 'scuff',
  'scuffle', 'scull', 'sculpt', 'sculpture', 'scum', 'scupper', 'scurry', 'scuttle', 'scythe',
  'seal', 'seam', 'sear', 'search', 'season', 'seat', 'secede', 'seclude', 'second', 'secrete',
  'section', 'secularize', 'secure', 'sedate', 'seduce', 'see', 'seed', 'seek', 'seem', 'seep',
  'seesaw', 'seethe', 'segment', 'segregate', 'segue', 'seize', 'select', 'sell', 'semaphore',
  'send', 'sense', 'sensationalize', 'sensitize', 'sentence', 'separate', 'sequence', 'sequester',
  'serenade', 'serialize', 'sermonize', 'serve', 'service', 'set', 'settle', 'sever', 'sew',
  'shack', 'shackle', 'shade', 'shadow', 'shaft', 'shag', 'shake', 'sham', 'shamble', 'shame',
  'shampoo', 'shanghai', 'shank', 'shape', 'share', 'shark', 'sharpen', 'shatter', 'shave',
  'shear', 'sheathe', 'shed', 'sheer', 'sheet', 'shell', 'shellac', 'shelter', 'shelve',
  'shepherd', 'shield', 'shift', 'shill', 'shimmer', 'shimmy', 'shin', 'shine', 'shingle',
  'shinny', 'ship', 'shipwreck', 'shirk', 'shirt', 'shiver', 'shoal', 'shock', 'shoe', 'shoehorn',
  'shoo', 'shoot', 'shop', 'shoplift', 'shore', 'short', 'shortchange', 'shortcut', 'shorten',
  'shorthand', 'shortlist', 'shoulder', 'shout', 'shove', 'shovel', 'show', 'showboat',
  'showcase', 'shower', 'shred', 'shriek', 'shrill', 'shrimp', 'shrine', 'shrink', 'shrivel',
  'shroud', 'shrug', 'shuck', 'shudder', 'shuffle', 'shun', 'shunt', 'shush', 'shut', 'shutter',
  'shuttle', 'shy', 'sibilate', 'sic', 'sick', 'sicken', 'side', 'sideline', 'sideswipe',
  'sidestep', 'sidetrack', 'sidle', 'sieve', 'sift', 'sigh', 'sight', 'sightsee', 'sign',
  'signal', 'signalize', 'signify', 'signpost', 'silence', 'silhouette', 'silk', 'silt',
  'silver', 'simmer', 'simper', 'simplify', 'simulate', 'simulcast', 'sin', 'sing', 'singe',
  'single', 'sink', 'sip', 'siphon', 'sire', 'sit', 'site', 'situate', 'size', 'sizzle',
  'skate', 'skateboard', 'skedaddle', 'sketch', 'skew', 'skewer', 'ski', 'skid', 'skim', 'skimp',
  'skin', 'skip', 'skipper', 'skirmish', 'skirt', 'skitter', 'skulk', 'sky', 'skyrocket',
  'slack', 'slacken', 'slag', 'slake', 'slam', 'slander', 'slang', 'slant', 'slap', 'slash',
  'slat', 'slate', 'slather', 'slaughter', 'slave', 'slaver', 'slay', 'sled', 'sledge', 'sleek',
  'sleep', 'sleepwalk', 'sleet', 'sleeve', 'slew', 'slice', 'slick', 'slide', 'slight', 'slim',
  'slime', 'sling', 'slink', 'slip', 'slit', 'slither', 'slobber', 'slog', 'slop', 'slope',
  'slosh', 'slot', 'slouch', 'slough', 'slow', 'sludge', 'slug', 'sluice', 'slum', 'slumber',
  'slump', 'slur', 'slurp', 'smack', 'smart', 'smash', 'smatter', 'smear', 'smell', 'smelt',
  'smile', 'smirch', 'smirk', 'smite', 'smith', 'smock', 'smoke', 'smolder', 'smoulder', 'smooch',
  'smooth', 'smother', 'smudge', 'smuggle', 'snack', 'snaffle', 'snag', 'snail', 'snake', 'snap',
  'snare', 'snarf', 'snarl', 'snatch', 'sneak', 'sneer', 'sneeze', 'snicker', 'sniff', 'sniffle',
  'snigger', 'snip', 'snipe', 'snitch', 'snivel', 'snog', 'snoop', 'snooze', 'snore', 'snorkel',
  'snort', 'snow', 'snowball', 'snowboard', 'snowmobile', 'snowplow', 'snub', 'snuff', 'snuffle',
  'snug', 'snuggle', 'soak', 'soap', 'soar', 'sob', 'sober', 'socialize', 'sock', 'sod',
  'sodomize', 'soften', 'soil', 'sojourn', 'solace', 'solder', 'soldier', 'sole', 'solemnize',
  'solicit', 'solidify', 'solo', 'solve', 'somersault', 'soothe', 'sop', 'sorrow', 'sort',
  'sough', 'sound', 'soundproof', 'soup', 'sour', 'source', 'souse', 'sow', 'space', 'spade',
  'spackle', 'spam', 'span', 'spangle', 'spank', 'spar', 'spare', 'spark', 'sparkle', 'spasm',
  'spat', 'spatter', 'spawn', 'spay', 'speak', 'spear', 'spearhead', 'specialize', 'specify',
  'speck', 'speckle', 'spectate', 'speculate', 'speed', 'spell', 'spellbind', 'spellcheck',
  'spend', 'spew', 'sphere', 'spice', 'spiel', 'spike', 'spill', 'spin', 'spindle', 'spiral',
  'spirit', 'spit', 'spite', 'splash', 'splatter', 'splay', 'splice', 'splint', 'splinter',
  'split', 'splotch', 'splurge', 'splutter', 'spoil', 'spoke', 'sponge', 'sponsor', 'spoof',
  'spook', 'spool', 'spoon', 'spoonfeed', 'sport', 'spot', 'spotlight', 'spout', 'sprain',
  'sprawl', 'spray', 'spread', 'spree', 'sprig', 'spring', 'springboard', 'sprinkle', 'sprint',
  'spritz', 'sprout', 'spruce', 'spud', 'spume', 'spur', 'spurn', 'spurt', 'sputter', 'spy',
  'squabble', 'squad', 'squall', 'squander', 'square', 'squash', 'squat', 'squawk', 'squeak',
  'squeal', 'squeegee', 'squeeze', 'squelch', 'squint', 'squire', 'squirm', 'squirt', 'squish',
  'stab', 'stabilize', 'stable', 'stack', 'staff', 'stage', 'stagger', 'stagnate', 'stain',
  'stake', 'stale', 'stalemate', 'stalk', 'stall', 'stammer', 'stamp', 'stampede', 'stanch',
  'stand', 'standardize', 'staple', 'star', 'starch', 'stare', 'start', 'startle', 'starve',
  'stash', 'state', 'station', 'staunch', 'stave', 'stay', 'steady', 'steal', 'steam', 'steamroll',
  'steamroller', 'steel', 'steep', 'steepen', 'steer', 'stem', 'stencil', 'step', 'stereotype',
  'sterilize', 'stew', 'stick', 'stickle', 'stiff', 'stiffen', 'stifle', 'stigmatize', 'still',
  'stilt', 'stimulate', 'sting', 'stink', 'stint', 'stipple', 'stipulate', 'stir', 'stitch',
  'stock', 'stockade', 'stockpile', 'stoke', 'stomach', 'stomp', 'stone', 'stonewall', 'stooge',
  'stool', 'stoop', 'stop', 'stopper', 'stopple', 'storage', 'store', 'storm', 'story', 'stow',
  'straddle', 'strafe', 'straggle', 'straighten', 'strain', 'straiten', 'strand', 'strangle',
  'strap', 'stratify', 'straw', 'stray', 'streak', 'stream', 'streamline', 'strengthen',
  'stress', 'stretch', 'stretcher', 'strew', 'striate', 'striddle', 'stride', 'strike', 'string',
  'strip', 'stripe', 'strive', 'stroke', 'stroll', 'strop', 'structure', 'struggle', 'strum',
  'strut', 'stub', 'stucco', 'stud', 'study', 'stuff', 'stultify', 'stumble', 'stump', 'stun',
  'stunt', 'stupefy', 'stutter', 'style', 'stylize', 'stymie', 'sub', 'subcontract', 'subdivide',
  'subdue', 'subedit', 'subject', 'subjoin', 'subjugate', 'sublease', 'sublet', 'sublimate',
  'sublime', 'submerge', 'submit', 'subordinate', 'suborn', 'subpoena', 'subscribe', 'subside',
  'subsidize', 'subsist', 'substantiate', 'substitute', 'subsume', 'subtend', 'subtract',
  'subvert', 'succeed', 'succor', 'succour', 'succumb', 'suck', 'suckle', 'suction', 'sue',
  'suffer', 'suffice', 'suffocate', 'suffuse', 'sugar', 'sugarcoat', 'suggest', 'suit', 'sulk',
  'sully', 'sum', 'summarize', 'summate', 'summer', 'summit', 'summon', 'sun', 'sunbathe',
  'sunburn', 'sunder', 'sup', 'superannuate', 'supercharge', 'superimpose', 'superintend',
  'supersede', 'supervene', 'supervise', 'supplant', 'supple', 'supplement', 'supplicate',
  'supply', 'support', 'suppose', 'suppress', 'suppurate', 'surcharge', 'surf', 'surface',
  'surfeit', 'surge', 'surmise', 'surmount', 'surpass', 'surprise', 'surrender', 'surround',
  'surveil', 'survey', 'survive', 'suspect', 'suspend', 'sustain', 'suture', 'swab', 'swaddle',
  'swag', 'swagger', 'swallow', 'swamp', 'swan', 'swank', 'swap', 'swarm', 'swat', 'swathe',
  'sway', 'swear', 'sweat', 'sweep', 'sweeten', 'swell', 'swelter', 'swerve', 'swig', 'swill',
  'swim', 'swindle', 'swing', 'swipe', 'swirl', 'swish', 'switch', 'swivel', 'swoon', 'swoop',
  'swoosh', 'swot', 'symbolize', 'sympathize', 'symphonize', 'sync', 'synchronize', 'syndicate',
  'synergize', 'synthesize', 'syringe', 'systematize', 'tab', 'table', 'tabulate', 'tack',
  'tackle', 'tag', 'tail', 'tailgate', 'tailor', 'taint', 'take', 'talk', 'tally', 'tame',
  'tamp', 'tamper', 'tan', 'tangle', 'tango', 'tank', 'tantalize', 'tap', 'tape', 'taper', 'tar',
  'target', 'tariff', 'tarmac', 'tarnish', 'tarry', 'tart', 'task', 'tassel', 'taste', 'tatter',
  'tattle', 'tattoo', 'taunt', 'tauten', 'tax', 'taxi', 'teach', 'team', 'tear', 'tease', 'tee',
  'teem', 'teeter', 'teethe', 'telecast', 'telecommute', 'teleconference', 'telegraph',
  'telemarket', 'telemeter', 'telephone', 'teleport', 'telescope', 'televise', 'telex', 'tell',
  'temp', 'temper', 'temporize', 'tempt', 'tenant', 'tend', 'tender', 'tenderize', 'tense',
  'tent', 'term', 'terminate', 'terrace', 'terrify', 'terrorize', 'test', 'testify', 'tether',
  'text', 'thank', 'thatch', 'thaw', 'theorize', 'thicken', 'thieve', 'thin', 'think', 'thirst',
  'thrash', 'thread', 'threaten', 'thresh', 'thrill', 'thrive', 'throb', 'throng', 'throttle',
  'throw', 'thrum', 'thrust', 'thud', 'thumb', 'thumbtack', 'thump', 'thunder', 'thwack',
  'thwart', 'tick', 'ticket', 'tickle', 'tide', 'tidy', 'tie', 'tiff', 'tighten', 'tile', 'till',
  'tilt', 'time', 'tin', 'tincture', 'tinge', 'tingle', 'tinker', 'tinkle', 'tinsel', 'tint',
  'tip', 'tipple', 'tiptoe', 'tire', 'tissue', 'tithe', 'titillate', 'title', 'titter', 'toady',
  'toast', 'toboggan', 'toddle', 'toe', 'tog', 'toggle', 'toil', 'toke', 'token', 'tolerate',
  'toll', 'tomahawk', 'tomb', 'tone', 'tongue', 'tonify', 'tool', 'toot', 'tootle', 'top',
  'topple', 'torch', 'torment', 'torpedo', 'torque', 'torture', 'toss', 'tot', 'total',
  'totalize', 'tote', 'totter', 'touch', 'toughen', 'tour', 'tousle', 'tout', 'tow', 'towel',
  'tower', 'toy', 'trace', 'track', 'trade', 'trademark', 'traduce', 'traffic', 'trail', 'train',
  'traipse', 'trammel', 'tramp', 'trample', 'trampoline', 'tranquilize', 'transact', 'transcend',
  'transcribe', 'transduce', 'transfer', 'transfigure', 'transfix', 'transform', 'transfuse',
  'transgress', 'tranship', 'transit', 'transition', 'translate', 'transliterate', 'translocate',
  'transmit', 'transmogrify', 'transmute', 'transpire', 'transplant', 'transport', 'transpose',
  'transship', 'trap', 'trash', 'traumatize', 'travail', 'travel', 'traverse', 'travesty',
  'trawl', 'tread', 'treasure', 'treat', 'treble', 'tree', 'trek', 'trellis', 'tremble',
  'trench', 'trend', 'trepan', 'trespass', 'triangulate', 'trick', 'trickle', 'trifle',
  'trigger', 'trill', 'trim', 'trip', 'triple', 'triplicate', 'triumph', 'trivialize', 'troll',
  'tromp', 'troop', 'trot', 'trouble', 'troubleshoot', 'trounce', 'troupe', 'trouser', 'trowel',
  'truant', 'truck', 'trudge', 'true', 'trump', 'trumpet', 'truncate', 'trundle', 'trunk',
  'truss', 'trust', 'try', 'tub', 'tube', 'tuck', 'tucker', 'tuft', 'tug', 'tumble', 'tume',
  'tune', 'tunnel', 'turbocharge', 'turf', 'turn', 'turtle', 'tusk', 'tussle', 'tut', 'tutor',
  'twang', 'tweak', 'tweedle', 'tweet', 'twiddle', 'twig', 'twine', 'twinge', 'twinkle', 'twirl',
  'twist', 'twit', 'twitch', 'twitter', 'two-step', 'type', 'typecast', 'typeset', 'typewrite',
  'typify', 'tyrannize', 'ulcerate', 'ululate', 'umpire', 'unarm', 'unbalance', 'unbar',
  'unbear', 'unbend', 'unbind', 'unblock', 'unbolt', 'unbosom', 'unbox', 'unbraid', 'unbridle',
  'unbuckle', 'unbundle', 'unburden', 'unbutton', 'uncap', 'unchain', 'unclasp', 'unclench',
  'unclip', 'uncloak', 'unclog', 'unclothe', 'unclutter', 'uncoil', 'uncork', 'uncouple',
  'uncover', 'uncross', 'uncurl', 'undercut', 'underestimate', 'underexpose', 'underfeed',
  'underfund', 'undergird', 'undergo', 'underlie', 'underline', 'undermine', 'underpay',
  'underperform', 'underpin', 'underplay', 'underprice', 'underquote', 'underrate',
  'underscore', 'undersell', 'undershoot', 'undersign', 'underspend', 'understand', 'understate',
  'understudy', 'undertake', 'undervalue', 'underwrite', 'undo', 'undock', 'undrape', 'undress',
  'undulate', 'unearth', 'unfasten', 'unfit', 'unfix', 'unfold', 'unfreeze', 'unfurl', 'unglue',
  'unhand', 'unharness', 'unhinge', 'unhitch', 'unhook', 'unhorse', 'unify', 'uninstall',
  'unionize', 'unite', 'universalize', 'unknot', 'unlace', 'unlash', 'unlatch', 'unlearn',
  'unleash', 'unlink', 'unload', 'unlock', 'unloosen', 'unmake', 'unman', 'unmask', 'unmoor',
  'unmuffle', 'unmuzzle', 'unnerve', 'unpack', 'unpick', 'unpin', 'unplug', 'unravel', 'unreel',
  'unroll', 'unroot', 'unsaddle', 'unscramble', 'unscrew', 'unseal', 'unseat', 'unsettle',
  'unshackle', 'unsheathe', 'unship', 'unsnap', 'unsnarl', 'unstick', 'unstop', 'unstrap',
  'unstring', 'unstuff', 'untangle', 'untie', 'unveil', 'unwarp', 'unweave', 'unwind', 'unwrap',
  'unwrite', 'unzip', 'up', 'upbraid', 'upbuild', 'upcast', 'update', 'upend', 'upgrade',
  'upheave', 'uphold', 'upholster', 'uplift', 'upload', 'upmarket', 'upraise', 'uprear',
  'upright', 'uprise', 'uproot', 'upscale', 'upsell', 'upset', 'upshift', 'upsize', 'upskill',
  'upstage', 'upstart', 'upsurge', 'upswell', 'upswing', 'uptake', 'uptick', 'uptilt', 'upturn',
  'urbanize', 'urge', 'urinate', 'use', 'usher', 'usurp', 'utilize', 'utter', 'vacate',
  'vacation', 'vaccinate', 'vacillate', 'vacuum', 'vagabond', 'valet', 'validate', 'value',
  'vamp', 'vandalize', 'vanish', 'vanquish', 'vaporize', 'variegate', 'varnish', 'vary',
  'vascularize', 'vault', 'vaunt', 'vector', 'veer', 'vegetate', 'veil', 'vein', 'velcro',
  'vend', 'veneer', 'venerate', 'vent', 'ventilate', 'venture', 'verbalize', 'verge', 'verify',
  'vermiculate', 'verse', 'versify', 'version', 'vest', 'vet', 'veto', 'vex', 'vibrate',
  'victimize', 'video', 'videotape', 'vie', 'view', 'vilify', 'vindicate', 'violate', 'visit',
  'visor', 'visualize', 'vitalize', 'vitiate', 'vitrify', 'vituperate', 'vivify', 'vivisect',
  'vocalize', 'voice', 'void', 'volatilize', 'volley', 'volt', 'volunteer', 'vomit', 'voodoo',
  'vote', 'vouch', 'vouchsafe', 'vow', 'vowelize', 'voyage', 'vulcanize', 'vulgarize', 'wad',
  'waddle', 'wade', 'wafer', 'waffle', 'waft', 'wag', 'wage', 'wager', 'waggle', 'wail', 'wait',
  'waive', 'wake', 'waken', 'walk', 'wall', 'wallop', 'wallow', 'wallpaper', 'waltz', 'wander',
  'wane', 'wangle', 'want', 'war', 'warble', 'ward', 'warehouse', 'warm', 'warn', 'warp',
  'warrant', 'wash', 'waste', 'watch', 'water', 'waterlog', 'watermark', 'waterproof',
  'waterski', 'wave', 'waver', 'wax', 'waylay', 'weaken', 'wean', 'weaponize', 'wear', 'weary',
  'weasel', 'weather', 'weatherize', 'weatherproof', 'weave', 'web', 'wed', 'wedge', 'wee',
  'weed', 'weekend', 'weep', 'weigh', 'weight', 'weird', 'welcome', 'weld', 'well', 'welsh',
  'welt', 'welter', 'wench', 'wend', 'west', 'westernize', 'wet', 'whack', 'whale', 'wham',
  'whap', 'wharf', 'wheedle', 'wheel', 'wheeze', 'whelm', 'whelp', 'whet', 'whiff', 'while',
  'whimper', 'whine', 'whinny', 'whip', 'whipsaw', 'whir', 'whirl', 'whirlpool', 'whirr',
  'whisk', 'whisper', 'whistle', 'white', 'whiten', 'whitewash', 'whittle', 'whiz', 'whizz',
  'whoop', 'whoosh', 'whop', 'whore', 'whorl', 'wick', 'widen', 'widow', 'wield', 'wig',
  'wiggle', 'wigwag', 'wildcat', 'wile', 'will', 'wilt', 'wimp', 'win', 'wince', 'winch',
  'wind', 'window', 'windsurf', 'wine', 'wing', 'wink', 'winkle', 'winnow', 'winter', 'winterize',
  'wipe', 'wire', 'wiretap', 'wisecrack', 'wish', 'wisp', 'wit', 'witch', 'withdraw', 'wither',
  'withhold', 'withstand', 'witness', 'witter', 'wobble', 'wolf', 'womanize', 'wonder', 'woo',
  'wood', 'woof', 'woolgather', 'woosh', 'word', 'work', 'worm', 'worry', 'worsen', 'worship',
  'worst', 'worth', 'wound', 'wow', 'wrack', 'wrangle', 'wrap', 'wreak', 'wreathe', 'wreck',
  'wrench', 'wrest', 'wrestle', 'wrick', 'wriggle', 'wring', 'wrinkle', 'wrist', 'write',
  'writhe', 'wrong', 'wrongfoot', 'wrought', 'wry', 'xerox', 'xray', 'yack', 'yak', 'yammer',
  'yank', 'yap', 'yard', 'yarn', 'yaw', 'yawl', 'yawn', 'yawp', 'yean', 'yearn', 'yeast', 'yell',
  'yellow', 'yelp', 'yen', 'yield', 'yip', 'yodel', 'yoke', 'yomp', 'yowl', 'yuck', 'yuk',
  'yuppify', 'zap', 'zero', 'zest', 'zigzag', 'zinc', 'zing', 'zip', 'zipper', 'zone', 'zonk',
  'zoom',
]);

// Words before "to" where "to" is a PREPOSITION (meaning the word after "to" is a NOUN, not a verb!)
const PREP_TO_PRECEDERS = new Set([
  'lead', 'leads', 'led', 'leading', 'due', 'owing', 'prior', 'according', 'thanks', 'subject',
  'prone', 'susceptible', 'immune', 'vulnerable', 'sensitive', 'exposed', 'committed', 'dedicated',
  'devoted', 'related', 'connected', 'linked', 'tied', 'attached', 'adjacent', 'close', 'next',
  'near', 'akin', 'similar', 'comparable', 'equivalent', 'tantamount', 'conducive', 'central',
  'essential', 'vital', 'critical', 'key', 'crucial', 'harmful', 'detrimental', 'beneficial',
  'preferable', 'inferior', 'superior', 'contrary', 'opposed', 'hostile', 'indifferent', 'blind',
  'deaf', 'open', 'closed', 'limited', 'restricted', 'confined', 'tailored', 'adapted', 'geared',
  'aligned', 'attuned', 'accustomed', 'used', 'back', 'down', 'up', 'over', 'out', 'in', 'into',
  'onto', 'access', 'approach', 'response', 'reaction', 'reply', 'answer', 'solution', 'guide',
  'introduction', 'preface', 'prelude', 'gateway', 'path', 'pathway', 'road', 'route', 'way',
  'bridge', 'link', 'tie', 'connection', 'relation', 'reference', 'allusion', 'tribute', 'homage',
  'testament', 'witness', 'threat', 'risk', 'danger', 'challenge', 'barrier', 'obstacle',
  'impediment', 'hindrance', 'resistance', 'opposition', 'objection', 'exception', 'alternative',
  'complement', 'supplement', 'addition', 'sequel', 'successor', 'precursor', 'antidote',
  'remedy', 'cure', 'exposure', 'sensitivity', 'vulnerability', 'susceptibility', 'proximity',
  'adherence', 'commitment', 'dedication', 'devotion', 'loyalty', 'allegiance', 'obedience',
  'conformity', 'submission', 'indifference', 'aversion', 'hostility', 'antipathy', 'attraction',
  'attachment', 'addiction', 'attention', 'regard', 'respect', 'transition', 'shift', 'move',
  'switch', 'change', 'return', 'migration', 'conversion', 'adaptation', 'adjustment', 'reaction',
  'contribution', 'attribution', 'allocation', 'distribution', 'assignment', 'delegation',
  'submission', 'admission', 'entry', 'invitation', 'welcome', 'farewell', 'goodbye', 'from',
  'go', 'goes', 'went', 'going', 'gone', 'come', 'comes', 'came', 'coming', 'get', 'gets', 'got',
  'turn', 'turns', 'turned', 'point', 'points', 'pointed', 'refer', 'refers', 'referred',
  'listen', 'listens', 'listened', 'talk', 'talks', 'talked', 'speak', 'speaks', 'spoke',
  'respond', 'responds', 'responded', 'react', 'reacts', 'reacted', 'reply', 'replies', 'replied',
  'object', 'objects', 'objected', 'adapt', 'adapts', 'adapted', 'adjust', 'adjusts', 'adjusted',
  'adhere', 'adheres', 'adhered', 'conform', 'conforms', 'conformed', 'subscribe', 'subscribes',
  'contribute', 'contributes', 'contributed', 'belong', 'belongs', 'belonged', 'amount', 'amounts',
  'resort', 'resorts', 'resorted', 'cater', 'caters', 'catered', 'yield', 'yields', 'yielded',
  'succumb', 'succumbs', 'succumbed', 'give', 'gives', 'gave', 'send', 'sends', 'sent', 'bring',
  'brings', 'brought', 'take', 'takes', 'took', 'carry', 'carries', 'carried', 'add', 'adds',
  'added', 'apply', 'applies', 'applied', 'assign', 'assigns', 'assigned', 'allocate', 'allocates',
  'attribute', 'attributes', 'attributed', 'compare', 'compares', 'compared', 'relate', 'relates',
  'link', 'links', 'linked', 'tie', 'ties', 'tied', 'connect', 'connects', 'connected', 'expose',
  'exposes', 'exposed', 'introduce', 'introduces', 'introduced', 'prefer', 'prefers', 'preferred',
  'reduce', 'reduces', 'reduced', 'limit', 'limits', 'limited', 'restrict', 'restricts',
  'confine', 'confines', 'devote', 'devotes', 'dedicate', 'dedicates', 'commit', 'commits',
  'entrust', 'entrusts', 'hand', 'hands', 'pass', 'passes', 'show', 'shows', 'explain', 'explains',
  'describe', 'describes', 'report', 'reports', 'appeal', 'appeals', 'apply', 'attend', 'stick',
  'sticks', 'stuck', 'cling', 'clings', 'clung', 'hold', 'holds', 'held', 'rise', 'rises', 'rose',
  'drop', 'drops', 'fall', 'falls', 'fell', 'climb', 'climbs', 'jump', 'jumps', 'soar', 'soars',
  'sink', 'sinks', 'sank', 'fly', 'flies', 'flew', 'drive', 'drives', 'drove', 'walk', 'walks',
  'travel', 'travels', 'move', 'moves', 'moved', 'shift', 'shifts', 'shifted', 'switch', 'switches',
  'return', 'returns', 'returned', 'head', 'heads', 'headed', 'lead', 'feed', 'feeds', 'fed',
  'spill', 'spills', 'spilled', 'play', 'plays', 'pay', 'pays', 'paid', 'owe', 'owes', 'owed',
]);

const DETERMINERS = new Set([
  'a', 'an', 'the', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that', 'these',
  'those', 'some', 'any', 'every', 'each', 'another', 'no', 'many', 'much', 'few', 'several',
  'both', 'such', 'whose', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'first', 'second', 'third',
]);

const MODALS_AND_AUX = new Set([
  'can', 'could', 'will', 'would', 'should', 'must', 'may', 'might', 'shall', "can't", "couldn't",
  "won't", "wouldn't", "shouldn't", "mustn't", 'do', 'does', 'did', "don't", "doesn't", "didn't",
  "i'll", "you'll", "we'll", "they'll", "he'll", "she'll", "it'll", "i'd", "you'd", "we'd",
  "they'd", "he'd", "she'd", 'cannot', 'never', 'always', 'please', "let's",
]);

const LINKING_VERBS = new Set([
  'be', 'am', 'is', 'are', 'was', 'were', 'been', 'being', "i'm", "you're", "he's", "she's",
  "it's", "we're", "they're", "that's", "isn't", "aren't", "wasn't", "weren't", 'seem', 'seems',
  'seemed', 'feel', 'feels', 'felt', 'look', 'looks', 'looked', 'sound', 'sounds', 'sounded',
  'become', 'becomes', 'became', 'remain', 'remains', 'remained', 'stay', 'stays', 'stayed',
  'appear', 'appears', 'appeared', 'prove', 'proves', 'proved', 'get', 'gets', 'got', 'grow',
  'grows', 'grew', 'turn', 'turns', 'turned', 'taste', 'tastes', 'smell', 'smells',
]);

const INTENSIFIERS = new Set([
  'very', 'so', 'too', 'quite', 'pretty', 'rather', 'extremely', 'highly', 'purely', 'strictly',
  'completely', 'totally', 'utterly', 'deeply', 'truly', 'fairly', 'remarkably', 'particularly',
  'especially', 'equally', 'increasingly', 'overly', 'unduly', 'genuinely', 'inherently',
  'fundamentally', 'largely', 'mostly', 'slightly', 'somewhat', 'mildly', 'acutely', 'keenly',
  'sharply', 'deeply', 'broadly', 'widely', 'heavily', 'strongly', 'firmly', 'clearly',
  'obviously', 'visibly', 'notably', 'strikingly', 'surprisingly', 'remarkably', 'refreshingly',
  'statistically', 'economically', 'politically', 'emotionally', 'financially', 'culturally',
  'technically', 'socially', 'environmentally', 'ethically', 'morally', 'legally', 'psychologically',
  'structurally', 'systemically', 'historically', 'logically', 'intellectually', 'more', 'most',
  'less', 'least', 'as', 'how',
]);

const POST_NOUN_BOUNDARY = new Set([
  'is', 'are', 'was', 'were', 'has', 'have', 'had', 'can', 'could', 'will', 'would', 'should',
  'must', 'may', 'might', 'do', 'does', 'did', "isn't", "aren't", "wasn't", "weren't", "hasn't",
  "haven't", "hadn't", "can't", "won't", "wouldn't", "shouldn't", "don't", "doesn't", "didn't",
  'in', 'on', 'at', 'of', 'for', 'to', 'with', 'by', 'from', 'about', 'between', 'through',
  'under', 'over', 'into', 'around', 'after', 'before', 'against', 'across', 'during', 'without',
  'within', 'toward', 'towards', 'among', 'amid', 'behind', 'beyond', 'near', 'per',
  'via', 'and', 'or', 'but', 'that', 'which', 'who', 'whom', 'whose', 'while', 'when', 'where',
  'if', 'because', 'although', 'though', 'unless', 'until', 'as', 'than', 'yet', 'so', 'nor',
  'today', 'tomorrow', 'yesterday', 'tonight', 'now', 'here', 'there', 'soon', 'again', 'already',
  'too', 'either', 'please', 'daily', 'weekly', 'monthly', 'yearly', 'annually', 'ago', 'away',
  'back', 'online', 'offline', 'early', 'late', 'often', 'always', 'never', 'sometimes', 'every',
]);

const TRANSITIVE_OBJECT_PRECEDERS = new Set([
  'like', 'likes', 'liked', 'love', 'loves', 'loved', 'hate', 'hates', 'hated',
  'eat', 'eats', 'ate', 'eating', 'drink', 'drinks', 'drank', 'drinking',
  'want', 'wants', 'wanted', 'need', 'needs', 'needed', 'prefer', 'prefers', 'preferred',
  'have', 'has', 'had', 'having', 'buy', 'buys', 'bought', 'buying', 'sell', 'sells', 'sold',
  'order', 'orders', 'ordered', 'cook', 'cooks', 'cooked', 'serve', 'serves', 'served',
  'bring', 'brings', 'brought', 'send', 'sends', 'sent', 'use', 'uses', 'used',
  'wear', 'wears', 'wore', 'wearing', 'enjoy', 'enjoys', 'enjoyed', 'offer', 'offers', 'offered',
  'share', 'shares', 'shared', 'save', 'saves', 'saved', 'spend', 'spends', 'spent',
  'lose', 'loses', 'lost', 'find', 'finds', 'found', 'give', 'gives', 'gave',
  'make', 'makes', 'made', 'take', 'takes', 'took', 'carry', 'carries', 'carried',
  'check', 'checks', 'checked', 'read', 'reads', 'write', 'writes', 'wrote',
  'watch', 'watches', 'watched', 'see', 'sees', 'saw', 'hear', 'hears', 'heard',
]);

const PREPOSITIONS_SET = new Set([
  'in', 'on', 'at', 'of', 'for', 'to', 'with', 'by', 'from', 'about', 'between', 'through',
  'under', 'over', 'into', 'onto', 'around', 'after', 'before', 'against', 'across', 'during',
  'without', 'within', 'toward', 'towards', 'among', 'amid', 'amidst', 'behind', 'beyond',
  'beneath', 'beside', 'near', 'off', 'out', 'up', 'down', 'per', 'via', 'since', 'until', 'despite',
]);

const SUBJECT_PRONOUNS = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they', 'who', 'that', 'which']);

const PHRASAL_PARTICLES = new Set([
  'up', 'down', 'in', 'out', 'on', 'off', 'over', 'back', 'away', 'around', 'through', 'into',
  'onto', 'for', 'with', 'to', 'from', 'by', 'at', 'about', 'after', 'against', 'along', 'apart',
  'aside', 'ahead', 'forward', 'together', 'across', 'behind', 'under', 'upon', 'of', 'as',
]);

const ADJ_PREP_SUFFIXES = new Set([
  'to', 'with', 'in', 'on', 'of', 'for', 'at', 'from', 'about', 'by', 'over',
]);

function normalizeText(s: string): string {
  return s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').trim();
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildInflectionPattern(word: string): string {
  const w = escapeRe(word);
  if (word.includes(' ') || word.includes('-')) return w;
  const variants = new Set<string>([w, `${w}s`, `${w}es`, `${w}ed`, `${w}ing`]);
  if (word.endsWith('e') && word.length > 2) {
    const stem = escapeRe(word.slice(0, -1));
    variants.add(`${stem}ed`);
    variants.add(`${stem}ing`);
    variants.add(`${w}d`);
  }
  if (word.endsWith('y') && word.length > 2 && !/[aeiou]y$/.test(word)) {
    const stem = escapeRe(word.slice(0, -1));
    variants.add(`${stem}ies`);
    variants.add(`${stem}ied`);
  }
  if (word.length >= 3 && /[aeiou][bcdfgklmnprtvz]$/.test(word)) {
    const last = word[word.length - 1];
    variants.add(`${w}${last}ed`);
    variants.add(`${w}${last}ing`);
  }
  return Array.from(variants).join('|');
}

interface ExampleContext {
  matched: string;
  prev2: string;
  prev1: string;
  next1: string;
  next2: string;
  followedByPunct: boolean;
  isSentenceStart: boolean;
}

function findInExample(rawWord: string, exampleEn?: string): ExampleContext | null {
  if (!exampleEn) return null;
  const cleanEx = normalizeText(exampleEn);
  const lowerWord = normalizeText(rawWord)
    .replace(/\[[^\]]+\]/g, '')
    .replace(/\([^)]+\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  if (!lowerWord || lowerWord.length < 2) return null;

  const isMulti = lowerWord.includes(' ');
  let regex: RegExp;
  if (!isMulti) {
    const pat = buildInflectionPattern(lowerWord);
    regex = new RegExp(`\\b(${pat})\\b`, 'i');
  } else {
    const parts = lowerWord.split(' ').filter(Boolean);
    const firstPat = buildInflectionPattern(parts[0]);
    const rest = parts.slice(1).map((p) => {
      if (p === 'someone' || p === 'something' || p === 'sb' || p === 'sth' || p === 'oneself') {
        return "[a-z']+(?:\\s+[a-z']+){0,2}";
      }
      return escapeRe(p);
    });
    const lastIdx = rest.length - 1;
    if (lastIdx >= 0 && !rest[lastIdx].includes('[')) {
      // Allow pluralization of final noun in noun phrase (e.g. "blind spots")
      rest[lastIdx] = buildInflectionPattern(parts[parts.length - 1]);
    }
    regex = new RegExp(`\\b(${firstPat}\\s+${rest.join('\\s+')})\\b`, 'i');
  }

  const m = regex.exec(cleanEx);
  if (!m) return null;

  const before = cleanEx.slice(0, m.index);
  const after = cleanEx.slice(m.index + m[0].length);
  const beforeTokens = before
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const afterTokens = after
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const followedByPunct = /^\s*[.,;:!?—–)\]"']/.test(after) || after.trim().length === 0;
  const isSentenceStart = before.trim().length === 0 || /[.!?]\s*$/.test(before);

  return {
    matched: m[0].toLowerCase(),
    prev2: beforeTokens[beforeTokens.length - 2] || '',
    prev1: beforeTokens[beforeTokens.length - 1] || '',
    next1: afterTokens[0] || '',
    next2: afterTokens[1] || '',
    followedByPunct,
    isSentenceStart,
  };
}

function inferFromVietnameseMeaning(meaningVi?: string, isMulti = false): VocabPos | null {
  if (!meaningVi) return null;
  const vi = meaningVi.trim().toLowerCase();

  // Clear adverbial markers in Vietnamese
  if (/^(một cách |bề ngoài |được cho là|tự xưng là|trước đó|thường xuyên|hầu như|gần như|hoàn toàn|dần dần|liên tục|ngay lập tức|thực ra|thật ra|nhìn chung|nói chung|tương đối|đặc biệt|chủ yếu|chắc chắn là)/.test(vi)) {
    return isMulti ? 'phrase' : 'adv';
  }

  // Clear adjective markers in Vietnamese
  if (/^(thuộc |có tính |mang tính |đáng |dễ bị |khó bị |bị (?:dị ứng|ốm|bệnh|thương|sốt|cảm|đau|chóng mặt|kẹt|trễ|muộn|hỏng|vỡ|gãy|rách|mất ngủ|stress|căng thẳng|áp lực|lo lắng|sốc)|được [^\s]+ (?:hóa|điều chỉnh|tính)|có thể [^\s]+ được|không thể |thiếu |đầy |giàu |nổi tiếng |quen thuộc |phù hợp |sẵn sàng |bất ngờ|ngoài dự kiến|đột xuất|khẩn cấp|thuận lợi|suôn sẻ|trôi chảy|mệt mỏi|thoải mái|bận rộn|đông đúc|tự tin|khách quan|chủ quan|hợp lý|mong manh|hóm hỉnh|khoa trương|sắc lạnh|nhạy bén|chói tai|lệch tông|rời rạc|điềm tĩnh|tỉnh bơ|tình cờ|ngẫu nhiên|thân thiện|lịch sự|trang trọng|thân mật|bền vững|ổn định|cấp bách|nghiêm trọng|mạnh mẽ|rõ ràng|minh bạch|linh hoạt|chủ động|thụ động|tích cực|tiêu cực|sáng tạo|thực tế|khả thi|bất khả thi|hiển nhiên|tinh tế|sâu sắc|nông cạn|dài dòng|rườm rà|ngắn gọn|cô đọng|chính xác|chuẩn xác|đắt chữ|tự trào)/.test(vi)) {
    return isMulti ? 'adj-phr' : 'adj';
  }

  // Clear noun markers in Vietnamese
  if (/^(sự |tính |độ |nỗi |niềm |người |nhà |mối |cách |lối |phép |hiện tượng |quá trình |hệ thống |cấu trúc |chính sách |chiến lược |nguyên tắc |tiêu chuẩn |nguồn |bước |điểm |vòng |khung |món |bữa |thẻ |giọng |cơn |làn sóng |tỷ lệ |nguy cơ |rủi ro |quyền |chủ quyền |năng lực |khả năng |tác động |ảnh hưởng |hậu quả |kết quả |nguyên nhân |giả thuyết |luận điểm |luận cứ |bằng chứng |dữ liệu |thông tin |tầng |màn |cuộc |buổi |chuyến |khoản |mức |ngưỡng |phạm vi |đối tượng |nhân vật |bản |bài |câu |từ |cụm |kỹ năng |thói quen |quy trình |kế hoạch |mục tiêu |lợi nhuận |thuế |chi phí |giá |thị trường |tài chính |đầu tư |vốn |khoảng cách |khoảng thời gian |thời gian |thời điểm |phong cảnh |bầu trời |trời |cân bằng |sức |lực |trạng thái |cảm giác |tâm thế |tư duy |góc nhìn |quan điểm |điều kiện |ngoại lệ |văn phong |ngôn ngữ |tiếng |mẫu |loại |nhóm |hội |nhân viên |khách hàng |đối tác |đồng nghiệp |gia đình |bạn bè |phòng |cửa |bàn |ghế |máy |điện thoại |xe |vé |hành lý |sân bay |khách sạn |nhà hàng |quán |cà phê |trà |nước |đồ ăn |thức ăn |hoa quả |trái cây )/.test(vi)) {
    return isMulti ? 'n-phr' : 'n';
  }

  // Clear verb markers in Vietnamese
  if (/^(làm |tạo |đưa |giữ |chuyển |bắt đầu |tiếp tục |dừng |ngừng |giảm |tăng |giải thích |xác nhận |xác thực |củng cố |kiểm tra |kiểm chứng |đảm bảo |bảo đảm |phân tích |đánh giá |châm biếm |giả định |mặc định |thay thế |tránh |thu hút |thúc đẩy |đề xuất |chấp nhận |từ chối |nắm bắt |sắp xếp |dời |hủy |đặt |mở |đóng |gửi |nhận |mua |bán |thuê |trả |chia sẻ |kết nối |giao tiếp |thảo luận |tranh luận |phản biện |thuyết phục |thương lượng |đàm phán |trình bày |tóm tắt |nhấn mạnh |làm rõ |làm nổi bật |làm mờ |che giấu |phơi bày |bộc lộ |khám phá |tìm hiểu |nghiên cứu |xây dựng |phát triển |cải thiện |nâng cao |tối ưu |triển khai |áp dụng |thực hiện |thực thi |duy trì |bảo vệ |giải quyết |xử lý |đối phó |vượt qua |trấn an |khuyến khích |hỗ trợ |giúp đỡ |hướng dẫn |đào tạo |học |luyện |nghe |nói |đọc |viết |nhìn |xem |chọn |quyết định |lập |lên kế hoạch |theo dõi |giám sát |đo lường |so sánh |đối chiếu |kết hợp |tách |cắt |gọt |rút gọn |mở rộng |thu hẹp |kéo dài |trì hoãn |thúc ép |bắt buộc |cho phép |ngăn chặn |cản trở |phá vỡ |làm gián đoạn |gây ra |dẫn đến |khép lại |tạm khóa |thêm |bớt |xóa |lưu |ghi |nhớ |quên |nghĩ |tin |nghi ngờ |hy vọng |mong đợi |kỳ vọng |yêu cầu |đòi hỏi |đề cập |nêu ra |nhắc đến |nhại theo |tận hưởng |rút ra |đi |đến |về |rời |ở lại |sống |ngủ |ăn |uống |nấu |mặc |đeo |mang |cầm |lấy |bỏ |để lại |tình cờ gặp |hòa hợp |tùy thuộc |phụ thuộc |xuất phát )/.test(vi)) {
    return isMulti ? 'phr-v' : 'v';
  }

  return null;
}

function inferFromMorphology(word: string): VocabPos | null {
  if (word.length < 4) return null;

  // Adverbs (-ly)
  if (word.endsWith('ly') && !NON_ADVERB_LY.has(word)) {
    return 'adv';
  }

  // Strong Noun suffixes
  if (
    /(tion|sion|ment|ness|ity|ty|ance|ence|ship|hood|ism|ist|logy|graphy|cracy|metry|nomy|pathy|phobia|scopy|tomy|ure|acy|ery|ory|ary|age|dom|ette|ling|ster|ee|eer|ier|ician|arian|itis|osis|sis)$/.test(
      word
    )
  ) {
    // Exceptions that are adjectives or verbs
    if (/(?:ary|ory|ure|age|ate|ize|ise|ify)$/.test(word)) {
      if (/(?:ary|ory)$/.test(word)) {
        if (/(?:necessary|ordinary|primary|secondary|temporary|voluntary|mandatory|compulsory|arbitrary|contrary|customary|elementary|extraordinary|imaginary|literary|military|monetary|momentary|planetary|preliminary|proprietary|reactionary|revolutionary|rudimentary|salutary|sedentary|solitary|stationary|supplementary|visionary|advisory|anticipatory|auditory|celebratory|compensatory|conciliatory|confirmatory|contradictory|cursory|defamatory|derogatory|discriminatory|explanatory|exploratory|illusory|inflammatory|introductory|mandatory|migratory|obligatory|participatory|peremptory|preparatory|prohibitory|regulatory|respiratory|satisfactory|sensory|signatory|supervisory|transitory)$/.test(word)) {
          return 'adj';
        }
      }
      if (/(?:ure)$/.test(word)) {
        if (/(?:ensure|assure|reassure|insure|secure|procure|endure|obscure|mature|capture|measure|pressure|structure|feature|picture|lecture|venture|configure|restructure|fracture|rupture|puncture|manufacture|conjure|adjure|abjure|injure|perjure|cure|lure|pure|sure)$/.test(word)) {
          return null;
        }
      }
      if (/(?:age)$/.test(word)) {
        if (/(?:manage|encourage|discourage|engage|disengage|damage|salvage|leverage|sabotage|stage|wage|gauge|rage|age|enrage|assuage|forage|pillage|ravage|rummage|upstage|package|message|average)$/.test(word)) {
          return null;
        }
      }
    }
    if (!/(?:empty|dirty|guilty|healthy|wealthy|pretty|nasty|tasty|dusty|rusty|misty|frosty|salty|faulty|hasty|lofty|hefty|nifty|thrifty|crafty|shifty|drifty|drafty|witty|gritty|petty|nutty|chatty|fatty|spotty|knotty|snotty|bitty|shitty|pity|city|duty)$/.test(word)) {
      if (!word.endsWith('ty') || /(?:ity|ety|alty|elty|nty|sty|rty|lity)$/.test(word)) {
        return 'n';
      }
    }
  }

  // Strong Adjective suffixes
  if (/(?:ous|ious|eous|ful|less|able|ible|ish|esque|like|worthy|proof|free|bound|wide|wise|fold)$/.test(word)) {
    if (word.endsWith('wise') && /(?:otherwise|likewise|clockwise|lengthwise|crosswise|stepwise|piecewise)$/.test(word)) {
      return 'adv';
    }
    return 'adj';
  }
  if (/(?:ive|ative|itive)$/.test(word)) {
    if (!/(?:objective|narrative|initiative|perspective|incentive|alternative|executive|representative|detective|directive|collective|archive|motive|captive|native|relative|olive|drive|live|give|arrive|survive|thrive|strive|derive|deprive|revive|contrive|forgive|outlive|relive|deceive|receive|perceive|conceive|achieve|believe|relieve|grieve|retrieve|sieve|waive|hive|dive|five)$/.test(word)) {
      return 'adj';
    }
  }
  if (/(?:al|ial|ual|ical|ic|tic|atic|etic|itic|istic|ent|ant|ary|ory)$/.test(word)) {
    if (/(?:ical|istic|atic|etic|itic)$/.test(word)) {
      if (!/(?:critic|skeptic|sceptic|clinic|topic|logic|magic|music|public|republic|fabric|metric|rhetoric|ethic|tactic|statistic|diagnostic|heuristic|aesthetic|arithmetic|politics|economics|ethics|physics|linguistics|logistics|analytics|dynamics|mechanics|genetics|acoustics|semiotics|pragmatics|semantics|phonetics|cybernetics|geopolitics|biometrics|demographics|ergonomics|macroeconomics|microeconomics)$/.test(word)) {
        return 'adj';
      }
    }
    if (/(?:ial|ual)$/.test(word) && !/(?:trial|denial|burial|editorial|memorial|tutorial|material|serial|cereal|manual|ritual|visual|individual|intellectual|residual|casual)$/.test(word)) {
      return 'adj';
    }
    if (/(?:ant|ent)$/.test(word) && !/(?:accountant|assistant|attendant|claimant|combatant|commandant|consultant|contestant|defendant|dependant|descendant|emigrant|entrant|immigrant|inhabitant|merchant|migrant|occupant|participant|peasant|pheasant|servant|tenant|tyrant|variant|warrant|accent|agent|client|comment|component|consent|content|continent|current|dissent|document|element|environment|equipment|event|experiment|extent|fragment|garment|government|gradient|incident|ingredient|instrument|intent|judgment|judgement|moment|monument|movement|nutrient|opponent|ornament|parent|patent|patient|payment|percent|precedent|president|prevent|proponent|recipient|referent|regiment|rent|resent|resident|respondent|segment|sentiment|serpent|settlement|statement|student|supplement|talent|tangent|tent|torment|tournament|treatment|vent)$/.test(word)) {
      return 'adj';
    }
  }

  // Strong Verb suffixes
  if (/(?:ize|ise|ify|efy)$/.test(word)) {
    return 'v';
  }
  if (word.endsWith('ate') && word.length >= 6) {
    if (!/(?:climate|debate|estate|mandate|senate|template|candidate|certificate|chocolate|consulate|coordinate|delegate|doctorate|electorate|emirati|estimate|federate|graduate|magistrate|mate|nitrate|palate|pirate|plate|postgraduate|predicate|prelate|primate|private|probate|rate|rebate|roommate|slate|state|substrate|surrogate|syndicate|teammate|undergraduate|ultimate|intimate|accurate|adequate|appropriate|articulate|compassionate|considerate|corporate|deliberate|desperate|disproportionate|elaborate|fortunate|illiterate|immediate|inaccurate|inadequate|inappropriate|inconsiderate|indiscriminate|inordinate|intricate|legitimate|literate|moderate|obdurate|obstinate|passionate|proportionate|separate|subordinate|temperate|unfortunate)$/.test(word)) {
      return 'v';
    }
  }

  // Hyphenated compound adjectives (well-known, double-booked, self-deprecating, risk-adjusted, data-driven, fast-paced, long-term)
  if (word.includes('-')) {
    const parts = word.split('-');
    const last = parts[parts.length - 1];
    if (/(?:ed|ing|able|ible|ful|less|ous|ive|ic|al|free|proof|based|driven|led|backed|ready|friendly|aware|oriented|focused|centered|centred|minded|hearted|handed|sighted|term|scale|grade|level|class|rate|tier|time|speed|pace|length|range|width|size|form|stage|step|way|side|sided|party|layer|tier|fold|bound|wide|wise|rich|poor|heavy|light|tight|loose|fast|slow|high|low|long|short|deep|broad|wide|narrow|open|closed|sharp|soft|hard|warm|cool|cold|hot|fresh|clean|clear|dry|wet|full|empty|raw|pure|real|true|false|new|old|young|early|late|next|last|first|second|third|top|bottom|front|back|left|right|up|down|in|out|off|on)$/.test(last)) {
      if (!/^(?:check-in|check-out|follow-up|trade-off|kick-off|sign-off|lay-off|burn-out|roll-out|walk-in|stand-up|warm-up|wrap-up|set-up|start-up|scale-up|break-in|break-up|lock-in|opt-in|opt-out|buy-in|hand-off|spin-off|take-away|tie-in|work-life|co-founder|co-worker|e-mail|t-shirt|x-ray|pre-mortem|post-mortem|self-reflection|self-awareness|self-esteem|self-control|self-discipline|self-assessment|decision-making|problem-solving|code-switching|fact-checking|storytelling)$/.test(word)) {
        return 'adj';
      }
    }
  }

  return null;
}

export interface VocabLike {
  word: string;
  meaningVi?: string;
  exampleEn?: string;
  pos?: VocabPos;
}

const posCache = new Map<string, VocabPos>();

/**
 * Resolves the accurate grammatical part of speech for any curriculum vocabulary
 * item using: (1) explicit pos if present, (2) exact closed-class/idiom lexicon,
 * (3) syntactic context in exampleEn, (4) multi-word & morphological structure,
 * and (5) Vietnamese meaning markers.
 */
export function resolveVocabPos(item: VocabLike): VocabPos {
  if (item.pos && item.pos in VOCAB_POS_META) {
    return item.pos;
  }

  const cacheKey = `${item.word}\u0000${item.exampleEn || ''}\u0000${item.meaningVi || ''}`;
  const cached = posCache.get(cacheKey);
  if (cached) return cached;

  const result = computeVocabPos(item);
  if (posCache.size > 4000) posCache.clear();
  posCache.set(cacheKey, result);
  return result;
}

function computeVocabPos(item: VocabLike): VocabPos {
  const raw = normalizeText(item.word);
  if (!raw) return 'phrase';

  // Handle slash-separated pairs like "sitting / standing" or "cozy / right downstairs"
  if (raw.includes(' / ')) {
    const parts = raw.split(/\s*\/\s*/).filter(Boolean);
    if (parts.length >= 2) {
      const p1 = computeVocabPos({ word: parts[0], exampleEn: item.exampleEn, meaningVi: item.meaningVi?.split('/')[0] });
      const p2 = computeVocabPos({ word: parts[1], exampleEn: item.exampleEn, meaningVi: item.meaningVi?.split('/')[1] });
      if (p1 === p2) return p1;
      return 'phrase';
    }
  }

  // Strip trailing/leading punctuation for matching, keep flag for full sentence/question
  const hasSentencePunct = /[?!]/.test(raw);
  const stripped = raw
    .replace(/\[[^\]]+\]/g, '')
    .replace(/\([^)]+\)/g, '')
    .replace(/[?!.,]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const lower = stripped.toLowerCase();

  // 1. Exact curated dictionary (closed-class, greetings, idioms, numbers)
  const exact = EXACT_POS[lower];
  if (exact) return exact;

  // High-frequency verb collocations & unmistakable participial adjectives
  if (
    /^(make sure|make sense|make progress|make time|make room|make a decision|take care|take time|take notes|take turns|take place|take part|take advantage|pay attention|keep track|keep calm|stay calm|get ready|get used to|get lost|get stuck|get started|double check|double-check|go smoothly|run smoothly)$/.test(
      lower
    )
  ) {
    return 'phr-v';
  }
  if (
    /^(unexpected|unplanned|unfinished|unrelated|uncommon|unusual|unfamiliar|uncomfortable|unpredictable|crowded|delayed|expired|exhausted|confused|worried|stressed|relaxed|detailed|balanced|focused|committed|qualified|experienced|organized|prepared|tired|bored|surprised|disappointed|satisfied|frustrated|overwhelmed|concerned|involved|connected|related|required|recommended|limited|advanced|preferred|fixed|broken|closed|reserved|excited|interested|amazed|annoyed|embarrassed|relieved|pleased|scared|frightened|thrilled|convinced|determined|motivated|dedicated|complicated|sophisticated|outdated|updated|polluted|renovated|furnished|isolated|stranded)$/.test(
      lower
    )
  ) {
    return 'adj';
  }

  // Numbers / times like "6:30", "100", "24/7"
  if (/^\d[\d:.,/%-]*(\s*(a\.?m\.?|p\.?m\.?|o'clock|percent))?$/i.test(lower)) {
    return 'num';
  }

  // Questions or full spoken clauses/sentences
  if (hasSentencePunct) {
    if (/^(hi|hello|hey|thanks|thank you|bye|goodbye|cheers|congrats|congratulations|welcome|sorry|oops|wow)\b/i.test(lower)) {
      return 'excl';
    }
    return 'phrase';
  }

  const tokens = lower.split(/\s+/).filter(Boolean);
  const isMulti = tokens.length > 1;

  // Full spoken starter patterns (e.g. "I'm from...", "Nice to meet you", "How much is...", "Welcome to...", "Works for me")
  if (
    isMulti &&
    /^(i'm|i am|i have|i'd|i would|i'll|i will|i don't|i can't|you're|you are|he's|she's|it's|it is|we're|we are|they're|there is|there are|let's|how much|how many|how long|how often|how about|what time|what kind|where is|where are|can i|could i|could you|would you|do you|did you|have you|nice to|glad to|pleased to|see you|excuse me|thank you|thanks for|no problem|of course|my name|what's your|here is|here are|that's why|that sounds|sounds good|works for me|never mind|you're welcome|welcome to|not at all|so far|right now|at all|a lot of|lots of)\b/.test(
      lower
    )
  ) {
    return 'phrase';
  }

  // Time / adverbial chunks in A0-A2 ("last night", "next weekend", "every morning", "twice a week", "two days ago")
  if (
    isMulti &&
    (/^(last|next|this|every)\s+(morning|afternoon|evening|night|week|weekend|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|time|summer|winter|spring|fall|autumn)$/.test(
      lower
    ) ||
      /^(yesterday|tomorrow|today)\s+(morning|afternoon|evening|night)$/.test(lower) ||
      /^(once|twice|three times)\s+a\s+(day|week|month|year)$/.test(lower) ||
      /\bago$/.test(lower))
  ) {
    return 'phrase';
  }

  // Passive / progressive verb constructions ("be postponed", "were having dinner", "am working")
  if (
    isMulti &&
    /^(be|am|is|are|was|were|been|being)\s+[a-z]+(?:ed|en|ing)\b/.test(lower)
  ) {
    // Distinguish "based in" (adj-phr) vs "be postponed" (phr-v)
    return 'phr-v';
  }

  // Adjective + preposition phrases ("attributable to", "based in", "prone to", "consistent with", "looking forward to" handled below)
  if (
    tokens.length === 2 &&
    ADJ_PREP_SUFFIXES.has(tokens[1]) &&
    !COMMON_VERBS.has(tokens[0]) &&
    (/(?:ed|able|ible|ive|ous|ful|less|al|ic|ent|ant|ary|ory)$/.test(tokens[0]) ||
      /^(keen|fond|proud|aware|afraid|guilty|worthy|mindful|capable|short|full|free|far|close|next|open|blind|deaf|akin|prone|ripe|ready|eager|good|bad|adept|skilled|steeped|rooted|mired|versed|bent|fraught|riddled|packed|fed|sick|tired|bored|excited|interested|worried|concerned|pleased|satisfied|disappointed|surprised|shocked|amazed|annoyed|upset|angry|happy|glad|sorry|grateful|thankful|responsible|accountable|eligible|notorious|renowned|famous|known|familiar|consistent|compatible|aligned|attuned|accustomed|opposed|hostile|indifferent|sensitive|vulnerable|susceptible|immune|subject|exempt|absent|distinct|separate|different|similar|comparable|equivalent|tantamount|conducive|adjacent|central|vital|essential|crucial|harmful|beneficial|preferable|inferior|superior|contrary|prior|due|owing|based|derived|dependent|contingent|reliant|devoid|bereft)$/.test(
        tokens[0]
      ))
  ) {
    return 'adj-phr';
  }
  if (tokens.length === 2 && /^(based|rooted|grounded|steeped|mired|versed|caught|locked|stuck|wrapped|tied|built|focused|centered|centred|aligned|armed|equipped|filled|packed|loaded|crowded|covered|blessed|cursed|haunted|plagued|driven|fueled|shaped|tailored|geared|committed|dedicated|devoted|exposed|limited|restricted|confined|linked|connected|related|attached|opposed|accustomed|used|made|born|known|designed|intended|meant|supposed|expected|required|allowed|permitted|forced|compelled|inclined|disposed|prepared|suited|qualified|entitled|bound|destined|doomed)$/.test(tokens[0]) && ADJ_PREP_SUFFIXES.has(tokens[1])) {
    return 'adj-phr';
  }

  // Prepositional phrases starting with preposition ("in a nutshell", "since last year", "on time", "at risk", "by chance", "under pressure", "out of stock")
  if (isMulti && PREPOSITIONS_SET.has(tokens[0])) {
    return 'phrase';
  }

  // Syntactic context in exampleEn (highest contextual precision!)
  const ctx = findInExample(raw, item.exampleEn);
  const viHint = inferFromVietnameseMeaning(item.meaningVi, isMulti);

  if (isMulti) {
    const first = tokens[0];
    const last = tokens[tokens.length - 1];

    // Explicit verb + placeholder ("fit someone in", "talk someone into", "keep something in mind")
    if (tokens.some((t) => t === 'someone' || t === 'something' || t === 'sb' || t === 'sth' || t === 'oneself')) {
      return COMMON_VERBS.has(first) ? 'phr-v' : 'phrase';
    }

    // Check phrasal verb / verb phrase pattern: verb + particle OR verb + object
    const looksLikeVerbStart =
      COMMON_VERBS.has(first) ||
      (first.endsWith('ing') && COMMON_VERBS.has(first.slice(0, -3))) ||
      (first.endsWith('s') && COMMON_VERBS.has(first.slice(0, -1)));

    const endsWithParticle = PHRASAL_PARTICLES.has(last);

    if (looksLikeVerbStart && endsWithParticle) {
      // e.g. "bring up", "loop in", "slow down", "get along with", "depends on", "looking into", "reschedule for", "stay for"
      // Guard against noun phrases like "point of view", "rule of thumb", "call to action", "lack of"
      if (last === 'of' && !/^(think|consist|approve|dispose|make|take|run|get|keep|hear|dream|speak|talk|remind|accuse|convince|warn|inform|rob|deprive|rid|cure|smell|taste|complain|boast|brag|beware)$/.test(first)) {
        return 'n-phr';
      }
      if (ctx && DETERMINERS.has(ctx.prev1) && !MODALS_AND_AUX.has(ctx.prev1)) {
        return 'n-phr';
      }
      return 'phr-v';
    }

    // Check exampleEn context for multi-word items
    if (ctx) {
      // Preceded by modal / auxiliary / infinitive "to" (non-prep) -> verb phrase
      if (MODALS_AND_AUX.has(ctx.prev1)) {
        return 'phr-v';
      }
      if (ctx.prev1 === 'to' && !PREP_TO_PRECEDERS.has(ctx.prev2) && looksLikeVerbStart) {
        return 'phr-v';
      }
      // Subject pronoun right before multi-word starting with verb ("We cross paths", "They take turns")
      if (SUBJECT_PRONOUNS.has(ctx.prev1) && looksLikeVerbStart && !DETERMINERS.has(ctx.prev1)) {
        return 'phr-v';
      }
      // Preceded by determiner ("a blind spot", "the public domain", "my social circle", "an available slot")
      if (DETERMINERS.has(ctx.prev1)) {
        if (ctx.followedByPunct || POST_NOUN_BOUNDARY.has(ctx.next1)) {
          return 'n-phr';
        }
        // Determiner + multi-word + noun -> compound modifier or noun phrase
        return viHint === 'adj-phr' ? 'adj-phr' : 'n-phr';
      }
      // Preceded by preposition ("in the public domain", "for work-life balance", "of data sovereignty")
      if (PREPOSITIONS_SET.has(ctx.prev1) && ctx.prev1 !== 'to') {
        if (ctx.matched.split(' ')[0].endsWith('ing') && looksLikeVerbStart && viHint === 'phr-v') {
          return 'phr-v';
        }
        return 'n-phr';
      }
      // Preceded by linking verb ("is double-booked", "are well aware") -> adj-phr unless noun phrase
      if (LINKING_VERBS.has(ctx.prev1) && viHint === 'adj-phr') {
        return 'adj-phr';
      }
    }

    // Verb + object phrases like "leave a message", "grab coffee", "cross paths", "keep in touch", "make sense", "pay attention", "take notes"
    if (
      looksLikeVerbStart &&
      (viHint === 'phr-v' ||
        /^(get|take|make|give|have|keep|hold|leave|grab|catch|break|build|cut|do|draw|drop|fall|find|go|hit|lose|meet|miss|open|pay|play|pull|push|put|raise|reach|read|run|save|see|send|set|share|show|skip|spend|stand|start|stay|stop|strike|tell|think|throw|touch|try|turn|use|wait|walk|watch|wear|win|work|write|cross|close|clear|check|change|call|bring|buy|book|ask|answer|follow|face|feel|hear|help|join|know|learn|like|live|look|love|move|need|offer|order|pass|pick|plan|prepare|protect|provide|receive|reduce|remember|replace|report|request|require|respect|review|save|seek|sell|serve|shift|sign|solve|speak|spot|spread|stick|study|support|switch|talk|test|track|treat|understand|visit|want|wash|waste|wish|worry)\b/.test(
          first
        ))
    ) {
      // Make sure first word isn't being used as a noun/adj modifier (e.g. "open source", "clear skies", "free market", "fair trade", "close call", "living room", "working hours", "running water", "blind spot", "direct air capture")
      if (
        viHint !== 'n-phr' &&
        !/^(open|clear|close|free|fair|dry|warm|cool|clean|light|dark|fast|slow|high|low|long|short|deep|broad|wide|full|empty|raw|pure|real|true|right|left|direct|public|private|social|local|global|central|common|general|special|major|minor|basic|core|key|main|prime|chief|total|final|initial|original|natural|human|civil|legal|moral|mental|physical|digital|virtual|remote|mobile|smart|green|clean|quiet|silent|blind|dead|live|sweet|sour|bitter|sharp|soft|hard|rough|smooth|firm|flat|thin|thick|narrow|loose|tight|spare|extra|double|single|triple|mutual|shared|joint|fixed|mixed|blended|guided|driven|based|led|aged|iced|fried|baked|grilled|roasted|steamed|boiled|smoked|dried|canned|frozen|sliced|chopped|crushed|ground|pressed|aged|used|second|first|third|last|next|past|future|present|current|recent|modern|ancient|classic|standard|regular|normal|average|typical|usual|daily|weekly|monthly|yearly|annual|early|late|quick|brief|prompt|rapid|steady|constant|stable|active|passive|positive|negative|neutral|formal|casual|polite|friendly|honest|candid|frank|blunt|mild|gentle|calm|bold|brave|wise|clever|bright|keen|eager|ready|willing|able|capable|eligible|valid|solid|sound|strong|weak|heavy|rich|poor|cheap|dear|costly|pricey|fancy|simple|plain|neat|tidy|cozy|warm|safe|secure|risky|tricky|tough|rough|steep|slim|slight|tiny|huge|vast|grand|noble|humble|modest|proud|vain|shy|strict|rigid|flexible|agile|nimble|crisp|terse|vivid|lucid|subtle|nuanced|implicit|explicit|tacit|overt|covert|latent|patent|potent|cogent|urgent|emergent|nascent|salient|resilient|prudent|ardent|strident|mordant|trenchant|pungent|stringent|contingent|divergent|convergent|coherent|inherent|adherent|apparent|transparent|consistent|persistent|resistant|insistent|existent|dominant|resonant|abundant|redundant|relevant|prevalent|tolerant|vigilant|reluctant|hesitant|distant|instant|constant|blatant|flagrant|vagrant|fragrant|militant|flamboyant|buoyant|poignant|stagnant|malignant|benign|aligned|skewed|biased|nuanced|balanced|measured|calibrated|targeted|tailored|curated|vetted|verified|validated|informed|educated|trained|skilled|seasoned|trusted|respected|noted|famed|renowned|acclaimed|celebrated|beloved|cherished|prized|treasured|valued|esteemed|revered|hallowed|sacred|blessed|cursed|doomed|flawed|broken|cracked|damaged|ruined|spoiled|tainted|stained|tarnished|marred|scarred|bruised|battered|shattered|scattered|fragmented|fractured|splintered|polarized|divided|split|torn|strained|stressed|stretched|crowded|packed|jammed|clogged|choked|blocked|stalled|frozen|stuck|trapped|stranded|isolated|detached|remote|distant|foreign|alien|native|indigenous|domestic|internal|external|inner|outer|upper|lower|front|back|side|top|bottom|end|mid|half|whole|entire|complete|full|partial|total|gross|net|real|nominal|marginal|average|median|mean|aggregate|cumulative|incremental|exponential|linear|circular|cyclic|cyclical|seasonal|secular|structural|systemic|systematic|strategic|tactical|operational|functional|technical|clinical|empirical|theoretical|analytical|critical|skeptical|cynical|ironic|satirical|rhetorical|poetic|dramatic|comic|tragic|epic|lyric|heroic|stoic|pragmatic|dogmatic|diplomatic|bureaucratic|democratic|autocratic|technocratic|meritocratic|aristocratic|plutocratic|theocratic|oligarchic|anarchic|archaic|mosaic|prosaic|esoteric|exoteric|eccentric|egocentric|ethnocentric|geocentric|heliocentric|concentric|symmetric|asymmetric|metric|parametric|volumetric|barometric|geometric|trigonometric|econometric|biometric|psychometric|sociometric|chronometric|isometric|asymptotic|chaotic|quixotic|narcotic|exotic|erotic|neurotic|psychotic|patriotic|idiotic|robotic|symbiotic|antibiotic|probiotic|biotic|abiotic|semiotic|episodic|melodic|periodic|spasmodic|rhapsodic|synodic|methodic|cathodic|anodic|nomadic|sporadic|dyadic|triadic|monadic|gonadic|work|voice|data|risk|time|life|home|day|night|week|month|year|world|city|town|street|road|house|room|door|wall|floor|roof|table|chair|desk|bed|book|page|word|name|mind|head|hand|eye|ear|face|heart|body|blood|bone|skin|hair|breath|step|way|path|line|point|spot|place|space|area|zone|field|ground|land|earth|soil|rock|stone|sand|dust|mud|water|sea|ocean|river|lake|pond|stream|rain|snow|ice|wind|air|sky|sun|moon|star|cloud|storm|fire|flame|smoke|ash|heat|cold|light|dark|shadow|shade|color|sound|noise|music|song|tone|pitch|rhythm|beat|pulse|pace|speed|rate|scale|scope|range|span|gap|bridge|link|bond|tie|chain|net|web|grid|mesh|node|hub|core|base|root|stem|branch|leaf|seed|fruit|flower|tree|wood|forest|park|garden|farm|crop|food|meal|dish|plate|cup|glass|mug|pot|pan|knife|fork|spoon|bread|meat|fish|egg|milk|cheese|butter|oil|salt|sugar|spice|herb|tea|coffee|wine|beer|juice|soup|salad|sauce|cake|pie|snack|lunch|dinner|breakfast|menu|bill|tip|cash|card|coin|bank|loan|debt|fund|bond|stock|share|trade|deal|price|cost|fee|tax|rate|wage|pay|rent|profit|loss|gain|yield|margin|budget|audit|asset|equity|credit|wealth|money|dollar|market|store|shop|mall|brand|label|logo|ad|sale|buyer|seller|client|guest|host|boss|chief|lead|head|staff|team|crew|group|band|club|party|crowd|mob|herd|flock|pack|swarm|pair|couple|twin|mate|peer|friend|pal|buddy|ally|rival|foe|enemy|foe|hero|star|icon|idol|sage|guru|pro|vet|rookie|novice|intern|mentor|coach|tutor|guide|clerk|chef|cook|nurse|judge|mayor|king|queen|prince|lord|lady|duke|knight|saint|priest|monk|nun|poet|bard|muse|wit|fool|clown|rogue|thief|crook|spy|scout|guard|watch|cop|chief|judge|jury|court|law|rule|code|act|bill|case|suit|trial|claim|plea|writ|pact|bond|oath|vow|pledge|deal|truce|peace|war|fight|bout|clash|feud|rift|split|gap|breach|break|crack|flaw|fault|bug|glitch|error|slip|lapse|mistake|blunder|gaffe|faux|snag|hitch|catch|trap|snare|bait|lure|hook|ploy|ruse|trick|scam|hoax|fraud|fake|sham|myth|lore|tale|yarn|fable|saga|epic|plot|arc|twist|turn|beat|scene|act|play|show|film|movie|clip|shot|frame|lens|zoom|focus|angle|view|sight|vision|gaze|glance|look|glimpse|peek|peep|stare|glare|blink|wink|nod|shrug|wave|bow|clap|cheer|boo|hiss|sigh|gasp|groan|moan|sob|cry|wail|yell|shout|scream|roar|bark|growl|howl|purr|hum|buzz|hiss|click|snap|pop|bang|boom|crash|smash|splash|drip|drop|trickle|flow|stream|flood|surge|wave|tide|swell|drift|shift|swing|sway|spin|twist|turn|bend|curve|arch|loop|coil|ring|circle|round|cycle|phase|stage|step|tier|rank|grade|class|level|layer|stratum|band|zone|belt|strip|slice|piece|bit|part|chunk|block|slab|bar|rod|pole|post|beam|plank|board|panel|sheet|page|card|tag|badge|pin|clip|plug|port|slot|hole|gap|pit|well|mine|cave|den|nest|hive|cage|box|case|chest|trunk|bag|sack|pack|pouch|purse|wallet|pocket|belt|strap|band|cord|rope|line|wire|cable|pipe|tube|hose|duct|vent|valve|pump|gear|wheel|axle|hub|rim|spoke|tire|brake|clutch|pedal|lever|switch|knob|dial|gauge|meter|clock|watch|timer|alarm|bell|horn|siren|lamp|bulb|torch|beam|ray|spark|flash|glow|glint|gleam|shine|sheen|gloss|glaze|coat|film|layer|crust|shell|husk|peel|rind|bark|skin|hide|fur|wool|silk|lace|mesh|felt|cloth|rag|mat|rug|pad|cushion|pillow|quilt|blanket|sheet|towel|napkin|apron|shirt|skirt|dress|suit|coat|jacket|vest|pants|jeans|shorts|socks|shoes|boots|hat|cap|hood|veil|scarf|glove|belt|tie|bow|ring|watch|chain|charm|gem|jewel|pearl|gold|silver|brass|bronze|iron|steel|tin|lead|zinc|clay|chalk|lime|coal|peat|gas|oil|tar|wax|glue|gum|ink|dye|paint|stain|rust|mold|rot|scum|slime|sludge|grime|dirt|soot|ash|dust|smog|fog|mist|haze|dew|frost|hail|sleet|slush|ice|snow|rain|wind|gale|gust|breeze|draft|chill|heat|warmth|glow|blaze|spark|ember|flame|smoke|steam|vapor|fume|scent|smell|odor|aroma|stink|reek|taste|flavor|tang|zest|bite|kick|punch|sting|burn|ache|pain|sore|hurt|harm|wound|scar|bruise|cut|gash|scrape|scratch|rash|itch|cough|cold|flu|fever|chill|sweat|shock|stress|strain|fear|dread|panic|terror|awe|wonder|joy|bliss|glee|mirth|fun|wit|humor|charm|grace|poise|flair|style|taste|class|tact|nerve|grit|guts|pluck|zeal|zest|vim|pep|spark|drive|will|urge|whim|mood|vibe|aura|air|tone|feel|sense|touch|grip|hold|grasp|reach|range|scope|scale|size|mass|bulk|weight|load|heap|pile|stack|bunch|batch|lot|set|kit|pack|deck|pair|duo|trio|squad|crew|cast|staff|board|panel|bench|chair|seat|post|role|job|task|chore|duty|work|toil|grind|slog|rush|dash|race|run|sprint|jog|walk|stroll|hike|trek|trip|tour|jaunt|ride|drive|flight|sail|cruise|voyage|quest|hunt|chase|search|probe|scan|check|test|trial|exam|quiz|drill|bout|match|game|round|set|play|move|turn|bid|bet|wager|stake|prize|award|medal|cup|crown|title|rank|grade|score|mark|point|goal|aim|end|plan|plot|scheme|ploy|trick|trap|snare|catch|snag|hitch|glitch|flaw|bug|error|fault|blame|guilt|shame|pride|fame|glory|honor|grace|mercy|pity|scorn|wrath|rage|fury|ire|spite|envy|greed|lust|sloth|vice|sin|crime|theft|fraud|scam|lie|fib|myth|hoax|fake|sham|bluff|brag|boast|taunt|jeer|jibe|quip|pun|joke|gag|prank|stunt|feat|deed|act|fact|truth|proof|clue|hint|tip|lead|cue|sign|mark|trace|track|trail|print|stamp|seal|brand|label|tag|code|key|pin|pass|card|id|form|file|doc|note|memo|log|list|chart|graph|map|plan|draft|sketch|model|mold|cast|type|kind|sort|breed|brand|grade|tier|class|rank|group|set|pool|fund|trust|grant|aid|gift|perk|bonus|wage|pay|fee|fine|toll|tax|rate|price|cost|bill|tab|debt|loan|bond|note|check|draft|cash|coin|gold|loot|haul|booty|spoil|prize|gain|yield|margin|edge|lead|head|start|boost|lift|push|pull|tug|drag|draw|lure|bait|hook|charm|spell|hex|jinx|curse|boon|blessing|gift|grace|favor|help|aid|hand|lift|boost|push|nudge|prod|poke|jab|tap|pat|slap|smack|hit|blow|strike|punch|kick|bash|crash|clash|bang|thud|thump|bump|jolt|jar|shock|shake|quake|tremor|shiver|shudder|twitch|jerk|snap|crack|pop|click|tick|ring|chime|peal|toll|buzz|hum|whir|purr|roar|boom|rumble|thunder|crash|splash|plop|drip|drop|leak|seep|ooze|gush|spurt|spray|mist|fog|cloud|puff|whiff|gust|blast|burst|flash|flare|blaze|spark|glow|gleam|glint|glimmer|shimmer|flicker|twinkle|wink|blink|nod|bow|wave|shrug|frown|scowl|glare|stare|gaze|glance|glimpse|peek|peep|smile|grin|smirk|sneer|laugh|giggle|chuckle|snicker|cackle|roar|sob|weep|wail|groan|moan|sigh|gasp|pant|wheeze|cough|sneeze|hiccup|burp|yawn|snore|doze|nap|sleep|dream|wake|rise|stand|sit|kneel|crouch|squat|lean|lounge|sprawl|slump|droop|sag|bend|stoop|bow|tilt|tip|list|roll|pitch|yaw|sway|rock|reel|stagger|stumble|trip|slip|skid|slide|glide|skim|float|drift|soar|hover|swoop|dive|plunge|drop|fall|sink|drown|swim|wade|paddle|row|sail|steer|pilot|drive|ride|pedal|coast|cruise|speed|race|sprint|dash|bolt|dart|rush|hurry|scurry|scramble|climb|scale|leap|jump|hop|skip|bound|spring|vault|hurdle|lunge|charge|storm|raid|strike|attack|fight|clash|duel|brawl|wrestle|grapple|tussle|scuffle|sparring|joust|fencing|boxing|chess|poker|bridge|golf|tennis|soccer|rugby|hockey|polo|ski|surf|skate|swim|run|walk|hike|camp|fish|hunt|cook|bake|brew|grill|roast|fry|boil|steam|stew|simmer|slice|dice|chop|mince|grate|peel|mash|whip|beat|stir|mix|blend|fold|knead|roll|press|squeeze|crush|grind|pound|crack|shell|pit|core|trim|carve|serve|pour|sip|gulp|swig|drink|eat|chew|bite|nibble|munch|crunch|gnaw|lick|suck|swallow|feast|dine|lunch|snack|fast|diet|starve)$/.test(
          first
        )
      ) {
        return 'phr-v';
      }
    }

    // Default multi-word fallback
    if (viHint) return viHint;
    return 'n-phr';
  }

  // -------------------------------------------------------------------------
  // SINGLE-WORD CLASSIFICATION
  // -------------------------------------------------------------------------
  const morph = inferFromMorphology(lower);

  // Use exampleEn syntactic context FIRST (especially critical for noun/verb/adj homographs like "claim", "focus", "leap", "register", "deadpan", "lampoon", "objective", "caveat", "wry", "presuppose")
  if (ctx) {
    const matchedIsEd =
      ctx.matched !== lower &&
      (ctx.matched.endsWith('ed') || ctx.matched === `${lower}d`) &&
      !lower.endsWith('ed');
    const matchedIsIng =
      ctx.matched !== lower &&
      ctx.matched.endsWith('ing') &&
      !lower.endsWith('ing');
    const matchedIsS =
      ctx.matched !== lower &&
      (ctx.matched === `${lower}s` || ctx.matched === `${lower}es` || ctx.matched.endsWith('ies'));

    // 1. After modal / auxiliary -> definitely verb
    if (MODALS_AND_AUX.has(ctx.prev1)) {
      return 'v';
    }

    // 2. After infinitive "to" (when "to" is not a preposition)
    if (ctx.prev1 === 'to' && !PREP_TO_PRECEDERS.has(ctx.prev2)) {
      if (COMMON_VERBS.has(lower) || morph === 'v' || viHint === 'v' || !ctx.followedByPunct) {
        // Double-check if followed by verb/prep/punct after noun-like "to"
        if (!morph || morph === 'v') return 'v';
      }
    }

    // 3. After determiner/possessive ("a blind", "the caveat", "your central claim", "her felicitous metaphor", "a wry observation")
    if (DETERMINERS.has(ctx.prev1)) {
      if (ctx.followedByPunct || POST_NOUN_BOUNDARY.has(ctx.next1)) {
        return 'n';
      }
      // Determiner + WORD + nextToken: if nextToken is a noun/content word and not a boundary -> WORD is likely ADJ (unless WORD is a noun modifier)
      if (morph === 'adj' || viHint === 'adj') {
        return 'adj';
      }
      if (morph === 'n' || viHint === 'n') {
        return 'n';
      }
      // If next1 is a lowercase content word and next2 is boundary/punct -> WORD + next1 is ADJ + NOUN (e.g. "a wry observation", "his mordant review")
      if (
        ctx.next1 &&
        !POST_NOUN_BOUNDARY.has(ctx.next1) &&
        !MODALS_AND_AUX.has(ctx.next1) &&
        !LINKING_VERBS.has(ctx.next1) &&
        (ctx.next2 === '' || POST_NOUN_BOUNDARY.has(ctx.next2) || LINKING_VERBS.has(ctx.next2))
      ) {
        return 'adj';
      }
      return 'n';
    }

    // 4. After intensifier ("very plausible", "strictly tentative", "purely fortuitous", "completely preventable")
    if (INTENSIFIERS.has(ctx.prev1)) {
      if (lower.endsWith('ly') && !NON_ADVERB_LY.has(lower)) return 'adv';
      if (morph !== 'n') return 'adj';
    }

    // 5. Inflected as -ed or -ing in example -> verb (unless preceded by determiner/intensifier/linking verb as adjective)
    if (matchedIsEd && !LINKING_VERBS.has(ctx.prev1) && !INTENSIFIERS.has(ctx.prev1)) {
      return 'v';
    }
    if (matchedIsIng && !DETERMINERS.has(ctx.prev1) && !LINKING_VERBS.has(ctx.prev1)) {
      if (viHint === 'v' || COMMON_VERBS.has(lower)) return 'v';
    }

    // 6. Inflected as -s right after subject (singular noun / pronoun) and NOT after determiner/preposition/quantifier -> verb ("That question presupposes we...")
    if (
      matchedIsS &&
      !DETERMINERS.has(ctx.prev1) &&
      !PREPOSITIONS_SET.has(ctx.prev1) &&
      !INTENSIFIERS.has(ctx.prev1) &&
      (COMMON_VERBS.has(lower) || viHint === 'v') &&
      morph !== 'n'
    ) {
      return 'v';
    }

    // 7. After linking verb ("is encouraging", "was purely fortuitous", "looks tenuous", "must remain tentative", "sounds pompous", "feels jarring")
    if (LINKING_VERBS.has(ctx.prev1) || (INTENSIFIERS.has(ctx.prev1) && LINKING_VERBS.has(ctx.prev2))) {
      if (lower.endsWith('ly') && !NON_ADVERB_LY.has(lower)) return 'adv';
      if (morph === 'adj' || viHint === 'adj') return 'adj';
      if (lower.endsWith('ed') || lower.endsWith('ing')) return 'adj';
      if (ctx.followedByPunct || POST_NOUN_BOUNDARY.has(ctx.next1)) {
        if (morph !== 'n' && viHint !== 'n') return 'adj';
      }
    }

    // 8. After subject pronoun ("I verify", "they presuppose", "we corroborate")
    if (SUBJECT_PRONOUNS.has(ctx.prev1) && (COMMON_VERBS.has(lower) || morph === 'v' || viHint === 'v')) {
      return 'v';
    }

    // 9. Sentence-initial imperative ("Verify the numbers", "Corroborate every claim")
    if (ctx.isSentenceStart && DETERMINERS.has(ctx.next1) && COMMON_VERBS.has(lower) && viHint !== 'n') {
      return 'v';
    }

    // 10. Preceded by adjective/noun after determiner (e.g. "your central claim", "a major collision", "surgical lexical precision")
    if (DETERMINERS.has(ctx.prev2) && (ctx.followedByPunct || POST_NOUN_BOUNDARY.has(ctx.next1))) {
      return 'n';
    }

    // 11. Preceded by preposition (except "to") and followed by boundary/punct -> noun ("with precision", "without enforcement", "of verbosity")
    if (
      PREPOSITIONS_SET.has(ctx.prev1) &&
      ctx.prev1 !== 'to' &&
      (ctx.followedByPunct || POST_NOUN_BOUNDARY.has(ctx.next1))
    ) {
      return 'n';
    }

    // 12. Direct object right after a transitive verb ("I like rice.", "I don't like milk.", "We need water.")
    if (
      TRANSITIVE_OBJECT_PRECEDERS.has(ctx.prev1) &&
      (ctx.followedByPunct || POST_NOUN_BOUNDARY.has(ctx.next1)) &&
      morph !== 'adv' &&
      morph !== 'adj' &&
      viHint !== 'adj' &&
      viHint !== 'adv'
    ) {
      return 'n';
    }
  }

  // Fallback priority for single words:
  // Morphology (very reliable for -tion/-ment/-ness/-ity, -ous/-ful/-able, -ize/-ify, -ly)
  if (morph) return morph;

  // Vietnamese meaning hint
  if (viHint) return viHint;

  // Participial adjectives (-ed / -ing as standalone vocab items like "encouraging", "fragmented", "attuned", "jarring", "poised")
  if (lower.endsWith('ed') || lower.endsWith('ing')) {
    return 'adj';
  }

  // Known verb dictionary
  if (COMMON_VERBS.has(lower)) {
    return 'v';
  }

  // Default for single content words (most remaining uninflected content words are nouns)
  return 'n';
}
