interface NetlifyConfig {
  path: string | string[];
  method?: string[];
}

interface WordLookupResult {
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaningEn: string;
  meaningVi: string;
}

const wordLookupCache = new Map<string, { data: WordLookupResult; expiresAt: number }>();
const WORD_LOOKUP_TTL_MS = 24 * 60 * 60 * 1000;
const WORD_LOOKUP_RE = /^[a-zA-Z][a-zA-Z0-9' -]{0,47}$/;

const WIKTIONARY_UA = 'EscapelessEnglish/1.0 (https://escapelessenglish.netlify.app)';
const SPECIALIZED_TERM_RE =
  /\{\{\s*(?:term|context|lb|label|qualifier)\s*\|[^}]*(?:Rađiô|Quân sự|Hàng hải|Kỹ thuật|Toán học|Y học|Hóa học|Vật lý|Sinh vật|Địa chất|Thiên văn|từ cổ|nghĩa cổ|Hàng không|Giải phẫu|Thực vật|Động vật|Tôn giáo|Sử học|Kiến trúc|Điện học|Cơ khí|Luật|Pháp lý|Âm nhạc|Hội họa|Triết học|Tin học|Tech|Thông tục)/i;
const INFLECTION_STUB_RE =
  /^\{\{\s*(?:plural of|past of|third-person|present participle|inflection of|form of|en-third-person|en-past|en-simple|alternative form|alt form|misspelling|obsolete)/i;

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 2800,
  userAgent = WIKTIONARY_UA
): Promise<unknown> {
  try {
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'User-Agent': userAgent },
    });
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

function extractDictionaryInfo(raw: unknown): {
  ipa: string;
  partOfSpeech: string;
  meaningEn: string;
} {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ipa: '', partOfSpeech: '', meaningEn: '' };
  }
  const entry = raw[0] as {
    phonetic?: string;
    phonetics?: Array<{ text?: string; audio?: string }>;
    meanings?: Array<{
      partOfSpeech?: string;
      definitions?: Array<{ definition?: string }>;
    }>;
  };

  let ipa = typeof entry.phonetic === 'string' ? entry.phonetic.trim() : '';
  if (!ipa && Array.isArray(entry.phonetics)) {
    const preferred =
      entry.phonetics.find((p) => p.text && p.audio && p.audio.includes('-us')) ||
      entry.phonetics.find((p) => p.text && p.text.trim().length > 0);
    ipa = preferred?.text?.trim() || '';
  }

  const firstMeaning = Array.isArray(entry.meanings) ? entry.meanings[0] : undefined;
  const partOfSpeech =
    typeof firstMeaning?.partOfSpeech === 'string' ? firstMeaning.partOfSpeech : '';
  const meaningEn =
    typeof firstMeaning?.definitions?.[0]?.definition === 'string'
      ? firstMeaning.definitions[0].definition.trim()
      : '';

  return { ipa, partOfSpeech, meaningEn };
}

function sanitizeTranslationText(raw: string): string {
  return raw
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/^[….\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getLemmaCandidates(word: string): string[] {
  const out: string[] = [];
  if (word.includes(' ') || word.length < 4) return out;
  if (word.endsWith("'s") && word.length > 3) out.push(word.slice(0, -2));
  if (word.endsWith('ies') && word.length > 4) out.push(`${word.slice(0, -3)}y`);
  if (word.endsWith('ied') && word.length > 4) out.push(`${word.slice(0, -3)}y`);
  if (word.endsWith('ing') && word.length > 5) {
    const stem = word.slice(0, -3);
    out.push(stem, `${stem}e`);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      out.push(stem.slice(0, -1));
    }
  }
  if (word.endsWith('ed') && word.length > 4) {
    const stem = word.slice(0, -2);
    out.push(stem, `${stem}e`);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      out.push(stem.slice(0, -1));
    }
  }
  if (word.endsWith('es') && word.length > 4) {
    out.push(word.slice(0, -2), word.slice(0, -1));
  }
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) {
    out.push(word.slice(0, -1));
  }
  return Array.from(new Set(out));
}

function cleanWiktionaryGloss(line: string): { text: string; specialized: boolean } | null {
  let s = line.replace(/^#+\s*/, '').trim();
  if (!s || INFLECTION_STUB_RE.test(s)) return null;
  const specialized = SPECIALIZED_TERM_RE.test(s);
  s = s
    .replace(/\{\{\s*(?:term|context|lb|label|qualifier)\s*\|([^}]+)\}\}/gi, (_m, inner: string) => {
      const parts = inner
        .split('|')
        .map((x) => x.trim())
        .filter((x) => x && x !== 'en' && !x.includes('='));
      return parts.length ? `(${parts.join(', ')}) ` : '';
    })
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/'{2,3}/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
  s = sanitizeTranslationText(s);
  if (!s || s.length < 2) return null;
  if (/^(?:Động từ chia|Số nhiều của|Quá khứ của|Dạng )/i.test(s)) return null;
  return { text: s, specialized };
}

