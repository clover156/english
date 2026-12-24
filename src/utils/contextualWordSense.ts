import { WordLookupEntry, WordSense, normalizeLookupKey } from './wordLookup';

export interface ContextualSenseMatch {
  pos: string;
  meaningVi: string;
  meaningEn: string;
  ipa?: string;
  matchedPhrase?: string;
  oxfordVariant?: 1 | 2;
}

export interface ResolvedPopoverContent {
  /** Single primary sense tailored to the surrounding sentence. */
  primary: WordSense;
  /** Additional common meanings tucked behind a collapsible toggle. */
  secondary: WordSense[];
  /** True when the primary sense came from a specific in-sentence pattern/collocation or lesson phrase. */
  isContextSpecific: boolean;
  /** Short cue showing the phrase/pattern matched (e.g. "AM sharp", "log in"). */
  contextCue?: string;
  /** Optional context-specific IPA override (e.g. heteronyms like close/live/record/present). */
  ipaOverride?: string;
  /** Optional Oxford audio variant override for heteronyms. */
  oxfordVariantOverride?: 1 | 2;
  /** True if the meaning came directly from the active lesson's vocabulary list. */
  isLessonVocab?: boolean;
}

const OBSCURE_GLOSS_SEGMENT_RE =
  /^\s*\((?:từ cổ|nghĩa cổ|cổ|cũ|hiếm|từ hiếm|ngôn ngữ học|sử học|hàng hải|quân sự|toán học|y học|hóa học|vật lý|địa chất|thiên văn|ngành mỏ|kỹ thuật|cơ khí|điện học|điện tử|tech|tin học|công nghệ|công nghiệp|nông nghiệp|dệt|xây dựng|hàng không|sinh học|sinh vật|thú y|thực vật|động vật|giải phẫu|tôn giáo|pháp lý|luật|kiến trúc|âm nhạc|hội họa|triết học|bóng chày|quần vợt|đánh bài|bi-a|đánh bạc|thơ ca|in ấn|kim hoàn)\b/i;

const OBSCURE_GLOSS_LITERAL_RE =
  /kim khâu mũi thật nhọn|phụ âm điếc|xe vực ngựa|xe ngựa không mui/i;

/**
 * Strips archaic, specialist, or bizarre Wiktionary gloss fragments separated by " · ".
 */
export function cleanLearnerGloss(raw?: string): string | undefined {
  if (!raw) return undefined;
  const parts = raw
    .split(/\s*·\s*/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return undefined;

  const cleanParts = parts.filter(
    (p) => !OBSCURE_GLOSS_SEGMENT_RE.test(p) && !OBSCURE_GLOSS_LITERAL_RE.test(p)
  );
  if (cleanParts.length === 0) return undefined;
  return cleanParts.join(' · ');
}

function normalizeSentence(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface TokenNeighbors {
  sentenceLower: string;
  before: string;
  after: string;
  prevWord: string;
  prev2Word: string;
  nextWord: string;
  next2Word: string;
  isSentenceStart: boolean;
}

function extractNeighbors(wordKey: string, sentence?: string): TokenNeighbors | null {
  const norm = normalizeSentence(sentence);
  if (!norm) return null;
  const lower = norm.toLowerCase();
  const re = new RegExp(`(^|[^a-z0-9'])` + escapeRegExp(wordKey) + `(?=$|[^a-z0-9'])`, 'i');
  const match = re.exec(lower);
  if (!match) return null;

  const wordStart = match.index + match[1].length;
  const wordEnd = wordStart + wordKey.length;
  const before = lower.slice(0, wordStart);
  const after = lower.slice(wordEnd);

  const prevWords = before.match(/[a-z0-9]+(?:'[a-z]+)?/g) || [];
  const nextWords = after.match(/[a-z0-9]+(?:'[a-z]+)?/g) || [];

  const prevWord = prevWords[prevWords.length - 1] || '';
  const prev2Word = prevWords[prevWords.length - 2] || '';
  const nextWord = nextWords[0] || '';
  const next2Word = nextWords[1] || '';

  const trimmedBefore = before.replace(/^["'(\s]+/, '');
  const isSentenceStart = trimmedBefore.length === 0 || /[.!?]\s*["']?$/.test(before);

  return {
    sentenceLower: lower,
    before,
    after,
    prevWord,
    prev2Word,
    nextWord,
    next2Word,
    isSentenceStart,
  };
}

const CLOCK_TIME_BEFORE_RE =
  /(?:\b(?:a\.?m\.?|p\.?m\.?|o'clock|noon|midnight|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|forty-five|fifty)|\b\d{1,2}(?::\d{2})?)\s*$/i;

const VERB_LEADERS = new Set([
  'to', 'can', 'could', 'will', 'would', 'should', 'must', 'might', 'may',
  'do', 'does', 'did', "don't", "doesn't", "didn't", "can't", "won't", "wouldn't", "shouldn't",
  "let's", 'please', 'i', 'you', 'we', 'they', "i'll", "you'll", "we'll", "they'll",
  "i'd", "you'd", "we'd", "they'd", 'help', 'try', 'need', 'want', 'going', 'just', 'always', 'never',
]);

const NOUN_LEADERS = new Set([
  'a', 'an', 'the', 'my', 'your', 'his', 'her', 'our', 'their', 'its',
  'this', 'that', 'these', 'those', 'some', 'any', 'every', 'each', 'no',
  'one', 'two', 'three', 'four', 'five', 'many', 'few', 'several', 'another', 'other',
  'good', 'great', 'big', 'small', 'new', 'old', 'next', 'last', 'first', 'quick', 'short', 'long',
]);

const ADJ_LEADERS = new Set([
  'very', 'really', 'so', 'too', 'quite', 'pretty', 'fairly', 'super', 'extremely',
  'is', 'are', 'am', 'was', 'were', 'be', 'been', 'being',
  'feel', 'feels', 'felt', 'look', 'looks', 'looked', 'sound', 'sounds', 'seem', 'seems', 'stay', 'stays',
]);

const PREPOSITIONS_AND_END = new Set([
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'from', 'by', 'about', 'into', 'over', 'after', 'before',
  'and', 'or', 'but', 'so', 'because', 'if', 'when', 'while', 'is', 'are', 'was', 'were', 'has', 'have',
]);

/**
 * High-frequency contextual sense rules that give learners the EXACT meaning
 * of a word inside the sentence they just tapped.
 */
function matchContextualRule(
  key: string,
  n: TokenNeighbors
): ContextualSenseMatch | null {
  const { before, after, prevWord, prev2Word, nextWord, next2Word, isSentenceStart } = n;

  switch (key) {
    case 'sharp': {
      if (CLOCK_TIME_BEFORE_RE.test(before)) {
        return {
          pos: 'adverb',
          meaningVi: 'đúng giờ / đúng boong (chính xác vào mốc giờ đó, không trễ một phút)',
          meaningEn: 'exactly at the stated time (punctually, right on the dot)',
          matchedPhrase: `${prevWord ? `${prevWord} ` : ''}sharp`,
        };
      }
      if (/^(increase|rise|drop|fall|decline|jump|turn|contrast|difference|change|cut|focus)\b/.test(nextWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'mạnh / đột ngột / rõ rệt',
          meaningEn: 'sudden, clear, and noticeable',
          matchedPhrase: `sharp ${nextWord}`,
        };
      }
      if (/\b(mind|eye|memory|brain|focus|thinker)\b/.test(nextWord) || /\b(stay|keep|look|looking)\b/.test(prevWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'nhạy bén / tinh tường / sắc sảo / gọn gàng',
          meaningEn: 'quick to think or notice; neat and stylish',
          matchedPhrase: prevWord === 'stay' || prevWord === 'keep' ? `${prevWord} sharp` : `sharp ${nextWord}`,
        };
      }
      if (/^(pain|tone|voice|criticism|remark|words?)\b/.test(nextWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'nhói (đau) / gay gắt, sắc lạnh (giọng nói)',
          meaningEn: 'sudden and intense, or slightly harsh',
          matchedPhrase: `sharp ${nextWord}`,
        };
      }
      return {
        pos: 'adjective',
        meaningVi: 'sắc, nhọn, bén / rõ nét',
        meaningEn: 'having a keen edge; clear and detailed',
      };
    }

    case 'log':
    case 'logged':
    case 'logging': {
      if (/^(in|into|on|onto|out|off)$/.test(nextWord)) {
        const isOut = nextWord === 'out' || nextWord === 'off';
        return {
          pos: 'phrasal verb',
          meaningVi: isOut
            ? 'đăng xuất / thoát khỏi (hệ thống, cuộc họp online)'
            : 'đăng nhập / vào (ứng dụng, cuộc họp online)',
          meaningEn: isOut
            ? 'to sign out of an account, app, or online session'
            : 'to sign in or join a computer system or online meeting',
          matchedPhrase: `${key} ${nextWord}`,
        };
      }
      if (/^(hours|time|work|progress|notes|calls|requests|issues|data)$/.test(nextWord)) {
        return {
          pos: 'verb',
          meaningVi: 'ghi nhận / ghi chép lại vào hệ thống',
          meaningEn: 'to officially record hours, data, or events',
          matchedPhrase: `${key} ${nextWord}`,
        };
      }
      break;
    }

    case 'sound':
    case 'sounds':
    case 'sounded': {
      if (
        /^(good|great|nice|fair|fine|awesome|wonderful|amazing|interesting|familiar|natural|polite|weird|strange|like|better|clear|confident|friendly|rude|harsh|right|wrong|reasonable|helpful|easy|hard|tough|busy|stressful|fun|exciting|perfect|crazy|true)$/.test(
          nextWord
        )
      ) {
        return {
          pos: 'verb',
          meaningVi: 'nghe có vẻ / nghe như là',
          meaningEn: 'to seem or give a particular impression when heard',
          matchedPhrase: `${key} ${nextWord}`,
        };
      }
      break;
    }

    case 'right': {
      if (/^(now|away|here|there|after|before|back|on|at|in|around|next|across|behind|above|below|by)$/.test(nextWord)) {
        return {
          pos: 'adverb',
          meaningVi:
            nextWord === 'now' || nextWord === 'away'
              ? 'ngay lập tức / ngay bây giờ'
              : 'ngay / đúng ngay (vị trí hoặc thời điểm đó)',
          meaningEn:
            nextWord === 'now' || nextWord === 'away'
              ? 'immediately, without delay'
              : 'exactly at that spot or moment',
          matchedPhrase: `right ${nextWord}`,
        };
      }
      if (nextWord === 'this' && next2Word === 'way') {
        return {
          pos: 'phrase',
          meaningVi: 'mời đi lối này (lời dẫn khách lịch sự)',
          meaningEn: 'please follow me in this direction',
          matchedPhrase: 'right this way',
        };
      }
      if (prevWord === 'turn' || prevWord === 'the' || prevWord === 'your' || prevWord === 'my') {
        if (nextWord === 'to' && prevWord === 'the') {
          return {
            pos: 'noun',
            meaningVi: 'quyền / quyền lợi',
            meaningEn: 'a moral or legal entitlement',
          };
        }
        return {
          pos: prevWord === 'turn' ? 'adverb' : 'noun',
          meaningVi: 'bên phải / phía bên phải',
          meaningEn: 'the right-hand side or direction',
          matchedPhrase: `${prevWord} right`,
        };
      }
      if (prevWord === 'all' || prevWord === "that's" || prevWord === "you're" || prevWord === 'is' || prevWord === 'are') {
        return {
          pos: 'adjective',
          meaningVi: prevWord === 'all' ? 'ổn / được rồi' : 'đúng / chính xác',
          meaningEn: prevWord === 'all' ? 'okay; satisfactory' : 'correct or true',
          matchedPhrase: `${prevWord} right`,
        };
      }
      break;
    }

    case 'book':
    case 'booked':
    case 'booking': {
      const bookingObject = /^(a|the|my|our|your|two|three|some)?\s*(table|room|flight|ticket|tickets|seat|seats|hotel|trip|meeting|call|slot|appointment|session|visit|tour)\b/.test(
        after.trim()
      );
      if (bookingObject || VERB_LEADERS.has(prevWord) || key !== 'book') {
        return {
          pos: 'verb',
          meaningVi: 'đặt chỗ trước (bàn, vé, phòng, lịch hẹn)',
          meaningEn: 'to reserve a table, ticket, room, or appointment in advance',
        };
      }
      break;
    }

    case 'check':
    case 'checked':
    case 'checking': {
      if (nextWord === 'in' || nextWord === 'into') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'làm thủ tục (nhận phòng / lên máy bay) hoặc hỏi thăm cập nhật tình hình',
          meaningEn: 'to register at a hotel/airport, or touch base with someone',
          matchedPhrase: `${key} ${nextWord}`,
        };
      }
      if (nextWord === 'out') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'trả phòng / thanh toán / xem thử cái gì đó',
          meaningEn: 'to leave a hotel, pay at a store, or take a look at something',
          matchedPhrase: `${key} out`,
        };
      }
      if ((prevWord === 'the' || prevWord === 'our') && /\b(please|pay|split|bring|get|ask)\b/.test(n.sentenceLower)) {
        return {
          pos: 'noun',
          meaningVi: 'hóa đơn thanh toán (ở nhà hàng)',
          meaningEn: 'the bill to pay at a restaurant',
          matchedPhrase: `${prevWord} check`,
        };
      }
      break;
    }

    case 'make':
    case 'made':
    case 'making': {
      if (nextWord === 'it') {
        return {
          pos: 'phrase',
          meaningVi: 'đến kịp / thu xếp tham gia được / xoay xở thành công',
          meaningEn: 'to manage to attend, arrive on time, or succeed',
          matchedPhrase: `${key} it`,
        };
      }
      if (nextWord === 'sure') {
        return {
          pos: 'phrase',
          meaningVi: 'đảm bảo / kiểm tra cho chắc chắn',
          meaningEn: 'to check and be certain that something happens',
          matchedPhrase: `${key} sure`,
        };
      }
      if (nextWord === 'sense') {
        return {
          pos: 'phrase',
          meaningVi: 'hợp lý / có lý / dễ hiểu',
          meaningEn: 'to be logical, clear, or understandable',
          matchedPhrase: `${key} sense`,
        };
      }
      break;
    }

    case 'kind': {
      if (nextWord === 'of') {
        if (/^(what|which|this|that|some|any|all|every|a|one|different|same|new)$/.test(prevWord)) {
          return {
            pos: 'noun',
            meaningVi: 'loại / kiểu (cái gì đó)',
            meaningEn: 'a type, sort, or category',
            matchedPhrase: `${prevWord} kind of`,
          };
        }
        return {
          pos: 'adverb',
          meaningVi: 'hơi hơi / khá là / kiểu như (cách nói tự nhiên hằng ngày)',
          meaningEn: 'somewhat; a little bit (casual spoken English)',
          matchedPhrase: 'kind of',
        };
      }
      if (prevWord === 'very' || prevWord === 'so' || prevWord === 'really' || nextWord === 'person' || nextWord === 'of' && prevWord === 'so') {
        return {
          pos: 'adjective',
          meaningVi: 'tử tế / tốt bụng / thân thiện',
          meaningEn: 'caring, helpful, and considerate',
        };
      }
      break;
    }

    case 'fine': {
      if (prevWord === 'a' || prevWord === 'the' || prevWord === 'parking' || prevWord === 'heavy' || prev2Word === 'pay') {
        return {
          pos: 'noun',
          meaningVi: 'tiền phạt (do vi phạm hoặc trễ hạn)',
          meaningEn: 'money paid as a penalty',
        };
      }
      return {
        pos: 'adjective',
        meaningVi: 'ổn / khỏe / được thôi (đồng ý nhẹ nhàng)',
        meaningEn: 'okay, healthy, or satisfactory',
      };
    }

    case 'fair': {
      if (/^(job|book|trade|career|art|science|street|county|food)$/.test(prevWord)) {
        return {
          pos: 'noun',
          meaningVi: 'hội chợ / ngày hội triển lãm',
          meaningEn: 'a public exhibition, market, or event',
          matchedPhrase: `${prevWord} fair`,
        };
      }
      if (nextWord === 'enough' || nextWord === 'point' || prevWord === "that's" || prevWord === 'be' || prevWord === 'sounds') {
        return {
          pos: 'adjective',
          meaningVi: nextWord === 'enough' ? 'nghe hợp lý đấy / cũng được thôi' : 'công bằng / hợp lý',
          meaningEn: nextWord === 'enough' ? 'reasonable; I can accept that' : 'just, balanced, and reasonable',
          matchedPhrase: nextWord === 'enough' || nextWord === 'point' ? `fair ${nextWord}` : undefined,
        };
      }
      break;
    }

    case 'free': {
      if (prevWord === 'feel') {
        return {
          pos: 'phrase',
          meaningVi: 'cứ thoải mái (làm gì đó, đừng ngại)',
          meaningEn: 'you are welcome to do something without hesitation',
          matchedPhrase: 'feel free',
        };
      }
      if (nextWord === 'time' || prevWord === "i'm" || prevWord === "you're" || prevWord === 'are' || /^(on|at|this|tomorrow|tonight|today|after|around|next)$/.test(nextWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'rảnh rỗi / có thời gian trống',
          meaningEn: 'available; not busy or booked',
          matchedPhrase: nextWord === 'time' ? 'free time' : undefined,
        };
      }
      if (prevWord === 'for' || nextWord === 'of' || /^(delivery|shipping|wifi|wi-fi|coffee|trial|parking|entry|tickets?)$/.test(nextWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'miễn phí (không tốn tiền)',
          meaningEn: 'costing no money',
          matchedPhrase: prevWord === 'for' ? 'for free' : `free ${nextWord}`,
        };
      }
      break;
    }

    case 'mind': {
      if (
        /^(you|i|we|they|don't|doesn't|wouldn't|never)$/.test(prevWord) ||
        nextWord === 'if' ||
        nextWord === 'waiting' ||
        nextWord === 'opening' ||
        nextWord === 'closing' ||
        nextWord === 'helping'
      ) {
        return {
          pos: 'verb',
          meaningVi: prevWord === 'never' ? 'không sao đâu / đừng bận tâm' : 'phiền / ngại / bận tâm',
          meaningEn: prevWord === 'never' ? "it doesn't matter; forget about it" : 'to feel bothered by or object to',
          matchedPhrase: prevWord === 'never' ? 'never mind' : undefined,
        };
      }
      if (/^(my|your|his|her|our|in)$/.test(prevWord)) {
        return {
          pos: 'noun',
          meaningVi: prevWord === 'in' ? 'ghi nhớ / lưu tâm trong đầu' : 'tâm trí / suy nghĩ / quyết định',
          meaningEn: prevWord === 'in' ? 'remember and consider' : 'your thoughts, memory, or decision',
          matchedPhrase: prevWord === 'in' ? 'in mind' : undefined,
        };
      }
      break;
    }

    case 'mean':
    case 'means':
    case 'meant': {
      if (/^(i|you|we|they|it|that|this|what|does|do|did|didn't|don't|doesn't)$/.test(prevWord) || nextWord === 'to') {
        return {
          pos: 'verb',
          meaningVi:
            prevWord === 'i'
              ? 'ý tôi là (dùng để giải thích rõ hơn)'
              : nextWord === 'to'
                ? 'có ý định / định làm gì'
                : 'có nghĩa là / có ý là',
          meaningEn:
            prevWord === 'i'
              ? 'used to clarify or rephrase what you just said'
              : nextWord === 'to'
                ? 'to intend to do something'
                : 'to signify or express an idea',
          matchedPhrase: prevWord === 'i' ? 'I mean' : nextWord === 'to' ? `${key} to` : undefined,
        };
      }
      break;
    }

    case 'matter':
    case 'matters': {
      if (/^(doesn't|don't|didn't|won't|it|that|what|really|no)$/.test(prevWord)) {
        return {
          pos: prevWord === 'no' ? 'phrase' : 'verb',
          meaningVi: prevWord === 'no' ? 'bất kể / dù thế nào đi nữa' : 'quan trọng / đáng kể',
          meaningEn: prevWord === 'no' ? 'regardless of' : 'to be important or make a difference',
          matchedPhrase: prevWord === 'no' ? 'no matter' : undefined,
        };
      }
      if (prevWord === 'the' || prevWord === 'a') {
        return {
          pos: 'noun',
          meaningVi: 'chuyện / vấn đề / thực tế',
          meaningEn: 'an issue, situation, or fact',
        };
      }
      break;
    }

    case 'work':
    case 'works':
    case 'working': {
      if (nextWord === 'out') {
        const gymCue = /\b(gym|morning|evening|run|exercise|fit|fitness|health|times a week)\b/.test(n.sentenceLower);
        return {
          pos: 'phrasal verb',
          meaningVi: gymCue ? 'tập thể dục / tập gym' : 'ổn thỏa / giải quyết được / tập thể dục',
          meaningEn: gymCue ? 'to do physical exercise' : 'to turn out well, solve a problem, or exercise',
          matchedPhrase: `${key} out`,
        };
      }
      if (nextWord === 'for' && /^(me|you|us|him|her|them|everyone)$/.test(next2Word)) {
        return {
          pos: 'verb',
          meaningVi: 'phù hợp / ổn (về thời gian hoặc phương án)',
          meaningEn: 'to be convenient and suitable for someone',
          matchedPhrase: `${key} for ${next2Word}`,
        };
      }
      if (/^(that|it|this|tuesday|wednesday|thursday|friday|monday|morning|afternoon)$/.test(prevWord) && key === 'works') {
        return {
          pos: 'verb',
          meaningVi: 'ổn / phù hợp / chốt được',
          meaningEn: 'to be convenient, suitable, or effective',
          matchedPhrase: `${prevWord} works`,
        };
      }
      break;
    }

    case 'run':
    case 'running':
    case 'ran': {
      if (nextWord === 'late' || nextWord === 'behind') {
        return {
          pos: 'phrase',
          meaningVi: 'đang bị trễ giờ / chậm tiến độ',
          meaningEn: 'behind schedule; likely to arrive late',
          matchedPhrase: `${key} ${nextWord}`,
        };
      }
      if (nextWord === 'out') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'hết sạch / cạn kiệt',
          meaningEn: 'to use up all of something and have none left',
          matchedPhrase: `${key} out`,
        };
      }
      if (/^(a|the|my|our)?\s*(meeting|workshop|team|business|company|project|store|shop|cafe|restaurant|event|class|session|test)\b/.test(after.trim())) {
        return {
          pos: 'verb',
          meaningVi: 'điều hành / dẫn dắt / quản lý',
          meaningEn: 'to manage, lead, or organize',
        };
      }
      break;
    }

    case 'catch':
    case 'caught':
    case 'catching': {
      if (nextWord === 'up') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'gặp gỡ trò chuyện cập nhật / bắt kịp tiến độ',
          meaningEn: 'to talk and share recent news, or reach the same level',
          matchedPhrase: `${key} up`,
        };
      }
      if (/^(that|your|what|the|every)$/.test(nextWord) && /\b(didn't|sorry|repeat|say|name|word)\b/.test(n.sentenceLower)) {
        return {
          pos: 'verb',
          meaningVi: 'nghe kịp / nghe rõ',
          meaningEn: 'to hear and understand what someone just said',
        };
      }
      if (/^(a|the|my|our)?\s*(bus|train|flight|plane|cab|taxi|metro|subway|cold|flu)\b/.test(after.trim())) {
        const isCold = /\b(cold|flu)\b/.test(after);
        return {
          pos: 'verb',
          meaningVi: isCold ? 'bị nhiễm / bị cảm' : 'bắt kịp (chuyến xe, chuyến bay)',
          meaningEn: isCold ? 'to get an illness' : 'to board transport in time',
        };
      }
      break;
    }

    case 'hold':
    case 'held':
    case 'holding': {
      if (nextWord === 'on') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'chờ một chút / giữ máy nhé',
          meaningEn: 'to wait for a short moment',
          matchedPhrase: `${key} on`,
        };
      }
      break;
    }

    case 'pick':
    case 'picked':
    case 'picking': {
      if (nextWord === 'up') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'đón (ai đó) / lấy (đồ) / học nhanh được',
          meaningEn: 'to collect someone or something, or learn casually',
          matchedPhrase: `${key} up`,
        };
      }
      break;
    }

    case 'drop':
    case 'dropped':
    case 'dropping': {
      if (nextWord === 'by' || nextWord === 'in') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'ghé qua chơi / tạt qua nhanh',
          meaningEn: 'to visit casually for a short time',
          matchedPhrase: `${key} ${nextWord}`,
        };
      }
      if (nextWord === 'off') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'đưa đến tận nơi / thả xuống xe / gửi đồ',
          meaningEn: 'to take someone or deliver something to a place',
          matchedPhrase: `${key} off`,
        };
      }
      if (/\b(sound|final|ending|consonant|syllable|\/[a-z]+\/)\b/.test(n.sentenceLower)) {
        return {
          pos: 'verb',
          meaningVi: 'nuốt âm / bỏ sót (âm cuối khi đọc)',
          meaningEn: 'to leave out a sound while speaking',
        };
      }
      break;
    }

    case 'figure':
    case 'figured':
    case 'figuring': {
      if (nextWord === 'out') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'tìm ra cách giải quyết / hiểu ra vấn đề',
          meaningEn: 'to understand or solve something after thinking',
          matchedPhrase: `${key} out`,
        };
      }
      break;
    }

    case 'turn':
    case 'turned':
    case 'turning': {
      if (nextWord === 'out') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'hóa ra là / kết quả là',
          meaningEn: 'to happen or end in a certain way',
          matchedPhrase: `${key} out`,
        };
      }
      if (nextWord === 'down') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'từ chối / vặn nhỏ (âm lượng, nhiệt độ)',
          meaningEn: 'to refuse an offer, or reduce volume/heat',
          matchedPhrase: `${key} down`,
        };
      }
      if (nextWord === 'up') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'xuất hiện / vặn to lên',
          meaningEn: 'to arrive, or increase volume/heat',
          matchedPhrase: `${key} up`,
        };
      }
      if (/^(my|your|his|her|our|their|next)$/.test(prevWord)) {
        return {
          pos: 'noun',
          meaningVi: 'lượt (đến lượt ai nói hoặc làm)',
          meaningEn: 'your opportunity in a sequence',
          matchedPhrase: `${prevWord} turn`,
        };
      }
      break;
    }

    case 'break':
    case 'broke':
    case 'breaking': {
      if (nextWord === 'down') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'bị hỏng (xe, máy móc) / chia nhỏ ra cho dễ hiểu',
          meaningEn: 'to stop working, or divide into simpler parts',
          matchedPhrase: `${key} down`,
        };
      }
      if (nextWord === 'the' && next2Word === 'ice') {
        return {
          pos: 'idiom',
          meaningVi: 'phá tan sự ngại ngùng / mở lời bắt chuyện',
          meaningEn: 'to make people feel relaxed and start a conversation',
          matchedPhrase: `${key} the ice`,
        };
      }
      if (/^(a|short|quick|coffee|lunch|tea|five-minute|10-minute|little)$/.test(prevWord)) {
        return {
          pos: 'noun',
          meaningVi: 'giờ nghỉ giải lao / quãng nghỉ ngắn',
          meaningEn: 'a short pause to rest',
          matchedPhrase: `${prevWord} break`,
        };
      }
      break;
    }

    case 'set':
    case 'setting': {
      if (nextWord === 'up') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'thiết lập / sắp xếp / cài đặt',
          meaningEn: 'to arrange, prepare, or install',
          matchedPhrase: `${key} up`,
        };
      }
      if (prevWord === 'all') {
        return {
          pos: 'phrase',
          meaningVi: 'sẵn sàng hết rồi / xong xuôi cả rồi',
          meaningEn: 'completely ready and prepared',
          matchedPhrase: 'all set',
        };
      }
      break;
    }

    case 'pretty': {
      if (
        /^(good|great|well|busy|sure|much|close|fast|quick|easy|hard|clear|nice|tired|hungry|full|late|early|long|short|far|soon|simple|common|normal|happy|excited|confident|comfortable|relaxed|rough|tight|solid|quiet|loud|crowded|warm|cold|hot)$/.test(
          nextWord
        )
      ) {
        return {
          pos: 'adverb',
          meaningVi: nextWord === 'much' ? 'hầu như / gần như vậy' : 'khá là / tương đối (cách nói tự nhiên)',
          meaningEn: nextWord === 'much' ? 'almost completely; basically' : 'fairly; quite (common in everyday speech)',
          matchedPhrase: `pretty ${nextWord}`,
        };
      }
      break;
    }

    case 'still': {
      if (nextWord === 'water' || (prevWord === 'or' && /\bsparkling\b/.test(n.sentenceLower))) {
        return {
          pos: 'adjective',
          meaningVi: 'không có ga (nước lọc thường)',
          meaningEn: 'flat water without bubbles (not sparkling)',
          matchedPhrase: 'still water',
        };
      }
      break;
    }

    case 'hard': {
      if (/^(work|worked|working|try|tried|trying|study|studied|studying|practice|practiced|rain|raining|trained|push)$/.test(prevWord)) {
        return {
          pos: 'adverb',
          meaningVi: 'chăm chỉ / hết sức / mạnh',
          meaningEn: 'with great effort or intensity',
          matchedPhrase: `${prevWord} hard`,
        };
      }
      if (nextWord === 'to' || ADJ_LEADERS.has(prevWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'khó khăn / vất vả',
          meaningEn: 'difficult to do or deal with',
        };
      }
      break;
    }

    case 'tight': {
      if (/^(schedule|deadline|budget|timeline|turnaround|window|slot)$/.test(nextWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'gấp gáp / sát nút / eo hẹp',
          meaningEn: 'leaving very little spare time or money',
          matchedPhrase: `tight ${nextWord}`,
        };
      }
      break;
    }

    case 'rough': {
      if (/^(day|week|morning|start|time|patch|night)$/.test(nextWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'vất vả / mệt mỏi / không suôn sẻ',
          meaningEn: 'difficult, tiring, or stressful',
          matchedPhrase: `rough ${nextWord}`,
        };
      }
      if (/^(draft|estimate|idea|outline|plan|guess|number)$/.test(nextWord)) {
        return {
          pos: 'adjective',
          meaningVi: 'sơ bộ / ước chừng / bản nháp đầu',
          meaningEn: 'approximate; not yet polished or exact',
          matchedPhrase: `rough ${nextWord}`,
        };
      }
      break;
    }

    case 'clear': {
      if (nextWord === 'up') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'làm rõ (hiểu nhầm) / dọn dẹp / trời quang đãng',
          meaningEn: 'to explain and remove confusion, or tidy up',
          matchedPhrase: 'clear up',
        };
      }
      break;
    }

    case 'close': {
      if (
        /^(to|by|enough|friend|friends|family|call|attention|look|match|relationship|ties|second)$/.test(nextWord) ||
        /^(very|so|too|pretty|quite|really|get|stay|keep|live|sit|stand)$/.test(prevWord)
      ) {
        return {
          pos: 'adjective',
          ipa: '/kloʊs/',
          oxfordVariant: 1,
          meaningVi: nextWord === 'friend' || nextWord === 'friends' ? 'thân thiết / gần gũi' : 'gần (về khoảng cách, thời gian hoặc mức độ)',
          meaningEn: 'near in distance, time, or relationship',
          matchedPhrase: nextWord === 'to' || nextWord === 'friend' || nextWord === 'friends' ? `close ${nextWord}` : undefined,
        };
      }
      if (VERB_LEADERS.has(prevWord) || /^(the|a|your|my|this|that|it|them|down)$/.test(nextWord)) {
        return {
          pos: 'verb',
          ipa: '/kloʊz/',
          oxfordVariant: 2,
          meaningVi: 'đóng lại / khép lại / kết thúc',
          meaningEn: 'to shut or bring to an end',
        };
      }
      break;
    }

    case 'live': {
      if (
        /^(music|show|stream|broadcast|event|concert|band|session|performance|feed|chat|video|demo|call)$/.test(nextWord) ||
        prevWord === 'go'
      ) {
        return {
          pos: 'adjective',
          ipa: '/laɪv/',
          oxfordVariant: 2,
          meaningVi: 'trực tiếp (đang diễn ra ngay lúc đó, không thu sẵn)',
          meaningEn: 'happening or broadcast in real time',
          matchedPhrase: prevWord === 'go' ? 'go live' : `live ${nextWord}`,
        };
      }
      if (VERB_LEADERS.has(prevWord) || /^(in|at|with|near|on|here|there|alone|together|abroad|far|close)$/.test(nextWord)) {
        return {
          pos: 'verb',
          ipa: '/lɪv/',
          oxfordVariant: 1,
          meaningVi: 'sống / sinh sống ở',
          meaningEn: 'to reside in a place',
        };
      }
      break;
    }

    case 'record': {
      if (VERB_LEADERS.has(prevWord) || /^(your|my|a|this|the|it|yourself|audio|voice)$/.test(nextWord) && !NOUN_LEADERS.has(prevWord)) {
        return {
          pos: 'verb',
          ipa: '/rɪˈkɔːrd/',
          oxfordVariant: 2,
          meaningVi: 'thu âm / ghi hình / ghi lại',
          meaningEn: 'to capture audio, video, or notes',
        };
      }
      if (NOUN_LEADERS.has(prevWord) || prevWord === 'track' || prevWord === 'on' || prevWord === 'off') {
        return {
          pos: 'noun',
          ipa: '/ˈrek.ərd/',
          oxfordVariant: 1,
          meaningVi: 'kỷ lục / hồ sơ / bản ghi',
          meaningEn: 'a written account, achievement, or saved audio',
        };
      }
      break;
    }

    case 'present': {
      if (VERB_LEADERS.has(prevWord)) {
        return {
          pos: 'verb',
          ipa: '/prɪˈzent/',
          oxfordVariant: 2,
          meaningVi: 'thuyết trình / trình bày / giới thiệu',
          meaningEn: 'to show, introduce, or give a talk on something',
        };
      }
      if (prevWord === 'at' || nextWord === 'tense' || nextWord === 'simple' || nextWord === 'continuous') {
        return {
          pos: 'noun',
          ipa: '/ˈprez.ənt/',
          oxfordVariant: 1,
          meaningVi: 'hiện tại (lúc này)',
          meaningEn: 'the current time; now',
        };
      }
      if (NOUN_LEADERS.has(prevWord) || prevWord === 'birthday' || prevWord === 'nice' || prevWord === 'small') {
        return {
          pos: 'noun',
          ipa: '/ˈprez.ənt/',
          oxfordVariant: 1,
          meaningVi: 'món quà tặng',
          meaningEn: 'a gift given to someone',
        };
      }
      break;
    }

    case 'well': {
      if (isSentenceStart && /^[,!]/.test(after.trim())) {
        return {
          pos: 'exclamation',
          meaningVi: 'à thì / ừm (từ đệm mở đầu câu khi suy nghĩ hoặc chuyển ý)',
          meaningEn: 'used to pause, soften a reply, or start explaining',
        };
      }
      if (prevWord === 'as') {
        return {
          pos: 'adverb',
          meaningVi: 'cũng vậy / cũng như',
          meaningEn: 'also; in addition',
          matchedPhrase: 'as well',
        };
      }
      break;
    }

    case 'way': {
      if (prev2Word === 'by' && prevWord === 'the') {
        return {
          pos: 'phrase',
          meaningVi: 'nhân tiện / à mà này (dùng để chuyển sang ý phụ)',
          meaningEn: 'used to add a side remark or change the subject slightly',
          matchedPhrase: 'by the way',
        };
      }
      if ((prev2Word === 'on' && (prevWord === 'the' || prevWord === 'my' || prevWord === 'our' || prevWord === 'your')) || nextWord === 'home') {
        return {
          pos: 'phrase',
          meaningVi: 'đang trên đường đi',
          meaningEn: 'currently traveling toward a place',
          matchedPhrase: `${prev2Word} ${prevWord} way`.trim(),
        };
      }
      if (prevWord === 'no') {
        return {
          pos: 'phrase',
          meaningVi: 'không đời nào / thật không thể tin được',
          meaningEn: 'definitely not, or expressing surprise',
          matchedPhrase: 'no way',
        };
      }
      break;
    }

    case 'point': {
      if (nextWord === 'out') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'chỉ ra / lưu ý một chi tiết quan trọng',
          meaningEn: 'to draw attention to a specific fact or issue',
          matchedPhrase: 'point out',
        };
      }
      if (/^(good|great|fair|valid|main|key|strong|the)$/.test(prevWord)) {
        return {
          pos: 'noun',
          meaningVi: 'ý chính / luận điểm hay',
          meaningEn: 'a key idea, argument, or reason',
          matchedPhrase: `${prevWord} point`,
        };
      }
      break;
    }

    case 'charge': {
      if (prevWord === 'in' && nextWord === 'of') {
        return {
          pos: 'phrase',
          meaningVi: 'phụ trách / chịu trách nhiệm quản lý',
          meaningEn: 'responsible for leading or managing',
          matchedPhrase: 'in charge of',
        };
      }
      if (prev2Word === 'free' && prevWord === 'of') {
        return {
          pos: 'phrase',
          meaningVi: 'miễn phí (không mất phí)',
          meaningEn: 'at no cost',
          matchedPhrase: 'free of charge',
        };
      }
      if (/\b(phone|battery|laptop|device|cable|charger)\b/.test(n.sentenceLower)) {
        return {
          pos: 'verb',
          meaningVi: 'sạc pin',
          meaningEn: 'to restore power to a battery or device',
        };
      }
      break;
    }

    case 'change': {
      if (/\b(keep the|small|spare|loose|coins|bill|cash|dollar|pay)\b/.test(n.sentenceLower) && (prevWord === 'the' || prevWord === 'small' || prevWord === 'spare' || prevWord === 'some')) {
        return {
          pos: 'noun',
          meaningVi: 'tiền lẻ / tiền thối lại',
          meaningEn: 'coins or money returned after paying',
        };
      }
      break;
    }

    case 'order': {
      if (prevWord === 'in' && nextWord === 'to') {
        return {
          pos: 'phrase',
          meaningVi: 'để mà (chỉ mục đích)',
          meaningEn: 'with the purpose of doing something',
          matchedPhrase: 'in order to',
        };
      }
      if (prev2Word === 'out' && prevWord === 'of') {
        return {
          pos: 'phrase',
          meaningVi: 'bị hỏng / không hoạt động',
          meaningEn: 'broken or not working',
          matchedPhrase: 'out of order',
        };
      }
      if (VERB_LEADERS.has(prevWord) || /\b(food|drink|coffee|tea|menu|meal|lunch|dinner|table|online)\b/.test(n.sentenceLower)) {
        return {
          pos: VERB_LEADERS.has(prevWord) ? 'verb' : 'noun',
          meaningVi: VERB_LEADERS.has(prevWord) ? 'gọi món / đặt hàng' : 'đơn gọi món / đơn đặt hàng',
          meaningEn: VERB_LEADERS.has(prevWord)
            ? 'to ask for food, drinks, or products'
            : 'a request for food, drinks, or goods',
        };
      }
      break;
    }

    case 'case': {
      if (prevWord === 'in') {
        return {
          pos: 'phrase',
          meaningVi: prev2Word === 'just' ? 'để phòng khi / cho chắc ăn' : 'phòng trường hợp / lỡ như',
          meaningEn: 'as a precaution if something happens',
          matchedPhrase: prev2Word === 'just' ? 'just in case' : 'in case',
        };
      }
      break;
    }

    case 'deal': {
      if (nextWord === 'with') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'xử lý / giải quyết / đối phó với',
          meaningEn: 'to handle or take care of a situation or problem',
          matchedPhrase: 'deal with',
        };
      }
      if (prevWord === 'big' || prev2Word === 'no') {
        return {
          pos: 'phrase',
          meaningVi: prev2Word === 'no' ? 'không có gì to tát / chuyện nhỏ thôi' : 'chuyện lớn / điều quan trọng',
          meaningEn: prev2Word === 'no' ? 'not a problem at all' : 'something very important',
          matchedPhrase: prev2Word === 'no' ? 'no big deal' : 'big deal',
        };
      }
      break;
    }

    case 'early': {
      if (/\b(minutes?|hours?|days?|arrived?|arrive|log|get|come|came|leave|left|start|started|wake|woke|up)\b/.test(n.sentenceLower)) {
        return {
          pos: 'adverb',
          meaningVi: 'sớm (trước giờ hẹn / trước dự kiến)',
          meaningEn: 'before the scheduled or expected time',
        };
      }
      break;
    }

    case 'late': {
      if (/\b(minutes?|hours?|running|arrived?|arrive|stay|stayed|work|worked|sleep|slept|sorry)\b/.test(n.sentenceLower)) {
        return {
          pos: 'adverb',
          meaningVi: 'muộn / trễ giờ',
          meaningEn: 'after the expected or scheduled time',
        };
      }
      break;
    }

    case 'spot': {
      if (prevWord === 'blind') {
        return {
          pos: 'noun phrase',
          meaningVi: 'điểm mù / thiếu sót dễ bỏ qua',
          meaningEn: 'an area or flaw you fail to notice',
          matchedPhrase: 'blind spot',
        };
      }
      if (prev2Word === 'on' && prevWord === 'the') {
        return {
          pos: 'phrase',
          meaningVi: 'ngay tại chỗ / bất ngờ phải trả lời ngay',
          meaningEn: 'immediately, or pressured to respond right away',
          matchedPhrase: 'on the spot',
        };
      }
      break;
    }

    case 'unwind':
    case 'unwinding':
    case 'unwound': {
      return {
        pos: 'verb',
        meaningVi: 'thư giãn / xả hơi / thả lỏng đầu óc (sau giờ làm hoặc tuần mệt mỏi)',
        meaningEn: 'to relax and let go of stress after work or a busy day',
      };
    }

    case 'recharge':
    case 'recharging':
    case 'recharged': {
      const isBattery = /\b(phone|battery|laptop|device|car|ev|cable)\b/.test(n.sentenceLower);
      return {
        pos: 'verb',
        meaningVi: isBattery
          ? 'sạc lại pin'
          : 'nạp lại năng lượng / nghỉ ngơi lấy lại sức',
        meaningEn: isBattery
          ? 'to charge a battery or device again'
          : 'to rest and regain your energy and focus',
      };
    }

    case 'lean':
    case 'leaning':
    case 'leaned': {
      if (nextWord === 'toward' || nextWord === 'towards') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'nghiêng về / có xu hướng chọn / thích hơn',
          meaningEn: 'to tend to prefer or favor a particular option',
          matchedPhrase: `${key} ${nextWord}`,
        };
      }
      if (nextWord === 'on') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'dựa vào / trông cậy vào (sự hỗ trợ của ai)',
          meaningEn: 'to rely on someone or something for support',
          matchedPhrase: `${key} on`,
        };
      }
      break;
    }

    case 'grab':
    case 'grabbed':
    case 'grabbing': {
      if (/^(a|some|quick|coffee|lunch|dinner|breakfast|bite|meal|snack|drink|seat|taxi|cab)\b/.test(nextWord)) {
        return {
          pos: 'verb',
          meaningVi: 'ghé mua nhanh / ăn uống vội / tranh thủ kiếm (bữa ăn, ly cà phê, chỗ ngồi)',
          meaningEn: 'to quickly get or pick up food, a drink, or a seat casually',
          matchedPhrase: `${key} ${nextWord}${next2Word && nextWord === 'a' ? ` ${next2Word}` : ''}`,
        };
      }
      break;
    }

    case 'wrap':
    case 'wrapped':
    case 'wrapping': {
      if (nextWord === 'up') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'kết lại / hoàn tất / tóm gọn phần cuối',
          meaningEn: 'to finish or bring a task, meeting, or talk to a close',
          matchedPhrase: `${key} up`,
        };
      }
      break;
    }

    case 'hang':
    case 'hanging':
    case 'hung': {
      if (nextWord === 'out') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'đi chơi / tụ tập thư giãn cùng bạn bè',
          meaningEn: 'to spend relaxed time together socially',
          matchedPhrase: `${key} out`,
        };
      }
      if (nextWord === 'on') {
        return {
          pos: 'phrasal verb',
          meaningVi: 'chờ một chút / giữ máy nhé',
          meaningEn: 'to wait for a brief moment',
          matchedPhrase: `${key} on`,
        };
      }
      break;
    }

    default:
      break;
  }

  return null;
}

