import { CORE_IPA_LEXICON } from '../../src/utils/coreIpaLexicon';
import {
  IRREGULAR_AFFIX_IPA,
  applyAffixStepsToIpa,
  formatIpa,
  getMorphologicalPlans,
  resolveMorphologicalIpa,
  stripIpaDelimiters,
} from '../../src/utils/ipaMorphology';

interface NetlifyConfig {
  path: string | string[];
  method?: string[];
}

interface WordSense {
  pos: string;
  meaningVi?: string;
  meaningEn?: string;
}

interface WordLookupResult {
  word: string;
  ipa: string;
  ipaExact?: boolean;
  partOfSpeech: string;
  meaningEn: string;
  meaningVi: string;
  senses?: WordSense[];
}

const wordLookupCache = new Map<string, { data: WordLookupResult; expiresAt: number }>();
const WORD_LOOKUP_TTL_MS = 24 * 60 * 60 * 1000;
const WORD_LOOKUP_RETRY_TTL_MS = 60 * 1000;
const WORD_LOOKUP_RE = /^[a-zA-Z][a-zA-Z0-9' -]{0,47}$/;

function normalizeApiPos(raw: string): string {
  const p = raw.trim().toLowerCase();
  if (!p || p === 'skip' || p === 'other') return '';
  if (p === 'noun' || p === 'proper noun') return 'noun';
  if (p === 'verb' || p === 'auxiliary verb' || p === 'modal verb') return 'verb';
  if (p === 'adjective' || p === 'adj') return 'adjective';
  if (p === 'adverb' || p === 'adv') return 'adverb';
  if (p === 'preposition' || p === 'prep') return 'preposition';
  if (p === 'conjunction' || p === 'conj') return 'conjunction';
  if (p === 'interjection' || p === 'exclamation') return 'interjection';
  if (p === 'pronoun') return 'pronoun';
  if (p === 'determiner' || p === 'article') return 'determiner';
  return p;
}

const WIKTIONARY_UA = 'EscapelessEnglish/1.0 (https://escapelessenglish.netlify.app)';
const SPECIALIZED_TERM_RE =
  /\{\{\s*(?:term|context|lb|label|qualifier)\s*\|[^}]*(?:Rađiô|Quân sự|Hàng hải|Kỹ thuật|Toán học|Y học|Hóa học|Vật lý|Sinh vật|Địa chất|Thiên văn|từ cổ|nghĩa cổ|Hàng không|Giải phẫu|Thực vật|Động vật|Tôn giáo|Sử học|Kiến trúc|Điện học|Cơ khí|Luật|Pháp lý|Âm nhạc|Hội họa|Triết học|Tin học|Tech|Thông tục)/i;
const INFLECTION_STUB_RE =
  /^\{\{\s*(?:plural of|past of|third-person|present participle|inflection of|infl of|form of|en-third-person|en-past|en-simple|alternative form|alt form|misspelling|obsolete)/i;
const VI_DIACRITIC_RE =
  /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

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
  sensesEn: Array<{ pos: string; meaningEn: string }>;
} {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ipa: '', partOfSpeech: '', meaningEn: '', sensesEn: [] };
  }

  let ipa = '';
  const sensesEn: Array<{ pos: string; meaningEn: string }> = [];
  const seenPos = new Set<string>();

  for (const rawEntry of raw) {
    const entry = rawEntry as {
      phonetic?: string;
      phonetics?: Array<{ text?: string; audio?: string }>;
      meanings?: Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string }>;
      }>;
    };

    if (!ipa && Array.isArray(entry.phonetics)) {
      const preferred =
        entry.phonetics.find((p) => p.text && p.audio && p.audio.includes('-us')) ||
        entry.phonetics.find((p) => p.text && p.text.trim().length > 0);
      ipa = preferred?.text?.trim() || '';
    }
    if (!ipa && typeof entry.phonetic === 'string') {
      ipa = entry.phonetic.trim();
    }

    if (Array.isArray(entry.meanings)) {
      for (const m of entry.meanings) {
        const pos = normalizeApiPos(typeof m?.partOfSpeech === 'string' ? m.partOfSpeech : '');
        const def =
          typeof m?.definitions?.[0]?.definition === 'string'
            ? m.definitions[0].definition.trim()
            : '';
        if (pos && def && !seenPos.has(pos)) {
          seenPos.add(pos);
          sensesEn.push({ pos, meaningEn: def });
        }
      }
    }
  }

  const first = sensesEn[0];
  return {
    ipa,
    partOfSpeech: first?.pos || '',
    meaningEn: first?.meaningEn || '',
    sensesEn,
  };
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
): {
  meaningVi: string;
  ipa: string;
  partOfSpeech: string;
  specializedOnly: boolean;
  sensesVi: Array<{ pos: string; meaningVi: string; specializedOnly: boolean }>;
} {
  if (!wikitext) {
    return { meaningVi: '', ipa: '', partOfSpeech: '', specializedOnly: false, sensesVi: [] };
  }
  const engStart = wikitext.search(/\{\{-eng-\}\}|==\s*Tiếng Anh\s*==/i);
  if (engStart === -1) {
    return { meaningVi: '', ipa: '', partOfSpeech: '', specializedOnly: false, sensesVi: [] };
  }
  let eng = wikitext.slice(engStart);
  const nextLang = eng
    .slice(10)
    .search(
      /\n\{\{-(?!eng-|pron-|noun|verb|adj|adv|prep|conj|interj|art|num|det|part|abbr|pref|suf|phrase|idiom|expr|forms|ref|syn|ant|der|rel|see|etym|usage|note|prn|propn)[a-z]{2,3}-\}\}|\n==\s*[^=\n]+\s*==\s*\n/i
    );
  if (nextLang !== -1) eng = eng.slice(0, nextLang + 10);

  const ipaMatch = eng.match(/\/([^/\n]{2,36})\//);
  const ipa = ipaMatch ? `/${ipaMatch[1].replace(/ᵊ/g, 'ə').trim()}/` : '';

  const lines = eng.split('\n');
  let currentPos = '';
  let sectionSpecialized = false;
  const ARCHAIC_GLOSS_RE =
    /^\s*\((?:từ cổ|nghĩa cổ|cổ|cũ|hiếm|từ hiếm|sử học|hàng hải|quân sự|toán học|y học|hóa học|vật lý|địa chất|thiên văn|ngành mỏ|kỹ thuật|cơ khí|điện học|điện tử|tech|tin học|công nghệ|công nghiệp|nông nghiệp|dệt|xây dựng|hàng không|sinh học|thú y|thực vật|động vật|giải phẫu|tôn giáo|pháp lý|kiến trúc|âm nhạc|hội họa|bóng chày|quần vợt|đánh bài|bi-a|đánh bạc|thông tục)\b|xe vực ngựa|xe ngựa không mui/i;
  const senses: Array<{ pos: string; text: string; specialized: boolean }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/\{\{-(?:noun|propn|proper-noun)-\}\}|===\s*Danh từ(?: riêng)?\s*===/i.test(line)) {
      currentPos = 'noun';
      sectionSpecialized = false;
      continue;
    }
    if (
      /\{\{-(?:(?:tr|intr|aux|modal)-)?verb(?:-[ti])?-\}\}|===\s*(?:Ngoại |Nội )?Động từ\s*===/i.test(
        line
      )
    ) {
      currentPos = 'verb';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-adj-\}\}|===\s*Tính từ\s*===/i.test(line)) {
      currentPos = 'adjective';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-adv-\}\}|===\s*(?:Phó|Trạng) từ\s*===/i.test(line)) {
      currentPos = 'adverb';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-prep-\}\}|===\s*Giới từ\s*===/i.test(line)) {
      currentPos = 'preposition';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-conj-\}\}|===\s*Liên từ\s*===/i.test(line)) {
      currentPos = 'conjunction';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-interj-\}\}|===\s*Thán từ\s*===/i.test(line)) {
      currentPos = 'interjection';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-(?:prn|pronoun)-\}\}|===\s*Đại từ\s*===/i.test(line)) {
      currentPos = 'pronoun';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-(?:det|art)-\}\}|===\s*(?:Mạo từ|Từ hạn định)\s*===/i.test(line)) {
      currentPos = 'determiner';
      sectionSpecialized = false;
      continue;
    }
    if (/\{\{-num-\}\}|===\s*Số từ\s*===/i.test(line)) {
      currentPos = 'number';
      sectionSpecialized = false;
      continue;
    }
    if (
      /\{\{-(?:ref|syn|ant|der|rel|see|etym|forms|pron|expr)-\}\}|===\s*(?:Tham khảo|Từ dẫn xuất|Chia động từ|Cách phát âm|Đồng nghĩa|Trái nghĩa)\s*===/i.test(
        line
      )
    ) {
      currentPos = 'skip';
      sectionSpecialized = false;
      continue;
    }
    if (currentPos === 'skip') continue;
    if (/^'''[^']+'''/.test(line) && /\(\(cũng\)|\(từ cổ\)|\(cổ\)|\(cũ\)|\(hiếm\)/i.test(line)) {
      sectionSpecialized = true;
      continue;
    }
    if (/^#\s+[^:*#]/.test(line)) {
      const cleaned = cleanWiktionaryGloss(line);
      if (cleaned) {
        const isSpecialized =
          sectionSpecialized || cleaned.specialized || ARCHAIC_GLOSS_RE.test(cleaned.text);
        senses.push({ pos: currentPos, text: cleaned.text, specialized: isSpecialized });
      }
    }
  }

  const pickGlosses = (pool: Array<{ text: string }>): string => {
    const picked: string[] = [];
    const seen = new Set<string>();
    let totalLen = 0;
    for (const item of pool) {
      const clean = item.text.replace(/\.$/, '').trim();
      const dedupKey = clean.toLowerCase();
      if (!clean || seen.has(dedupKey)) continue;
      if (picked.length > 0 && totalLen + clean.length > 105) break;
      seen.add(dedupKey);
      picked.push(clean);
      totalLen += clean.length;
      if (picked.length >= 2) break;
    }
    return picked.join(' · ');
  };

  const posOrder: string[] = [];
  const byPos = new Map<string, Array<{ text: string; specialized: boolean }>>();
  for (const s of senses) {
    const p = normalizeApiPos(s.pos);
    if (!p) continue;
    if (!byPos.has(p)) {
      byPos.set(p, []);
      posOrder.push(p);
    }
    byPos.get(p)!.push({ text: s.text, specialized: s.specialized });
  }

  const sensesVi: Array<{ pos: string; meaningVi: string; specializedOnly: boolean }> = [];
  for (const p of posOrder) {
    const items = byPos.get(p) || [];
    const gen = items.filter((x) => !x.specialized);
    const specOnly = gen.length === 0;
    const text = pickGlosses(gen.length > 0 ? gen : items);
    if (text) {
      sensesVi.push({ pos: p, meaningVi: text, specializedOnly: specOnly });
    }
  }

  const general = senses.filter((x) => !x.specialized);
  const specializedOnly = general.length === 0;
  const basePool = general.length > 0 ? general : senses;
  if (basePool.length === 0) {
    return { meaningVi: '', ipa, partOfSpeech: '', specializedOnly: false, sensesVi };
  }

  const normPos = normalizeApiPos(targetPos);
  const posMatched = normPos ? basePool.filter((x) => normalizeApiPos(x.pos) === normPos) : [];
  const pool = posMatched.length > 0 ? posMatched : basePool;
  const meaningVi = pickGlosses(pool);
  const primaryPos =
    (posMatched.length > 0 ? normPos : normalizeApiPos(pool[0]?.pos || '')) ||
    sensesVi.find((x) => !x.specializedOnly)?.pos ||
    sensesVi[0]?.pos ||
    '';

  return { meaningVi, ipa, partOfSpeech: primaryPos, specializedOnly, sensesVi };
}

