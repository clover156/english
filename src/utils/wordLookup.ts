import { VocabItem, VocabPos } from '../types/curriculum';
import { getCachedAllLessons } from '../data/curriculum';
import { VOCAB_POS_META, resolveVocabPos } from './vocabPos';
import { CORE_IPA_LEXICON } from './coreIpaLexicon';
import {
  getMorphologicalPlans,
  resolveMorphologicalIpa,
} from './ipaMorphology';
import {
  HeteronymVariant,
  getHeteronymPronunciations,
} from './heteronyms';

export interface WordSense {
  pos: string;
  meaningVi?: string;
  meaningEn?: string;
}

export interface WordLookupEntry {
  word: string;
  ipa: string;
  partOfSpeech?: string;
  posCode?: VocabPos;
  meaningVi?: string;
  meaningEn?: string;
  senses?: WordSense[];
  source: 'lesson' | 'builtin' | 'api';
  ipaDerived?: boolean;
  pronunciations?: HeteronymVariant[];
  contextual?: boolean;
  contextCue?: string;
}

export function mapStringPosToVocabPos(rawPos?: string): VocabPos | null {
  if (!rawPos) return null;
  const p = rawPos.trim().toLowerCase();
  if (p === 'n' || p === 'noun' || p === 'proper noun') return 'n';
  if (p === 'n-phr' || p === 'noun phrase') return 'n-phr';
  if (p === 'v' || p === 'verb' || p === 'auxiliary verb') return 'v';
  if (p === 'phr-v' || p === 'verb phrase' || p === 'phrasal verb') return 'phr-v';
  if (p === 'adj' || p === 'adjective') return 'adj';
  if (p === 'adj-phr' || p === 'adj phrase') return 'adj-phr';
  if (p === 'adv' || p === 'adverb') return 'adv';
  if (p === 'prep' || p === 'preposition') return 'prep';
  if (p === 'conj' || p === 'conjunction') return 'conj';
  if (p === 'pron' || p === 'pronoun') return 'pron';
  if (p === 'det' || p === 'determiner' || p === 'article') return 'det';
  if (p === 'modal' || p === 'modal verb') return 'modal';
  if (p === 'excl' || p === 'exclamation' || p === 'interjection') return 'excl';
  if (p === 'num' || p === 'number') return 'num';
  if (p === 'idiom') return 'idiom';
  if (p === 'phrase') return 'phrase';
  return null;
}

interface CompactBuiltInEntry {
  ipa: string;
  pos?: string;
  vi: string;
  en: string;
  senses?: WordSense[];
}

const STORAGE_CACHE_KEY = 'escapeless-word-lookup-cache-v9';
const MAX_CACHE_ENTRIES = 500;

function sanitizeGloss(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || undefined;
}

/**
 * High-frequency English words & contractions for instant 0ms hover lookup
 * without needing a network round-trip.
 */
