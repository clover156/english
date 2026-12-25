import { BilingualText, PronunciationTip, VocabItem } from '../types/curriculum';
import {
  WordLookupEntry,
  lookupWordAsync,
  lookupWordInstant,
} from './wordLookup';

export interface ResolvedPracticeWordCoaching {
  word: string;
  ipa: string;
  commonMistake: BilingualText;
  howToFix: BilingualText;
  needsAsyncIpa?: boolean;
}

interface CuratedCoachingEntry {
  ipa: string;
  commonMistake: BilingualText;
  howToFix: BilingualText;
}

function normalizeKey(raw: string): string {
  return raw
    .trim()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”"]/g, '')
    .replace(/^[.,!?;:()\-–—]+|[.,!?;:()\-–—]+$/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function normalizeComparable(raw: string): string {
  return normalizeKey(raw).replace(/\s*\/[^/]+\/\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Strips parenthetical metadata notes (e.g., "(Scottish / Northern)", "(50)", "(Welsh idiom)")
 * and extracts quoted target phrases (e.g., `pro-form reference ("do so")` -> `do so`).
 */
export function stripPracticeAnnotation(raw: string): string {
  const trimmed = raw.trim();
  // If the item has a quoted example inside parentheses like `pro-form reference ("do so")`, extract it.
  const quotedInParen = trimmed.match(/\(\s*["“]([^"”]+)["”]\s*\)/);
  if (quotedInParen?.[1]) {
    return quotedInParen[1].trim();
  }
  return trimmed
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Produces clean, natural text for TTS speech synthesis when a user clicks a Practice Word chip.
 * Never reads parenthetical labels, slashes, or mixed-case stress capitalization awkwardly.
 */
export function getSpeakablePracticeText(raw: string): string {
  const cleaned = stripPracticeAnnotation(raw)
    .replace(/[’‘`]/g, "'")
    .replace(/\s*·\s*/g, ', ');

  const normClean = normalizeKey(cleaned);
  if (normClean === 'so / not substitution') return 'I think so, I hope not';
  if (normClean === 'crack / craic') return 'crack';

  // Split slash-separated alternatives and dedupe identical pronunciations (e.g. "nah / nah")
  let spoken = cleaned;
  if (/\s\/\s/.test(spoken)) {
    const parts = spoken
      .split(/\s*\/\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    const deduped: string[] = [];
    const seen = new Set<string>();
    for (const p of parts) {
      const k = normalizeKey(p);
      if (k && !seen.has(k)) {
        seen.add(k);
        deduped.push(p);
      }
    }
    spoken = deduped.join(', ');
  }

  // Normalize intra-word stress capitalization (e.g., "FIFty" -> "fifty", "fifTEEN" -> "fifteen", "exPENSE" -> "expense")
  // while leaving true acronyms like "ASAP", "EOD", "ETA", "FYI", "API", "GDP", "AI", "DNA", "HARKing" intact.
  spoken = spoken.replace(/\b([A-Za-z]+)\b/g, (tok) => {
    if (/^[A-Z]{2,}ing$/.test(tok)) return tok; // e.g., HARKing
    if (/[A-Z]{2,}/.test(tok) && /[a-z]{2,}/.test(tok)) {
      return tok.toLowerCase();
    }
    return tok;
  });

  return spoken.trim() || raw.trim();
}

/**
 * Handcrafted Vietnamese-learner pronunciation coaching for core A0–A1 practice words
 * and high-frequency words/phrases that appear in Pronunciation Focus cards.
 */
const CURATED_WORD_COACHING: Record<string, CuratedCoachingEntry> = {
  // Week 1 · Day 1
  name: {
    ipa: '/neɪm/',
    commonMistake: {
      vi: 'Hay đọc thiếu âm /m/ cuối thành “nê” hoặc đọc phẳng nguyên âm thành “nem”.',
      en: 'Dropping the final /m/ or flattening the /eɪ/ vowel into “nem”.',
    },
    howToFix: {
      vi: 'Trượt nguyên âm đôi /eɪ/ (“nây”) rồi khép nhẹ hai môi lại để kết thúc bằng âm mũi /m/.',
      en: 'Glide through the /eɪ/ vowel, then gently close both lips to finish on /m/.',
    },
  },
  "i'm": {
    ipa: '/aɪm/',
    commonMistake: {
      vi: 'Đọc nhanh thành “ai” mà quên khép môi cho âm /m/ ở cuối “I’m”.',
      en: 'Saying “I” without closing the lips for the final /m/ in “I’m”.',
    },
    howToFix: {
      vi: 'Mở miệng đọc rõ /aɪ/, rồi khép chặt hai môi mượt mà ở cuối để tạo âm mũi /m/.',
      en: 'Open smoothly into /aɪ/, then close both lips cleanly at the end for /m/.',
    },
  },
  same: {
    ipa: '/seɪm/',
    commonMistake: {
      vi: 'Đọc phẳng thành “xem” (/sem/) hoặc bỏ mất âm /m/ ở cuối từ.',
      en: 'Flattening /eɪ/ into “sem” or dropping the final /m/.',
    },
    howToFix: {
      vi: 'Bắt đầu bằng /s/ nhẹ, trượt nguyên âm /eɪ/ (“xây”) rồi khép hai môi gọn ở âm /m/.',
      en: 'Start with a crisp /s/, glide through /eɪ/, and close both lips softly on /m/.',
    },
  },
  time: {
    ipa: '/taɪm/',
    commonMistake: {
      vi: 'Thiếu hơi bật /t/ ở đầu (nghe như “đai”) hoặc quên khép môi âm /m/ cuối.',
      en: 'Using an unaspirated /t/ at the start or leaving out the final /m/.',
    },
    howToFix: {
      vi: 'Bật hơi nhẹ ở âm /t/ đầu, trượt rõ /aɪ/ rồi khép hai môi lại cho âm mũi /m/.',
      en: 'Release a crisp puff of air on /t/, glide through /aɪ/, and close lips gently on /m/.',
    },
  },
  hello: {
    ipa: '/həˈloʊ/',
    commonMistake: {
      vi: 'Đọc chữ “Hello” nặng ở âm đầu (“HÉ-lô”) thay vì nhấn âm thứ hai.',
      en: 'Stressing the first syllable instead of the second syllable in “Hello”.',
    },
    howToFix: {
      vi: 'Đẩy hơi nhẹ /h/, lướt nhanh “hə-”, rồi nhấn rõ và tròn môi ở “-LOʊ”.',
      en: 'Release soft breath on /h/, keep “hə-” light, and stress the rounded “-LOʊ”.',
    },
  },
  hi: {
    ipa: '/haɪ/',
    commonMistake: {
      vi: 'Đọc quá ngắn và cứng thành “hai” tiếng Việt, thiếu hơi thở nhẹ ở âm /h/.',
      en: 'Saying a flat, clipped vowel without a gentle breathy /h/ onset.',
    },
    howToFix: {
      vi: 'Thổi nhẹ một luồng hơi /h/ từ cổ họng rồi trượt mở tự nhiên sang /aɪ/.',
      en: 'Release a soft breathy /h/ and glide openly through the /aɪ/ diphthong.',
    },
  },
  hey: {
    ipa: '/heɪ/',
    commonMistake: {
      vi: 'Đọc phẳng thành “he” (/he/) thay vì trượt lên thành nguyên âm đôi /eɪ/.',
      en: 'Flattening “Hey” into a single /e/ sound instead of gliding into /eɪ/.',
    },
    howToFix: {
      vi: 'Đẩy nhẹ hơi /h/ rồi trượt miệng dần lên vị trí /ɪ/ để nghe rõ /heɪ/.',
      en: 'Start with a soft /h/ and glide upward through /eɪ/ instead of stopping flat.',
    },
  },
  how: {
    ipa: '/haʊ/',
    commonMistake: {
      vi: 'Không tròn môi ở cuối /aʊ/ nên nghe bẹt thành “hao” cứng.',
      en: 'Not rounding the lips at the end of /aʊ/, making it sound flat.',
    },
    howToFix: {
      vi: 'Bắt đầu với hơi nhẹ /h/, mở miệng /a/ rồi khép tròn môi dần về /ʊ/: /haʊ/.',
      en: 'Begin with a gentle /h/, open for /a/, and round your lips smoothly into /ʊ/.',
    },
  },

  // Week 1 · Day 2
  live: {
    ipa: '/lɪv/',
    commonMistake: {
      vi: 'Đọc thành “líp” (/lɪp/) hoặc kéo dài thành “leave” (/liːv/ – rời đi).',
      en: 'Saying /lɪp/ or stretching the vowel into “leave” (/liːv/).',
    },
    howToFix: {
      vi: 'Đọc nguyên âm /ɪ/ ngắn gọn, sau đó răng trên chạm nhẹ môi dưới và rung cổ họng tạo âm /v/.',
      en: 'Keep the /ɪ/ vowel short, then touch your top teeth lightly to your bottom lip with voice for /v/.',
    },
  },
  love: {
    ipa: '/lʌv/',
    commonMistake: {
      vi: 'Đọc thành “lớp” (/lɜːp/) hoặc biến âm cuối /v/ thành /p/ hay /f/ không rung.',
      en: 'Turning /ʌ/ into “o/uh” or replacing the voiced final /v/ with /p/ or /f/.',
    },
    howToFix: {
      vi: 'Thả lỏng miệng đọc nguyên âm ngắn /ʌ/ (giữa “ă” và “ơ”), rồi răng trên chạm nhẹ môi dưới rung cổ họng tạo /v/.',
      en: 'Relax your mouth for the short central /ʌ/, then touch top teeth lightly to bottom lip with voice for /v/.',
    },
  },
  five: {
    ipa: '/faɪv/',
    commonMistake: {
      vi: 'Bỏ mất âm /v/ ở cuối thành “fai” hoặc đổi thành /p/ (“fai-p”).',
      en: 'Dropping the final /v/ so it sounds like “fai”, or turning /v/ into /p/.',
    },
    howToFix: {
      vi: 'Thổi nhẹ âm /f/ đầu, trượt rõ /aɪ/, rồi đặt răng trên chạm môi dưới và rung nhẹ cổ họng cho /v/ cuối.',
      en: 'Start with a gentle voiceless /f/, glide through /aɪ/, and finish with a voiced top-teeth-on-lower-lip /v/.',
    },
  },
  vietnam: {
    ipa: '/ˌvjetˈnæm/',
    commonMistake: {
      vi: 'Nhấn sai sang âm đầu kiểu tiếng Việt (“VIỆT-nam”), làm bẹt âm /æ/ hoặc nuốt âm /m/ cuối.',
      en: 'Stressing the first syllable (“VIET-nam”), flattening /æ/, or dropping the final /m/.',
    },
    howToFix: {
      vi: 'Đọc nhẹ “vjet-”, nhấn mạnh âm hai “-NAM” với miệng mở rộng cho /æ/ rồi khép kín hai môi ở /m/.',
      en: 'Keep “vjet-” light, stress the second syllable “-NAM” with an open /æ/, and close both lips cleanly on /m/.',
    },
  },

  // Week 1 · Day 3
  years: {
    ipa: '/jɪrz/',
    commonMistake: {
      vi: 'Quên âm /z/ cuối (đọc thành “dia”) hoặc mất âm /r/ cuộn lưỡi.',
      en: 'Dropping the final /z/ or skipping the /r/ glide in “years”.',
    },
    howToFix: {
      vi: 'Lướt nhẹ /jɪ/, cuộn nhẹ đầu lưỡi cho /r/, rồi giữ hơi rung cổ họng ở âm /z/ cuối.',
      en: 'Glide through /jɪ/, curl your tongue gently back for /r/, and finish with a soft voiced /z/.',
    },
  },
  old: {
    ipa: '/oʊld/',
    commonMistake: {
      vi: 'Đọc thành “âu” hoặc “ôn”, bỏ mất cụm phụ âm cuối /ld/.',
      en: 'Flattening “old” into “ow” or “own” and dropping the final /ld/ cluster.',
    },
    howToFix: {
      vi: 'Tròn môi cho /oʊ/, nâng đầu lưỡi chạm lợi trên tạo âm /l/ tối rồi bật nhẹ âm /d/.',
      en: 'Round your lips for /oʊ/, lift your tongue tip to the ridge behind top teeth for /l/, then tap a soft /d/.',
    },
  },
  'years old': {
    ipa: '/jɪrz oʊld/',
    commonMistake: {
      vi: 'Quên âm /z/ ở “years” (đọc thành “dia âu”) và bỏ mất cụm /ld/ ở cuối “old”.',
      en: 'Dropping the /z/ in “years” and omitting the final /ld/ cluster in “old”.',
    },
    howToFix: {
      vi: 'Rung nhẹ /z/ cuối “years” rồi nối mượt sang “old” (year-zold), kết thúc rõ /l/ + /d/.',
      en: 'Link the voiced /z/ smoothly into “old” (year-zold), lifting your tongue for /l/ and tapping /d/.',
    },
  },
  cold: {
    ipa: '/koʊld/',
    commonMistake: {
      vi: 'Đọc thành “côn” hoặc “câu”, thiếu hơi bật /k/ đầu và bỏ cụm /ld/ cuối.',
      en: 'Saying “cone” or “coe” without a crisp /k/ onset or final /ld/.',
    },
    howToFix: {
      vi: 'Bật nhẹ /k/, tròn môi trượt /oʊ/, đẩy đầu lưỡi lên lợi trên cho /l/ rồi chạm nhẹ /d/.',
      en: 'Release a crisp /k/, glide through rounded /oʊ/, press tongue tip up for /l/, and tap a light /d/.',
    },
  },

  // Week 1 · Day 4
  work: {
    ipa: '/wɜːrk/',
    commonMistake: {
      vi: 'Đọc giống “walk” (đi bộ, /wɔːk/) hoặc nuốt mất âm /k/ cuối.',
      en: 'Pronouncing it like “walk” (/wɔːk/) or dropping the final /k/.',
    },
    howToFix: {
      vi: 'Tròn môi nhẹ ở /w/, cuộn nhẹ đầu lưỡi cho /ɜːr/ rồi bật gọn âm /k/ ở cuối.',
      en: 'Start with rounded lips /w/, pull the tongue slightly back for /ɜːr/, and tap a light /k/.',
    },
  },
  worker: {
    ipa: '/ˈwɜːr.kɚ/',
    commonMistake: {
      vi: 'Đọc phẳng thành “uốc-cơ” không có độ cuộn lưỡi /r/ ở cả hai âm tiết.',
      en: 'Flattening both /ɜːr/ and /-ɚ/ syllables without curling the tongue for /r/.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu WUR (/ˈwɜːr/) với lưỡi hơi cuộn, sau đó lướt nhẹ âm hai “-kɚ”.',
      en: 'Stress the first syllable “WUR” with a curled tongue, then relax into a light “-kɚ”.',
    },
  },
  word: {
    ipa: '/wɜːrd/',
    commonMistake: {
      vi: 'Đọc nhầm sang “uốt” (/t/) hoặc quên âm /r/ trước /d/.',
      en: 'Devoicing final /d/ into /t/ or flattening the /ɜːr/ vowel.',
    },
    howToFix: {
      vi: 'Tròn môi /w/, kéo nhẹ âm /ɜːr/ cuộn lưỡi, rồi khép gọn bằng âm /d/ có rung nhẹ.',
      en: 'Round lips for /w/, hold a smooth curled /ɜːr/, and finish with a gentle voiced /d/.',
    },
  },
  world: {
    ipa: '/wɜːrld/',
    commonMistake: {
      vi: 'Rất hay bị rối cụm /rld/ thành “uân” hoặc bỏ mất âm /l/ và /d/.',
      en: 'Simplifying the /rld/ cluster into “wun” or dropping the /l/ and /d/.',
    },
    howToFix: {
      vi: 'Chia chậm 3 nhịp trong 1 âm tiết: cuộn lưỡi /wɜːr/ → chạm đầu lưỡi lên lợi trên /l/ → bật nhẹ /d/.',
      en: 'Move smoothly in 3 steps: curled /wɜːr/ → lift tongue tip behind top teeth for /l/ → light /d/.',
    },
  },

  // Week 1 · Day 5–7
  nice: {
    ipa: '/naɪs/',
    commonMistake: {
      vi: 'Quên âm /s/ ở cuối khiến “nice” nghe giống “nine” hoặc “nai”.',
      en: 'Dropping the final /s/, making “nice” sound like “nigh”.',
    },
    howToFix: {
      vi: 'Trượt nguyên âm đôi /aɪ/ rõ rồi xì nhẹ một luồng hơi /s/ gọn sau hàm răng.',
      en: 'Glide cleanly through /aɪ/ and finish with a crisp, gentle /s/ hiss.',
    },
  },
  meet: {
    ipa: '/miːt/',
    commonMistake: {
      vi: 'Đọc âm /iː/ quá ngắn (giống “mit”) hoặc bỏ hẳn âm /t/ cuối.',
      en: 'Making /iː/ too short or dropping the final /t/.',
    },
    howToFix: {
      vi: 'Kéo miệng cười nhẹ giữ nguyên âm dài /iː/, rồi chạm nhẹ đầu lưỡi lên lợi trên bật gọn /t/.',
      en: 'Stretch the tense /iː/ with a slight smile, then release a crisp final /t/.',
    },
  },
  'meet you': {
    ipa: '/ˈmiːt juː/ · /ˈmiː.tʃuː/',
    commonMistake: {
      vi: 'Ngắt rời cứng “mít — diu” hoặc quên bật nhẹ âm nối giữa “meet” và “you”.',
      en: 'Separating “meet” and “you” stiffly instead of linking them smoothly.',
    },
    howToFix: {
      vi: 'Nhấn vào MEET, sau đó nối tự nhiên /t/ + /j/ thành âm mềm gần như /tʃ/ (“mee-chu”).',
      en: 'Stress MEET and let /t/ + /j/ blend naturally into a smooth “mee-chu” link.',
    },
  },
  too: {
    ipa: '/tuː/',
    commonMistake: {
      vi: 'Thiếu hơi bật ở âm /t/ đầu hoặc chưa chu tròn môi đủ cho nguyên âm dài /uː/.',
      en: 'Skipping the crisp puff of air on /t/ or under-rounding the long /uː/.',
    },
    howToFix: {
      vi: 'Bật hơi nhẹ ở âm /t/ rồi chu tròn môi kéo mượt nguyên âm dài /uː/.',
      en: 'Release a light puff on /t/ and round your lips smoothly for a long /uː/.',
    },
  },
  'my name is': {
    ipa: '/maɪ neɪm ɪz/',
    commonMistake: {
      vi: 'Đọc rời từng từ “mai – nêm – ít” và quên nối /m/ sang “is” hoặc mất âm /z/.',
      en: 'Chopping each word apart and turning final /z/ in “is” into /t/ or /s/.',
    },
    howToFix: {
      vi: 'Nhấn vào NAME, nối mượt “name‿is” thành “na-miz” và rung nhẹ cổ họng ở âm /z/.',
      en: 'Stress NAME, link “name‿is” smoothly as “na-miz”, and keep a soft buzz on /z/.',
    },
  },
  'i live in': {
    ipa: '/aɪ lɪv ɪn/',
    commonMistake: {
      vi: 'Ngắt cứng sau “live” hoặc đọc thành “líp in” (/p/ thay cho /v/).',
      en: 'Turning /v/ into /p/ or pausing awkwardly before “in”.',
    },
    howToFix: {
      vi: 'Đọc ngắn /lɪv/ với răng trên chạm môi dưới, rồi nối liền sang “in” thành “li-vin”.',
      en: 'Keep /ɪ/ short, vibrate /v/ cleanly, and link directly into “in” (“li-vin”).',
    },
  },
  '26 years old': {
    ipa: '/ˌtwen.ti sɪks jɪrz oʊld/',
    commonMistake: {
      vi: 'Bỏ mất âm /ks/ ở “six”, mất /z/ ở “years” hoặc bỏ /ld/ ở “old”.',
      en: 'Dropping /ks/ in “six”, /z/ in “years”, or /ld/ in “old”.',
    },
    howToFix: {
      vi: 'Giữ rõ cụm /ks/ ở “six”, nối “years‿old” (“year-zold”) và chạm nhẹ /l/ + /d/ cuối câu.',
      en: 'Keep /ks/ crisp in “six”, link “years‿old”, and finish cleanly on /ld/.',
    },
  },
  about: {
    ipa: '/əˈbaʊt/',
    commonMistake: {
      vi: 'Đọc nặng âm đầu thành “Ơ-bao” hoặc bỏ âm /t/ ở cuối từ.',
      en: 'Stressing the first syllable or dropping the final /t/.',
    },
    howToFix: {
      vi: 'Lướt thật nhẹ “ə-”, nhấn rõ âm hai “-BOUT” với môi tròn dần ở /aʊ/, rồi chạm gọn /t/.',
      en: 'Keep “ə-” quick and light, stress “-BOUT” with a full /aʊ/ glide, and finish cleanly on /t/.',
    },
  },
  'how about you': {
    ipa: '/haʊ əˈbaʊt juː/',
    commonMistake: {
      vi: 'Đọc rời từng chữ cứng nhắc và không nối “about‿you” tự nhiên.',
      en: 'Reading word-by-word stiffly instead of linking smoothly.',
    },
    howToFix: {
      vi: 'Nối mượt “how-a-bout-you”, nhấn vào “BOUT” và lên/xuống giọng tự nhiên thân thiện.',
      en: 'Link “how-a-bout-you” in one smooth breath with stress on “BOUT”.',
    },
  },
  'and you': {
    ipa: '/ænd juː/ · /ənˈdʒuː/',
    commonMistake: {
      vi: 'Đọc nặng âm “and” rồi dừng lại trước “you” khiến câu hỏi thiếu tự nhiên.',
      en: 'Over-stressing “and” with a hard stop before “you”.',
    },
    howToFix: {
      vi: 'Lướt nhẹ “and”, nối /d/ sang /j/ và nhấn nhẹ thân thiện vào “YOU?”.',
      en: 'Keep “and” light, blend smoothly into “YOU?”, and raise your tone naturally.',
    },
  },

  // Week 2 & Week 3 practice words
  breakfast: {
    ipa: '/ˈbrek.fəst/',
    commonMistake: {
      vi: 'Hay đọc thành “brếch-phát” hoặc mất âm cuối /st/.',
      en: 'Pronouncing “break-” like /breɪk/ or dropping final /st/.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu BREK (/brek/ ngắn), lướt nhẹ “-fəst” và xì gọn cụm /st/ ở cuối.',
      en: 'Stress short BREK (/brek/), keep “-fəst” light, and release a crisp /st/.',
    },
  },
  fast: {
    ipa: '/fæst/',
    commonMistake: {
      vi: 'Bỏ mất âm /s/ hoặc /t/ trong cụm cuối /st/, nghe giống “pha”.',
      en: 'Dropping /s/ or /t/ from the final /st/ cluster.',
    },
    howToFix: {
      vi: 'Mở miệng rõ cho /æ/, giữ tiếng xì /s/ rồi chạm nhanh đầu lưỡi bật /t/: /fæst/.',
      en: 'Open wide for /æ/, release a clear /s/, and finish with a crisp /t/ tap.',
    },
  },
  first: {
    ipa: '/fɜːrst/',
    commonMistake: {
      vi: 'Đọc thành “phớt” thiếu độ cuộn lưỡi /r/ và mất âm /s/ trong cụm /st/.',
      en: 'Flattening /ɜːr/ or dropping the /s/ in the final /st/ cluster.',
    },
    howToFix: {
      vi: 'Cuộn nhẹ lưỡi kéo âm /ɜːr/, sau đó xì rõ /s/ trước khi bật gọn /t/.',
      en: 'Curl your tongue gently for /ɜːr/, then hiss /s/ clearly before tapping /t/.',
    },
  },
  at: {
    ipa: '/æt/ · /ət/',
    commonMistake: {
      vi: 'Đọc thành “át” cứng hoặc bỏ hẳn âm /t/ khi đứng trước giờ.',
      en: 'Flattening /æ/ or dropping /t/ completely before a vowel.',
    },
    howToFix: {
      vi: 'Khi đứng riêng mở miệng /æt/; trong câu nhanh lướt nhẹ /ət/ và nối mượt sang từ sau.',
      en: 'Use clear /æt/ when stressed, or a quick, light /ət/ linked smoothly in fast speech.',
    },
  },
  finish: {
    ipa: '/ˈfɪn.ɪʃ/',
    commonMistake: {
      vi: 'Hay đọc thành “phi-nít” mất âm chu môi /ʃ/ ở cuối.',
      en: 'Replacing final /ʃ/ with /t/ or /s/.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu FIN (/ˈfɪn/), rồi chu tròn môi đẩy hơi gió nhẹ như “suỵt” cho /ʃ/.',
      en: 'Stress FIN, then round your lips slightly and push soft rushing air for /ʃ/.',
    },
  },
  wash: {
    ipa: '/wɑːʃ/',
    commonMistake: {
      vi: 'Đọc cuối từ thành /s/ hoặc /t/ (“uót”) thay vì âm chu môi /ʃ/.',
      en: 'Replacing final /ʃ/ with /s/ or /t/.',
    },
    howToFix: {
      vi: 'Tròn môi /w/, mở thoáng /ɑː/, rồi chu nhẹ môi thổi luồng gió mềm /ʃ/.',
      en: 'Round lips for /w/, open for /ɑː/, and push soft air through slightly rounded lips for /ʃ/.',
    },
  },
  english: {
    ipa: '/ˈɪŋ.ɡlɪʃ/',
    commonMistake: {
      vi: 'Đọc thành “in-lít” (mất âm /ŋɡ/ ở giữa và mất /ʃ/ ở cuối).',
      en: 'Dropping the /ɡl/ cluster or turning final /ʃ/ into /t/.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu ING (/ˈɪŋ/), chạm nhẹ /ɡl/ rồi chu môi đẩy hơi mềm /ʃ/ ở cuối.',
      en: 'Stress ING, keep the light /ɡl/ link, and finish with a soft rounded /ʃ/.',
    },
  },
  fish: {
    ipa: '/fɪʃ/',
    commonMistake: {
      vi: 'Đọc thành “phít” (đổi /ʃ/ thành /t/) hoặc kéo dài nguyên âm thành /iː/.',
      en: 'Turning final /ʃ/ into /t/ or stretching short /ɪ/ into /iː/.',
    },
    howToFix: {
      vi: 'Giữ /ɪ/ ngắn gọn rồi chu nhẹ hai môi thổi luồng gió êm /ʃ/ ở cuối.',
      en: 'Keep the /ɪ/ vowel short and finish with a soft, rounded /ʃ/ air stream.',
    },
  },
  wednesday: {
    ipa: '/ˈwenz.deɪ/',
    commonMistake: {
      vi: 'Hay đọc đủ 3 âm tiết thành “vét-nét-đây” do đọc cả chữ “d” câm.',
      en: 'Pronouncing the silent “d” and turning it into three syllables.',
    },
    howToFix: {
      vi: 'Chữ “d” đầu hoàn toàn câm! Chỉ đọc gọn 2 âm tiết: WENZ-day, rung nhẹ /z/.',
      en: 'The first “d” is silent—say two crisp syllables: WENZ-day with a soft /z/.',
    },
  },
  tuesday: {
    ipa: '/ˈtuːz.deɪ/',
    commonMistake: {
      vi: 'Quên âm /z/ ở giữa (“tu-đây”) hoặc đọc phẳng “-day” thành “đây” ngắn.',
      en: 'Dropping the /z/ in the middle or clipping the /eɪ/ glide at the end.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu TOOZ với hơi bật /t/ và rung nhẹ /z/, rồi nối sang “-day” (/deɪ/).',
      en: 'Stress TOOZ with a crisp /t/ and gentle /z/ buzz, then finish with a clear /deɪ/.',
    },
  },
  thursday: {
    ipa: '/ˈθɜːrz.deɪ/',
    commonMistake: {
      vi: 'Đọc nhầm /θ/ đầu thành “th” tiếng Việt hoặc /t/, và quên cuộn lưỡi /ɜːr/.',
      en: 'Replacing initial /θ/ with /t/ or flattening the /ɜːr/ vowel.',
    },
    howToFix: {
      vi: 'Đặt nhẹ đầu lưỡi giữa hai răng thổi hơi /θ/, cuộn lưỡi /ɜːr/ + rung /z/, rồi đọc “-day”.',
      en: 'Rest tongue tip gently between teeth for /θ/, curl into /ɜːrz/, then add “-day”.',
    },
  },
  saturday: {
    ipa: '/ˈsæt̬.ɚ.deɪ/',
    commonMistake: {
      vi: 'Đọc rời 3 âm tiết nặng đều “xát-tu-đây” thay vì lướt nhẹ âm giữa.',
      en: 'Over-stressing all three syllables instead of flapping the middle “-tər-”.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu SA (/sæ/), lướt thật nhẹ âm giữa như “đờr” (/t̬ɚ/) rồi khép ở “-day”.',
      en: 'Stress SA (/sæ/), use a quick light flap for “-tər-”, and finish smoothly on “-day”.',
    },
  },
  like: {
    ipa: '/laɪk/',
    commonMistake: {
      vi: 'Nuốt mất âm /k/ ở cuối nên nghe giống “lai”.',
      en: 'Dropping the final /k/ so it sounds like “lie”.',
    },
    howToFix: {
      vi: 'Trượt nguyên âm đôi /aɪ/ rồi bật nhẹ âm /k/ gọn ở cuống họng, không thêm “ờ”.',
      en: 'Glide through /aɪ/ and release a light, crisp /k/ at the back of your mouth.',
    },
  },
  book: {
    ipa: '/bʊk/',
    commonMistake: {
      vi: 'Kéo dài thành /uː/ (“búc” căng môi) hoặc nuốt mất âm /k/ cuối.',
      en: 'Stretching lax /ʊ/ into tense /uː/ or dropping the final /k/.',
    },
    howToFix: {
      vi: 'Thả lỏng môi đọc nguyên âm ngắn /ʊ/, rồi bật gọn âm /k/ ở cuối từ.',
      en: 'Relax your lips for the short /ʊ/ vowel and finish with a crisp /k/.',
    },
  },
  books: {
    ipa: '/bʊks/',
    commonMistake: {
      vi: 'Bỏ mất /k/ hoặc /s/ trong cụm cuối /ks/ (“búc” hoặc “bút”).',
      en: 'Dropping either /k/ or /s/ from the final /ks/ cluster.',
    },
    howToFix: {
      vi: 'Đọc ngắn /bʊ/, chạm nhẹ /k/ rồi xì gọn âm /s/ ngay phía sau: /bʊks/.',
      en: 'Keep /ʊ/ short, tap a light /k/, and immediately hiss a clean /s/.',
    },
  },
  drink: {
    ipa: '/drɪŋk/',
    commonMistake: {
      vi: 'Đọc phẳng “đơ-rin” (tách /dr/ và bỏ âm /k/ cuối).',
      en: 'Inserting a vowel between /d/ and /r/ or dropping the final /k/.',
    },
    howToFix: {
      vi: 'Chu nhẹ môi ghép liền /dr/ (hơi giống “jr”), giữ ngắn /ɪŋ/ rồi bật gọn /k/.',
      en: 'Blend /dr/ smoothly with slightly rounded lips, keep /ɪŋ/ crisp, and tap final /k/.',
    },
  },
  sounds: {
    ipa: '/saʊndz/',
    commonMistake: {
      vi: 'Quên âm /z/ cuối (đọc thành “sao”) hoặc bỏ mất âm /d/ trong cụm /ndz/.',
      en: 'Dropping the final /z/ or flattening the /ndz/ ending.',
    },
    howToFix: {
      vi: 'Tròn môi ở /aʊ/, đặt lưỡi chạm /n/ rồi rung nhẹ /z/ ở cuối: /saʊndz/.',
      en: 'Round lips for /aʊ/, finish /n/ cleanly, and keep a gentle voiced /z/ buzz.',
    },
  },
  rice: {
    ipa: '/raɪs/',
    commonMistake: {
      vi: 'Đọc thành “rai” (mất âm /s/ cuối) hoặc rung lưỡi /r/ quá nặng kiểu tiếng Việt.',
      en: 'Dropping the final /s/ or rolling the initial /r/ too hard.',
    },
    howToFix: {
      vi: 'Cuộn nhẹ lưỡi không chạm vòm miệng cho /r/, trượt /aɪ/ rồi xì gọn âm /s/ cuối.',
      en: 'Curl your tongue gently back without touching the roof for /r/, glide /aɪ/, and finish with crisp /s/.',
    },
  },
  noodles: {
    ipa: '/ˈnuː.dəlz/',
    commonMistake: {
      vi: 'Đọc thành “nút-đồ” (mất âm /l/ tối và quên âm /z/ số nhiều ở cuối).',
      en: 'Dropping the dark /l/ or the voiced plural /z/ at the end.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu NOO (/nuː/), lướt “-dəl” với đầu lưỡi chạm lợi trên rồi rung nhẹ /z/.',
      en: 'Stress NOO (/nuː/), touch tongue tip up for dark /l/, and finish with a soft voiced /z/.',
    },
  },
  chicken: {
    ipa: '/ˈtʃɪk.ɪn/',
    commonMistake: {
      vi: 'Đọc âm đầu “ch” phẳng như tiếng Việt hoặc đọc nặng âm hai thành “-ken”.',
      en: 'Softening initial /tʃ/ or over-stressing the second syllable.',
    },
    howToFix: {
      vi: 'Chu nhẹ môi bật gọn âm /tʃ/ ở CHIK (/ˈtʃɪk/), sau đó lướt rất nhẹ “-ɪn”.',
      en: 'Round lips slightly for a crisp /tʃ/ on CHIK, then keep “-ɪn” quick and relaxed.',
    },
  },
  coffee: {
    ipa: '/ˈkɔː.fi/',
    commonMistake: {
      vi: 'Đọc thiếu hơi bật /k/ ở đầu hoặc nhấn đều cả hai âm tiết (“cóp-phi”).',
      en: 'Skipping the aspirated /k/ onset or stressing both syllables equally.',
    },
    howToFix: {
      vi: 'Bật hơi nhẹ /k/, nhấn rõ âm đầu KAW (/ˈkɔː/), rồi lướt nhẹ “-fi” với răng trên chạm môi dưới.',
      en: 'Release a light puff on /k/, stress KAW, and finish lightly on “-fi”.',
    },
  },
  "don't": {
    ipa: '/doʊnt/',
    commonMistake: {
      vi: 'Đọc thành “đôn” phẳng (mất độ tròn môi /oʊ/ và mất điểm dừng /t/).',
      en: 'Flattening /oʊ/ into a single vowel or dropping the final /t/ stop.',
    },
    howToFix: {
      vi: 'Trượt tròn môi /oʊ/ rồi chạm đầu lưỡi gọn cho /nt/ (khi nối câu có thể giữ nhẹ âm dừng /t/).',
      en: 'Glide through rounded /oʊ/ and finish crisply on /nt/.',
    },
  },
  milk: {
    ipa: '/mɪlk/',
    commonMistake: {
      vi: 'Đọc thành “miu” (bỏ mất âm /l/ tối và âm /k/ cuối).',
      en: 'Dropping the dark /l/ and final /k/ so it sounds like “mew”.',
    },
    howToFix: {
      vi: 'Đọc ngắn /mɪ/, nâng lưỡi cho âm /l/ rồi bật nhẹ âm /k/ ở cuống họng: /mɪlk/.',
      en: 'Keep /ɪ/ short, lift your tongue for dark /l/, and tap a light /k/ at the end.',
    },
  },
  juice: {
    ipa: '/dʒuːs/',
    commonMistake: {
      vi: 'Đọc thành “du” hoặc “giu” (mất âm bật /dʒ/ đầu và quên âm /s/ cuối).',
      en: 'Softening /dʒ/ into /z/ or dropping the final /s/.',
    },
    howToFix: {
      vi: 'Chu nhẹ môi bật có rung âm /dʒ/, kéo tròn /uː/ rồi xì nhẹ /s/ ở cuối.',
      en: 'Press tongue behind top teeth with voice for /dʒ/, round /uː/, and finish with crisp /s/.',
    },
  },
  vegetables: {
    ipa: '/ˈvedʒ.tə.bəlz/',
    commonMistake: {
      vi: 'Đọc rời rạc thành 4 âm tiết “ve-gờ-tây-bồ” và quên âm /z/ cuối.',
      en: 'Pronouncing 4 syllables (“ve-ge-ta-bles”) or dropping the final /z/.',
    },
    howToFix: {
      vi: 'Chỉ đọc gọn 3 âm tiết: VEJ-tə-bəlz (nhấn VEJ, lướt “tə-bəl” và rung nhẹ /z/).',
      en: 'Say 3 smooth syllables: VEJ-tə-bəlz, stressing VEJ and buzzing a soft final /z/.',
    },
  },
  please: {
    ipa: '/pliːz/',
    commonMistake: {
      vi: 'Đọc thành “pờ-lít” (chèn âm giữa /p/-/l/ và đổi /z/ thành /t/).',
      en: 'Inserting a vowel in /pl/ or ending with /t/ or /s/ instead of /z/.',
    },
    howToFix: {
      vi: 'Ghép liền /pl/ không đệm “ờ”, kéo dài /iː/ rồi rung nhẹ cổ họng tạo âm /z/.',
      en: 'Blend /pl/ smoothly, stretch /iː/, and buzz a gentle voiced /z/.',
    },
  },
  want: {
    ipa: '/wɑːnt/',
    commonMistake: {
      vi: 'Đọc thành “oan” thiếu độ tròn môi /w/ hoặc bỏ hẳn âm /t/ khi đọc riêng.',
      en: 'Dropping the rounded /w/ onset or skipping the /t/ ending.',
    },
    howToFix: {
      vi: 'Chu môi nhanh cho /w/, mở thoáng /ɑː/, khép /n/ rồi chạm nhẹ /t/.',
      en: 'Round lips quickly for /w/, open for /ɑː/, and finish cleanly on /nt/.',
    },
  },
  "i'd like": {
    ipa: '/aɪd laɪk/',
    commonMistake: {
      vi: 'Quên âm /d/ ở “I’d” (nghe thành “I like”) hoặc nuốt âm /k/ cuối “like”.',
      en: 'Dropping /d/ in “I’d” (sounding like “I like”) or dropping /k/ in “like”.',
    },
    howToFix: {
      vi: 'Chạm nhẹ đầu lưỡi giữ /d/ ở “I’d” rồi nối mượt sang “like” và bật gọn âm /k/.',
      en: 'Tap a gentle /d/ on “I’d”, link smoothly into “like”, and finish with a crisp /k/.',
    },
  },
  tea: {
    ipa: '/tiː/',
    commonMistake: {
      vi: 'Đọc thành “ti” ngắn không bật hơi ở âm /t/ đầu.',
      en: 'Skipping the crisp puff of air on /t/ or making /iː/ too short.',
    },
    howToFix: {
      vi: 'Bật hơi rõ ở âm /t/ đầu rồi kéo mượt nguyên âm dài /iː/ với khóe miệng hơi cười.',
      en: 'Release a crisp puff of air on /t/ and stretch the long tense /iː/.',
    },
  },
  thank: {
    ipa: '/θæŋk/',
    commonMistake: {
      vi: 'Đọc thành “thành” (/tʰ/) hoặc “sank” (/s/) và quên bật /k/ cuối.',
      en: 'Replacing /θ/ with /t/ or /s/, or dropping the final /k/.',
    },
    howToFix: {
      vi: 'Đặt nhẹ đầu lưỡi giữa hai răng thổi hơi cho /θ/, mở miệng /æ/ rồi bật gọn /ŋk/.',
      en: 'Rest tongue tip gently between teeth and blow soft air for /θ/, open for /æ/, and finish on /ŋk/.',
    },
  },
  'thank you': {
    ipa: '/ˈθæŋk juː/',
    commonMistake: {
      vi: 'Đọc vội thành “thén-kiu” (mất âm /θ/ đặt lưỡi giữa răng).',
      en: 'Replacing /θ/ with /t/ or rushing through “thank you”.',
    },
    howToFix: {
      vi: 'Đặt nhẹ đầu lưỡi giữa hai răng thổi hơi /θ/ ở THANK rồi nối mượt âm /k/ sang “you”.',
      en: 'Start with a gentle between-the-teeth /θ/ on THANK, then link /k/ smoothly into “you”.',
    },
  },
  anything: {
    ipa: '/ˈen.i.θɪŋ/',
    commonMistake: {
      vi: 'Đọc “-thing” thành “-thinh” (/t/) hoặc quên nhấn vào âm đầu EN.',
      en: 'Replacing /θ/ with /t/ or flattening the first-syllable stress.',
    },
    howToFix: {
      vi: 'Nhấn âm đầu EN (/ˈen/), lướt nhẹ “-i-”, đặt lưỡi giữa răng cho /θ/ và ngân nhẹ mũi /ŋ/.',
      en: 'Stress EN, glide lightly over “-i-”, place tongue tip between teeth for /θ/, and resonate /ŋ/.',
    },
  },
  thing: {
    ipa: '/θɪŋ/',
    commonMistake: {
      vi: 'Đọc giống “tin” hoặc “sinh” (sai âm /θ/ đầu và âm mũi /ŋ/ cuối).',
      en: 'Replacing /θ/ with /t/ or /s/, or ending with /n/ instead of /ŋ/.',
    },
    howToFix: {
      vi: 'Đặt đầu lưỡi giữa hai răng thổi hơi nhẹ /θ/, đọc ngắn /ɪ/ rồi ngân nhẹ âm mũi /ŋ/ ở cuống lưỡi.',
      en: 'Blow soft air with tongue tip between teeth for /θ/, keep /ɪ/ short, and finish on nasal /ŋ/.',
    },
  },
  'some water': {
    ipa: '/sʌm ˈwɔː.t̬ɚ/',
    commonMistake: {
      vi: 'Đọc cứng “xăm goa-tơ” (nhấn sai vào “some” và không lướt âm “t” giữa của “water”).',
      en: 'Over-stressing “some” or pronouncing a hard “t” in US “water”.',
    },
    howToFix: {
      vi: 'Lướt nhẹ “some”, nhấn vào WAW trong “water” với âm /t̬/ lướt mềm như “đờr” (/ˈwɔː.t̬ɚ/).',
      en: 'Keep “some” light, stress WAW in “water”, and use a soft flapped /t̬/ before “-ɚ”.',
    },
  },
  'anything else': {
    ipa: '/ˈen.i.θɪŋ els/',
    commonMistake: {
      vi: 'Quên âm /θ/ ở “anything” và bỏ mất cụm /ls/ ở cuối “else”.',
      en: 'Replacing /θ/ with /t/ or dropping the final /ls/ in “else”.',
    },
    howToFix: {
      vi: 'Đặt lưỡi giữa răng cho /θ/ ở “anything”, rồi nâng lưỡi /l/ và xì gọn /s/ ở “else”.',
      en: 'Keep /θ/ clean in “anything”, then lift your tongue for /l/ and hiss /s/ on “else”.',
    },
  },
  although: {
    ipa: '/ɔːlˈðoʊ/',
    commonMistake: {
      vi: 'Nhấn sai âm đầu, đọc âm /ð/ thành /d/ cứng hoặc cố đọc chữ “gh” câm ở cuối.',
      en: 'Stressing the first syllable, using hard /d/ instead of /ð/, or sounding the silent “gh”.',
    },
    howToFix: {
      vi: 'Lướt nhẹ “ɔːl-”, nhấn âm hai THOUGH (/ˈðoʊ/) với lưỡi chạm nhẹ răng rung /ð/ và môi tròn /oʊ/.',
      en: 'Keep “al-” light, stress “-THOUGH” with voiced /ð/ between the teeth, and round lips into /oʊ/.',
    },
  },
  however: {
    ipa: '/haʊˈev.ɚ/',
    commonMistake: {
      vi: 'Nhấn sai sang âm đầu (“HAO-e-vơ”) hoặc quên rung răng–môi ở âm /v/.',
      en: 'Stressing “HOW-” instead of “-EV-” or softening the /v/ sound.',
    },
    howToFix: {
      vi: 'Lướt nhẹ “haʊ-”, nhấn mạnh âm hai “-EV-” với răng trên chạm môi dưới cho /v/, rồi thả nhẹ “-ɚ”.',
      en: 'Keep “how-” light, stress the second syllable “-EV-” with voiced /v/, and relax into “-ɚ”.',
    },
  },
  because: {
    ipa: '/bɪˈkɔːz/',
    commonMistake: {
      vi: 'Đọc cuối từ thành /s/ hoặc /t/ (“bi-cót”) thay vì âm rung /z/.',
      en: 'Ending “because” with /s/ or /t/ instead of a voiced /z/.',
    },
    howToFix: {
      vi: 'Lướt nhẹ “bɪ-”, nhấn vào “-CAUSE” (/ˈkɔːz/) và kết thúc bằng âm /z/ rung nhẹ cổ họng.',
      en: 'Keep “bɪ-” light, stress “-CAUSE”, and finish with a gentle voiced /z/ buzz.',
    },
  },
};

/**
 * Supplemental instant IPA lexicon for remaining acronyms, C1/C2 academic/financial terms,
 * regional UK/Irish/Scottish/Australian/Indian expressions, and classical idioms so 100% of
 * practiceWords across all 596 weeks resolve accurate IPA synchronously at 0ms.
 */
const EXTRA_PRACTICE_IPA: Record<string, string> = {
  asap: '/ˌeɪ.es.eɪˈpiː/',
  eod: '/ˌiː.oʊˈdiː/',
  eta: '/ˌiː.tiːˈeɪ/',
  fyi: '/ˌef.waɪˈaɪ/',
  priya: '/ˈpriː.jə/',
  "damocles' sword": '/ˈdæm.ə.kliːz sɔːrd/',
  'gordian knot': '/ˈɡɔːr.di.ən nɑːt/',
  'mutatis mutandis': '/mjuːˈtɑː.tɪs mjuːˈtæn.dɪs/',
  'quid pro quo': '/ˌkwɪd proʊ ˈkwoʊ/',
  'reductio ad absurdum': '/rɪˈdʌk.ʃi.oʊ æd əbˈsɜːr.dəm/',
  aye: '/aɪ/',
  chuffed: '/tʃʌft/',
  'crack / craic': '/kræk/',
  craic: '/kræk/',
  grand: '/ɡrænd/',
  litotes: '/ˈlaɪ.t̬ə.tiːz/',
  'nah / nah': '/næ/',
  nah: '/næ/',
  'arvo / brekkie / devo': '/ˈɑːr.voʊ/ · /ˈbrek.i/ · /ˈdev.oʊ/',
  'no dramas / she\'ll be right': '/noʊ ˈdrɑː.məz/ · /ʃiːl biː raɪt/',
  'now in a minute': '/naʊ ɪn ə ˈmɪn.ɪt/',
  outwith: '/ˌaʊtˈwɪð/',
  'prepone / do the needful': '/ˌpriːˈpoʊn/ · /duː ðə ˈniːd.fəl/',
  'do so': '/duː soʊ/',
  'quite good': '/kwaɪt ɡʊd/',
  'so / not substitution': '/soʊ/ · /nɑːt/',
  tidy: '/ˈtaɪ.di/',
  wee: '/wiː/',
  "y'all": '/jɔːl/',
  fifty: '/ˈfɪf.ti/',
  fifteen: '/ˌfɪfˈtiːn/',
  accelerate: '/əkˈsel.ə.reɪt/',
  adjacent: '/əˈdʒeɪ.sənt/',
  advocacy: '/ˈæd.və.kə.si/',
  'anthropomorphic projection': '/ˌæn.θrə.pəˈmɔːr.fɪk prəˈdʒek.ʃən/',
  'anti-dilution ratchet': '/ˌæn.ti.daɪˈluː.ʃən ˈrætʃ.ɪt/',
  asynchronous: '/eɪˈsɪŋ.krə.nəs/',
  baggage: '/ˈbæɡ.ɪdʒ/',
  banter: '/ˈbæn.t̬ɚ/',
  blur: '/blɜːr/',
  boots: '/buːts/',
  'bystander diffusion': '/ˈbaɪ.stæn.dɚ dɪˈfjuː.ʒən/',
  capped: '/kæpt/',
  'cautionary tale': '/ˈkɔː.ʃən.er.i teɪl/',
  cautiously: '/ˈkɔː.ʃəs.li/',
  cellular: '/ˈsel.jə.lɚ/',
  'cellular senescence': '/ˈsel.jə.lɚ səˈnes.əns/',
  checkout: '/ˈtʃek.aʊt/',
  circular: '/ˈsɜːr.kjə.lɚ/',
  circulation: '/ˌsɜːr.kjəˈleɪ.ʃən/',
  commentary: '/ˈkɑː.mən.ter.i/',
  correlate: '/ˈkɔːr.ə.leɪt/',
  cushion: '/ˈkʊʃ.ən/',
  deprivation: '/ˌdep.rəˈveɪ.ʃən/',
  detection: '/dɪˈtek.ʃən/',
  'dexterous manipulation': '/ˈdek.stɚ.əs məˌnɪp.jəˈleɪ.ʃən/',
  'diminished culpability': '/dɪˈmɪn.ɪʃt ˌkʌl.pəˈbɪl.ə.t̬i/',
  diminishing: '/dɪˈmɪn.ɪ.ʃɪŋ/',
  discretionary: '/dɪˈskreʃ.ə.ner.i/',
  disruption: '/dɪsˈrʌp.ʃən/',
  drained: '/dreɪnd/',
  enact: '/ɪˈnækt/',
  entail: '/ɪnˈteɪl/',
  enthusiasm: '/ɪnˈθuː.zi.æz.əm/',
  'epistolary intimacy': '/ɪˈpɪs.tə.ler.i ˈɪn.t̬ə.mə.si/',
  escalation: '/ˌes.kəˈleɪ.ʃən/',
  fatigue: '/fəˈtiːɡ/',
  garner: '/ˈɡɑːr.nɚ/',
  garnished: '/ˈɡɑːr.nɪʃt/',
  'gerundial complement': '/dʒəˈrʌn.di.əl ˈkɑːm.plə.mənt/',
  gonna: '/ˈɡʌn.ə/',
  goodbye: '/ˌɡʊdˈbaɪ/',
  granularity: '/ˌɡræn.jəˈlær.ə.t̬i/',
  halfway: '/ˌhæfˈweɪ/',
  'holdout creditor': '/ˈhoʊld.aʊt ˈkred.ɪ.t̬ɚ/',
  hydrated: '/ˈhaɪ.dreɪ.t̬ɪd/',
  hydration: '/haɪˈdreɪ.ʃən/',
  iceberg: '/ˈaɪs.bɜːrɡ/',
  immerse: '/ɪˈmɜːrs/',
  immersion: '/ɪˈmɜːr.ʒən/',
  'knee-jerk': '/ˈniː.dʒɜːrk/',
  'lattice-based cryptography': '/ˈlæt̬.ɪs beɪst krɪpˈtɑː.ɡrə.fi/',
  levy: '/ˈlev.i/',
  memorandum: '/ˌmem.əˈræn.dəm/',
  'methane abatement': '/ˈmeθ.eɪn əˈbeɪt.mənt/',
  moat: '/moʊt/',
  negotiable: '/nəˈɡoʊ.ʃə.bəl/',
  outrage: '/ˈaʊt.reɪdʒ/',
  'paper-mill fraud': '/ˈpeɪ.pɚ mɪl frɔːd/',
  passionate: '/ˈpæʃ.ən.ət/',
  'pathogen-agnostic detection': '/ˈpæθ.ə.dʒən æɡˈnɑːs.tɪk dɪˈtek.ʃən/',
  payback: '/ˈpeɪ.bæk/',
  proposition: '/ˌprɑː.pəˈzɪʃ.ən/',
  recurrence: '/rɪˈkɜːr.əns/',
  'republican non-domination': '/rɪˈpʌb.lɪ.kən ˌnɑːn.dɑː.məˈneɪ.ʃən/',
  restoration: '/ˌres.təˈreɪ.ʃən/',
  'roadshow bookbuilding': '/ˈroʊd.ʃoʊ ˈbʊk.bɪl.dɪŋ/',
  'satirical exaggeration': '/səˈtɪr.ɪ.kəl ɪɡˌzædʒ.əˈreɪ.ʃən/',
  secondhand: '/ˌsek.əndˈhænd/',
  "should've": '/ˈʃʊd.əv/',
  snorkeling: '/ˈsnɔːr.kəl.ɪŋ/',
  sociology: '/ˌsoʊ.siˈɑː.lə.dʒi/',
  'sodium-ion chemistry': '/ˈsoʊ.di.əm ˈaɪ.ən ˈkem.ɪ.stri/',
  spade: '/speɪd/',
  spearhead: '/ˈspɪr.hed/',
  stamina: '/ˈstæm.ə.nə/',
  stranded: '/ˈstræn.dɪd/',
  'substrate independence': '/ˈsʌb.streɪt ˌɪn.dɪˈpen.dəns/',
  suitcase: '/ˈsuːt.keɪs/',
  'thematic progression': '/θɪˈmæt̬.ɪk prəˈɡreʃ.ən/',
  thermal: '/ˈθɜːr.məl/',
  'trolley-problem abstraction': '/ˈtrɑː.li ˈprɑː.bləm æbˈstræk.ʃən/',
  validation: '/ˌvæl.əˈdeɪ.ʃən/',
  vanity: '/ˈvæn.ə.t̬i/',
  verification: '/ˌver.ə.fəˈkeɪ.ʃən/',
  vernacular: '/vɚˈnæk.jə.lɚ/',
  'vintage dispersion': '/ˈvɪn.t̬ɪdʒ dɪˈspɜːr.ʒən/',
  windbreaker: '/ˈwɪnd.breɪ.kɚ/',
  workmanship: '/ˈwɜːrk.mən.ʃɪp/',
  'zoonotic spillover': '/ˌzoʊ.əˈnɑː.t̬ɪk ˈspɪl.oʊ.vɚ/',
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts word-specific IPA when tip.target or tip.ipa lists multiple words and IPAs
 * (e.g. target: "although /ɔːlˈðoʊ/ · however /haʊˈev.ɚ/" or target: "Hello / Hi", ipa: "/həˈloʊ/ · /haɪ/").
 */
function extractInlineIpaFromTip(tip: PronunciationTip, word: string): string | null {
  const normWord = normalizeKey(word);
  if (!normWord) return null;

  // 1. Check exact "word /ipa/" pair embedded directly inside tip.target
  const inlineRegex = new RegExp(
    `(?:^|[·,|;\\s])${escapeRegExp(normWord)}\\s*(\\/[^/]+\\/)`,
    'i'
  );
  const targetMatch = tip.target.replace(/[’‘`]/g, "'").match(inlineRegex);
  if (targetMatch?.[1]) {
    return targetMatch[1].trim();
  }

  // 2. Check aligned parallel lists: target "A / B" with ipa "/ipaA/ · /ipaB/"
  const targetParts = tip.target
    .replace(/\/[^/\s]{1,22}\//g, ' ')
    .split(/\s*(?:·|\/|\bvs\.?\b|,|\|)\s*/i)
    .map((p) => normalizeKey(p))
    .filter(Boolean);

  const ipaMatches = tip.ipa.match(/\/[^/]+\//g) || [];
  let ipaParts: string[] = [];
  if (ipaMatches.length > 1) {
    ipaParts = ipaMatches;
  } else if (ipaMatches.length === 1 && ipaMatches[0].includes('·')) {
    ipaParts = ipaMatches[0]
      .slice(1, -1)
      .split('·')
      .map((s) => `/${s.trim()}/`)
      .filter((s) => s.length > 2);
  }

  if (targetParts.length > 1 && targetParts.length === ipaParts.length) {
    const idx = targetParts.indexOf(normWord);
    if (idx !== -1) {
      return ipaParts[idx];
    }
  }

  // 3. Single target exact match
  if (normalizeComparable(tip.target) === normWord && tip.ipa) {
    return tip.ipa;
  }

  return null;
}

/**
 * Checks if the tip's original commonMistake/howToFix is specifically written for this single target word.
 */
function isPrimaryExactTarget(tip: PronunciationTip, word: string): boolean {
  const cleanTarget = normalizeComparable(tip.target);
  const cleanWord = normalizeKey(word);
  if (!cleanTarget || !cleanWord) return false;
  if (cleanTarget === cleanWord) return true;
  return false;
}

/**
 * Checks if tip's target contains multiple targets (e.g. "Hello / Hi" or "although ... · however ...")
 * and whether the clicked word is one of them, while tip.commonMistake/howToFix still explicitly mentions it.
 */
function tipMentionsWord(tip: PronunciationTip, word: string): boolean {
  const cleanWord = normalizeKey(word);
  if (!cleanWord || cleanWord.length < 2) return false;
  const rx = new RegExp(`\\b${escapeRegExp(cleanWord)}\\b`, 'i');
  return rx.test(tip.howToFix.en) || rx.test(tip.howToFix.vi) || rx.test(tip.commonMistake.en);
}

/**
 * Resolves IPA for a single word or multi-word phrase synchronously using tip, lessonVocab, and lookupWordInstant.
 */
export function resolvePhraseIpaSync(
  word: string,
  tip: PronunciationTip,
  lessonVocab?: VocabItem[],
  lessonMap?: Map<string, WordLookupEntry>
): { ipa: string; needsAsync: boolean } {
  const cleaned = stripPracticeAnnotation(word);
  const inline = extractInlineIpaFromTip(tip, cleaned) || extractInlineIpaFromTip(tip, word);
  if (inline) return { ipa: inline, needsAsync: false };

  const norm = normalizeKey(cleaned);
  const curated = CURATED_WORD_COACHING[norm];
  if (curated?.ipa) return { ipa: curated.ipa, needsAsync: false };

  const extra = EXTRA_PRACTICE_IPA[norm];
  if (extra) return { ipa: extra, needsAsync: false };

  if (lessonVocab) {
    const exactVocab = lessonVocab.find((v) => normalizeKey(v.word) === norm);
    if (exactVocab?.ipa) return { ipa: exactVocab.ipa, needsAsync: false };
  }

  const lookupSingleToken = (tok: string): string => {
    const tokNorm = normalizeKey(tok);
    if (!tokNorm) return '';
    const direct =
      CURATED_WORD_COACHING[tokNorm]?.ipa ||
      EXTRA_PRACTICE_IPA[tokNorm] ||
      lessonVocab?.find((v) => normalizeKey(v.word) === tokNorm)?.ipa ||
      lookupWordInstant(tok, lessonMap)?.ipa ||
      '';
    if (direct) return direct;
    // Fallback for hyphenated compounds (e.g., "anti-dilution", "sodium-ion")
    if (tok.includes('-')) {
      const subParts = tok
        .split('-')
        .map((sub) => lookupSingleToken(sub).split('·')[0].trim().replace(/^\/|\/$/g, ''))
        .filter(Boolean);
      if (subParts.length > 0) return `/${subParts.join(' ')}/`;
    }
    return '';
  };

  const tokens = cleaned
    .trim()
    .replace(/[’‘`]/g, "'")
    .split(/\s+/)
    .map((t) => t.replace(/^[^a-zA-Z0-9'\-]+|[^a-zA-Z0-9'\-]+$/g, ''))
    .filter(Boolean);

  if (tokens.length === 1) {
    const singleIpa = lookupSingleToken(tokens[0]);
    if (singleIpa) {
      const instant = lookupWordInstant(tokens[0], lessonMap);
      const isDirectExtra = Boolean(EXTRA_PRACTICE_IPA[normalizeKey(tokens[0])]);
      return { ipa: singleIpa, needsAsync: !isDirectExtra && Boolean(instant?.ipaDerived) };
    }
    return { ipa: '', needsAsync: true };
  }

  // Multi-word phrase: stitch word-level IPAs cleanly
  const partIpas: string[] = [];
  let missingAny = false;
  for (const tok of tokens) {
    const rawIpa = lookupSingleToken(tok);
    if (rawIpa) {
      // Take first pronunciation if multiple separated by ·
      const primary = rawIpa.split('·')[0].trim().replace(/^\/|\/$/g, '');
      if (primary) {
        partIpas.push(primary);
        continue;
      }
    }
    if (/^\d+$/.test(tok)) {
      partIpas.push(tok);
    } else {
      missingAny = true;
    }
  }

  if (partIpas.length > 0) {
    return { ipa: `/${partIpas.join(' ')}/`, needsAsync: missingAny && tokens.length <= 2 };
  }

  return { ipa: '', needsAsync: tokens.length === 1 };
}

/**
 * Async helper to refine IPA for rare/C1-C2 words not found in instant lexicons.
 */
export async function resolveWordIpaAsync(
  word: string,
  lessonMap?: Map<string, WordLookupEntry>
): Promise<string | null> {
  const trimmed = word.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  const entry = await lookupWordAsync(trimmed, lessonMap);
  return entry?.ipa || null;
}

interface PhoneticCue {
  mistakeVi: string;
  mistakeEn: string;
  fixVi: string;
  fixEn: string;
}

function stripSlashes(ipa: string): string {
  return ipa.split('·')[0].trim().replace(/^\/|\/$/g, '');
}

function getStressedSyllableInfo(ipaCore: string): {
  syllableCount: number;
  stressIndex: number; // 1-based
  stressedChunk: string;
} | null {
  if (!ipaCore || !ipaCore.includes('ˈ')) return null;
  // Split on syllable dots or primary/secondary stress markers
  const parts = ipaCore
    .replace(/([ˈˌ])/g, '.$1')
    .split('.')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 2) return null;
  const idx = parts.findIndex((p) => p.includes('ˈ'));
  if (idx === -1) return null;
  return {
    syllableCount: parts.length,
    stressIndex: idx + 1,
    stressedChunk: parts[idx].replace(/[ˈˌ]/g, ''),
  };
}

function ordinalEn(n: number): string {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

function detectSilentLetterCue(word: string): PhoneticCue | null {
  const lower = normalizeKey(word);
  if (/^kn[a-z]{2,}/.test(lower)) {
    return {
      mistakeVi: `Hay đọc bật chữ “k” câm ở đầu từ “${word}”.`,
      mistakeEn: `Pronouncing the silent “k” at the start of “${word}”.`,
      fixVi: `Chữ “k” hoàn toàn câm — bắt đầu trực tiếp bằng âm mũi /n/ mượt mà.`,
      fixEn: `Keep the “k” completely silent and start cleanly on /n/.`,
    };
  }
  if (/^wr[a-z]{2,}/.test(lower)) {
    return {
      mistakeVi: `Hay đọc chữ “w” câm ở đầu từ “${word}”.`,
      mistakeEn: `Pronouncing the silent “w” at the beginning of “${word}”.`,
    fixVi: `Bỏ hẳn chữ “w”, cuộn nhẹ lưỡi vào trực tiếp âm /r/ ở đầu từ.`,
      fixEn: `Skip the silent “w” and start directly with a smooth /r/.`,
    };
  }
  if (/(?:mb|bt)$/.test(lower) && !/^(?:web|cab|lab|job|hub|club)$/.test(lower)) {
    return {
      mistakeVi: `Cố đọc bật chữ “b” câm ở cuối từ “${word}”.`,
      mistakeEn: `Pronouncing the silent “b” at the end of “${word}”.`,
      fixVi: `Chữ “b” câm hoàn toàn — kết thúc gọn ở âm trước nó (${lower.endsWith('mb') ? '/m/' : '/t/'}).`,
      fixEn: `Leave “b” completely silent and finish cleanly on ${lower.endsWith('mb') ? '/m/' : '/t/'}.`,
    };
  }
  if (/(?:ight|ough|aught|ought)/.test(lower)) {
    return {
      mistakeVi: `Cố đọc cụm “gh” hoặc đọc sai nguyên âm trong “${word}”.`,
      mistakeEn: `Sounding the silent “gh” or flattening the vowel in “${word}”.`,
      fixVi: `Cụm “gh” không đọc thành /g/ hay /h/; tập trung trượt đúng nguyên âm theo IPA và giữ rõ âm cuối.`,
      fixEn: `Ignore the silent “gh” and focus on a clean vowel glide and crisp ending.`,
    };
  }
  if (/(?:walk|talk|chalk|half|calm|palm|would|could|should)/.test(lower)) {
    return {
      mistakeVi: `Hay đọc cả chữ “l” câm trong “${word}”.`,
      mistakeEn: `Pronouncing the silent “l” in “${word}”.`,
      fixVi: `Chữ “l” trong “${word}” hoàn toàn câm — đọc liền nguyên âm sang phụ âm cuối thật gọn.`,
      fixEn: `Skip the silent “l” in “${word}” and glide smoothly into the final consonant.`,
    };
  }
  if (/^(?:hour|honest|honor|honour|heir)/.test(lower)) {
    return {
      mistakeVi: `Hay đọc bật hơi chữ “h” câm ở đầu từ “${word}”.`,
      mistakeEn: `Pronouncing the silent “h” at the start of “${word}”.`,
      fixVi: `Bỏ hẳn chữ “h”, mở miệng vào trực tiếp nguyên âm đầu tiên của “${word}”.`,
      fixEn: `Drop the silent “h” and begin directly on the vowel sound.`,
    };
  }
  if (/(?:listen|often|castle|whistle|fasten|subtle|receipt|island|answer|whole|sword)/.test(lower)) {
    return {
      mistakeVi: `Dễ đọc theo mặt chữ và phát âm nhầm chữ cái câm trong “${word}”.`,
      mistakeEn: `Reading by spelling and pronouncing the silent letter in “${word}”.`,
      fixVi: `Bám đúng phiên âm IPA của “${word}”, bỏ qua chữ cái câm để từ nghe tự nhiên như người bản xứ.`,
      fixEn: `Follow the IPA closely and drop the silent letter so “${word}” flows naturally.`,
    };
  }
  return null;
}

/**
 * Generates specific, accurate Vietnamese-learner pronunciation coaching
 * for ANY single word or multi-word phrase using its resolved IPA + orthography.
 */
function buildPhoneticCoaching(
  word: string,
  ipa: string
): { commonMistake: BilingualText; howToFix: BilingualText } {
  const trimmed = word.trim();
  const ipaCore = stripSlashes(ipa);
  const words = trimmed.split(/\s+/).filter(Boolean);

  // A. Multi-word phrase coaching (linking + rhythm + hardest sound)
  if (words.length >= 2) {
    const linkingPairs: string[] = [];
    for (let i = 0; i < words.length - 1; i++) {
      const w1 = words[i].replace(/[^a-zA-Z']/g, '');
      const w2 = words[i + 1].replace(/[^a-zA-Z']/g, '');
      if (w1 && w2 && /[bcdfghjklmnpqrstvwxz]$/i.test(w1) && /^[aeiou]/i.test(w2)) {
        linkingPairs.push(`${w1} ‿ ${w2}`);
      }
    }

    const soundHint = detectSingleSoundCue(trimmed, ipaCore);
    if (linkingPairs.length > 0) {
      const link = linkingPairs[0];
      return {
        commonMistake: {
          vi: `Đọc ngắt rời từng từ trong “${trimmed}” và dễ quên nối âm (${link})${soundHint ? ' hoặc lướt mất âm cuối' : ''}.`,
          en: `Chopping “${trimmed}” word-by-word instead of linking (${link}) smoothly.`,
        },
        howToFix: {
          vi: `Nói liền một hơi, nối mượt “${link}”${soundHint ? `; ${soundHint.fixVi.charAt(0).toLowerCase()}${soundHint.fixVi.slice(1)}` : ' và nhấn rõ từ mang nghĩa chính.'}`,
          en: `Speak in one breath, link “${link}” smoothly${soundHint ? `, and ${soundHint.fixEn.charAt(0).toLowerCase()}${soundHint.fixEn.slice(1)}` : ', stressing the main content word.'}`,
        },
      };
    }

    if (soundHint) {
      return {
        commonMistake: {
          vi: `Đọc rời từng chữ trong “${trimmed}” và ${soundHint.mistakeVi.charAt(0).toLowerCase()}${soundHint.mistakeVi.slice(1)}`,
          en: `Pausing stiffly between words in “${trimmed}” and ${soundHint.mistakeEn.charAt(0).toLowerCase()}${soundHint.mistakeEn.slice(1)}`,
        },
        howToFix: {
          vi: `Nói liền nhịp cả cụm “${trimmed}”; ${soundHint.fixVi.charAt(0).toLowerCase()}${soundHint.fixVi.slice(1)}`,
          en: `Keep “${trimmed}” flowing in one phrase; ${soundHint.fixEn.charAt(0).toLowerCase()}${soundHint.fixEn.slice(1)}`,
        },
      };
    }

    return {
      commonMistake: {
        vi: `Đọc đều giọng từng từ trong “${trimmed}”, thiếu nhịp nhấn giữa từ chính và từ nối.`,
        en: `Giving equal weight to every word in “${trimmed}” with flat rhythm.`,
      },
      howToFix: {
        vi: `Đọc liền một hơi “${trimmed}”, lướt nhẹ từ chức năng và nhấn cao, rõ hơn ở từ khóa chính.`,
        en: `Say “${trimmed}” in one smooth breath—keep function words light and punch the key content word.`,
      },
    };
  }

  // B. Single-word coaching: combine silent letter / primary stress + key phonetic feature
  const silentCue = detectSilentLetterCue(trimmed);
  if (silentCue) {
    return {
      commonMistake: { vi: silentCue.mistakeVi, en: silentCue.mistakeEn },
      howToFix: { vi: silentCue.fixVi, en: silentCue.fixEn },
    };
  }

  const stressInfo = getStressedSyllableInfo(ipaCore);
  const soundCue = detectSingleSoundCue(trimmed, ipaCore);

  // Multi-syllable word with clear primary stress + a standout sound feature
  if (stressInfo && soundCue) {
    const posVi = `âm tiết thứ ${stressInfo.stressIndex}`;
    const posEn = `${ordinalEn(stressInfo.stressIndex)} syllable`;
    return {
      commonMistake: {
        vi: `Đọc đều giọng hoặc nhấn sai ${posVi} của “${trimmed}”, đồng thời ${soundCue.mistakeVi.charAt(0).toLowerCase()}${soundCue.mistakeVi.slice(1)}`,
        en: `Misplacing stress on the ${posEn} of “${trimmed}”, or ${soundCue.mistakeEn.charAt(0).toLowerCase()}${soundCue.mistakeEn.slice(1)}`,
      },
      howToFix: {
        vi: `Nhấn rõ ${posVi} (/${stressInfo.stressedChunk}/), lướt nhẹ các âm còn lại; ${soundCue.fixVi.charAt(0).toLowerCase()}${soundCue.fixVi.slice(1)}`,
        en: `Stress the ${posEn} (/${stressInfo.stressedChunk}/) cleanly and relax unstressed syllables; ${soundCue.fixEn.charAt(0).toLowerCase()}${soundCue.fixEn.slice(1)}`,
      },
    };
  }

  if (soundCue) {
    const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
    return {
      commonMistake: { vi: cap(soundCue.mistakeVi), en: cap(soundCue.mistakeEn) },
      howToFix: { vi: cap(soundCue.fixVi), en: cap(soundCue.fixEn) },
    };
  }

  if (stressInfo) {
    const posVi = `âm tiết thứ ${stressInfo.stressIndex}`;
    const posEn = `${ordinalEn(stressInfo.stressIndex)} syllable`;
    return {
      commonMistake: {
        vi: `Đọc đều tất cả các âm tiết của “${trimmed}” thay vì nhấn rõ ${posVi}.`,
        en: `Flattening all syllables in “${trimmed}” instead of stressing the ${posEn}.`,
      },
      howToFix: {
        vi: `Đọc cao và rõ hơn ở ${posVi} (/${stressInfo.stressedChunk}/), các âm tiết còn lại đọc ngắn và nhẹ hơn.`,
        en: `Lift pitch and clarity on the ${posEn} (/${stressInfo.stressedChunk}/) and keep the remaining syllables quick and light.`,
      },
    };
  }

  // Last-resort specific cue grounded in the word's spelling & IPA
  return {
    commonMistake: {
      vi: `Đọc vội “${trimmed}” làm bẹt nguyên âm chính hoặc nuốt mất âm cuối.`,
      en: `Rushing through “${trimmed}”, flattening the main vowel or clipping the ending sound.`,
    },
    howToFix: {
      vi: `Bấm nghe mẫu rồi đọc chậm từng âm của “${trimmed}”${ipa ? ` (${ipa})` : ''}, giữ rõ nguyên âm trọng tâm và kết thúc gọn.`,
      en: `Listen once, then articulate “${trimmed}”${ipa ? ` (${ipa})` : ''} steadily with a clear core vowel and crisp ending.`,
    },
  };
}

/**
 * Inspects actual IPA phonemes & word ending to diagnose the #1 pronunciation trap
 * for Vietnamese speakers learning English.
 */
function detectSingleSoundCue(word: string, ipaCore: string): PhoneticCue | null {
  const cleanIpa = ipaCore.replace(/[ˈˌ.\s]/g, '');

  // 1. Interdental /θ/
  if (cleanIpa.includes('θ')) {
    return {
      mistakeVi: `đọc nhầm âm /θ/ trong “${word}” thành “th” tiếng Việt (/tʰ/) hoặc /s/.`,
      mistakeEn: `replacing /θ/ in “${word}” with /t/ or /s/.`,
      fixVi: `Đặt nhẹ đầu lưỡi giữa hai hàm răng rồi thổi hơi mềm không rung cổ họng cho âm /θ/.`,
      fixEn: `Rest your tongue tip gently between your teeth and blow soft voiceless air for /θ/.`,
    };
  }

  // 2. Interdental /ð/
  if (cleanIpa.includes('ð')) {
    return {
      mistakeVi: `đọc âm /ð/ trong “${word}” thành /d/ cứng hoặc /z/.`,
      mistakeEn: `turning /ð/ in “${word}” into a hard /d/ or /z/.`,
      fixVi: `Đặt nhẹ đầu lưỡi giữa hai hàm răng và rung nhẹ cổ họng để tạo âm /ð/ êm.`,
      fixEn: `Place your tongue tip lightly between your teeth and vibrate your voice for /ð/.`,
    };
  }

  // 3. Final /v/ (extremely common Vietnamese error -> /p/ or /f/)
  if (/v$/.test(cleanIpa)) {
    return {
      mistakeVi: `biến âm /v/ cuối trong “${word}” thành /p/, /f/ hoặc nuốt mất hẳn.`,
      mistakeEn: `turning the final /v/ in “${word}” into /p/ or /f/, or dropping it.`,
      fixVi: `Kết thúc từ bằng cách đặt răng trên chạm nhẹ môi dưới và rung cổ họng tạo âm /v/.`,
      fixEn: `Finish “${word}” by touching your top teeth lightly to your bottom lip with steady voice for /v/.`,
    };
  }

  // 4. Final dark /l/ + consonant clusters (/ld/, /lk/, /lt/, /lp/, /lf/, /lv/, /lz/)
  const lCluster = cleanIpa.match(/l([dtkpfvz])$/);
  if (lCluster) {
    const tail = lCluster[1];
    return {
      mistakeVi: `bỏ mất âm /l/ tối hoặc phụ âm /${tail}/ ở cụm cuối /l${tail}/ trong “${word}”.`,
      mistakeEn: `dropping the dark /l/ or /${tail}/ in the final /l${tail}/ cluster of “${word}”.`,
      fixVi: `Nâng đầu lưỡi chạm lợi trên tạo rõ âm /l/ tối rồi mới chuyển gọn sang âm /${tail}/ ở cuối.`,
      fixEn: `Lift your tongue tip behind your top teeth for dark /l/ first, then release /${tail}/ cleanly.`,
    };
  }

  // 5. Final consonant clusters (/st/, /kt/, /nd/, /nt/, /ks/, /rk/, /sk/, /pt/, /ft/, /mp/, /ŋk/)
  const finalCluster = cleanIpa.match(/(st|kt|nd|nt|ks|rk|sk|pt|ft|mp|ŋk|dz|vz|nz|mz|rz)$/);
  if (finalCluster) {
    const cl = finalCluster[1];
    return {
      mistakeVi: `nuốt bớt một âm trong cụm phụ âm cuối /${cl}/ của “${word}”.`,
      mistakeEn: `dropping one of the consonants in the final /${cl}/ cluster of “${word}”.`,
      fixVi: `Giữ tốc độ vừa phải và chạm đủ cả hai âm /${cl}/ ở cuối “${word}” (nhẹ gọn, không thêm “ờ”).`,
      fixEn: `Keep a steady pace and articulate both sounds in final /${cl}/ crisply without adding an extra vowel.`,
    };
  }

  // 6. Palato-alveolar /ʃ/ or /ʒ/
  if (cleanIpa.includes('ʃ')) {
    return {
      mistakeVi: `làm bẹt âm chu môi /ʃ/ trong “${word}” thành /s/ hoặc /t/.`,
      mistakeEn: `flattening /ʃ/ in “${word}” into /s/ or /t/.`,
      fixVi: `Chu tròn nhẹ hai môi và đẩy luồng hơi gió mềm (như “suỵt”) cho âm /ʃ/.`,
      fixEn: `Round your lips slightly and push soft rushing air (“shh”) for /ʃ/.`,
    };
  }
  if (cleanIpa.includes('ʒ')) {
    return {
      mistakeVi: `đọc âm /ʒ/ trong “${word}” thành /z/ bẹt hoặc /dʒ/ cứng.`,
      mistakeEn: `flattening /ʒ/ in “${word}” into /z/ or /dʒ/.`,
      fixVi: `Chu nhẹ môi như âm /ʃ/ nhưng rung thêm cổ họng để tạo âm /ʒ/ mềm mượt.`,
      fixEn: `Shape your lips as for /ʃ/ and add smooth vocal vibration for /ʒ/.`,
    };
  }

  // 7. Affricates /tʃ/ or /dʒ/
  if (cleanIpa.includes('tʃ')) {
    return {
      mistakeVi: `đọc âm /tʃ/ trong “${word}” quá nhẹ giống “ch” tiếng Việt hoặc đổi thành /t/.`,
      mistakeEn: `softening /tʃ/ in “${word}” or dropping the crisp burst.`,
      fixVi: `Đặt lưỡi chạm lợi trên, chu nhẹ môi rồi bật hơi dứt khoát không rung cho /tʃ/.`,
      fixEn: `Press tongue to the ridge behind top teeth, round lips slightly, and release a crisp voiceless /tʃ/.`,
    };
  }
  if (cleanIpa.includes('dʒ')) {
    return {
      mistakeVi: `làm mềm âm /dʒ/ trong “${word}” thành /z/ hoặc /d/.`,
      mistakeEn: `softening /dʒ/ in “${word}” into /z/ or /d/.`,
      fixVi: `Chu nhẹ môi, chạm lưỡi lên lợi trên rồi bật ra âm /dʒ/ có rung cổ họng rõ ràng.`,
      fixEn: `Round lips slightly, press tongue behind top teeth, and release a clear voiced /dʒ/.`,
    };
  }

  // 8. Final /z/
  if (/z$/.test(cleanIpa)) {
    return {
      mistakeVi: `bỏ mất âm /z/ cuối trong “${word}” hoặc đọc thành /s/ không rung.`,
      mistakeEn: `dropping final /z/ in “${word}” or devoicing it to /s/.`,
      fixVi: `Giữ luồng hơi mảnh kèm rung nhẹ cổ họng ở âm /z/ cuối từ “${word}”.`,
      fixEn: `Finish “${word}” with a light, voiced /z/ buzz rather than a voiceless /s/.`,
    };
  }

  // 9. R-colored /ɝ/ / /ɜːr/ / /ɚ/
  if (/(?:ɝ|ɜː?r|ɚ)/.test(cleanIpa)) {
    return {
      mistakeVi: `đọc âm /ɝː/ hoặc /ɚ/ trong “${word}” phẳng thành “ơ” tiếng Việt thiếu độ cuộn lưỡi.`,
      mistakeEn: `flattening the R-colored vowel in “${word}” without curling the tongue.`,
      fixVi: `Hơi tròn môi và kéo nhẹ đầu lưỡi cong về sau (không chạm vòm miệng) để tạo âm /r/ chuẩn Mỹ.`,
      fixEn: `Slightly round your lips and pull/curl your tongue back gently without touching the roof for /r/.`,
    };
  }

  // 10. Final dark /l/
  if (/l$/.test(cleanIpa)) {
    return {
      mistakeVi: `biến âm /l/ cuối trong “${word}” thành “ô” hoặc “n”.`,
      mistakeEn: `turning the final dark /l/ in “${word}” into “o” or /n/.`,
      fixVi: `Nâng đầu lưỡi chạm nhẹ lợi trên ở cuối “${word}” để âm /l/ vang rõ mà không biến thành /n/.`,
      fixEn: `Lift your tongue tip firmly to the ridge behind your top teeth at the end of “${word}” for a clear dark /l/.`,
    };
  }

  // 11. Final /s/
  if (/s$/.test(cleanIpa)) {
    return {
      mistakeVi: `quên bật hơi xì /s/ ở cuối từ “${word}”.`,
      mistakeEn: `dropping the final /s/ sound at the end of “${word}”.`,
      fixVi: `Khép gọn “${word}” bằng tiếng xì /s/ nhẹ, rõ sau kẽ răng.`,
      fixEn: `Finish “${word}” with a clean, crisp /s/ hiss behind your teeth.`,
    };
  }

  // 12. Final voiceless stops /k/, /t/, /p/ or /f/
  const finalStop = cleanIpa.match(/([ktpf])$/);
  if (finalStop) {
    const ch = finalStop[1];
    return {
      mistakeVi: `nuốt mất âm cuối /${ch}/ trong “${word}” hoặc thêm dư nguyên âm “ờ” ở sau.`,
      mistakeEn: `dropping the final /${ch}/ in “${word}” or adding an extra vowel after it.`,
      fixVi: `Kết thúc “${word}” bằng một nhịp bật gọn, nhẹ ở âm /${ch}/ để từ nghe sắc nét.`,
      fixEn: `Finish “${word}” with a light, clean /${ch}/ release without adding an extra syllable.`,
    };
  }

  // 13. Final /m/ or /ŋ/
  if (/m$/.test(cleanIpa)) {
    return {
      mistakeVi: `chưa khép kín hai môi ở cuối “${word}” nên âm /m/ dễ nghe thành /n/.`,
      mistakeEn: `not closing both lips at the end of “${word}”, making /m/ sound like /n/.`,
      fixVi: `Khép nhẹ hai môi ở cuối “${word}” để âm mũi /m/ ngân êm và rõ.`,
      fixEn: `Close both lips gently at the end of “${word}” and let /m/ hum softly.`,
    };
  }
  if (/ŋ$/.test(cleanIpa)) {
    return {
      mistakeVi: `đọc âm mũi /ŋ/ cuối trong “${word}” thành /n/ hoặc bật cứng thêm /g/.`,
      mistakeEn: `replacing final /ŋ/ in “${word}” with /n/ or adding a hard /g/.`,
      fixVi: `Nâng cuống lưỡi chạm vòm mềm cho âm /ŋ/ ngân nhẹ qua mũi, không bật /g/.`,
      fixEn: `Raise the back of your tongue to the soft palate and let /ŋ/ resonate cleanly without a hard /g/.`,
    };
  }

  // 14. Medial /v/ or /r/ + vowel contrasts (/æ/, /eɪ/, /oʊ/, /iː/, /ɪ/)
  if (cleanIpa.includes('v')) {
    return {
      mistakeVi: `đọc âm /v/ trong “${word}” chưa rung rõ hoặc lẫn sang /w/ hay /b/.`,
      mistakeEn: `weakening /v/ in “${word}” into /w/ or /b/.`,
      fixVi: `Đặt răng trên chạm nhẹ môi dưới và rung cổ họng rõ khi đi qua âm /v/.`,
      fixEn: `Touch your top teeth lightly to your bottom lip with voice when pronouncing /v/.`,
    };
  }
  if (cleanIpa.includes('æ')) {
    return {
      mistakeVi: `đọc bẹt nguyên âm mở /æ/ trong “${word}” thành “e” hoặc “a” thường.`,
      mistakeEn: `flattening the open /æ/ vowel in “${word}” into /e/ or /ɑː/.`,
      fixVi: `Hạ hàm mở rộng miệng như đọc “a” nhưng kéo nhẹ khóe miệng sang ngang giống “e” cho /æ/.`,
      fixEn: `Drop your jaw wide while spreading the corners of your mouth slightly for a clear /æ/.`,
    };
  }
  if (cleanIpa.includes('eɪ')) {
    return {
      mistakeVi: `đọc phẳng nguyên âm đôi /eɪ/ trong “${word}” thành một âm “ê” ngắn.`,
      mistakeEn: `flattening the /eɪ/ diphthong in “${word}” into a single short /e/.`,
      fixVi: `Trượt mượt từ /e/ nâng nhẹ lên /ɪ/ để nghe đủ độ mở của nguyên âm đôi /eɪ/.`,
      fixEn: `Glide smoothly from /e/ upward into /ɪ/ instead of stopping flat.`,
    };
  }
  if (cleanIpa.includes('oʊ')) {
    return {
      mistakeVi: `đọc phẳng /oʊ/ trong “${word}” thành âm “ô” không tròn môi ở cuối.`,
      mistakeEn: `flattening /oʊ/ in “${word}” without rounding the lips into /ʊ/.`,
      fixVi: `Bắt đầu ở /o/ rồi thu tròn môi dần về /ʊ/ ở cuối nguyên âm đôi /oʊ/.`,
      fixEn: `Start on /o/ and round your lips smoothly into /ʊ/ to complete the /oʊ/ glide.`,
    };
  }

  return null;
}

/**
 * Main resolver for any word clicked inside a Pronunciation Focus card.
 */
export function resolvePracticeWordCoaching(
  tip: PronunciationTip,
  word: string,
  lessonVocab?: VocabItem[],
  lessonMap?: Map<string, WordLookupEntry>,
  asyncIpaOverride?: string
): ResolvedPracticeWordCoaching {
  const displayWord = word.trim();
  const cleanTarget = stripPracticeAnnotation(displayWord);
  const normWord = normalizeKey(cleanTarget);

  // 1. Exact primary single-word target -> preserve 100% of lesson's handcrafted tip!
  if (isPrimaryExactTarget(tip, displayWord) || isPrimaryExactTarget(tip, cleanTarget)) {
    return {
      word: displayWord,
      ipa: tip.ipa,
      commonMistake: tip.commonMistake,
      howToFix: tip.howToFix,
      needsAsyncIpa: false,
    };
  }

  // 2. Curated Vietnamese-learner coaching entry (covers all Week 1–3 & high-freq words!)
  const curated = CURATED_WORD_COACHING[normWord];
  if (curated) {
    const inlineIpa = extractInlineIpaFromTip(tip, cleanTarget) || extractInlineIpaFromTip(tip, displayWord);
    return {
      word: displayWord,
      ipa: inlineIpa || curated.ipa,
      commonMistake: curated.commonMistake,
      howToFix: curated.howToFix,
      needsAsyncIpa: false,
    };
  }

  // 3. Resolve exact IPA for this word/phrase
  const syncIpa = resolvePhraseIpaSync(displayWord, tip, lessonVocab, lessonMap);
  const resolvedIpa = asyncIpaOverride || syncIpa.ipa;

  // 4. Generate word-focused mistake & fix using the clean spoken target (ignoring parenthetical labels)
  const generated = buildPhoneticCoaching(cleanTarget || displayWord, resolvedIpa);

  // If this word is the ONLY word named inside a custom tip.howToFix (e.g., "went smoothly" on a "smoothly" card),
  // enrich howToFix with the lesson's custom tip while still giving word-specific mistake & IPA!
  if (
    tipMentionsWord(tip, displayWord) &&
    tip.practiceWords.length > 0 &&
    normalizeKey(tip.practiceWords[0]) === normWord &&
    !/[·/]/.test(tip.target.replace(/\/[^/\s]{1,22}\//g, ''))
  ) {
    return {
      word: displayWord,
      ipa: resolvedIpa || tip.ipa,
      commonMistake: generated.commonMistake,
      howToFix: tip.howToFix,
      needsAsyncIpa: !resolvedIpa && syncIpa.needsAsync,
    };
  }

  return {
    word: displayWord,
    ipa: resolvedIpa,
    commonMistake: generated.commonMistake,
    howToFix: generated.howToFix,
    needsAsyncIpa: !asyncIpaOverride && syncIpa.needsAsync,
  };
}
