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

async function fetchJsonWithTimeout(url: string, timeoutMs = 2500): Promise<unknown> {
  try {
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'User-Agent': 'EscapelessEnglish/1.0' },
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

function extractTranslateVi(raw: unknown): string {
  if (!Array.isArray(raw) || !Array.isArray(raw[0])) return '';
  const segments = raw[0] as Array<unknown>;
  return segments
    .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
    .join('')
    .trim();
}

function extractMyMemoryVi(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return '';
  const data = raw as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
  };
  if (data.responseStatus !== 200) return '';
  const text =
    typeof data.responseData?.translatedText === 'string'
      ? data.responseData.translatedText.trim()
      : '';
  if (!text || /^MYMEMORY WARNING/i.test(text)) return '';
  return text;
}

function simpleLemmaFallback(word: string): string | null {
  if (word.includes(' ') || word.length < 4) return null;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('ied') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1);
  return null;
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

  const encoded = encodeURIComponent(cacheKey);
  const [dictRaw, viGoogleRaw, viMemoryRaw] = await Promise.all([
    fetchJsonWithTimeout(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`, 2500),
    fetchJsonWithTimeout(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encoded}`,
      2000
    ),
    fetchJsonWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|vi`,
      2500
    ),
  ]);

  let dictInfo = extractDictionaryInfo(dictRaw);
  if (!dictInfo.ipa || !dictInfo.meaningEn) {
    const lemma = simpleLemmaFallback(cacheKey);
    if (lemma) {
      const lemmaRaw = await fetchJsonWithTimeout(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lemma)}`,
        2200
      );
      const lemmaInfo = extractDictionaryInfo(lemmaRaw);
      dictInfo = {
        ipa: dictInfo.ipa || lemmaInfo.ipa,
        partOfSpeech: dictInfo.partOfSpeech || lemmaInfo.partOfSpeech,
        meaningEn: dictInfo.meaningEn || lemmaInfo.meaningEn,
      };
    }
  }

  const meaningVi = extractTranslateVi(viGoogleRaw) || extractMyMemoryVi(viMemoryRaw);
  const result: WordLookupResult = {
    word: cacheKey,
    ipa: dictInfo.ipa,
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
