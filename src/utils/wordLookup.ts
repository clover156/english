import { VocabItem, VocabPos } from '../types/curriculum';
import { VOCAB_POS_META, resolveVocabPos } from './vocabPos';

export interface WordLookupEntry {
  word: string;
  ipa: string;
  partOfSpeech?: string;
  posCode?: VocabPos;
  meaningVi?: string;
  meaningEn?: string;
  source: 'lesson' | 'builtin' | 'api';
}

interface CompactBuiltInEntry {
  ipa: string;
  pos?: string;
  vi: string;
  en: string;
}

const STORAGE_CACHE_KEY = 'escapeless-word-lookup-cache-v3';
const MAX_CACHE_ENTRIES = 450;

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
  "we'll": { ipa: '/wiːl/', pos: 'contraction', vi: 'chúng ta sẽ', en: 'we will' },
  "they'll": { ipa: '/ðeɪl/', pos: 'contraction', vi: 'họ sẽ', en: 'they will' },
  "i'd": { ipa: '/aɪd/', pos: 'contraction', vi: 'tôi muốn / tôi sẽ', en: 'I would / I had' },
  "you'd": { ipa: '/juːd/', pos: 'contraction', vi: 'bạn sẽ / nên', en: 'you would / you had' },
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
  "wouldn't": { ipa: '/ˈwʊd.ənt/', pos: 'contraction', vi: 'sẽ không', en: 'would not' },
  "shouldn't": { ipa: '/ˈʃʊd.ənt/', pos: 'contraction', vi: 'không nên', en: 'should not' },
  "couldn't": { ipa: '/ˈkʊd.ənt/', pos: 'contraction', vi: 'không thể', en: 'could not' },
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
};

const memoryCache = new Map<string, WordLookupEntry>();
const inFlight = new Map<string, Promise<WordLookupEntry | null>>();
let storageHydrated = false;

function hydrateCacheFromStorage() {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, WordLookupEntry>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v.word === 'string') {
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
    const entries = Array.from(memoryCache.entries()).slice(-MAX_CACHE_ENTRIES);
    const obj: Record<string, WordLookupEntry> = {};
    for (const [k, v] of entries) {
      obj[k] = v;
    }
    localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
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
  const candidates: string[] = [];
  if (word.includes(' ') || word.length < 3) return candidates;
  if (word.endsWith("'s") && word.length > 3) {
    candidates.push(word.slice(0, -2));
  }
  if (word.endsWith('ies') && word.length > 4) {
    candidates.push(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('ied') && word.length > 4) {
    candidates.push(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('ing') && word.length > 5) {
    const stem = word.slice(0, -3);
    candidates.push(stem);
    candidates.push(`${stem}e`);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }
  if (word.endsWith('ed') && word.length > 4) {
    const stem = word.slice(0, -2);
    candidates.push(stem);
    candidates.push(`${stem}e`);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }
  if (word.endsWith('es') && word.length > 4) {
    candidates.push(word.slice(0, -2));
    candidates.push(word.slice(0, -1));
  }
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) {
    candidates.push(word.slice(0, -1));
  }
  return Array.from(new Set(candidates));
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

export function lookupWordInstant(
  rawWord: string,
  lessonMap?: Map<string, WordLookupEntry>
): WordLookupEntry | null {
  hydrateCacheFromStorage();
  const key = normalizeLookupKey(rawWord);
  if (!key) return null;

  // 1. Active lesson vocabulary (exact match or lemma match)
  if (lessonMap) {
    const exactLesson = lessonMap.get(key);
    if (exactLesson) return exactLesson;
    for (const lemma of getLemmaCandidates(key)) {
      const lemmaLesson = lessonMap.get(lemma);
      if (lemmaLesson) return { ...lemmaLesson, word: rawWord.trim() };
    }
  }

  // 2. Cached API lookup
  const cached = memoryCache.get(key);
  if (cached) return cached;

  // 3. Built-in high-frequency English dictionary
  const builtin = BUILTIN_DICT[key];
  if (builtin) {
    return {
      word: key,
      ipa: builtin.ipa,
      partOfSpeech: builtin.pos,
      meaningVi: builtin.vi,
      meaningEn: builtin.en,
      source: 'builtin',
    };
  }
  for (const lemma of getLemmaCandidates(key)) {
    const lemmaBuilt = BUILTIN_DICT[lemma];
    if (lemmaBuilt) {
      return {
        word: key,
        ipa: lemmaBuilt.ipa,
        partOfSpeech: lemmaBuilt.pos,
        meaningVi: lemmaBuilt.vi,
        meaningEn: lemmaBuilt.en,
        source: 'builtin',
      };
    }
  }

  return null;
}

export async function lookupWordAsync(
  rawWord: string,
  lessonMap?: Map<string, WordLookupEntry>
): Promise<WordLookupEntry | null> {
  const instant = lookupWordInstant(rawWord, lessonMap);
  // If lesson entry lacks English gloss, enrich via API in background only when needed;
  // if we already have ipa + meaningEn + meaningVi, return immediately.
  if (instant && instant.ipa && instant.meaningVi && instant.meaningEn) {
    return instant;
  }

  const key = normalizeLookupKey(rawWord);
  if (!key) return instant;

  const existingPromise = inFlight.get(key);
  if (existingPromise) return existingPromise;

  const promise = (async (): Promise<WordLookupEntry | null> => {
    try {
      const resp = await fetch(`/api/word-lookup?word=${encodeURIComponent(key)}`);
      if (!resp.ok) return instant;
      const data = (await resp.json()) as {
        word?: string;
        ipa?: string;
        partOfSpeech?: string;
        meaningEn?: string;
        meaningVi?: string;
      };

      const merged: WordLookupEntry = {
        word: instant?.word || data.word || key,
        ipa: instant?.ipa || data.ipa || '',
        posCode: instant?.posCode,
        partOfSpeech: instant?.partOfSpeech || data.partOfSpeech || undefined,
        meaningVi: sanitizeGloss(instant?.meaningVi || data.meaningVi),
        meaningEn: sanitizeGloss(data.meaningEn || instant?.meaningEn),
        source: instant?.source || 'api',
      };

      if (merged.ipa || merged.meaningVi || merged.meaningEn) {
        memoryCache.set(key, merged);
        persistCacheToStorage();
      }
      return merged;
    } catch {
      return instant;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}