function isSuspiciousUnaccentedVi(text: string): boolean {
  if (!text) return true;
  if (VI_DIACRITIC_RE.test(text)) return false;
  // Multi-word ASCII strings with zero Vietnamese diacritics (e.g. "lam deng") are almost
  // always unaccented/corrupted MyMemory community typos or untranslated English echoes.
  return text.includes(' ') || text.length >= 6;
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

  const primary =
    typeof data.responseData?.translatedText === 'string'
      ? sanitizeTranslationText(data.responseData.translatedText)
      : '';
  if (primary && !/^MYMEMORY WARNING/i.test(primary) && !isSuspiciousUnaccentedVi(primary)) {
    return primary;
  }

  if (Array.isArray(data.matches) && data.matches.length > 0) {
    const good = data.matches
      .filter((m) => {
        const text = sanitizeTranslationText(String(m.translation || ''));
        if (!text || /^MYMEMORY WARNING/i.test(text)) return false;
        if (isSuspiciousUnaccentedVi(text)) return false;
        if (/Computer_Science|Software|IT|Engineering/i.test(String(m.subject || ''))) return false;
        return true;
      })
      .sort((a, b) => Number(b.quality || 0) - Number(a.quality || 0));
    if (good.length > 0 && allowRawFallback) {
      const bestText = sanitizeTranslationText(String(good[0].translation || ''));
      if (bestText) return bestText;
    }
  }

  if (primary && !/^MYMEMORY WARNING/i.test(primary) && !isSuspiciousUnaccentedVi(primary)) {
    return primary;
  }
  return '';
}