const CLOSED_CLASS_WORDS = new Set([
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
  'my', 'your', 'his', 'our', 'their', 'its', 'mine', 'yours', 'ours', 'theirs',
  'this', 'that', 'these', 'those', 'the', 'a', 'an',
  'and', 'or', 'but', 'so', 'because', 'if', 'when', 'while', 'than', 'as', 'until', 'although', 'though',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'without', 'from', 'by', 'about', 'into', 'after', 'before', 'between', 'under', 'during',
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'have', 'has', 'had', 'can', 'could', 'will', 'would', 'should', 'must', 'may', 'might',
  'not', 'no', 'yes', 'very', 'really', 'also', 'too', 'here', 'there', 'now', 'then',
  'what', 'where', 'who', 'why', 'how', 'which',
  'hello', 'hi', 'hey', 'bye', 'goodbye', 'please', 'thanks', 'thank', 'sorry', 'okay', 'ok',
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]);

/**
 * Returns true when tapping/hovering a word inside a real sentence should call
 * the server's AI contextual lookup so learners always get the modern in-sentence
 * meaning instead of a literal/archaic dictionary dump.
 */
export function needsContextualLookup(
  rawWord: string,
  instantEntry: WordLookupEntry | null,
  sentenceContext?: string
): boolean {
  const normSentence = normalizeSentence(sentenceContext);
  if (!normSentence || normSentence.split(/\s+/).length < 2) return false;
  if (instantEntry?.contextual) return false;
  if (instantEntry?.source === 'lesson') return false;

  const key = normalizeLookupKey(rawWord);
  if (!key || key.length < 3) return false;
  if (key.includes("'") || key.includes(' ')) return false;
  if (CLOSED_CLASS_WORDS.has(key)) return false;

  // If our 0ms curated contextual rules already matched this exact sentence, skip network call
  const neighbors = extractNeighbors(key, normSentence);
  if (!neighbors) return false;
  if (matchContextualRule(key, neighbors)) return false;

  return true;
}