const BUILTIN_DICT: Record<string, CompactBuiltInEntry> = {
  // Contractions
  "i'm": { ipa: '/aɪm/', pos: 'contraction', vi: 'tôi là / tôi đang', en: 'I am' },
  "you're": { ipa: '/jʊr/', pos: 'contraction', vi: 'bạn là / bạn đang', en: 'you are' },
  "he's": { ipa: '/hiːz/', pos: 'contraction', vi: 'anh ấy là / đang', en: 'he is / he has' },
  "she's": { ipa: '/ʃiːz/', pos: 'contraction', vi: 'cô ấy là / đang', en: 'she is / she has' },
  "it's": { ipa: '/ɪts/', pos: 'contraction', vi: 'nó là / thật là', en: 'it is / it has' },
  "we're": { ipa: '/wɪr/', pos: 'contraction', vi: 'chúng tôi là / đang', en: 'we are' },
  "they're": { ipa: '/ðer/', pos: 'contraction', vi: 'họ là / đang', en: 'they are' },
  "i've": { ipa: '/aɪv/', pos: 'contraction', vi: 'tôi đã', en: 'I have' },
  "you've": { ipa: '/juːv/', pos: 'contraction', vi: 'bạn đã', en: 'you have' },
  "we've": { ipa: '/wiːv/', pos: 'contraction', vi: 'chúng tôi đã', en: 'we have' },
  "they've": { ipa: '/ðeɪv/', pos: 'contraction', vi: 'họ đã', en: 'they have' },
  "i'll": { ipa: '/aɪl/', pos: 'contraction', vi: 'tôi sẽ', en: 'I will' },
  "you'll": { ipa: '/juːl/', pos: 'contraction', vi: 'bạn sẽ', en: 'you will' },
  "he'll": { ipa: '/hiːl/', pos: 'contraction', vi: 'anh ấy sẽ', en: 'he will' },
  "she'll": { ipa: '/ʃiːl/', pos: 'contraction', vi: 'cô ấy sẽ', en: 'she will' },
  "it'll": { ipa: '/ˈɪt.əl/', pos: 'contraction', vi: 'nó sẽ', en: 'it will' },
  "we'll": { ipa: '/wiːl/', pos: 'contraction', vi: 'chúng ta sẽ', en: 'we will' },
  "they'll": { ipa: '/ðeɪl/', pos: 'contraction', vi: 'họ sẽ', en: 'they will' },
  "i'd": { ipa: '/aɪd/', pos: 'contraction', vi: 'tôi muốn / tôi sẽ', en: 'I would / I had' },
  "you'd": { ipa: '/juːd/', pos: 'contraction', vi: 'bạn sẽ / nên', en: 'you would / you had' },
  "he'd": { ipa: '/hiːd/', pos: 'contraction', vi: 'anh ấy sẽ / đã', en: 'he would / he had' },
  "she'd": { ipa: '/ʃiːd/', pos: 'contraction', vi: 'cô ấy sẽ / đã', en: 'she would / she had' },
  "we'd": { ipa: '/wiːd/', pos: 'contraction', vi: 'chúng tôi muốn / đã', en: 'we would / we had' },
  "they'd": { ipa: '/ðeɪd/', pos: 'contraction', vi: 'họ sẽ / đã', en: 'they would / they had' },
  "don't": { ipa: '/doʊnt/', pos: 'contraction', vi: 'không (đừng)', en: 'do not' },
  "doesn't": { ipa: '/ˈdʌz.ənt/', pos: 'contraction', vi: 'không', en: 'does not' },
  "didn't": { ipa: '/ˈdɪd.ənt/', pos: 'contraction', vi: 'đã không', en: 'did not' },
  "can't": { ipa: '/kænt/', pos: 'contraction', vi: 'không thể', en: 'cannot' },
  "won't": { ipa: '/woʊnt/', pos: 'contraction', vi: 'sẽ không', en: 'will not' },
  "isn't": { ipa: '/ˈɪz.ənt/', pos: 'contraction', vi: 'không phải', en: 'is not' },
  "aren't": { ipa: '/ɑːrnt/', pos: 'contraction', vi: 'không phải', en: 'are not' },
  "wasn't": { ipa: '/ˈwʌz.ənt/', pos: 'contraction', vi: 'đã không', en: 'was not' },
  "weren't": { ipa: '/wɜːrnt/', pos: 'contraction', vi: 'đã không', en: 'were not' },
  "haven't": { ipa: '/ˈhæv.ənt/', pos: 'contraction', vi: 'chưa', en: 'have not' },
  "hasn't": { ipa: '/ˈhæz.ənt/', pos: 'contraction', vi: 'chưa', en: 'has not' },
  "hadn't": { ipa: '/ˈhæd.ənt/', pos: 'contraction', vi: 'đã chưa', en: 'had not' },
  "wouldn't": { ipa: '/ˈwʊd.ənt/', pos: 'contraction', vi: 'sẽ không', en: 'would not' },
  "shouldn't": { ipa: '/ˈʃʊd.ənt/', pos: 'contraction', vi: 'không nên', en: 'should not' },
  "couldn't": { ipa: '/ˈkʊd.ənt/', pos: 'contraction', vi: 'không thể', en: 'could not' },
  "mustn't": { ipa: '/ˈmʌs.ənt/', pos: 'contraction', vi: 'không được phép', en: 'must not' },
  "that's": { ipa: '/ðæts/', pos: 'contraction', vi: 'đó là', en: 'that is' },
  "there's": { ipa: '/ðerz/', pos: 'contraction', vi: 'có', en: 'there is' },
  "here's": { ipa: '/hɪrz/', pos: 'contraction', vi: 'đây là', en: 'here is' },
  "what's": { ipa: '/wʌts/', pos: 'contraction', vi: 'cái gì là / có chuyện gì', en: 'what is' },
  "who's": { ipa: '/huːz/', pos: 'contraction', vi: 'ai là', en: 'who is' },
  "let's": { ipa: '/lets/', pos: 'contraction', vi: 'hãy cùng nhau', en: 'let us' },

  // Pronouns & determiners
  i: { ipa: '/aɪ/', pos: 'pronoun', vi: 'tôi', en: 'first-person singular pronoun' },
  you: { ipa: '/juː/', pos: 'pronoun', vi: 'bạn / các bạn', en: 'the person being addressed' },
  he: { ipa: '/hiː/', pos: 'pronoun', vi: 'anh ấy / ông ấy', en: 'third-person male pronoun' },
  she: { ipa: '/ʃiː/', pos: 'pronoun', vi: 'cô ấy / chị ấy', en: 'third-person female pronoun' },
  it: { ipa: '/ɪt/', pos: 'pronoun', vi: 'nó / điều đó', en: 'a thing or situation already mentioned' },
  we: { ipa: '/wiː/', pos: 'pronoun', vi: 'chúng tôi / chúng ta', en: 'the speaker and others' },
  they: { ipa: '/ðeɪ/', pos: 'pronoun', vi: 'họ / chúng', en: 'people or things previously mentioned' },
  me: { ipa: '/miː/', pos: 'pronoun', vi: 'tôi (tân ngữ)', en: 'object form of I' },
  him: { ipa: '/hɪm/', pos: 'pronoun', vi: 'anh ấy (tân ngữ)', en: 'object form of he' },
  her: { ipa: '/hɜːr/', pos: 'pronoun', vi: 'cô ấy / của cô ấy', en: 'object or possessive form of she' },
  us: { ipa: '/ʌs/', pos: 'pronoun', vi: 'chúng tôi (tân ngữ)', en: 'object form of we' },
  them: { ipa: '/ðem/', pos: 'pronoun', vi: 'họ (tân ngữ)', en: 'object form of they' },
  my: { ipa: '/maɪ/', pos: 'determiner', vi: 'của tôi', en: 'belonging to me' },
  your: { ipa: '/jʊr/', pos: 'determiner', vi: 'của bạn', en: 'belonging to you' },
  his: { ipa: '/hɪz/', pos: 'determiner', vi: 'của anh ấy', en: 'belonging to him' },
  our: { ipa: '/aʊər/', pos: 'determiner', vi: 'của chúng tôi', en: 'belonging to us' },
  their: { ipa: '/ðer/', pos: 'determiner', vi: 'của họ', en: 'belonging to them' },
  its: { ipa: '/ɪts/', pos: 'determiner', vi: 'của nó', en: 'belonging to it' },
  this: { ipa: '/ðɪs/', pos: 'determiner', vi: 'này / điều này', en: 'referring to something close or just mentioned' },
  that: { ipa: '/ðæt/', pos: 'determiner', vi: 'đó / kia / rằng', en: 'referring to a specific person or thing' },
  these: { ipa: '/ðiːz/', pos: 'determiner', vi: 'những cái này', en: 'plural of this' },
  those: { ipa: '/ðoʊz/', pos: 'determiner', vi: 'những cái đó', en: 'plural of that' },
  the: { ipa: '/ðə/', pos: 'article', vi: 'mạo từ xác định (cái / người đã biết)', en: 'definite article for a specific noun' },
  a: { ipa: '/ə/', pos: 'article', vi: 'một', en: 'indefinite article used before consonant sounds' },
  an: { ipa: '/æn/', pos: 'article', vi: 'một', en: 'indefinite article used before vowel sounds' },
  some: { ipa: '/sʌm/', pos: 'determiner', vi: 'một vài / một ít', en: 'an unspecified amount or number' },
  any: { ipa: '/ˈen.i/', pos: 'determiner', vi: 'bất kỳ / chút nào', en: 'one or some, no matter which' },
  every: { ipa: '/ˈev.ri/', pos: 'determiner', vi: 'mỗi / mọi', en: 'each individual member of a group' },
  each: { ipa: '/iːtʃ/', pos: 'determiner', vi: 'mỗi', en: 'every one separately' },
  all: { ipa: '/ɔːl/', pos: 'determiner', vi: 'tất cả', en: 'the whole quantity or number' },
  both: { ipa: '/boʊθ/', pos: 'determiner', vi: 'cả hai', en: 'two people or things together' },
  many: { ipa: '/ˈmen.i/', pos: 'determiner', vi: 'nhiều (đếm được)', en: 'a large number of' },
  much: { ipa: '/mʌtʃ/', pos: 'determiner', vi: 'nhiều (không đếm được)', en: 'a large amount of' },
  more: { ipa: '/mɔːr/', pos: 'determiner', vi: 'nhiều hơn / thêm nữa', en: 'a greater or additional amount' },
  most: { ipa: '/moʊst/', pos: 'determiner', vi: 'hầu hết / nhất', en: 'greatest in amount or degree' },
  few: { ipa: '/fjuː/', pos: 'determiner', vi: 'một vài / ít', en: 'a small number of' },
  other: { ipa: '/ˈʌð.ər/', pos: 'adjective', vi: 'khác', en: 'different or additional' },
  another: { ipa: '/əˈnʌð.ər/', pos: 'determiner', vi: 'một cái khác / thêm một', en: 'one more or a different one' },

  // Prepositions & conjunctions
  in: { ipa: '/ɪn/', pos: 'preposition', vi: 'trong / ở', en: 'inside a place, time, or state' },
  on: { ipa: '/ɑːn/', pos: 'preposition', vi: 'trên / vào (ngày)', en: 'physically on a surface or on a specific day' },
  at: { ipa: '/æt/', pos: 'preposition', vi: 'tại / lúc', en: 'at a specific location or time' },
  to: { ipa: '/tuː/', pos: 'preposition', vi: 'đến / tới / để', en: 'expressing direction, recipient, or purpose' },
  for: { ipa: '/fɔːr/', pos: 'preposition', vi: 'cho / trong khoảng / vì', en: 'intended for, or during a period of time' },
  of: { ipa: '/ʌv/', pos: 'preposition', vi: 'của', en: 'expressing belonging or relationship' },
  with: { ipa: '/wɪð/', pos: 'preposition', vi: 'với / cùng với', en: 'accompanied by or using' },
  without: { ipa: '/wɪˈðaʊt/', pos: 'preposition', vi: 'không có', en: 'lacking or not accompanied by' },
  from: { ipa: '/frʌm/', pos: 'preposition', vi: 'từ', en: 'indicating the starting point or origin' },
  by: { ipa: '/baɪ/', pos: 'preposition', vi: 'bởi / bằng / trước (hạn)', en: 'identifying the agent, method, or deadline' },
  about: { ipa: '/əˈbaʊt/', pos: 'preposition', vi: 'về / khoảng', en: 'concerning a topic, or approximately' },
  into: { ipa: '/ˈɪn.tuː/', pos: 'preposition', vi: 'vào trong', en: 'moving to the inside of' },
  over: { ipa: '/ˈoʊ.vər/', pos: 'preposition', vi: 'qua / hơn / phía trên', en: 'above, across, or more than' },
  after: { ipa: '/ˈæf.tər/', pos: 'preposition', vi: 'sau khi', en: 'following in time or order' },
  before: { ipa: '/bɪˈfɔːr/', pos: 'preposition', vi: 'trước khi', en: 'earlier than a time or event' },
  between: { ipa: '/bɪˈtwiːn/', pos: 'preposition', vi: 'ở giữa', en: 'in the space or time separating two points' },
  through: { ipa: '/θruː/', pos: 'preposition', vi: 'qua / xuyên qua', en: 'moving from one side to the other' },
  during: { ipa: '/ˈdʊr.ɪŋ/', pos: 'preposition', vi: 'trong suốt', en: 'throughout the course of a period' },
  under: { ipa: '/ˈʌn.dər/', pos: 'preposition', vi: 'dưới', en: 'below or lower than' },
  around: { ipa: '/əˈraʊnd/', pos: 'preposition', vi: 'xung quanh / khoảng', en: 'on every side of, or approximately' },
  and: { ipa: '/ænd/', pos: 'conjunction', vi: 'và', en: 'connects words or clauses' },
  or: { ipa: '/ɔːr/', pos: 'conjunction', vi: 'hoặc', en: 'introduces an alternative' },
  but: { ipa: '/bʌt/', pos: 'conjunction', vi: 'nhưng', en: 'introduces a contrast' },
  so: { ipa: '/soʊ/', pos: 'conjunction', vi: 'vì vậy / rất', en: 'therefore, or to a great degree' },
  because: { ipa: '/bɪˈkɔːz/', pos: 'conjunction', vi: 'bởi vì', en: 'for the reason that' },
  if: { ipa: '/ɪf/', pos: 'conjunction', vi: 'nếu', en: 'introducing a condition' },
  when: { ipa: '/wen/', pos: 'conjunction', vi: 'khi / khi nào', en: 'at the time that' },
  while: { ipa: '/waɪl/', pos: 'conjunction', vi: 'trong khi', en: 'at the same time as' },
  although: { ipa: '/ɔːlˈðoʊ/', pos: 'conjunction', vi: 'mặc dù', en: 'in spite of the fact that' },
  though: { ipa: '/ðoʊ/', pos: 'conjunction', vi: 'tuy nhiên / dù vậy', en: 'despite the fact that; however' },
  than: { ipa: '/ðæn/', pos: 'conjunction', vi: 'hơn là', en: 'used to introduce a comparison' },
  as: { ipa: '/æz/', pos: 'conjunction', vi: 'như / khi / vì', en: 'in the role of, or to the same degree' },
  until: { ipa: '/ənˈtɪl/', pos: 'conjunction', vi: 'cho đến khi', en: 'up to the point in time' },

  // Question words & adverbs
  what: { ipa: '/wʌt/', pos: 'pronoun', vi: 'cái gì', en: 'asking for information' },
  where: { ipa: '/wer/', pos: 'adverb', vi: 'ở đâu', en: 'in or to what place' },
  who: { ipa: '/huː/', pos: 'pronoun', vi: 'ai', en: 'what or which person' },
  why: { ipa: '/waɪ/', pos: 'adverb', vi: 'tại sao', en: 'for what reason' },
  how: { ipa: '/haʊ/', pos: 'adverb', vi: 'như thế nào / bằng cách nào', en: 'in what way or manner' },
  which: { ipa: '/wɪtʃ/', pos: 'determiner', vi: 'cái nào / mà', en: 'asking to specify one or more from a set' },
  here: { ipa: '/hɪr/', pos: 'adverb', vi: 'ở đây', en: 'in this place' },
  there: { ipa: '/ðer/', pos: 'adverb', vi: 'ở đó', en: 'in that place' },
  now: { ipa: '/naʊ/', pos: 'adverb', vi: 'bây giờ', en: 'at the present moment' },
  then: { ipa: '/ðen/', pos: 'adverb', vi: 'sau đó / lúc đó', en: 'at that time; next' },
  just: { ipa: '/dʒʌst/', pos: 'adverb', vi: 'chỉ / vừa mới', en: 'simply, only, or very recently' },
  only: { ipa: '/ˈoʊn.li/', pos: 'adverb', vi: 'chỉ duy nhất', en: 'no more than; exclusively' },
  also: { ipa: '/ˈɔːl.soʊ/', pos: 'adverb', vi: 'cũng', en: 'in addition; too' },
  too: { ipa: '/tuː/', pos: 'adverb', vi: 'cũng / quá', en: 'in addition, or to an excessive degree' },
  very: { ipa: '/ˈver.i/', pos: 'adverb', vi: 'rất', en: 'to a high degree' },
  really: { ipa: '/ˈrɪə.li/', pos: 'adverb', vi: 'thực sự / rất', en: 'truly; genuinely' },
  still: { ipa: '/stɪl/', pos: 'adverb', vi: 'vẫn còn', en: 'up to and including the present' },
  already: { ipa: '/ɔːlˈred.i/', pos: 'adverb', vi: 'đã rồi', en: 'before or by now' },
  always: { ipa: '/ˈɔːl.weɪz/', pos: 'adverb', vi: 'luôn luôn', en: 'at all times' },
  often: { ipa: '/ˈɔːf.ən/', pos: 'adverb', vi: 'thường xuyên', en: 'frequently; many times' },
  sometimes: { ipa: '/ˈsʌm.taɪmz/', pos: 'adverb', vi: 'đôi khi / thỉnh thoảng', en: 'occasionally' },
  never: { ipa: '/ˈnev.ər/', pos: 'adverb', vi: 'không bao giờ', en: 'at no time' },
  usually: { ipa: '/ˈjuː.ʒu.ə.li/', pos: 'adverb', vi: 'thường thì', en: 'under normal conditions' },
  actually: { ipa: '/ˈæk.tʃu.ə.li/', pos: 'adverb', vi: 'thực ra / thật sự', en: 'in fact; as the truth' },
  well: { ipa: '/wel/', pos: 'adverb', vi: 'tốt / ổn / à thì', en: 'in a good or satisfactory way' },
  again: { ipa: '/əˈɡen/', pos: 'adverb', vi: 'lần nữa', en: 'one more time' },
  even: { ipa: '/ˈiː.vən/', pos: 'adverb', vi: 'thậm chí', en: 'used to emphasize something surprising' },
  not: { ipa: '/nɑːt/', pos: 'adverb', vi: 'không', en: 'used to make a negative statement' },
  yes: { ipa: '/jes/', pos: 'exclamation', vi: 'vâng / có / đúng rồi', en: 'used to give an affirmative response' },
  no: { ipa: '/noʊ/', pos: 'determiner', vi: 'không / không có', en: 'not any; a negative response' },

  // Core verbs & auxiliaries
  be: { ipa: '/biː/', pos: 'verb', vi: 'là / ở / thì', en: 'to exist or have a state' },
  am: { ipa: '/æm/', pos: 'verb', vi: 'là / đang (đi với I)', en: 'first-person singular present of be' },
  is: { ipa: '/ɪz/', pos: 'verb', vi: 'là / đang', en: 'third-person singular present of be' },
  are: { ipa: '/ɑːr/', pos: 'verb', vi: 'là / đang', en: 'plural/second-person present of be' },
  was: { ipa: '/wʌz/', pos: 'verb', vi: 'đã là / đã từng', en: 'past tense of be (singular)' },
  were: { ipa: '/wɜːr/', pos: 'verb', vi: 'đã là / đã ở', en: 'past tense of be (plural/you)' },
  been: { ipa: '/bɪn/', pos: 'verb', vi: 'đã từng / đã được', en: 'past participle of be' },
  being: { ipa: '/ˈbiː.ɪŋ/', pos: 'verb', vi: 'đang là / việc là', en: 'present participle of be' },
  have: { ipa: '/hæv/', pos: 'verb', vi: 'có / ăn / uống', en: 'to possess, experience, or hold' },
  has: { ipa: '/hæz/', pos: 'verb', vi: 'có', en: 'third-person singular present of have' },
  had: { ipa: '/hæd/', pos: 'verb', vi: 'đã có', en: 'past tense of have' },
  do: { ipa: '/duː/', pos: 'verb', vi: 'làm', en: 'to perform an action' },
  does: { ipa: '/dʌz/', pos: 'verb', vi: 'làm (trợ động từ)', en: 'third-person singular present of do' },
  did: { ipa: '/dɪd/', pos: 'verb', vi: 'đã làm', en: 'past tense of do' },
  can: { ipa: '/kæn/', pos: 'modal verb', vi: 'có thể', en: 'be able or permitted to' },
  could: { ipa: '/kʊd/', pos: 'modal verb', vi: 'có thể (lịch sự / quá khứ)', en: 'past of can, or polite possibility' },
  will: { ipa: '/wɪl/', pos: 'modal verb', vi: 'sẽ', en: 'expressing future action or willingness' },
  would: { ipa: '/wʊd/', pos: 'modal verb', vi: 'sẽ / muốn (lịch sự)', en: 'expressing a polite request or conditional result' },
  should: { ipa: '/ʃʊd/', pos: 'modal verb', vi: 'nên', en: 'used to give advice or indicate duty' },
  must: { ipa: '/mʌst/', pos: 'modal verb', vi: 'phải / chắc hẳn', en: 'expressing obligation or strong certainty' },
  might: { ipa: '/maɪt/', pos: 'modal verb', vi: 'có lẽ / có thể', en: 'expressing a possibility' },
  may: { ipa: '/meɪ/', pos: 'modal verb', vi: 'có thể / xin phép', en: 'expressing possibility or permission' },
  go: { ipa: '/ɡoʊ/', pos: 'verb', vi: 'đi', en: 'to move or travel to a place' },
  went: { ipa: '/went/', pos: 'verb', vi: 'đã đi', en: 'past tense of go' },
  get: { ipa: '/ɡet/', pos: 'verb', vi: 'lấy / nhận được / trở nên', en: 'to obtain, receive, or become' },
  got: { ipa: '/ɡɑːt/', pos: 'verb', vi: 'đã nhận / có', en: 'past tense of get' },
  make: { ipa: '/meɪk/', pos: 'verb', vi: 'làm / tạo ra / khiến', en: 'to create, build, or cause' },
  made: { ipa: '/meɪd/', pos: 'verb', vi: 'đã làm / tạo ra', en: 'past tense of make' },
  know: { ipa: '/noʊ/', pos: 'verb', vi: 'biết / quen biết', en: 'to be aware of or familiar with' },
  think: { ipa: '/θɪŋk/', pos: 'verb', vi: 'nghĩ / cho rằng', en: 'to have an opinion or use the mind' },
  take: { ipa: '/teɪk/', pos: 'verb', vi: 'lấy / mang / tốn (thời gian)', en: 'to carry, accept, or require time' },
  see: { ipa: '/siː/', pos: 'verb', vi: 'thấy / hiểu / gặp', en: 'to perceive with eyes or understand' },
  come: { ipa: '/kʌm/', pos: 'verb', vi: 'đến / tới', en: 'to move toward the speaker' },
  want: { ipa: '/wɑːnt/', pos: 'verb', vi: 'muốn', en: 'to wish for or desire' },
  use: { ipa: '/juːz/', pos: 'verb', vi: 'sử dụng / dùng', en: 'to employ for a purpose' },
  find: { ipa: '/faɪnd/', pos: 'verb', vi: 'tìm thấy / nhận thấy', en: 'to discover or locate' },
  give: { ipa: '/ɡɪv/', pos: 'verb', vi: 'đưa / cho / tặng', en: 'to hand over or provide' },
  tell: { ipa: '/tel/', pos: 'verb', vi: 'kể / nói với', en: 'to communicate information to someone' },
  work: { ipa: '/wɜːrk/', pos: 'verb/noun', vi: 'làm việc / công việc', en: 'to do a job; effort or employment' },
  call: { ipa: '/kɔːl/', pos: 'verb/noun', vi: 'gọi / cuộc gọi', en: 'to phone or name someone' },
  try: { ipa: '/traɪ/', pos: 'verb', vi: 'thử / cố gắng', en: 'to make an effort or test something' },
  ask: { ipa: '/æsk/', pos: 'verb', vi: 'hỏi / nhờ / yêu cầu', en: 'to request information or help' },
  need: { ipa: '/niːd/', pos: 'verb', vi: 'cần', en: 'to require because it is essential' },
  feel: { ipa: '/fiːl/', pos: 'verb', vi: 'cảm thấy', en: 'to experience an emotion or sensation' },
  keep: { ipa: '/kiːp/', pos: 'verb', vi: 'giữ / tiếp tục', en: 'to hold, retain, or continue doing' },
  help: { ipa: '/help/', pos: 'verb/noun', vi: 'giúp đỡ / sự giúp đỡ', en: 'to assist or make easier' },
  talk: { ipa: '/tɔːk/', pos: 'verb', vi: 'nói chuyện', en: 'to speak in conversation' },
  say: { ipa: '/seɪ/', pos: 'verb', vi: 'nói', en: 'to utter words or express something' },
  said: { ipa: '/sed/', pos: 'verb', vi: 'đã nói', en: 'past tense of say' },
  like: { ipa: '/laɪk/', pos: 'verb/preposition', vi: 'thích / giống như', en: 'to enjoy; similar to' },
  love: { ipa: '/lʌv/', pos: 'verb/noun', vi: 'yêu thích / tình yêu', en: 'to like very much or feel deep affection' },
  live: { ipa: '/lɪv/', pos: 'verb', vi: 'sống / sinh sống', en: 'to reside in a place or be alive' },
  stay: { ipa: '/steɪ/', pos: 'verb', vi: 'ở lại / giữ nguyên', en: 'to remain in the same place or state' },
  start: { ipa: '/stɑːrt/', pos: 'verb', vi: 'bắt đầu', en: 'to begin doing something' },
  stop: { ipa: '/stɑːp/', pos: 'verb', vi: 'dừng lại / ngừng', en: 'to cease moving or doing' },
  listen: { ipa: '/ˈlɪs.ən/', pos: 'verb', vi: 'lắng nghe', en: 'to pay attention to sound' },
  speak: { ipa: '/spiːk/', pos: 'verb', vi: 'nói / phát biểu', en: 'to say words or converse' },
  read: { ipa: '/riːd/', pos: 'verb', vi: 'đọc', en: 'to look at and understand written text' },
  write: { ipa: '/raɪt/', pos: 'verb', vi: 'viết', en: 'to mark letters or compose text' },
  learn: { ipa: '/lɜːrn/', pos: 'verb', vi: 'học', en: 'to gain knowledge or skill' },

  // Common nouns & adjectives
  time: { ipa: '/taɪm/', pos: 'noun', vi: 'thời gian / lần', en: 'the measured progress of events' },
  day: { ipa: '/deɪ/', pos: 'noun', vi: 'ngày', en: 'a 24-hour period' },
  week: { ipa: '/wiːk/', pos: 'noun', vi: 'tuần', en: 'a period of seven days' },
  year: { ipa: '/jɪr/', pos: 'noun', vi: 'năm', en: 'a period of twelve months' },
  today: { ipa: '/təˈdeɪ/', pos: 'noun/adverb', vi: 'hôm nay', en: 'on this present day' },
  tomorrow: { ipa: '/təˈmɔːr.oʊ/', pos: 'noun/adverb', vi: 'ngày mai', en: 'the day after today' },
  yesterday: { ipa: '/ˈjes.tər.deɪ/', pos: 'noun/adverb', vi: 'hôm qua', en: 'the day before today' },
  morning: { ipa: '/ˈmɔːr.nɪŋ/', pos: 'noun', vi: 'buổi sáng', en: 'the early part of the day' },
  evening: { ipa: '/ˈiːv.nɪŋ/', pos: 'noun', vi: 'buổi tối', en: 'the period from late afternoon to night' },
  night: { ipa: '/naɪt/', pos: 'noun', vi: 'ban đêm / tối', en: 'the period of darkness each day' },
  people: { ipa: '/ˈpiː.pəl/', pos: 'noun', vi: 'mọi người / người dân', en: 'human beings in general' },
  person: { ipa: '/ˈpɜːr.sən/', pos: 'noun', vi: 'người', en: 'an individual human being' },
  friend: { ipa: '/frend/', pos: 'noun', vi: 'bạn bè', en: 'a person you know well and like' },
  family: { ipa: '/ˈfæm.ə.li/', pos: 'noun', vi: 'gia đình', en: 'parents, children, and close relatives' },
  home: { ipa: '/hoʊm/', pos: 'noun', vi: 'nhà / tổ ấm', en: 'the place where one lives' },
  life: { ipa: '/laɪf/', pos: 'noun', vi: 'cuộc sống / đời sống', en: 'existence and daily experience' },
  good: { ipa: '/ɡʊd/', pos: 'adjective', vi: 'tốt / giỏi / hay', en: 'of high quality or satisfactory' },
  great: { ipa: '/ɡreɪt/', pos: 'adjective', vi: 'tuyệt vời / lớn', en: 'very good or notable' },
  new: { ipa: '/njuː/', pos: 'adjective', vi: 'mới', en: 'recently made, discovered, or started' },
  first: { ipa: '/fɜːrst/', pos: 'adjective', vi: 'đầu tiên / thứ nhất', en: 'coming before all others' },
  last: { ipa: '/læst/', pos: 'adjective', vi: 'cuối cùng / vừa rồi', en: 'coming after all others; most recent' },
  long: { ipa: '/lɔːŋ/', pos: 'adjective', vi: 'dài / lâu', en: 'measuring a great distance or time' },
  little: { ipa: '/ˈlɪt.əl/', pos: 'adjective', vi: 'nhỏ / một chút', en: 'small in size or amount' },
  own: { ipa: '/oʊn/', pos: 'adjective', vi: 'riêng / của chính mình', en: 'belonging to oneself' },
  right: { ipa: '/raɪt/', pos: 'adjective', vi: 'đúng / bên phải / ngay', en: 'correct, true, or suitable' },
  big: { ipa: '/bɪɡ/', pos: 'adjective', vi: 'lớn / to', en: 'of considerable size or importance' },
  high: { ipa: '/haɪ/', pos: 'adjective', vi: 'cao', en: 'of great vertical extent or level' },
  different: { ipa: '/ˈdɪf.ər.ənt/', pos: 'adjective', vi: 'khác nhau / khác biệt', en: 'not the same as another' },
  small: { ipa: '/smɔːl/', pos: 'adjective', vi: 'nhỏ / ít', en: 'not large in size or amount' },
  important: { ipa: '/ɪmˈpɔːr.tənt/', pos: 'adjective', vi: 'quan trọng', en: 'of great significance or value' },
  clear: { ipa: '/klɪr/', pos: 'adjective', vi: 'rõ ràng / dễ hiểu', en: 'easy to perceive, understand, or see through' },
  real: { ipa: '/rɪəl/', pos: 'adjective', vi: 'thật / thực tế', en: 'actually existing; genuine' },
  sure: { ipa: '/ʃʊr/', pos: 'adjective', vi: 'chắc chắn / tất nhiên', en: 'confident or certain' },
  easy: { ipa: '/ˈiː.zi/', pos: 'adjective', vi: 'dễ dàng', en: 'achieved without great effort' },
  hard: { ipa: '/hɑːrd/', pos: 'adjective', vi: 'khó / chăm chỉ / cứng', en: 'requiring great effort; difficult' },
  better: { ipa: '/ˈbet.ər/', pos: 'adjective', vi: 'tốt hơn', en: 'of superior quality or condition' },
  best: { ipa: '/best/', pos: 'adjective', vi: 'tốt nhất', en: 'of the highest quality' },
  hello: { ipa: '/həˈloʊ/', pos: 'exclamation', vi: 'xin chào', en: 'a friendly greeting' },
  hi: { ipa: '/haɪ/', pos: 'exclamation', vi: 'chào bạn', en: 'an informal greeting' },
  please: { ipa: '/pliːz/', pos: 'adverb', vi: 'làm ơn / vui lòng', en: 'used in polite requests' },
  thanks: { ipa: '/θæŋks/', pos: 'exclamation', vi: 'cảm ơn', en: 'an expression of gratitude' },
  thank: { ipa: '/θæŋk/', pos: 'verb', vi: 'cảm ơn', en: 'to express gratitude to' },
  sorry: { ipa: '/ˈsɔːr.i/', pos: 'adjective', vi: 'xin lỗi / lấy làm tiếc', en: 'feeling regret or apologizing' },
  okay: { ipa: '/oʊˈkeɪ/', pos: 'adjective', vi: 'ổn / đồng ý', en: 'satisfactory or agreed' },
  ok: { ipa: '/oʊˈkeɪ/', pos: 'adjective', vi: 'ổn / được thôi', en: 'satisfactory or agreed' },

  // Everyday learning, communication & commonly mistranslated words
  guide: { ipa: '/ɡaɪd/', pos: 'noun/verb', vi: 'người hướng dẫn / tài liệu hướng dẫn; dẫn đường', en: 'someone or something that leads, directs, or explains' },
  guides: { ipa: '/ɡaɪdz/', pos: 'noun/verb', vi: 'người hướng dẫn / tài liệu hướng dẫn; hướng dẫn', en: 'people or documents that guide, explain, or direct' },
  feedback: { ipa: '/ˈfiːd.bæk/', pos: 'noun', vi: 'phản hồi / nhận xét góp ý', en: 'helpful comments or assessment about how you did' },
  confidence: { ipa: '/ˈkɑːn.fɪ.dəns/', pos: 'noun', vi: 'sự tự tin / lòng tin', en: 'the feeling of trusting your own abilities' },
  confident: { ipa: '/ˈkɑːn.fɪ.dənt/', pos: 'adjective', vi: 'tự tin', en: 'feeling sure about yourself and your abilities' },
  mindset: { ipa: '/ˈmaɪnd.set/', pos: 'noun', vi: 'tư duy / tâm thế', en: 'a habitual way of thinking or attitude' },
  pattern: { ipa: '/ˈpæt.ərn/', pos: 'noun', vi: 'mẫu câu / kiểu mẫu', en: 'a repeated form, structure, or sentence template' },
  focus: { ipa: '/ˈfoʊ.kəs/', pos: 'noun/verb', vi: 'trọng tâm / tập trung', en: 'the main point of attention; to concentrate' },
  practice: { ipa: '/ˈpræk.tɪs/', pos: 'noun/verb', vi: 'luyện tập / thực hành', en: 'repeated exercise to improve a skill' },
  practise: { ipa: '/ˈpræk.tɪs/', pos: 'verb', vi: 'luyện tập / thực hành', en: 'to exercise a skill repeatedly' },
  shadow: { ipa: '/ˈʃæd.oʊ/', pos: 'verb/noun', vi: 'nhại theo giọng bản xứ / cái bóng', en: 'to repeat immediately after a speaker; a dark area' },
  shadowing: { ipa: '/ˈʃæd.oʊ.ɪŋ/', pos: 'noun', vi: 'kỹ thuật nghe và nói nhại theo giọng bản xứ', en: 'listening and repeating speech almost simultaneously' },
  lesson: { ipa: '/ˈles.ən/', pos: 'noun', vi: 'bài học', en: 'a structured period or unit of learning' },
  vocabulary: { ipa: '/voʊˈkæb.jə.ler.i/', pos: 'noun', vi: 'từ vựng', en: 'the words used in a language or topic' },
  pronunciation: { ipa: '/prəˌnʌn.siˈeɪ.ʃən/', pos: 'noun', vi: 'phát âm / cách phát âm', en: 'the way in which a word is spoken' },
  fluency: { ipa: '/ˈfluː.ən.si/', pos: 'noun', vi: 'sự trôi chảy / độ lưu loát', en: 'the ability to speak smoothly and naturally' },
  fluent: { ipa: '/ˈfluː.ənt/', pos: 'adjective', vi: 'trôi chảy / lưu loát', en: 'able to speak a language easily and accurately' },
  routine: { ipa: '/ruːˈtiːn/', pos: 'noun', vi: 'thói quen hằng ngày / lịch sinh hoạt', en: 'a regular sequence of actions done every day' },
  rubric: { ipa: '/ˈruː.brɪk/', pos: 'noun', vi: 'bảng tiêu chí tự đánh giá', en: 'a clear checklist of criteria used to score progress' },
  assessment: { ipa: '/əˈses.mənt/', pos: 'noun', vi: 'sự đánh giá / kiểm tra năng lực', en: 'the process of evaluating progress or quality' },
  review: { ipa: '/rɪˈvjuː/', pos: 'verb/noun', vi: 'ôn tập / xem lại / đánh giá', en: 'to look over again to remember or improve' },
  drill: { ipa: '/drɪl/', pos: 'noun/verb', vi: 'bài luyện phản xạ / rèn luyện', en: 'focused, repetitive practice to build speed' },
  streak: { ipa: '/striːk/', pos: 'noun', vi: 'chuỗi ngày học liên tiếp', en: 'an unbroken series of consecutive days' },
  goal: { ipa: '/ɡoʊl/', pos: 'noun', vi: 'mục tiêu', en: 'an aim or desired result you work toward' },
  tip: { ipa: '/tɪp/', pos: 'noun', vi: 'mẹo hay / lời khuyên nhỏ', en: 'a useful piece of practical advice' },
  step: { ipa: '/step/', pos: 'noun/verb', vi: 'bước / bước đi', en: 'one stage in a process or a movement of the foot' },
  core: { ipa: '/kɔːr/', pos: 'adjective/noun', vi: 'cốt lõi / trọng tâm', en: 'central, basic, and most important' },
  essential: { ipa: '/ɪˈsen.ʃəl/', pos: 'adjective', vi: 'thiết yếu / cực kỳ quan trọng', en: 'absolutely necessary and fundamental' },
  natural: { ipa: '/ˈnætʃ.ər.əl/', pos: 'adjective', vi: 'tự nhiên', en: 'sounding relaxed, real, and unforced' },
  record: { ipa: '/rɪˈkɔːrd/', pos: 'verb/noun', vi: 'thu âm / ghi lại / bản ghi', en: 'to capture sound or save information' },
  recording: { ipa: '/rɪˈkɔːr.dɪŋ/', pos: 'noun', vi: 'bản thu âm / việc thu âm', en: 'captured audio that you can play back' },
  progress: { ipa: '/ˈprɑː.ɡres/', pos: 'noun', vi: 'tiến độ / sự tiến bộ', en: 'forward movement toward a goal' },
  overview: { ipa: '/ˈoʊ.vər.vjuː/', pos: 'noun', vi: 'tổng quan', en: 'a brief general summary of a topic' },
  schedule: { ipa: '/ˈskedʒ.uːl/', pos: 'noun/verb', vi: 'lịch học / lịch trình / lên lịch', en: 'a plan of times for activities' },
  dialogue: { ipa: '/ˈdaɪ.ə.lɔːɡ/', pos: 'noun', vi: 'đoạn hội thoại', en: 'a conversation between two or more people' },
  phrase: { ipa: '/freɪz/', pos: 'noun', vi: 'cụm từ', en: 'a small group of words used together' },
  sentence: { ipa: '/ˈsen.təns/', pos: 'noun', vi: 'câu', en: 'a complete grammatical unit of words' },
  meaning: { ipa: '/ˈmiː.nɪŋ/', pos: 'noun', vi: 'ý nghĩa / nghĩa', en: 'what a word, sentence, or gesture expresses' },
  sound: { ipa: '/saʊnd/', pos: 'noun/verb', vi: 'âm thanh / phát âm / nghe có vẻ', en: 'what is heard; to seem when spoken' },
  stress: { ipa: '/stres/', pos: 'noun/verb', vi: 'trọng âm / nhấn mạnh / căng thẳng', en: 'extra emphasis placed on a syllable or word' },
  rhythm: { ipa: '/ˈrɪð.əm/', pos: 'noun', vi: 'nhịp điệu', en: 'the regular flow and beat of natural speech' },
  intonation: { ipa: '/ˌɪn.təˈneɪ.ʃən/', pos: 'noun', vi: 'ngữ điệu (lên xuống giọng)', en: 'the rise and fall of the voice when speaking' },
  vowel: { ipa: '/ˈvaʊ.əl/', pos: 'noun', vi: 'nguyên âm', en: 'a speech sound made with an open vocal tract (a, e, i, o, u)' },
  consonant: { ipa: '/ˈkɑːn.sə.nənt/', pos: 'noun', vi: 'phụ âm', en: 'a speech sound made by blocking airflow with the lips, teeth, or tongue' },
  syllable: { ipa: '/ˈsɪl.ə.bəl/', pos: 'noun', vi: 'âm tiết', en: 'a single beat or unit of pronunciation in a word' },
  close: { ipa: '/kloʊz/', pos: 'verb', vi: 'đóng lại / khép lại', en: 'to shut or bring together (such as lips or a door)' },
  closed: { ipa: '/kloʊzd/', pos: 'adjective/verb', vi: 'đã đóng / khép kín', en: 'shut or brought together; not open' },
  using: { ipa: '/ˈjuː.zɪŋ/', pos: 'verb', vi: 'đang dùng / sử dụng', en: 'employing something for a purpose' },
  glide: { ipa: '/ɡlaɪd/', pos: 'verb/noun', vi: 'lướt nhẹ / trượt êm (âm)', en: 'to move smoothly and continuously from one sound to the next' },
  release: { ipa: '/rɪˈliːs/', pos: 'verb/noun', vi: 'thả ra / bật nhẹ (hơi thở)', en: 'to let air or sound flow out freely' },
  flatten: { ipa: '/ˈflæt.ən/', pos: 'verb', vi: 'làm phẳng / đọc bẹt (nguyên âm)', en: 'to make flat, or pronounce a diphthong as a single flat sound' },
  flattening: { ipa: '/ˈflæt.ən.ɪŋ/', pos: 'verb', vi: 'làm bẹt / đọc phẳng (âm)', en: 'making a curved or gliding vowel sound flat' },
  breath: { ipa: '/breθ/', pos: 'noun', vi: 'hơi thở / luồng hơi', en: 'air taken into or let out of the lungs when speaking' },
  lips: { ipa: '/lɪps/', pos: 'noun', vi: 'đôi môi', en: 'the two soft edges around the mouth used to shape sounds' },
  smoothly: { ipa: '/ˈsmuːð.li/', pos: 'adverb', vi: 'một cách mượt mà / trôi chảy', en: 'in an even, natural flow without stopping or jerking' },
  gently: { ipa: '/ˈdʒent.li/', pos: 'adverb', vi: 'nhẹ nhàng / êm ái', en: 'in a soft, light, relaxed way' },
  rounded: { ipa: '/ˈraʊn.dɪd/', pos: 'adjective', vi: 'tròn môi / bo tròn', en: 'shaped into a circle, especially the lips for sounds like /oʊ/ or /uː/' },
  pace: { ipa: '/peɪs/', pos: 'noun', vi: 'tốc độ / nhịp độ', en: 'the speed at which someone speaks or moves' },
  slow: { ipa: '/sloʊ/', pos: 'adjective', vi: 'chậm', en: 'moving or speaking at a low speed' },
  fast: { ipa: '/fæst/', pos: 'adjective/adverb', vi: 'nhanh', en: 'moving or speaking at high speed' },
  beginner: { ipa: '/bɪˈɡɪn.ər/', pos: 'noun', vi: 'người mới bắt đầu', en: 'a person who is just starting to learn something' },
  intermediate: { ipa: '/ˌɪn.tərˈmiː.di.ət/', pos: 'adjective', vi: 'trung cấp', en: 'between beginner and advanced level' },
  advanced: { ipa: '/ədˈvænst/', pos: 'adjective', vi: 'nâng cao', en: 'at a high or complex level of skill' },
  complete: { ipa: '/kəmˈpliːt/', pos: 'verb/adjective', vi: 'hoàn thành / đầy đủ', en: 'to finish; having all necessary parts' },
  unlock: { ipa: '/ʌnˈlɑːk/', pos: 'verb', vi: 'mở khóa / khai mở', en: 'to open or make available to use' },
  save: { ipa: '/seɪv/', pos: 'verb', vi: 'lưu lại / tiết kiệm', en: 'to store for later use or avoid wasting' },
  view: { ipa: '/vjuː/', pos: 'verb/noun', vi: 'xem / góc nhìn / khung cảnh', en: 'to look at; a perspective or sight' },
  window: { ipa: '/ˈwɪn.doʊ/', pos: 'noun', vi: 'cửa sổ / khoảng thời gian', en: 'an opening in a wall, or a brief time slot' },
  file: { ipa: '/faɪl/', pos: 'noun', vi: 'tệp tin / hồ sơ', en: 'a document or collection of stored data' },
  key: { ipa: '/kiː/', pos: 'noun/adjective', vi: 'chìa khóa / mấu chốt / then chốt', en: 'essential; an instrument that unlocks something' },
  note: { ipa: '/noʊt/', pos: 'noun/verb', vi: 'ghi chú / lưu ý', en: 'a short written reminder or observation' },
  card: { ipa: '/kɑːrd/', pos: 'noun', vi: 'thẻ học / tấm thẻ', en: 'a small flat piece used for notes or study' },
  study: { ipa: '/ˈstʌd.i/', pos: 'verb/noun', vi: 'học tập / nghiên cứu', en: 'to devote time to learning a subject' },
  skill: { ipa: '/skɪl/', pos: 'noun', vi: 'kỹ năng', en: 'the ability to do something well' },
  check: { ipa: '/tʃek/', pos: 'verb/noun', vi: 'kiểm tra / đối chiếu', en: 'to verify accuracy or examine closely' },
  level: { ipa: '/ˈlev.əl/', pos: 'noun', vi: 'trình độ / cấp độ', en: 'a stage or standard of ability' },
  stage: { ipa: '/steɪdʒ/', pos: 'noun', vi: 'giai đoạn / sân khấu', en: 'a step or phase in a process' },
  module: { ipa: '/ˈmɑː.dʒuːl/', pos: 'noun', vi: 'học phần / chủ đề lớn', en: 'a self-contained section of a course' },
  summary: { ipa: '/ˈsʌm.ər.i/', pos: 'noun', vi: 'bản tóm tắt', en: 'a brief statement of the main points' },
  challenge: { ipa: '/ˈtʃæl.ɪndʒ/', pos: 'noun/verb', vi: 'thử thách', en: 'a task that tests your ability' },
  mistake: { ipa: '/mɪˈsteɪk/', pos: 'noun', vi: 'lỗi sai / nhầm lẫn', en: 'an error or misunderstanding' },
  error: { ipa: '/ˈer.ər/', pos: 'noun', vi: 'lỗi / sai sót', en: 'a mistake or inaccuracy' },
  correction: { ipa: '/kəˈrek.ʃən/', pos: 'noun', vi: 'sự sửa lỗi / câu sửa đúng', en: 'a change that fixes a mistake' },
  example: { ipa: '/ɪɡˈzæm.pəl/', pos: 'noun', vi: 'ví dụ', en: 'something shown to illustrate a rule or usage' },
  topic: { ipa: '/ˈtɑː.pɪk/', pos: 'noun', vi: 'chủ đề', en: 'the subject of a conversation or lesson' },
  context: { ipa: '/ˈkɑːn.tekst/', pos: 'noun', vi: 'ngữ cảnh / bối cảnh', en: 'the situation in which something is said or used' },
  polite: { ipa: '/pəˈlaɪt/', pos: 'adjective', vi: 'lịch sự', en: 'showing good manners and respect' },
  casual: { ipa: '/ˈkæʒ.u.əl/', pos: 'adjective', vi: 'thân mật / đời thường', en: 'relaxed, informal, and everyday' },
  formal: { ipa: '/ˈfɔːr.məl/', pos: 'adjective', vi: 'trang trọng / chính thức', en: 'suitable for official or professional situations' },
  daily: { ipa: '/ˈdeɪ.li/', pos: 'adjective/adverb', vi: 'hằng ngày', en: 'happening or done every day' },
  weekly: { ipa: '/ˈwiːk.li/', pos: 'adjective/adverb', vi: 'hằng tuần', en: 'happening or done once a week' },
  quick: { ipa: '/kwɪk/', pos: 'adjective', vi: 'nhanh gọn', en: 'fast or taking only a short time' },
  mode: { ipa: '/moʊd/', pos: 'noun', vi: 'chế độ', en: 'a particular way or setting in which something works' },
  voice: { ipa: '/vɔɪs/', pos: 'noun', vi: 'giọng nói', en: 'the sound produced when a person speaks' },
  accent: { ipa: '/ˈæk.sent/', pos: 'noun', vi: 'giọng vùng miền (Anh/Mỹ)', en: 'a distinctive way of pronouncing a language' },
  repeat: { ipa: '/rɪˈpiːt/', pos: 'verb', vi: 'lặp lại / nhắc lại', en: 'to say or do something again' },
  answer: { ipa: '/ˈæn.sər/', pos: 'noun/verb', vi: 'câu trả lời / trả lời', en: 'a reply to a question' },
  question: { ipa: '/ˈkwes.tʃən/', pos: 'noun/verb', vi: 'câu hỏi / đặt câu hỏi', en: 'a sentence asked to get information' },
  speed: { ipa: '/spiːd/', pos: 'noun', vi: 'tốc độ', en: 'how fast something moves or happens' },
  memory: { ipa: '/ˈmem.ər.i/', pos: 'noun', vi: 'trí nhớ / kỷ niệm', en: 'the ability to remember information' },
  habit: { ipa: '/ˈhæb.ɪt/', pos: 'noun', vi: 'thói quen', en: 'something you do regularly and almost automatically' },
  burnout: { ipa: '/ˈbɜːrn.aʊt/', pos: 'noun', vi: 'sự kiệt sức / quá tải tinh thần', en: 'exhaustion caused by prolonged stress or overwork' },
  workflow: { ipa: '/ˈwɜːrk.floʊ/', pos: 'noun', vi: 'quy trình làm việc', en: 'the sequence of steps to complete a task' },
  podcast: { ipa: '/ˈpɑːd.kæst/', pos: 'noun', vi: 'chương trình âm thanh (podcast)', en: 'a digital audio series you can listen to anytime' },

  // High-frequency multi-sense words (overrides obscure/archaic Wiktionary senses & exposes clear per-POS meanings)
  hometown: { ipa: '/ˈhoʊm.taʊn/', pos: 'noun', vi: 'quê hương / thành phố quê nhà', en: 'the town or city where you were born or grew up' },
  fluently: { ipa: '/ˈfluː.ənt.li/', pos: 'adverb', vi: 'trôi chảy / lưu loát', en: 'smoothly, easily, and naturally in speech' },
  current: {
    ipa: '/ˈkɜːr.ənt/',
    pos: 'adjective/noun',
    vi: 'hiện tại / hiện hành · dòng chảy / dòng điện',
    en: 'happening or existing now; a flow of water, air, or electricity',
    senses: [
      { pos: 'adjective', meaningVi: 'hiện tại / hiện nay / đang dùng', meaningEn: 'happening, existing, or being used now' },
      { pos: 'noun', meaningVi: 'dòng chảy (nước, gió) / dòng điện', meaningEn: 'a continuous flow of water, air, or electricity' },
    ],
  },
  clean: {
    ipa: '/kliːn/',
    pos: 'adjective/verb',
    vi: 'sạch sẽ / rõ ràng · làm sạch / lau chùi',
    en: 'free from dirt or crisp and clear; to remove dirt',
    senses: [
      { pos: 'adjective', meaningVi: 'sạch sẽ / gọn gàng / rõ ràng, mượt (âm)', meaningEn: 'free from dirt; clear, sharp, and smooth' },
      { pos: 'verb', meaningVi: 'làm sạch / lau chùi / dọn dẹp', meaningEn: 'to remove dirt or make tidy' },
    ],
  },
  break: {
    ipa: '/breɪk/',
    pos: 'verb/noun',
    vi: 'làm vỡ / phá vỡ · giờ nghỉ giải lao',
    en: 'to separate into pieces or interrupt; a short rest',
    senses: [
      { pos: 'verb', meaningVi: 'làm vỡ / phá vỡ / cắt ngang / phá tan (sự ngại ngùng)', meaningEn: 'to separate into pieces, interrupt, or ease tension' },
      { pos: 'noun', meaningVi: 'giờ nghỉ giải lao / chỗ gãy, chỗ nứt', meaningEn: 'a short pause for rest, or a crack/gap' },
    ],
  },
  breaking: {
    ipa: '/ˈbreɪ.kɪŋ/',
    pos: 'verb/adjective',
    vi: 'đang phá vỡ / làm vỡ · (tin) nóng hổi',
    en: 'separating or starting a conversation ("breaking the ice"); very recent news',
    senses: [
      { pos: 'verb', meaningVi: 'đang làm vỡ / đang phá vỡ (như breaking the ice: bắt chuyện)', meaningEn: 'separating, interrupting, or easing tension ("breaking the ice")' },
      { pos: 'adjective', meaningVi: '(tin tức) nóng hổi / mới nhất', meaningEn: 'newly received and currently developing (of news)' },
    ],
  },
  broke: {
    ipa: '/broʊk/',
    pos: 'verb/adjective',
    vi: 'đã làm vỡ · hết tiền (túng thiếu)',
    en: 'past tense of break; having no money',
    senses: [
      { pos: 'verb', meaningVi: 'đã làm vỡ / đã phá vỡ (quá khứ của break)', meaningEn: 'past tense of break' },
      { pos: 'adjective', meaningVi: 'hết tiền / rỗng túi', meaningEn: 'having completely run out of money' },
    ],
  },
  broken: {
    ipa: '/ˈbroʊ.kən/',
    pos: 'adjective/verb',
    vi: 'bị vỡ / bị hỏng / không trôi chảy',
    en: 'damaged, cracked, or no longer working',
    senses: [
      { pos: 'adjective', meaningVi: 'bị vỡ / bị hỏng / (tiếng Anh) bập bẹ, không trôi chảy', meaningEn: 'damaged, out of order, or not spoken fluently' },
      { pos: 'verb', meaningVi: 'phân từ II của break (đã bị vỡ/phá vỡ)', meaningEn: 'past participle of break' },
    ],
  },
  ice: { ipa: '/aɪs/', pos: 'noun', vi: 'nước đá / băng (break the ice: phá vỡ sự ngại ngùng)', en: 'frozen water; used in "break the ice" to ease tension' },
  set: {
    ipa: '/set/',
    pos: 'verb/noun',
    vi: 'đặt / thiết lập · bộ (đồ vật)',
    en: 'to place, arrange, or adjust; a group of matching things',
    senses: [
      { pos: 'verb', meaningVi: 'đặt / thiết lập / cài đặt / ấn định', meaningEn: 'to place, arrange, or adjust a device or goal' },
      { pos: 'noun', meaningVi: 'bộ (đồ vật) / tập hợp / bối cảnh', meaningEn: 'a group of matching things that belong together' },
    ],
  },
  run: {
    ipa: '/rʌn/',
    pos: 'verb/noun',
    vi: 'chạy / vận hành / điều hành · lượt chạy',
    en: 'to move fast on foot, or operate/manage; a period of running',
    senses: [
      { pos: 'verb', meaningVi: 'chạy / vận hành / điều hành (công ty, chương trình)', meaningEn: 'to move fast on foot, or to operate/manage' },
      { pos: 'noun', meaningVi: 'cuộc chạy bộ / lượt chạy / chuỗi liên tiếp', meaningEn: 'an act of running, or a continuous sequence' },
    ],
  },
  cut: {
    ipa: '/kʌt/',
    pos: 'verb/noun',
    vi: 'cắt / cắt giảm · vết cắt / sự cắt giảm',
    en: 'to divide with a blade or reduce; a wound or reduction',
    senses: [
      { pos: 'verb', meaningVi: 'cắt / chặt / cắt giảm (chi phí, thời gian)', meaningEn: 'to divide with a blade, or to reduce an amount' },
      { pos: 'noun', meaningVi: 'vết cắt / sự cắt giảm / kiểu cắt tóc', meaningEn: 'an opening made by a sharp edge, or a reduction' },
    ],
  },
  hit: {
    ipa: '/hɪt/',
    pos: 'verb/noun',
    vi: 'đánh / trúng / đạt tới · bản hit',
    en: 'to strike with force or reach a target; a big success',
    senses: [
      { pos: 'verb', meaningVi: 'đánh / va trúng / đạt tới (mục tiêu)', meaningEn: 'to strike with force or reach a target' },
      { pos: 'noun', meaningVi: 'cú đánh / bài hát hoặc phim ăn khách (bản hit)', meaningEn: 'a blow, or a very popular song, movie, or product' },
    ],
  },
  drop: {
    ipa: '/drɑːp/',
    pos: 'verb/noun',
    vi: 'làm rơi / bỏ sót (âm) / giảm · giọt',
    en: 'to let fall, omit a sound, or decrease; a tiny amount of liquid',
    senses: [
      { pos: 'verb', meaningVi: 'làm rơi / bỏ sót (âm cuối) / giảm xuống', meaningEn: 'to let fall, omit a sound, or decrease' },
      { pos: 'noun', meaningVi: 'giọt (nước) / sự sụt giảm', meaningEn: 'a small rounded bead of liquid, or a sudden fall' },
    ],
  },
  draw: {
    ipa: '/drɔː/',
    pos: 'verb/noun',
    vi: 'vẽ / thu hút / rút ra · trận hòa',
    en: 'to make a picture, attract attention, or pull out; a tied score',
    senses: [
      { pos: 'verb', meaningVi: 'vẽ / thu hút (sự chú ý) / rút ra', meaningEn: 'to make a picture, attract attention, or pull out' },
      { pos: 'noun', meaningVi: 'trận hòa / lượt rút thăm', meaningEn: 'a game ending in an equal score, or a raffle' },
    ],
  },
  bear: {
    ipa: '/ber/',
    pos: 'verb/noun',
    vi: 'chịu đựng / mang theo · con gấu',
    en: 'to endure or carry; a large furry animal',
    senses: [
      { pos: 'verb', meaningVi: 'chịu đựng / mang theo / ghi nhớ (bear in mind)', meaningEn: 'to endure, support, or carry' },
      { pos: 'noun', meaningVi: 'con gấu', meaningEn: 'a large heavy furry mammal' },
    ],
  },
  duck: {
    ipa: '/dʌk/',
    pos: 'noun/verb',
    vi: 'con vịt · cúi né nhanh',
    en: 'a water bird; to lower your head quickly',
    senses: [
      { pos: 'noun', meaningVi: 'con vịt', meaningEn: 'a common water bird with a flat bill' },
      { pos: 'verb', meaningVi: 'cúi nhanh xuống / né tránh', meaningEn: 'to lower your head or body quickly to avoid something' },
    ],
  },
  stick: {
    ipa: '/stɪk/',
    pos: 'verb/noun',
    vi: 'dán / bám sát / kiên trì · cái que',
    en: 'to attach or stay committed; a thin piece of wood',
    senses: [
      { pos: 'verb', meaningVi: 'dán / dính / bám sát, kiên trì (stick to)', meaningEn: 'to attach firmly, or stay committed to a plan' },
      { pos: 'noun', meaningVi: 'cái que / cành cây nhỏ / thanh', meaningEn: 'a thin piece of wood or long narrow object' },
    ],
  },
  pitch: {
    ipa: '/pɪtʃ/',
    pos: 'noun/verb',
    vi: 'cao độ giọng nói / bài chào hàng · ném / thuyết trình ngắn',
    en: 'voice highness/lowness or a persuasive presentation; to throw or propose',
    senses: [
      { pos: 'noun', meaningVi: 'cao độ giọng nói / bài thuyết trình ngắn (chào ý tưởng)', meaningEn: 'the highness or lowness of voice; a short persuasive presentation' },
      { pos: 'verb', meaningVi: 'trình bày thuyết phục / ném bóng / dựng (lều)', meaningEn: 'to propose an idea persuasively, or throw a ball' },
    ],
  },
  land: {
    ipa: '/lænd/',
    pos: 'noun/verb',
    vi: 'đất liền / vùng đất · hạ cánh / giành được',
    en: 'ground or territory; to touch down or win a job/deal',
    senses: [
      { pos: 'noun', meaningVi: 'đất liền / mảnh đất / vùng đất', meaningEn: 'the solid surface of the earth, or an area of ground' },
      { pos: 'verb', meaningVi: 'hạ cánh / giành được (công việc, hợp đồng)', meaningEn: 'to arrive on the ground, or succeed in getting a job/deal' },
    ],
  },
  book: {
    ipa: '/bʊk/',
    pos: 'noun/verb',
    vi: 'cuốn sách · đặt chỗ trước',
    en: 'a written work; to reserve a ticket, table, or room',
    senses: [
      { pos: 'noun', meaningVi: 'cuốn sách / quyển sổ', meaningEn: 'a written or printed work of pages bound together' },
      { pos: 'verb', meaningVi: 'đặt chỗ trước (vé, bàn, phòng khách sạn)', meaningEn: 'to reserve a ticket, table, seat, or room in advance' },
    ],
  },
  park: {
    ipa: '/pɑːrk/',
    pos: 'noun/verb',
    vi: 'công viên · đỗ xe',
    en: 'a public green area; to stop and leave a vehicle',
    senses: [
      { pos: 'noun', meaningVi: 'công viên / khu vui chơi', meaningEn: 'a public green space for walking and relaxing' },
      { pos: 'verb', meaningVi: 'đỗ xe / đậu xe', meaningEn: 'to bring a vehicle to a stop and leave it temporarily' },
    ],
  },
  pass: {
    ipa: '/pæs/',
    pos: 'verb/noun',
    vi: 'đi qua / vượt qua / chuyền · thẻ ra vào',
    en: 'to move past, succeed in a test, or hand over; an entry permit',
    senses: [
      { pos: 'verb', meaningVi: 'đi qua / vượt qua (kỳ thi) / chuyền cho ai', meaningEn: 'to move past, succeed in an exam, or hand something over' },
      { pos: 'noun', meaningVi: 'thẻ ra vào / giấy thông hành / đường chuyền', meaningEn: 'a ticket or permit granting entry, or a throw to a teammate' },
    ],
  },
  pick: {
    ipa: '/pɪk/',
    pos: 'verb/noun',
    vi: 'chọn / nhặt / đón · sự lựa chọn',
    en: 'to choose, gather, or collect; a top choice',
    senses: [
      { pos: 'verb', meaningVi: 'chọn / nhặt / hái / đón (pick up)', meaningEn: 'to choose, gather, or collect' },
      { pos: 'noun', meaningVi: 'sự lựa chọn / món được chọn hàng đầu', meaningEn: 'a choice or selection' },
    ],
  },
  stand: {
    ipa: '/stænd/',
    pos: 'verb/noun',
    vi: 'đứng / chịu đựng · quầy hàng / lập trường',
    en: 'to be upright or tolerate; a booth or position',
    senses: [
      { pos: 'verb', meaningVi: 'đứng / chịu đựng (can\'t stand) / đại diện cho', meaningEn: 'to be upright on your feet, or to tolerate' },
      { pos: 'noun', meaningVi: 'quầy hàng / giá đỡ / lập trường', meaningEn: 'a small stall/booth, a rack, or a firm opinion' },
    ],
  },
  train: {
    ipa: '/treɪn/',
    pos: 'noun/verb',
    vi: 'tàu hỏa · đào tạo / rèn luyện',
    en: 'a rail vehicle; to teach or practice a skill',
    senses: [
      { pos: 'noun', meaningVi: 'tàu hỏa / xe lửa', meaningEn: 'a series of connected railroad cars pulled by an engine' },
      { pos: 'verb', meaningVi: 'đào tạo / huấn luyện / rèn luyện kỹ năng', meaningEn: 'to teach or practice regularly to build a skill' },
    ],
  },
  watch: {
    ipa: '/wɑːtʃ/',
    pos: 'verb/noun',
    vi: 'xem / theo dõi · đồng hồ đeo tay',
    en: 'to look at attentively; a small timepiece worn on the wrist',
    senses: [
      { pos: 'verb', meaningVi: 'xem / theo dõi / trông chừng', meaningEn: 'to look at or observe attentively over time' },
      { pos: 'noun', meaningVi: 'đồng hồ đeo tay', meaningEn: 'a small timepiece worn on the wrist' },
    ],
  },
  face: {
    ipa: '/feɪs/',
    pos: 'noun/verb',
    vi: 'khuôn mặt · đối mặt với',
    en: 'the front of the head; to deal with a difficult situation',
    senses: [
      { pos: 'noun', meaningVi: 'khuôn mặt / bề mặt', meaningEn: 'the front part of the head, or the surface of an object' },
      { pos: 'verb', meaningVi: 'đối mặt với / hướng mặt về phía', meaningEn: 'to confront a challenge, or look toward a direction' },
    ],
  },
  mind: {
    ipa: '/maɪnd/',
    pos: 'noun/verb',
    vi: 'tâm trí / đầu óc · phiền lòng / ngại',
    en: 'the brain and thoughts; to feel bothered or object to',
    senses: [
      { pos: 'noun', meaningVi: 'tâm trí / đầu óc / suy nghĩ', meaningEn: 'the element of a person that thinks, feels, and remembers' },
      { pos: 'verb', meaningVi: 'phiền lòng / ngại / để ý (Do you mind…?)', meaningEn: 'to feel bothered, object to, or pay careful attention to' },
    ],
  },
  miss: { ipa: '/mɪs/', pos: 'verb', vi: 'nhớ (ai đó) / bỏ lỡ / trượt', en: 'to feel sad without someone, or fail to catch/hit/attend' },
  order: {
    ipa: '/ˈɔːr.dər/',
    pos: 'noun/verb',
    vi: 'thứ tự / đơn hàng · gọi món / đặt hàng',
    en: 'arrangement in sequence or a purchase; to request food or goods',
    senses: [
      { pos: 'noun', meaningVi: 'thứ tự / trình tự / đơn đặt hàng / mệnh lệnh', meaningEn: 'an arrangement in sequence, a purchase request, or a command' },
      { pos: 'verb', meaningVi: 'gọi món / đặt hàng / ra lệnh', meaningEn: 'to request food, drinks, or goods; to command' },
    ],
  },
  place: {
    ipa: '/pleɪs/',
    pos: 'noun/verb',
    vi: 'nơi chốn / địa điểm · đặt để',
    en: 'a particular area or location; to put somewhere',
    senses: [
      { pos: 'noun', meaningVi: 'nơi chốn / địa điểm / vị trí', meaningEn: 'a particular location, spot, or position' },
      { pos: 'verb', meaningVi: 'đặt / để vào vị trí', meaningEn: 'to put something carefully in a specific spot' },
    ],
  },
  point: {
    ipa: '/pɔɪnt/',
    pos: 'noun/verb',
    vi: 'điểm / ý chính · chỉ tay / hướng tới',
    en: 'a key idea, score, or spot; to direct attention with a finger',
    senses: [
      { pos: 'noun', meaningVi: 'điểm số / ý chính / luận điểm / thời điểm', meaningEn: 'a key idea, score unit, or specific moment/spot' },
      { pos: 'verb', meaningVi: 'chỉ tay / chỉ ra / hướng về phía', meaningEn: 'to direct attention toward something with a finger or remark' },
    ],
  },
  light: {
    ipa: '/laɪt/',
    pos: 'noun/adjective',
    vi: 'ánh sáng / đèn · nhẹ nhàng / nhạt',
    en: 'brightness or a lamp; not heavy or intense',
    senses: [
      { pos: 'noun', meaningVi: 'ánh sáng / bóng đèn / đèn giao thông', meaningEn: 'brightness from the sun or a lamp' },
      { pos: 'adjective', meaningVi: 'nhẹ / nhẹ nhàng / (màu) sáng, nhạt', meaningEn: 'not heavy, gentle, or pale in color' },
    ],
  },
  ring: {
    ipa: '/rɪŋ/',
    pos: 'noun/verb',
    vi: 'chiếc nhẫn / vòng tròn · reo chuông / gọi điện',
    en: 'a circular band; to make a bell or phone sound',
    senses: [
      { pos: 'noun', meaningVi: 'chiếc nhẫn / vòng tròn / tiếng chuông', meaningEn: 'a circular band worn on a finger, or a bell sound' },
      { pos: 'verb', meaningVi: 'reo chuông / gọi điện thoại', meaningEn: 'to make a bell or phone sound, or call someone' },
    ],
  },
  spring: {
    ipa: '/sprɪŋ/',
    pos: 'noun/verb',
    vi: 'mùa xuân / lò xo / suối · bật nhảy',
    en: 'the season after winter or a coiled wire; to jump up quickly',
    senses: [
      { pos: 'noun', meaningVi: 'mùa xuân / lò xo / dòng suối tự nhiên', meaningEn: 'the season after winter; a metal coil; a natural water source' },
      { pos: 'verb', meaningVi: 'bật nhảy / nảy lên nhanh', meaningEn: 'to move or jump suddenly upward or forward' },
    ],
  },
  match: {
    ipa: '/mætʃ/',
    pos: 'verb/noun',
    vi: 'khớp / phù hợp · trận đấu / que diêm',
    en: 'to go well together or pair up; a sports game or wooden stick for fire',
    senses: [
      { pos: 'verb', meaningVi: 'khớp / phù hợp / ghép cặp tương ứng', meaningEn: 'to go well together, correspond, or pair up' },
      { pos: 'noun', meaningVi: 'trận đấu thể thao / que diêm / cặp tương xứng', meaningEn: 'a sports contest, a small stick for lighting fire, or a good pair' },
    ],
  },
  change: {
    ipa: '/tʃeɪndʒ/',
    pos: 'verb/noun',
    vi: 'thay đổi / đổi · sự thay đổi / tiền lẻ',
    en: 'to become or make different; a difference or coins returned after paying',
    senses: [
      { pos: 'verb', meaningVi: 'thay đổi / biến đổi / đổi (quần áo, tiền)', meaningEn: 'to make or become different, or replace with another' },
      { pos: 'noun', meaningVi: 'sự thay đổi / tiền lẻ (tiền thối lại)', meaningEn: 'an alteration, or small coins returned after paying' },
    ],
  },
  charge: {
    ipa: '/tʃɑːrdʒ/',
    pos: 'verb/noun',
    vi: 'tính phí / sạc pin · phí dịch vụ / trách nhiệm',
    en: 'to ask for payment or fill a battery; a fee or responsibility',
    senses: [
      { pos: 'verb', meaningVi: 'tính phí / sạc pin / cáo buộc', meaningEn: 'to ask for payment, power up a battery, or accuse formally' },
      { pos: 'noun', meaningVi: 'khoản phí / sự phụ trách (in charge of)', meaningEn: 'a price/fee, or responsibility for someone/something' },
    ],
  },
  fine: {
    ipa: '/faɪn/',
    pos: 'adjective/noun',
    vi: 'ổn / tốt / đẹp · tiền phạt',
    en: 'satisfactory, healthy, or of high quality; a penalty fee',
    senses: [
      { pos: 'adjective', meaningVi: 'ổn / khỏe / tốt đẹp / mịn, tinh tế', meaningEn: 'satisfactory, healthy, or of high quality' },
      { pos: 'noun', meaningVi: 'tiền phạt (vi phạm giao thông, trễ hạn)', meaningEn: 'a sum of money paid as a penalty' },
    ],
  },
  fair: {
    ipa: '/fer/',
    pos: 'adjective/noun',
    vi: 'công bằng / khá ổn · hội chợ',
    en: 'just and reasonable; a public exhibition or event',
    senses: [
      { pos: 'adjective', meaningVi: 'công bằng / hợp lý / khá tốt', meaningEn: 'just, reasonable, and treating people equally' },
      { pos: 'noun', meaningVi: 'hội chợ / triển lãm (hội chợ việc làm, sách)', meaningEn: 'a public gathering, market, or exhibition' },
    ],
  },
  kind: {
    ipa: '/kaɪnd/',
    pos: 'adjective/noun',
    vi: 'tử tế / tốt bụng · loại / kiểu',
    en: 'friendly and generous; a type or category',
    senses: [
      { pos: 'adjective', meaningVi: 'tử tế / tốt bụng / thân thiện', meaningEn: 'friendly, caring, and generous' },
      { pos: 'noun', meaningVi: 'loại / kiểu / hạng (what kind of…)', meaningEn: 'a type, sort, or category of things' },
    ],
  },
  mean: {
    ipa: '/miːn/',
    pos: 'verb/adjective',
    vi: 'có nghĩa là / có ý định · xấu tính / keo kiệt',
    en: 'to signify or intend; unkind or stingy',
    senses: [
      { pos: 'verb', meaningVi: 'có nghĩa là / có ý định / muốn nói', meaningEn: 'to signify, intend, or express an idea' },
      { pos: 'adjective', meaningVi: 'xấu tính / ích kỷ / keo kiệt', meaningEn: 'unkind, unfair, or unwilling to share' },
    ],
  },
  left: {
    ipa: '/left/',
    pos: 'adjective/verb',
    vi: 'bên trái · đã rời đi / còn lại',
    en: 'the side opposite right; past tense of leave; remaining',
    senses: [
      { pos: 'adjective', meaningVi: 'bên trái / còn sót lại', meaningEn: 'on the side opposite right; remaining' },
      { pos: 'verb', meaningVi: 'đã rời đi / đã để lại (quá khứ của leave)', meaningEn: 'past tense and past participle of leave' },
    ],
  },
  back: {
    ipa: '/bæk/',
    pos: 'adverb/noun',
    vi: 'quay lại / phía sau · cái lưng / mặt sau',
    en: 'returning to a previous place/state; the rear side or spine',
    senses: [
      { pos: 'adverb', meaningVi: 'quay lại / trở lại / ngược về sau', meaningEn: 'returning to an earlier place, time, or state' },
      { pos: 'noun', meaningVi: 'cái lưng / phía sau / mặt sau', meaningEn: 'the rear part of the body or an object' },
    ],
  },
  hand: {
    ipa: '/hænd/',
    pos: 'noun/verb',
    vi: 'bàn tay · đưa tận tay / nộp',
    en: 'the end part of the arm; to pass something to someone',
    senses: [
      { pos: 'noun', meaningVi: 'bàn tay / sự giúp đỡ (give a hand) / kim đồng hồ', meaningEn: 'the end part of the arm; assistance' },
      { pos: 'verb', meaningVi: 'đưa tận tay / trao / nộp (hand in)', meaningEn: 'to pass or give something directly to someone' },
    ],
  },
  head: {
    ipa: '/hed/',
    pos: 'noun/verb',
    vi: 'cái đầu / người đứng đầu · đi về hướng',
    en: 'the top part of the body or a leader; to move toward a place',
    senses: [
      { pos: 'noun', meaningVi: 'cái đầu / trưởng nhóm, người đứng đầu', meaningEn: 'the upper part of the body; the leader of a group' },
      { pos: 'verb', meaningVi: 'đi về hướng / dẫn đầu', meaningEn: 'to move in a particular direction, or lead' },
    ],
  },
  line: { ipa: '/laɪn/', pos: 'noun', vi: 'dòng chữ / đường thẳng / hàng xếp / lời thoại', en: 'a row of text, a mark, a queue, or a spoken sentence' },
  matter: {
    ipa: '/ˈmæt.ər/',
    pos: 'noun/verb',
    vi: 'vấn đề / chuyện · quan trọng / có ý nghĩa',
    en: 'a subject or issue; to be important',
    senses: [
      { pos: 'noun', meaningVi: 'vấn đề / chuyện (What\'s the matter?) / vật chất', meaningEn: 'an issue, situation, or physical substance' },
      { pos: 'verb', meaningVi: 'quan trọng / đáng kể (It doesn\'t matter)', meaningEn: 'to be important or make a difference' },
    ],
  },
  part: { ipa: '/pɑːrt/', pos: 'noun', vi: 'phần / bộ phận / vai trò', en: 'a piece, section, or role within a whole' },
  play: {
    ipa: '/pleɪ/',
    pos: 'verb/noun',
    vi: 'chơi / phát (âm thanh) / đóng vai · vở kịch',
    en: 'to take part in a game, start audio, or perform; a stage drama',
    senses: [
      { pos: 'verb', meaningVi: 'chơi (thể thao, nhạc cụ) / phát âm thanh / đóng vai', meaningEn: 'to take part in a game, start audio, or perform' },
      { pos: 'noun', meaningVi: 'vở kịch / trò chơi / lượt chơi', meaningEn: 'a dramatic work performed on stage, or playful activity' },
    ],
  },
  rest: {
    ipa: '/rest/',
    pos: 'verb/noun',
    vi: 'nghỉ ngơi · phần còn lại / giờ nghỉ',
    en: 'to relax and recover; the remaining part or a break',
    senses: [
      { pos: 'verb', meaningVi: 'nghỉ ngơi / thư giãn / tựa lên', meaningEn: 'to pause work and recover energy' },
      { pos: 'noun', meaningVi: 'phần còn lại (the rest of…) / giấc nghỉ', meaningEn: 'the remaining part, or a period of relaxation' },
    ],
  },
  room: { ipa: '/ruːm/', pos: 'noun', vi: 'căn phòng / khoảng trống (chỗ)', en: 'an enclosed space in a building, or available space' },
  sense: {
    ipa: '/sens/',
    pos: 'noun/verb',
    vi: 'cảm giác / giác quan / ý nghĩa · cảm nhận được',
    en: 'a feeling, faculty, or logical meaning; to perceive intuitively',
    senses: [
      { pos: 'noun', meaningVi: 'cảm giác / giác quan / ý nghĩa hợp lý (make sense)', meaningEn: 'a feeling, faculty, or practical meaning' },
      { pos: 'verb', meaningVi: 'cảm nhận / nhận thấy (một cách trực giác)', meaningEn: 'to become aware of something intuitively' },
    ],
  },
  show: {
    ipa: '/ʃoʊ/',
    pos: 'verb/noun',
    vi: 'cho xem / thể hiện · chương trình / buổi diễn',
    en: 'to display or demonstrate; a performance or broadcast',
    senses: [
      { pos: 'verb', meaningVi: 'cho xem / chỉ ra / thể hiện', meaningEn: 'to display, demonstrate, or make visible' },
      { pos: 'noun', meaningVi: 'chương trình (TV) / buổi biểu diễn / triển lãm', meaningEn: 'a broadcast program, stage performance, or exhibition' },
    ],
  },
  sign: {
    ipa: '/saɪn/',
    pos: 'noun/verb',
    vi: 'biển báo / dấu hiệu · ký tên',
    en: 'a notice or indicator; to write your signature',
    senses: [
      { pos: 'noun', meaningVi: 'biển báo / dấu hiệu / ký hiệu', meaningEn: 'a public notice, symbol, or indication' },
      { pos: 'verb', meaningVi: 'ký tên / đăng ký (sign up, sign in)', meaningEn: 'to write your signature or register officially' },
    ],
  },
  space: { ipa: '/speɪs/', pos: 'noun', vi: 'không gian / khoảng trống / vũ trụ', en: 'an open area, gap, or outer space' },
  state: {
    ipa: '/steɪt/',
    pos: 'verb/noun',
    vi: 'nêu rõ / trình bày · trạng thái / bang',
    en: 'to express clearly in words; a condition or political region',
    senses: [
      { pos: 'verb', meaningVi: 'nêu rõ / trình bày / phát biểu chính thức', meaningEn: 'to express or declare clearly in speech or writing' },
      { pos: 'noun', meaningVi: 'trạng thái / tình trạng / bang, tiểu bang, quốc gia', meaningEn: 'the condition someone/something is in; a nation or region' },
    ],
  },
  turn: {
    ipa: '/tɜːrn/',
    pos: 'verb/noun',
    vi: 'rẽ / xoay / biến thành · lượt (đến lượt)',
    en: 'to change direction or state; your opportunity in sequence',
    senses: [
      { pos: 'verb', meaningVi: 'rẽ / quay / xoay / biến thành', meaningEn: 'to move in a new direction, rotate, or change state' },
      { pos: 'noun', meaningVi: 'lượt (your turn) / khúc cua', meaningEn: 'your opportunity in sequence, or a bend in a road' },
    ],
  },
  way: { ipa: '/weɪ/', pos: 'noun', vi: 'cách thức / con đường / lối đi', en: 'a method of doing something, or a path/direction' },
  weave: {
    ipa: '/wiːv/',
    pos: 'verb/noun',
    vi: 'lồng ghép tự nhiên (cụm từ, ý vào bài nói) / dệt, đan',
    en: 'to smoothly blend phrases or ideas into speech/writing; to make fabric by interlacing threads',
    senses: [
      {
        pos: 'verb',
        meaningVi: 'lồng ghép / đan xen tự nhiên (từ vựng, ý tưởng vào câu nói)',
        meaningEn: 'to smoothly include or blend ideas, details, or phrases into speech or writing',
      },
      {
        pos: 'verb',
        meaningVi: 'dệt (vải) / đan (sợi)',
        meaningEn: 'to make cloth or a basket by passing threads over and under one another',
      },
    ],
  },
  weaving: {
    ipa: '/ˈwiː.vɪŋ/',
    pos: 'verb/noun',
    vi: 'lồng ghép (từ, ý vào câu nói) / việc dệt vải',
    en: 'blending words or ideas smoothly into speech; the craft of making woven fabric',
    senses: [
      {
        pos: 'verb',
        meaningVi: 'đang lồng ghép / đưa tự nhiên (cụm từ, ý vào lời nói)',
        meaningEn: 'smoothly blending phrases or ideas into your speech or story (present participle of weave)',
      },
      {
        pos: 'noun',
        meaningVi: 'nghề dệt / kỹ thuật dệt vải, đan sợi',
        meaningEn: 'the craft or process of making fabric by interlacing threads',
      },
    ],
  },
  sharp: {
    ipa: '/ʃɑːrp/',
    pos: 'adjective/adverb',
    vi: 'sắc bén / rõ nét / nhạy bén · đúng giờ (sau mốc giờ)',
    en: 'having a keen edge, clear, or quick-minded; exactly at the stated time',
    senses: [
      {
        pos: 'adverb',
        meaningVi: 'đúng giờ / đúng boong (đi sau mốc giờ, vd: 10:30 AM sharp)',
        meaningEn: 'exactly at the stated time, not a minute late',
      },
      {
        pos: 'adjective',
        meaningVi: 'sắc bén / rõ nét / đột ngột (mạnh) / nhạy bén',
        meaningEn: 'having a sharp edge; sudden and noticeable; quick-minded',
      },
    ],
  },
  log: {
    ipa: '/lɔːɡ/',
    pos: 'verb/noun',
    vi: 'đăng nhập (log in) / ghi nhận · khúc gỗ / nhật ký hệ thống',
    en: 'to sign in ("log in") or record details; a written record or piece of wood',
    senses: [
      {
        pos: 'verb',
        meaningVi: 'đăng nhập (log in) / đăng xuất (log out) / ghi chép lại',
        meaningEn: 'to sign in or out of an app/meeting, or officially record data',
      },
      {
        pos: 'noun',
        meaningVi: 'nhật ký ghi chép / khúc gỗ',
        meaningEn: 'an official record of events, or a cut piece of tree trunk',
      },
    ],
  },
  early: {
    ipa: '/ˈɜːr.li/',
    pos: 'adverb/adjective',
    vi: 'sớm (trước giờ hẹn / đầu buổi)',
    en: 'before the usual or scheduled time; near the beginning of a period',
    senses: [
      {
        pos: 'adverb',
        meaningVi: 'sớm (trước giờ hẹn / trước dự kiến)',
        meaningEn: 'before the scheduled or expected time',
      },
      {
        pos: 'adjective',
        meaningVi: 'sớm / đầu (đầu buổi sáng, giai đoạn đầu)',
        meaningEn: 'happening near the start of a period or earlier than usual',
      },
    ],
  },
  late: {
    ipa: '/leɪt/',
    pos: 'adverb/adjective',
    vi: 'muộn / trễ giờ',
    en: 'after the expected or scheduled time; near the end of a period',
    senses: [
      {
        pos: 'adverb',
        meaningVi: 'muộn / trễ (sau giờ hẹn)',
        meaningEn: 'after the scheduled or expected time',
      },
      {
        pos: 'adjective',
        meaningVi: 'trễ / muộn / cuối (cuối buổi chiều)',
        meaningEn: 'delayed, or near the end of a period',
      },
    ],
  },
  free: {
    ipa: '/friː/',
    pos: 'adjective',
    vi: 'rảnh rỗi / miễn phí / tự do',
    en: 'available (not busy); costing nothing; able to act freely',
    senses: [
      {
        pos: 'adjective',
        meaningVi: 'rảnh rỗi (có thời gian) / miễn phí / tự do',
        meaningEn: 'available and not busy; costing no money; unrestricted',
      },
    ],
  },
  pretty: {
    ipa: '/ˈprɪt.i/',
    pos: 'adverb/adjective',
    vi: 'khá là / tương đối · xinh đẹp',
    en: 'fairly or quite (in speech); attractive and pleasant',
    senses: [
      {
        pos: 'adverb',
        meaningVi: 'khá là / tương đối (vd: pretty good, pretty busy)',
        meaningEn: 'fairly; to a moderate degree in everyday speech',
      },
      {
        pos: 'adjective',
        meaningVi: 'xinh đẹp / dễ thương / đẹp mắt',
        meaningEn: 'attractive or pleasant to look at',
      },
    ],
  },
  tight: {
    ipa: '/taɪt/',
    pos: 'adjective',
    vi: 'chật / khít / gấp gáp (lịch trình, ngân sách)',
    en: 'firmly fixed or close-fitting; having very little extra time or money',
  },
  rough: {
    ipa: '/rʌf/',
    pos: 'adjective',
    vi: 'vất vả, khó khăn / sơ bộ (ước chừng) / thô ráp',
    en: 'difficult or stressful; approximate; not smooth',
  },
  solid: {
    ipa: '/ˈsɑː.lɪd/',
    pos: 'adjective',
    vi: 'vững chắc / đáng tin cậy / rất ổn',
    en: 'strong, reliable, and well-founded; firm and not liquid',
  },
  spot: {
    ipa: '/spɑːt/',
    pos: 'noun/verb',
    vi: 'vị trí, chỗ / điểm · nhận ra, phát hiện',
    en: 'a particular place or mark; to notice or see someone/something',
    senses: [
      {
        pos: 'noun',
        meaningVi: 'chỗ / địa điểm / vị trí / đốm nhỏ',
        meaningEn: 'a particular place, location, or small mark',
      },
      {
        pos: 'verb',
        meaningVi: 'nhận ra / phát hiện thấy',
        meaningEn: 'to notice or recognize someone or something',
      },
    ],
  },
  deal: {
    ipa: '/diːl/',
    pos: 'noun/verb',
    vi: 'thỏa thuận / món hời · xử lý, đối phó (deal with)',
    en: 'an agreement or good bargain; to handle a situation ("deal with")',
    senses: [
      {
        pos: 'verb',
        meaningVi: 'xử lý / giải quyết / đối phó (deal with)',
        meaningEn: 'to handle or take action on a task or problem',
      },
      {
        pos: 'noun',
        meaningVi: 'thỏa thuận / hợp đồng / món hời / chuyện (big deal)',
        meaningEn: 'a business agreement, a bargain, or an important matter',
      },
    ],
  },
  case: {
    ipa: '/keɪs/',
    pos: 'noun',
    vi: 'trường hợp (in case: phòng khi) / vụ việc / hộp đựng',
    en: 'a specific situation ("in case"); a container or legal matter',
  },
  unwind: {
    ipa: '/ʌnˈwaɪnd/',
    pos: 'verb',
    vi: 'thư giãn / xả hơi / thả lỏng đầu óc',
    en: 'to relax and let go of stress after work or a busy period',
  },
  recharge: {
    ipa: '/ˌriːˈtʃɑːrdʒ/',
    pos: 'verb',
    vi: 'nạp lại năng lượng / nghỉ ngơi lấy lại sức · sạc lại pin',
    en: 'to rest and regain energy; to charge a battery again',
  },
  lean: {
    ipa: '/liːn/',
    pos: 'verb',
    vi: 'nghiêng về / thiên về (lean toward) · tựa vào',
    en: 'to tend to prefer ("lean toward"); to rest against something',
  },
  grab: {
    ipa: '/ɡræb/',
    pos: 'verb',
    vi: 'ghé mua nhanh / ăn vội / lấy nhanh (bữa ăn, ly cà phê)',
    en: 'to quickly get or pick up something casually (like food or coffee)',
  },
  wrap: {
    ipa: '/ræp/',
    pos: 'verb',
    vi: 'kết lại / hoàn tất (wrap up) · gói, bọc lại',
    en: 'to finish or summarize ("wrap up"); to cover or fold around',
  },
  tiring: {
    ipa: '/ˈtaɪə.rɪŋ/',
    pos: 'adjective',
    vi: 'gây mệt mỏi / tốn sức / căng thẳng',
    en: 'making you feel tired or drained of energy',
  },
  commute: {
    ipa: '/kəˈmjuːt/',
    pos: 'noun/verb',
    vi: 'quãng đường đi làm hằng ngày / việc đi lại giữa nhà và nơi làm',
    en: 'the regular daily journey between home and work',
  },
  tackle: {
    ipa: '/ˈtæk.əl/',
    pos: 'verb',
    vi: 'giải quyết / bắt tay xử lý (vấn đề, nhiệm vụ khó)',
    en: 'to deal with or take on a difficult task or problem',
  },
  handle: {
    ipa: '/ˈhæn.dəl/',
    pos: 'verb',
    vi: 'xử lý / xoay xở / đảm nhận',
    en: 'to manage, deal with, or take care of a situation',
  },
  vibe: {
    ipa: '/vaɪb/',
    pos: 'noun',
    vi: 'không khí / cảm giác / phong cách (của một nơi hay ai đó)',
    en: 'the mood, atmosphere, or feeling of a place or person',
  },
  chill: {
    ipa: '/tʃɪl/',
    pos: 'verb/adjective',
    vi: 'thư giãn, nghỉ ngơi thoải mái / dễ chịu, không căng thẳng',
    en: 'to relax casually; calm and easygoing',
  },
  rush: {
    ipa: '/rʌʃ/',
    pos: 'verb/noun',
    vi: 'vội vã / gấp rút / giờ cao điểm (rush hour)',
    en: 'to hurry or move quickly; a busy period',
  },
  stuck: {
    ipa: '/stʌk/',
    pos: 'adjective',
    vi: 'bị kẹt / bí ý tưởng / mắc kẹt (kẹt xe, kẹt việc)',
    en: 'unable to move forward, or caught in traffic or a problem',
  },
  skip: {
    ipa: '/skɪp/',
    pos: 'verb',
    vi: 'bỏ qua / nhịn (bỏ bữa, bỏ qua một bước)',
    en: 'to leave out, miss, or decide not to do something',
  },
  split: {
    ipa: '/splɪt/',
    pos: 'verb',
    vi: 'chia đôi / chia đều (chia tiền, chia việc)',
    en: 'to divide or share equally (such as a bill or tasks)',
  },
  swap: {
    ipa: '/swɑːp/',
    pos: 'verb',
    vi: 'đổi / trao đổi cho nhau',
    en: 'to exchange one thing for another',
  },
  nail: {
    ipa: '/neɪl/',
    pos: 'verb',
    vi: 'làm xuất sắc / làm chuẩn không cần chỉnh (nail it)',
    en: 'to do something extremely well or get it completely right',
  },
  boost: {
    ipa: '/buːst/',
    pos: 'verb/noun',
    vi: 'tăng cường / thúc đẩy / cú hích tinh thần',
    en: 'to increase, improve, or give extra energy and confidence',
  },
  tweak: {
    ipa: '/twiːk/',
    pos: 'verb/noun',
    vi: 'chỉnh sửa nhẹ / tinh chỉnh cho ổn hơn',
    en: 'to make a small adjustment to improve something',
  },
  polish: {
    ipa: '/ˈpɑː.lɪʃ/',
    pos: 'verb',
    vi: 'trau chuốt / hoàn thiện cho mượt mà hơn',
    en: 'to refine and improve the final details of something',
  },
  shift: {
    ipa: '/ʃɪft/',
    pos: 'noun/verb',
    vi: 'ca làm việc · sự thay đổi / chuyển hướng',
    en: 'a scheduled work period; a change in direction or focus',
  },
  stretch: {
    ipa: '/stretʃ/',
    pos: 'verb/noun',
    vi: 'giãn cơ / vươn vai · quãng thời gian liên tục',
    en: 'to extend your body or muscles; a continuous period of time',
  },
  hang: {
    ipa: '/hæŋ/',
    pos: 'verb',
    vi: 'đi chơi tụ tập (hang out) · chờ chút (hang on) · treo lên',
    en: 'to spend relaxed time ("hang out"); to wait ("hang on"); to suspend',
  },
  treat: {
    ipa: '/triːt/',
    pos: 'verb/noun',
    vi: 'đãi, mời (ai ăn/uống) · tự thưởng cho bản thân · đối xử',
    en: 'to pay for someone as a gift, reward yourself, or behave toward someone',
  },
};