function extractViWiktionary(
  wikitext: string,
  targetPos: string
): { meaningVi: string; ipa: string } {
  if (!wikitext) return { meaningVi: '', ipa: '' };
  const engStart = wikitext.search(/\{\{-eng-\}\}|==\s*Tiếng Anh\s*==/i);
  if (engStart === -1) return { meaningVi: '', ipa: '' };
  let eng = wikitext.slice(engStart);
  const nextLang = eng
    .slice(10)
    .search(
      /\n\{\{-(?!eng-|pron-|noun|verb|adj|adv|prep|conj|interj|art|num|det|part|abbr|pref|suf|phrase|idiom|forms|ref|syn|ant|der|rel|see|etym|usage|note)[a-z]{2,4}-\}\}|\n==\s*[^=]+\s*==\s*\n/i
    );
  if (nextLang !== -1) eng = eng.slice(0, nextLang + 10);

  const ipaMatch = eng.match(/\/([^/\n]{2,36})\//);
  const ipa = ipaMatch ? `/${ipaMatch[1].trim()}/` : '';

  const lines = eng.split('\n');
  let currentPos = '';
  const senses: Array<{ pos: string; text: string; specialized: boolean }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/\{\{-noun-\}\}|===\s*Danh từ\s*===/i.test(line)) {
      currentPos = 'noun';
      continue;
    }
    if (/\{\{-verb(?:-[ti])?-\}\}|===\s*(?:Ngoại |Nội )?Động từ\s*===/i.test(line)) {
      currentPos = 'verb';
      continue;
    }
    if (/\{\{-adj-\}\}|===\s*Tính từ\s*===/i.test(line)) {
      currentPos = 'adjective';
      continue;
    }
    if (/\{\{-adv-\}\}|===\s*(?:Phó|Trạng) từ\s*===/i.test(line)) {
      currentPos = 'adverb';
      continue;
    }
    if (/\{\{-prep-\}\}|===\s*Giới từ\s*===/i.test(line)) {
      currentPos = 'preposition';
      continue;
    }
    if (/\{\{-conj-\}\}|===\s*Liên từ\s*===/i.test(line)) {
      currentPos = 'conjunction';
      continue;
    }
    if (/\{\{-interj-\}\}|===\s*Thán từ\s*===/i.test(line)) {
      currentPos = 'interjection';
      continue;
    }
    if (
      /\{\{-(?:ref|syn|ant|der|rel|see|etym|forms|pron)-\}\}|===\s*(?:Tham khảo|Từ dẫn xuất|Chia động từ|Cách phát âm|Đồng nghĩa|Trái nghĩa)\s*===/i.test(
        line
      )
    ) {
      currentPos = 'skip';
      continue;
    }
    if (currentPos === 'skip') continue;
    if (/^#\s+[^:*#]/.test(line)) {
      const cleaned = cleanWiktionaryGloss(line);
      if (cleaned) senses.push({ pos: currentPos, ...cleaned });
    }
  }

  const general = senses.filter((x) => !x.specialized);
  if (general.length === 0) return { meaningVi: '', ipa };

  const normPos = targetPos.toLowerCase();
  const posMatched = normPos ? general.filter((x) => x.pos === normPos) : [];
  const pool = posMatched.length > 0 ? posMatched : general;
  const picked: string[] = [];
  let totalLen = 0;
  for (const item of pool) {
    const clean = item.text.replace(/\.$/, '');
    if (picked.length > 0 && totalLen + clean.length > 105) break;
    picked.push(clean);
    totalLen += clean.length;
    if (picked.length >= 2) break;
  }
  return { meaningVi: picked.join(' · '), ipa };
}