/**
 * Predicts the most likely part of speech of a word from its immediate grammar neighbors.
 */
function inferLikelyPos(n: TokenNeighbors | null): string | null {
  if (!n) return null;
  const { before, prevWord, nextWord } = n;

  if (CLOCK_TIME_BEFORE_RE.test(before)) return 'adverb';
  if (prevWord === 'to' && !NOUN_LEADERS.has(nextWord)) return 'verb';
  if (VERB_LEADERS.has(prevWord) && !NOUN_LEADERS.has(prevWord)) return 'verb';
  if (NOUN_LEADERS.has(prevWord)) {
    if (!nextWord || PREPOSITIONS_AND_END.has(nextWord)) return 'noun';
    return 'adjective';
  }
  if (ADJ_LEADERS.has(prevWord)) return 'adjective';
  return null;
}

function normalizePosKey(raw?: string): string {
  const p = (raw || '').trim().toLowerCase();
  if (p === 'n' || p === 'noun' || p === 'proper noun') return 'noun';
  if (p === 'v' || p === 'verb' || p === 'auxiliary verb' || p === 'modal verb') return 'verb';
  if (p === 'adj' || p === 'adjective') return 'adjective';
  if (p === 'adv' || p === 'adverb') return 'adverb';
  return p;
}

function buildCleanSenseList(entry: WordLookupEntry): WordSense[] {
  const rawList: WordSense[] =
    entry.senses && entry.senses.length > 0
      ? entry.senses
      : entry.meaningVi || entry.meaningEn
        ? [
            {
              pos: entry.partOfSpeech || '',
              meaningVi: entry.meaningVi,
              meaningEn: entry.meaningEn,
            },
          ]
        : [];

  const cleaned: WordSense[] = [];
  for (const s of rawList) {
    const cleanVi = cleanLearnerGloss(s.meaningVi);
    const cleanEn = s.meaningEn?.trim() || undefined;
    // Skip senses whose ONLY Vietnamese meaning was an archaic/obscure specialist term
    // when there are other valid senses or no clean English meaning.
    if (s.meaningVi && !cleanVi && !cleanEn) continue;
    if (s.meaningVi && !cleanVi && rawList.length > 1) continue;
    if (!cleanVi && !cleanEn) continue;
    cleaned.push({
      pos: s.pos,
      meaningVi: cleanVi,
      meaningEn: cleanEn,
    });
  }

  // Fallback if every sense was filtered out (never return empty if entry had something)
  if (cleaned.length === 0 && (entry.meaningVi || entry.meaningEn)) {
    cleaned.push({
      pos: entry.partOfSpeech || '',
      meaningVi: cleanLearnerGloss(entry.meaningVi) || entry.meaningVi,
      meaningEn: entry.meaningEn,
    });
  }

  return cleaned;
}