const memoryCache = new Map<string, WordLookupEntry>();
const contextMemoryCache = new Map<string, WordLookupEntry>();
const inFlight = new Map<string, Promise<WordLookupEntry | null>>();
let storageHydrated = false;

function normalizeContextCacheKey(wordKey: string, sentenceContext?: string): string | null {
  if (!sentenceContext) return null;
  const norm = sentenceContext
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220)
    .toLowerCase();
  if (!norm || norm.split(' ').length < 2) return null;
  return `${wordKey}|${norm}`;
}

function hydrateCacheFromStorage() {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, WordLookupEntry>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v.word === 'string' && typeof v.ipa === 'string' && v.ipa.trim().length > 0) {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // ignore storage errors
  }
}

function persistCacheToStorage() {
  if (typeof window === 'undefined') return;
  try {
    const entries = Array.from(memoryCache.entries())
      .filter(([, v]) => Boolean(v.ipa && v.ipa.trim()))
      .slice(-MAX_CACHE_ENTRIES);
    const obj: Record<string, WordLookupEntry> = {};
    for (const [k, v] of entries) {
      obj[k] = v;
    }
    localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
}

// Lazy curriculum-wide vocab index built from currently loaded stage chunks.
// Automatically refreshes when additional stages are dynamically loaded.
let curriculumIndexLessonCount = -1;
const curriculumVocabIndex = new Map<string, WordLookupEntry>();

function getCurriculumVocabIndex(): Map<string, WordLookupEntry> {
  const lessons = getCachedAllLessons();
  if (lessons.length === curriculumIndexLessonCount) {
    return curriculumVocabIndex;
  }
  curriculumIndexLessonCount = lessons.length;
  for (const lesson of lessons) {
    for (const item of lesson.vocab || []) {
      const key = normalizeLookupKey(item.word);
      if (!key || !item.ipa || curriculumVocabIndex.has(key)) continue;
      const posCode = resolveVocabPos(item);
      curriculumVocabIndex.set(key, {
        word: item.word,
        ipa: item.ipa,
        posCode,
        partOfSpeech: VOCAB_POS_META[posCode].labelEn,
        meaningVi: item.meaningVi || '',
        source: 'lesson',
      });
    }
  }
  return curriculumVocabIndex;
}

export function normalizeLookupKey(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .trim()
    .replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function getLemmaCandidates(word: string): string[] {
  return getMorphologicalPlans(word, 8).map((p) => p.root);
}

export function buildLessonVocabMap(vocab: VocabItem[]): Map<string, WordLookupEntry> {
  const map = new Map<string, WordLookupEntry>();
  for (const item of vocab) {
    const key = normalizeLookupKey(item.word);
    if (!key) continue;
    const posCode = resolveVocabPos(item);
    map.set(key, {
      word: item.word,
      ipa: item.ipa || '',
      posCode,
      partOfSpeech: VOCAB_POS_META[posCode].labelEn,
      meaningVi: item.meaningVi || '',
      source: 'lesson',
    });
  }
  return map;
}

const PURE_INFLECTION_SUFFIXES = new Set(['s', 'ed', 'ing']);

interface BaseLookupMeta {
  entry?: WordLookupEntry;
}

function makeBaseLookup(
  lessonMap?: Map<string, WordLookupEntry>
): (candidate: string) => { ipa: string; meta?: BaseLookupMeta } | null {
  const currIndex = getCurriculumVocabIndex();
  return (candidate: string) => {
    const fromLesson = lessonMap?.get(candidate);
    if (fromLesson?.ipa) {
      return { ipa: fromLesson.ipa, meta: { entry: fromLesson } };
    }
    const fromBuiltIn = BUILTIN_DICT[candidate];
    if (fromBuiltIn?.ipa) {
      return {
        ipa: fromBuiltIn.ipa,
        meta: {
          entry: {
            word: candidate,
            ipa: fromBuiltIn.ipa,
            partOfSpeech: fromBuiltIn.pos,
            posCode: mapStringPosToVocabPos(fromBuiltIn.pos) || undefined,
            meaningVi: fromBuiltIn.vi,
            meaningEn: fromBuiltIn.en,
            senses: fromBuiltIn.senses,
            source: 'builtin',
          },
        },
      };
    }
    const fromCurr = currIndex.get(candidate);
    if (fromCurr?.ipa) {
      return { ipa: fromCurr.ipa, meta: { entry: fromCurr } };
    }
    const fromCore = CORE_IPA_LEXICON[candidate];
    if (fromCore) {
      return { ipa: fromCore };
    }
    return null;
  };
}

function withHeteronyms(key: string, entry: WordLookupEntry): WordLookupEntry {
  const pronunciations = getHeteronymPronunciations(key);
  if (!pronunciations || pronunciations.length < 2) return entry;
  return {
    ...entry,
    ipa: pronunciations[0].ipa,
    pronunciations,
  };
}

export function lookupWordInstant(
  rawWord: string,
  lessonMap?: Map<string, WordLookupEntry>,
  sentenceContext?: string
): WordLookupEntry | null {
  hydrateCacheFromStorage();
  const key = normalizeLookupKey(rawWord);
  if (!key) return null;

  // 0. Exact sentence-specific cached contextual lookup (0ms instant on re-tap!)
  const ctxCacheKey = normalizeContextCacheKey(key, sentenceContext);
  if (ctxCacheKey) {
    const ctxCached = contextMemoryCache.get(ctxCacheKey);
    if (ctxCached) return withHeteronyms(key, ctxCached);
  }

  // 1. Exact active lesson vocabulary
  if (lessonMap) {
    const exactLesson = lessonMap.get(key);
    if (exactLesson && exactLesson.ipa) return withHeteronyms(key, exactLesson);
  }

  // 2. Exact curated built-in dictionary entry (always beats stale external API cache)
  const builtin = BUILTIN_DICT[key];
  if (builtin) {
    return withHeteronyms(key, {
      word: key,
      ipa: builtin.ipa,
      partOfSpeech: builtin.pos,
      posCode: mapStringPosToVocabPos(builtin.pos) || undefined,
      meaningVi: builtin.vi,
      meaningEn: builtin.en,
      senses: builtin.senses,
      source: 'builtin',
    });
  }

  // 3. Cached API lookup (only trust cached entries that actually have an IPA)
  const cached = memoryCache.get(key);
  if (cached && cached.ipa) return withHeteronyms(key, cached);

  // 4. Exact curriculum-wide vocab entry (from any loaded stage)
  const currIndex = getCurriculumVocabIndex();
  const exactCurr = currIndex.get(key);
  if (exactCurr && exactCurr.ipa) {
    return withHeteronyms(key, { ...exactCurr, word: rawWord.trim() });
  }

  // 5. Verified heteronym entry (guarantees 2 pronunciations + meanings even if not in BUILTIN_DICT)
  const heteronyms = getHeteronymPronunciations(key);
  if (heteronyms && heteronyms.length >= 2) {
    return {
      word: key,
      ipa: heteronyms[0].ipa,
      partOfSpeech: heteronyms.map((h) => h.pos).join(' / '),
      meaningVi: heteronyms[0].vi,
      meaningEn: heteronyms[0].en,
      source: 'builtin',
      pronunciations: heteronyms,
    };
  }

  // 6. Morphological & phonological resolution across lesson vocab + built-in +
  //    curriculum vocab + curated core lexicon (handles -s/-es/-ies/'s, -ed/-ied,
  //    -ing, -er/-est, prefixes, derivational suffixes, chained affixes, & hyphens)
  const baseLookup = makeBaseLookup(lessonMap);
  const morph = resolveMorphologicalIpa<BaseLookupMeta>(key, baseLookup);
  if (morph && morph.ipa) {
    const baseEntry = morph.baseMeta?.entry;
    const isPureInflection =
      morph.steps.length > 0 &&
      morph.steps.every((s) => s.kind === 'suffix' && PURE_INFLECTION_SUFFIXES.has(s.suffix));

    // Inherit base meanings only for exact hits or pure inflections (-s, -ed, -ing);
    // for derivational prefixes/suffixes (un-, dis-, re-, -less, -ly, etc.) keep our
    // accurate IPA immediately and let lookupWordAsync fetch the exact derived meaning.
    if (baseEntry && (morph.steps.length === 0 || isPureInflection)) {
      const isVerbStep = morph.steps.some(
        (s) => s.kind === 'suffix' && (s.suffix === 'ing' || s.suffix === 'ed')
      );
      const verbSense = isVerbStep
        ? baseEntry.senses?.find((s) => s.pos === 'verb')
        : undefined;
      return {
        word: key,
        ipa: morph.ipa,
        posCode: isVerbStep ? 'v' : baseEntry.posCode,
        partOfSpeech: isVerbStep ? 'verb' : baseEntry.partOfSpeech,
        meaningVi: verbSense?.meaningVi || baseEntry.meaningVi,
        meaningEn: verbSense?.meaningEn || baseEntry.meaningEn,
        senses: isVerbStep && verbSense ? [verbSense] : baseEntry.senses,
        source: baseEntry.source,
        ipaDerived: !morph.exact,
      };
    }

    return {
      word: key,
      ipa: morph.ipa,
      source: 'builtin',
      ipaDerived: !morph.exact,
    };
  }

  return null;
}

export async function lookupWordAsync(
  rawWord: string,
  lessonMap?: Map<string, WordLookupEntry>,
  sentenceContext?: string,
  preferContextual = false
): Promise<WordLookupEntry | null> {
  const instant = lookupWordInstant(rawWord, lessonMap, sentenceContext);
  const key = normalizeLookupKey(rawWord);
  if (!key) return instant;

  const ctxCacheKey = normalizeContextCacheKey(key, sentenceContext);
  const shouldFetchContext = Boolean(preferContextual && ctxCacheKey && !instant?.contextual);

  // If we already have exact/verified IPA + both VI and EN glosses AND don't need contextual upgrade, return immediately.
  if (!shouldFetchContext && instant && instant.ipa && instant.meaningVi && instant.meaningEn) {
    return instant;
  }

  const flightKey = shouldFetchContext && ctxCacheKey ? ctxCacheKey : key;
  const existingPromise = inFlight.get(flightKey);
  if (existingPromise) return existingPromise;

  const promise = (async (): Promise<WordLookupEntry | null> => {
    try {
      const cleanContext =
        shouldFetchContext && sentenceContext
          ? sentenceContext.replace(/\s+/g, ' ').trim().slice(0, 240)
          : '';
      const url = cleanContext
        ? `/api/word-lookup?word=${encodeURIComponent(key)}&context=${encodeURIComponent(cleanContext)}`
        : `/api/word-lookup?word=${encodeURIComponent(key)}`;

      const resp = await fetch(url);
      if (!resp.ok) return instant;
      const data = (await resp.json()) as {
        word?: string;
        ipa?: string;
        ipaExact?: boolean;
        partOfSpeech?: string;
        meaningEn?: string;
        meaningVi?: string;
        senses?: WordSense[];
        contextual?: boolean;
        contextCue?: string;
      };

      // Prefer exact curated IPA from our instant engine; if our instant IPA was
      // rule-derived and the API returned an exact dictionary IPA for this exact word,
      // prefer the dictionary's exact IPA. Always fall back to whichever is non-empty.
      const resolvedIpa =
        instant?.ipa && !instant.ipaDerived
          ? instant.ipa
          : data.ipa && data.ipaExact
            ? data.ipa
            : instant?.ipa || data.ipa || '';

      const cleanedApiSenses = Array.isArray(data.senses)
        ? data.senses
            .map((s) => ({
              pos: s.pos,
              meaningVi: sanitizeGloss(s.meaningVi),
              meaningEn: sanitizeGloss(s.meaningEn),
            }))
            .filter((s) => s.pos && (s.meaningVi || s.meaningEn))
        : undefined;

      const isContextualResp = Boolean(data.contextual && (data.meaningVi || data.meaningEn));

      const resolvedPos = isContextualResp
        ? data.partOfSpeech || cleanedApiSenses?.[0]?.pos || instant?.partOfSpeech
        : instant?.partOfSpeech || data.partOfSpeech || cleanedApiSenses?.[0]?.pos;
      const resolvedPosCode =
        mapStringPosToVocabPos(resolvedPos) || instant?.posCode || undefined;

      const merged: WordLookupEntry = withHeteronyms(key, {
        word: instant?.word || data.word || key,
        ipa: resolvedIpa,
        posCode: resolvedPosCode,
        partOfSpeech: resolvedPos || undefined,
        meaningVi: isContextualResp
          ? sanitizeGloss(data.meaningVi || instant?.meaningVi)
          : sanitizeGloss(instant?.meaningVi || data.meaningVi),
        meaningEn: isContextualResp
          ? sanitizeGloss(data.meaningEn || instant?.meaningEn)
          : sanitizeGloss(data.meaningEn || instant?.meaningEn),
        senses: isContextualResp
          ? cleanedApiSenses && cleanedApiSenses.length > 0
            ? cleanedApiSenses
            : [
                {
                  pos: resolvedPos || '',
                  meaningVi: sanitizeGloss(data.meaningVi),
                  meaningEn: sanitizeGloss(data.meaningEn),
                },
              ]
          : instant?.senses && instant.senses.length > 0
            ? instant.senses
            : cleanedApiSenses && cleanedApiSenses.length > 0
              ? cleanedApiSenses
              : undefined,
        source: isContextualResp ? 'api' : instant?.source || 'api',
        contextual: isContextualResp ? true : undefined,
        contextCue: isContextualResp ? sanitizeGloss(data.contextCue) : undefined,
      });

      if (isContextualResp && ctxCacheKey) {
        if (contextMemoryCache.size > 600) {
          const oldest = contextMemoryCache.keys().next().value;
          if (oldest) contextMemoryCache.delete(oldest);
        }
        contextMemoryCache.set(ctxCacheKey, merged);
      } else if (merged.ipa) {
        // Only persist non-contextual generic entries in localStorage
        memoryCache.set(key, merged);
        persistCacheToStorage();
      }
      return merged;
    } catch {
      return instant;
    } finally {
      inFlight.delete(flightKey);
    }
  })();

  inFlight.set(flightKey, promise);
  return promise;
}