const lookupCoreLexicon = (candidate: string) => {
  const ipa = CORE_IPA_LEXICON[candidate];
  return ipa ? { ipa } : null;
};

async function resolveSinglePartIpa(part: string): Promise<string> {
  const lower = part.trim().toLowerCase();
  if (!lower) return '';
  const local = resolveMorphologicalIpa(lower, lookupCoreLexicon);
  if (local?.ipa) return local.ipa;

  const raw = await fetchJsonWithTimeout(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lower)}`,
    2200
  );
  const info = extractDictionaryInfo(raw);
  if (info.ipa) return info.ipa;

  const plans = getMorphologicalPlans(lower, 4);
  for (const plan of plans) {
    const rootRaw = await fetchJsonWithTimeout(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(plan.root)}`,
      1800
    );
    const rootInfo = extractDictionaryInfo(rootRaw);
    if (rootInfo.ipa) {
      const transformed = applyAffixStepsToIpa(rootInfo.ipa, plan.steps);
      if (transformed) return transformed;
    }
  }
  return '';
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

  const plans = getMorphologicalPlans(cacheKey, 10);
  const planRoots = plans.map((p) => p.root);
  const wikiTitles = Array.from(new Set([cacheKey, ...planRoots])).slice(0, 5).join('|');
  const encoded = encodeURIComponent(cacheKey);

  const [dictRaw, wikiRaw] = await Promise.all([
    fetchJsonWithTimeout(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`, 2600),
    fetchJsonWithTimeout(
      `https://vi.wiktionary.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(wikiTitles)}&format=json&formatversion=2`,
      2600
    ),
  ]);

  const exactDictInfo = extractDictionaryInfo(dictRaw);
  let resolvedIpa = IRREGULAR_AFFIX_IPA[cacheKey] || exactDictInfo.ipa;
  let ipaExact = Boolean(IRREGULAR_AFFIX_IPA[cacheKey] || exactDictInfo.ipa);
  let partOfSpeech = exactDictInfo.partOfSpeech;
  let meaningEn = exactDictInfo.meaningEn;
  let sensesEn: Array<{ pos: string; meaningEn: string }> = [...exactDictInfo.sensesEn];

  let meaningVi = '';
  let exactWikiIpa = '';
  let wikiPosFallback = '';
  let sensesVi: Array<{ pos: string; meaningVi: string; specializedOnly: boolean }> = [];
  let fallbackSpecializedSensesVi: Array<{
    pos: string;
    meaningVi: string;
    specializedOnly: boolean;
  }> = [];
  let verbInflectionHit = false;
  const wikiIpaByRoot = new Map<string, string>();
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

    const exactParsed = extractViWiktionary(byTitle.get(cacheKey) || '', partOfSpeech);
    if (exactParsed.ipa) exactWikiIpa = exactParsed.ipa;
    if (exactParsed.partOfSpeech) wikiPosFallback = exactParsed.partOfSpeech;
    let fallbackSpecializedVi = '';
    if (exactParsed.meaningVi) {
      if (exactParsed.specializedOnly && plans.length > 0) {
        fallbackSpecializedVi = exactParsed.meaningVi;
        fallbackSpecializedSensesVi = exactParsed.sensesVi;
      } else {
        meaningVi = exactParsed.meaningVi;
        sensesVi = exactParsed.sensesVi;
      }
    }

    for (const plan of plans) {
      const isVerbInflection = plan.steps.some(
        (s) => s.kind === 'suffix' && (s.suffix === 'ing' || s.suffix === 'ed')
      );
      const rootPos = isVerbInflection ? 'verb' : partOfSpeech;
      const parsed = extractViWiktionary(byTitle.get(plan.root) || '', rootPos);
      if (parsed.ipa && !wikiIpaByRoot.has(plan.root)) wikiIpaByRoot.set(plan.root, parsed.ipa);
      if (!wikiPosFallback && parsed.partOfSpeech) wikiPosFallback = parsed.partOfSpeech;
      if (!meaningVi && parsed.meaningVi && !parsed.specializedOnly) {
        meaningVi = parsed.meaningVi;
        sensesVi = isVerbInflection
          ? parsed.sensesVi.filter((x) => x.pos === 'verb')
          : parsed.sensesVi;
        if (sensesVi.length === 0) sensesVi = parsed.sensesVi;
        if (isVerbInflection) verbInflectionHit = true;
      } else if (!fallbackSpecializedVi && parsed.meaningVi) {
        fallbackSpecializedVi = parsed.meaningVi;
        fallbackSpecializedSensesVi = parsed.sensesVi;
      }
    }
    if (!meaningVi && fallbackSpecializedVi) {
      meaningVi = fallbackSpecializedVi;
      if (sensesVi.length === 0) sensesVi = fallbackSpecializedSensesVi;
    }
  }

  if (!resolvedIpa && exactWikiIpa) {
    resolvedIpa = exactWikiIpa;
    ipaExact = true;
  }

  if (!resolvedIpa) {
    const localMorph = resolveMorphologicalIpa(cacheKey, lookupCoreLexicon);
    if (localMorph?.ipa) {
      resolvedIpa = localMorph.ipa;
      ipaExact = Boolean(localMorph.exact);
    }
  }

  if ((!resolvedIpa || !meaningEn) && plans.length > 0) {
    for (const plan of plans.slice(0, 4)) {
      if (!resolvedIpa) {
        const wikiRootIpa = wikiIpaByRoot.get(plan.root);
        if (wikiRootIpa) {
          const transformed = applyAffixStepsToIpa(wikiRootIpa, plan.steps);
          if (transformed) {
            resolvedIpa = transformed;
            ipaExact = false;
          }
        }
      }
      if (resolvedIpa && meaningEn) break;

      const rootRaw = await fetchJsonWithTimeout(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(plan.root)}`,
        2100
      );
      const rootInfo = extractDictionaryInfo(rootRaw);
      if (!resolvedIpa && rootInfo.ipa) {
        const transformed = applyAffixStepsToIpa(rootInfo.ipa, plan.steps);
        if (transformed) {
          resolvedIpa = transformed;
          ipaExact = false;
        }
      }
      if (!partOfSpeech && rootInfo.partOfSpeech) partOfSpeech = rootInfo.partOfSpeech;
      if (!meaningEn && rootInfo.meaningEn) meaningEn = rootInfo.meaningEn;
      if (sensesEn.length === 0 && rootInfo.sensesEn.length > 0) {
        sensesEn = rootInfo.sensesEn;
      }
      if (resolvedIpa && meaningEn) break;
    }
  }

  if (!resolvedIpa && (cacheKey.includes('-') || cacheKey.includes(' '))) {
    const parts = cacheKey.split(/[-\s]+/).filter(Boolean);
    if (parts.length >= 2 && parts.length <= 4) {
      const partIpas = await Promise.all(parts.map((p) => resolveSinglePartIpa(p)));
      if (partIpas.every(Boolean)) {
        resolvedIpa = formatIpa(partIpas.map(stripIpaDelimiters).join(' '));
        ipaExact = false;
      }
    }
  }

  if (!meaningVi) {
    const translateSource =
      meaningEn && !cacheKey.includes(' ')
        ? meaningEn.slice(0, 180)
        : cacheKey;
    const mmRaw = await fetchJsonWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(translateSource)}&langpair=en|vi`,
      2600
    );
    meaningVi = extractMyMemoryVi(mmRaw, !meaningEn);
  }

  const enByPos = new Map<string, string>();
  for (const s of sensesEn) {
    if (s.pos && s.meaningEn && !enByPos.has(s.pos)) enByPos.set(s.pos, s.meaningEn);
  }
  const viGeneralSenses = sensesVi.filter((s) => !s.specializedOnly);
  const viEffective = viGeneralSenses.length > 0 ? viGeneralSenses : sensesVi;
  const viByPos = new Map<string, string>();
  for (const s of viEffective) {
    if (s.pos && s.meaningVi && !viByPos.has(s.pos)) viByPos.set(s.pos, s.meaningVi);
  }

  const posCandidates: string[] = [];
  const addPos = (p: string) => {
    const norm = normalizeApiPos(p);
    if (norm && !posCandidates.includes(norm)) posCandidates.push(norm);
  };
  if (verbInflectionHit) addPos('verb');
  for (const s of viEffective) addPos(s.pos);
  for (const s of sensesEn) addPos(s.pos);

  const mergedSenses: WordSense[] = [];
  for (const pos of posCandidates) {
    const vi = viByPos.get(pos);
    const en = enByPos.get(pos);
    if (vi || en) {
      mergedSenses.push({
        pos,
        ...(vi ? { meaningVi: vi } : {}),
        ...(en ? { meaningEn: en } : {}),
      });
    }
    if (mergedSenses.length >= 3) break;
  }

  if (!partOfSpeech) {
    partOfSpeech = mergedSenses[0]?.pos || wikiPosFallback || '';
  }
  if (!meaningVi && mergedSenses[0]?.meaningVi) {
    meaningVi = mergedSenses[0].meaningVi;
  }
  if (!meaningEn && mergedSenses[0]?.meaningEn) {
    meaningEn = mergedSenses[0].meaningEn;
  }

  const result: WordLookupResult = {
    word: cacheKey,
    ipa: resolvedIpa,
    ipaExact,
    partOfSpeech,
    meaningEn,
    meaningVi,
    ...(mergedSenses.length > 0 ? { senses: mergedSenses } : {}),
  };

  if (wordLookupCache.size >= 1000) {
    const oldestKey = wordLookupCache.keys().next().value;
    if (oldestKey) wordLookupCache.delete(oldestKey);
  }
  wordLookupCache.set(cacheKey, {
    data: result,
    expiresAt: Date.now() + (result.ipa ? WORD_LOOKUP_TTL_MS : WORD_LOOKUP_RETRY_TTL_MS),
  });

  return Response.json(result, {
    headers: { 'Cache-Control': result.ipa ? 'public, max-age=86400' : 'no-cache' },
  });
};

export const config: NetlifyConfig = {
  path: '/api/word-lookup',
  method: ['GET'],
};