function extractMyMemoryVi(raw: unknown, allowRawFallback = true): string {
  if (!raw || typeof raw !== 'object') return '';
  const data = raw as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
    matches?: Array<{
      translation?: string;
      subject?: string;
      quality?: string | number;
    }>;
  };
  if (data.responseStatus !== 200) return '';

  if (Array.isArray(data.matches) && data.matches.length > 0) {
    const good = data.matches
      .filter((m) => {
        const text = sanitizeTranslationText(String(m.translation || ''));
        if (!text || /^MYMEMORY WARNING/i.test(text)) return false;
        if (/Computer_Science|Software|IT|Engineering/i.test(String(m.subject || ''))) return false;
        return true;
      })
      .sort((a, b) => Number(b.quality || 0) - Number(a.quality || 0));
    if (good.length > 0 && allowRawFallback) {
      const bestText = sanitizeTranslationText(String(good[0].translation || ''));
      if (bestText) return bestText;
    }
  }

  const text =
    typeof data.responseData?.translatedText === 'string'
      ? sanitizeTranslationText(data.responseData.translatedText)
      : '';
  if (!text || /^MYMEMORY WARNING/i.test(text)) return '';
  return text;
}

export default async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const rawWord = url.searchParams.get('word') || '';
  const normalized = rawWord
    .replace(/[\u2018\u2019]/g, "'")
    .trim()
    .replace(/\s+/g, ' ');

  if (!normalized || !WORD_LOOKUP_RE.test(normalized)) {
    return Response.json({ error: 'Invalid word parameter.' }, { status: 400 });
  }

  const cacheKey = normalized.toLowerCase();
  const cached = wordLookupCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return Response.json(cached.data, {
      headers: { 'Cache-Control': 'public, max-age=86400' },
    });
  }

  const lemmas = getLemmaCandidates(cacheKey);
  const wikiTitles = Array.from(new Set([cacheKey, ...lemmas])).slice(0, 4).join('|');
  const encoded = encodeURIComponent(cacheKey);

  const [dictRaw, wikiRaw] = await Promise.all([
    fetchJsonWithTimeout(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`, 2600),
    fetchJsonWithTimeout(
      `https://vi.wiktionary.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(wikiTitles)}&format=json&formatversion=2`,
      2600
    ),
  ]);

  let dictInfo = extractDictionaryInfo(dictRaw);
  if ((!dictInfo.ipa || !dictInfo.meaningEn) && lemmas.length > 0) {
    const lemmaRaw = await fetchJsonWithTimeout(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lemmas[0])}`,
      2200
    );
    const lemmaInfo = extractDictionaryInfo(lemmaRaw);
    dictInfo = {
      ipa: dictInfo.ipa || lemmaInfo.ipa,
      partOfSpeech: dictInfo.partOfSpeech || lemmaInfo.partOfSpeech,
      meaningEn: dictInfo.meaningEn || lemmaInfo.meaningEn,
    };
  }

  let meaningVi = '';
  let wikiIpa = '';
  const wikiPages = (
    wikiRaw as {
      query?: {
        pages?: Array<{
          title?: string;
          revisions?: Array<{ slots?: { main?: { content?: string } } }>;
        }>;
      };
    } | null
  )?.query?.pages;

  if (Array.isArray(wikiPages)) {
    const byTitle = new Map<string, string>();
    for (const page of wikiPages) {
      const title = String(page.title || '').toLowerCase();
      const content = page.revisions?.[0]?.slots?.main?.content || '';
      if (title && content) byTitle.set(title, content);
    }
    for (const candidate of [cacheKey, ...lemmas]) {
      const parsed = extractViWiktionary(byTitle.get(candidate) || '', dictInfo.partOfSpeech);
      if (!wikiIpa && parsed.ipa) wikiIpa = parsed.ipa;
      if (parsed.meaningVi) {
        meaningVi = parsed.meaningVi;
        break;
      }
    }
  }

  if (!meaningVi) {
    const translateSource =
      dictInfo.meaningEn && !cacheKey.includes(' ')
        ? dictInfo.meaningEn.slice(0, 180)
        : cacheKey;
    const mmRaw = await fetchJsonWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(translateSource)}&langpair=en|vi`,
      2600
    );
    meaningVi = extractMyMemoryVi(mmRaw, !dictInfo.meaningEn);
  }

  const result: WordLookupResult = {
    word: cacheKey,
    ipa: dictInfo.ipa || wikiIpa,
    partOfSpeech: dictInfo.partOfSpeech,
    meaningEn: dictInfo.meaningEn,
    meaningVi,
  };

  if (wordLookupCache.size >= 1000) {
    const oldestKey = wordLookupCache.keys().next().value;
    if (oldestKey) wordLookupCache.delete(oldestKey);
  }
  wordLookupCache.set(cacheKey, {
    data: result,
    expiresAt: Date.now() + WORD_LOOKUP_TTL_MS,
  });

  return Response.json(result, {
    headers: { 'Cache-Control': 'public, max-age=86400' },
  });
};

export const config: NetlifyConfig = {
  path: '/api/word-lookup',
  method: ['GET'],
};