/**
 * Resolves the single best in-sentence meaning for the tapped word, plus clean
 * secondary meanings tucked behind an expandable toggle.
 */
export function resolvePopoverSenses(
  rawWord: string,
  entry: WordLookupEntry | null,
  sentenceContext?: string
): ResolvedPopoverContent | null {
  if (!entry) return null;
  const key = normalizeLookupKey(rawWord);
  const neighbors = extractNeighbors(key, sentenceContext);
  const cleanSenses = buildCleanSenseList(entry);

  // 1. Curated in-sentence collocation / idiom / context rule wins immediately
  if (neighbors) {
    const rule = matchContextualRule(key, neighbors);
    if (rule) {
      const rulePosNorm = normalizePosKey(rule.pos);
      const secondary = cleanSenses.filter((s) => {
        const sPos = normalizePosKey(s.pos);
        // Hide duplicate POS card if it's the exact same part of speech and less specific
        if (sPos && sPos === rulePosNorm) return false;
        return Boolean(s.meaningVi || s.meaningEn);
      });
      return {
        primary: {
          pos: rule.pos,
          meaningVi: rule.meaningVi,
          meaningEn: rule.meaningEn,
        },
        secondary,
        isContextSpecific: true,
        contextCue: rule.matchedPhrase,
        ipaOverride: rule.ipa,
        oxfordVariantOverride: rule.oxfordVariant,
      };
    }
  }

  if (cleanSenses.length === 0) return null;

  // 1b. Server AI-resolved contextual meaning for this exact sentence wins directly
  if (entry.contextual) {
    return {
      primary: cleanSenses[0],
      secondary: cleanSenses.slice(1),
      isContextSpecific: true,
      contextCue: entry.contextCue,
    };
  }

  // 2. If this entry came directly from the active lesson's vocab list, highlight it as lesson-aligned
  if (entry.source === 'lesson' && cleanSenses.length === 1) {
    return {
      primary: cleanSenses[0],
      secondary: [],
      isContextSpecific: false,
      isLessonVocab: true,
    };
  }

  // 3. Grammar-based POS disambiguation across multi-POS dictionary entries
  const likelyPos = inferLikelyPos(neighbors);
  let primaryIdx = 0;
  let matchedByGrammar = false;
  if (likelyPos && cleanSenses.length > 1) {
    const foundIdx = cleanSenses.findIndex((s) => normalizePosKey(s.pos) === likelyPos);
    if (foundIdx !== -1) {
      primaryIdx = foundIdx;
      matchedByGrammar = true;
    }
  }

  const primary = cleanSenses[primaryIdx];
  const secondary = cleanSenses.filter((_, idx) => idx !== primaryIdx);

  return {
    primary,
    secondary,
    isContextSpecific: matchedByGrammar,
  };
}
