/**
 * English Morphological & Phonological IPA Engine
 *
 * Shared by client instant lookup (src/utils/wordLookup.ts), Express API
 * (server.ts), and Netlify Functions (netlify/functions/word-lookup.mts).
 *
 * Accurately derives General American IPA for:
 * - Inflections: -s / -es / -ies / 's (voicing + sibilant assimilation: /s/, /z/, /ɪz/),
 *   -ed / -ied (/t/, /d/, /ɪd/), -ing (/ɪŋ/), -er (/ər/), -est (/ɪst/)
 * - Derivational suffixes: -ly, -ily, -ally, -ness, -ment, -ful, -less, -able, -ible,
 *   -ish, -ship, -hood, -ward(s), -like, -ize/-ise, -ist, -ism, -en, -y, -al, -ive, -ous
 * - Prefixes: un-, re-, dis-, pre-, non-, mis-, over-, under-, sub-, co-, out-, inter-,
 *   super-, anti-, semi-, multi-, micro-, macro-, auto-, self-, post-, mid-, de-, im-,
 *   in-, il-, ir-, counter-, cross-, extra-, hyper-, ultra-, trans-, bi-, tri-, fore-,
 *   mini-, neo-, pseudo-, tele-, up-, down-
 * - Chained affixes (e.g. reworked, unhelpful, unhelpfully, disagreed, oversimplified)
 * - Hyphenated compounds (e.g. name-introduction, role-play, twenty-five, follow-ups)
 */

export type SuffixKind =
  | 's'
  | 'ed'
  | 'ing'
  | 'er'
  | 'est'
  | 'ly'
  | 'ness'
  | 'ment'
  | 'ful'
  | 'less'
  | 'able'
  | 'ish'
  | 'ship'
  | 'hood'
  | 'ward'
  | 'wards'
  | 'like'
  | 'ize'
  | 'ist'
  | 'ism'
  | 'en'
  | 'y'
  | 'al'
  | 'ive'
  | 'ous';

export type AffixStep =
  | { kind: 'suffix'; suffix: SuffixKind; rawSuffix: string }
  | { kind: 'prefix'; prefix: string; ipa: string };

export interface MorphologicalPlan {
  root: string;
  steps: AffixStep[];
}

export interface MorphologicalIpaResult<T = unknown> {
  ipa: string;
  root: string;
  steps: AffixStep[];
  baseMeta?: T;
  exact?: boolean;
}

/**
 * Irregular inflected forms, homograph verb forms (e.g. close /kloʊz/ -> closed /kloʊzd/),
 * -f/-fe -> -ves voicing shifts, syllabic -ed adjectives, -ng -> /ŋɡ/ comparatives,
 * and common irregular past/participle/adverb forms.
 */
export const IRREGULAR_AFFIX_IPA: Record<string, string> = {
  // Homograph & voicing-sensitive verb inflections
  closed: '/kloʊzd/',
  closing: '/ˈkloʊ.zɪŋ/',
  closes: '/ˈkloʊ.zɪz/',
  closings: '/ˈkloʊ.zɪŋz/',
  used: '/juːzd/',
  using: '/ˈjuː.zɪŋ/',
  uses: '/ˈjuː.zɪz/',
  housed: '/haʊzd/',
  housing: '/ˈhaʊ.zɪŋ/',
  houses: '/ˈhaʊ.zɪz/',
  excused: '/ɪkˈskjuːzd/',
  excusing: '/ɪkˈskjuː.zɪŋ/',
  excuses: '/ɪkˈskjuː.zɪz/',
  abused: '/əˈbjuːzd/',
  abusing: '/əˈbjuː.zɪŋ/',
  abuses: '/əˈbjuː.zɪz/',
  refused: '/rɪˈfjuːzd/',
  refusing: '/rɪˈfjuː.zɪŋ/',
  refuses: '/rɪˈfjuː.zɪz/',
  advised: '/ədˈvaɪzd/',
  advising: '/ədˈvaɪ.zɪŋ/',
  advises: '/ədˈvaɪ.zɪz/',
  practiced: '/ˈpræk.tɪst/',
  practicing: '/ˈpræk.tɪ.sɪŋ/',
  practices: '/ˈpræk.tɪ.sɪz/',
  practised: '/ˈpræk.tɪst/',
  practising: '/ˈpræk.tɪ.sɪŋ/',
  practises: '/ˈpræk.tɪ.sɪz/',
  clothed: '/kloʊðd/',
  clothing: '/ˈkloʊ.ðɪŋ/',
  clothes: '/kloʊðz/',
  recorded: '/rɪˈkɔːrd.ɪd/',
  recording: '/rɪˈkɔːrd.ɪŋ/',
  records: '/rɪˈkɔːrdz/',
  presented: '/prɪˈzent.ɪd/',
  presenting: '/prɪˈzent.ɪŋ/',
  projected: '/prəˈdʒekt.ɪd/',
  projecting: '/prəˈdʒekt.ɪŋ/',
  progressed: '/prəˈɡrest/',
  progressing: '/prəˈɡres.ɪŋ/',
  objected: '/əbˈdʒekt.ɪd/',
  objecting: '/əbˈdʒekt.ɪŋ/',
  subjected: '/səbˈdʒekt.ɪd/',
  subjecting: '/səbˈdʒekt.ɪŋ/',
  contracted: '/kənˈtrækt.ɪd/',
  contracting: '/kənˈtrækt.ɪŋ/',
  surveyed: '/sərˈveɪd/',
  surveying: '/sərˈveɪ.ɪŋ/',

  // High-frequency irregular -s / -es verbs & plurals
  says: '/sez/',
  does: '/dʌz/',
  has: '/hæz/',
  is: '/ɪz/',
  leaves: '/liːvz/',
  lives: '/laɪvz/',
  knives: '/naɪvz/',
  wives: '/waɪvz/',
  halves: '/hævz/',
  shelves: '/ʃelvz/',
  wolves: '/wʊlvz/',
  thieves: '/θiːvz/',
  loaves: '/loʊvz/',
  calves: '/kævz/',
  elves: '/elvz/',
  selves: '/selvz/',
  myself: '/maɪˈself/',
  yourself: '/jʊrˈself/',
  himself: '/hɪmˈself/',
  herself: '/hɜːrˈself/',
  itself: '/ɪtˈself/',
  ourselves: '/aʊərˈselvz/',
  yourselves: '/jʊrˈselvz/',
  themselves: '/ðəmˈselvz/',
  paths: '/pæðz/',
  baths: '/bæðz/',
  mouths: '/maʊðz/',
  youths: '/juːðz/',
  truths: '/truːðz/',
  analyses: '/əˈnæl.ə.siːz/',
  crises: '/ˈkraɪ.siːz/',
  theses: '/ˈθiː.siːz/',
  hypotheses: '/haɪˈpɑː.θə.siːz/',
  bases: '/ˈbeɪ.siːz/',
  axes: '/ˈæk.siːz/',
  diagnoses: '/ˌdaɪ.əɡˈnoʊ.siːz/',
  emphases: '/ˈem.fə.siːz/',
  parentheses: '/pəˈren.θə.siːz/',
  synopses: '/sɪˈnɑːp.siːz/',
  children: '/ˈtʃɪl.drən/',
  men: '/men/',
  women: '/ˈwɪm.ɪn/',
  feet: '/fiːt/',
  teeth: '/tiːθ/',
  mice: '/maɪs/',
  geese: '/ɡiːs/',
  criteria: '/kraɪˈtɪr.i.ə/',
  phenomena: '/fəˈnɑː.mə.nə/',
  media: '/ˈmiː.di.ə/',
  data: '/ˈdeɪ.tə/',

  // Syllabic -ed adjectives
  naked: '/ˈneɪ.kɪd/',
  wicked: '/ˈwɪk.ɪd/',
  sacred: '/ˈseɪ.krɪd/',
  beloved: '/bɪˈlʌv.ɪd/',
  rugged: '/ˈrʌɡ.ɪd/',
  ragged: '/ˈræɡ.ɪd/',
  crooked: '/ˈkrʊk.ɪd/',
  wretched: '/ˈretʃ.ɪd/',
  aged: '/eɪdʒd/',

  // -ng -> /ŋɡ/ comparatives & superlatives
  longer: '/ˈlɔːŋ.ɡər/',
  longest: '/ˈlɔːŋ.ɡɪst/',
  stronger: '/ˈstrɔːŋ.ɡər/',
  strongest: '/ˈstrɔːŋ.ɡɪst/',
  younger: '/ˈjʌŋ.ɡər/',
  youngest: '/ˈjʌŋ.ɡɪst/',
  further: '/ˈfɜːr.ðər/',
  furthest: '/ˈfɜːr.ðɪst/',
  farther: '/ˈfɑːr.ðər/',
  farthest: '/ˈfɑːr.ðɪst/',
  worse: '/wɜːrs/',
  worst: '/wɜːrst/',
  better: '/ˈbet.ər/',
  best: '/best/',
  elder: '/ˈel.dər/',
  eldest: '/ˈel.dɪst/',

  // -ie -> -ying
  dying: '/ˈdaɪ.ɪŋ/',
  lying: '/ˈlaɪ.ɪŋ/',
  tying: '/ˈtaɪ.ɪŋ/',
  vying: '/ˈvaɪ.ɪŋ/',

  // Common irregular past & past participles
  said: '/sed/',
  paid: '/peɪd/',
  laid: '/leɪd/',
  made: '/meɪd/',
  heard: '/hɜːrd/',
  spoken: '/ˈspoʊ.kən/',
  written: '/ˈrɪt.ən/',
  chosen: '/ˈtʃoʊ.zən/',
  broken: '/ˈbroʊ.kən/',
  driven: '/ˈdrɪv.ən/',
  given: '/ˈɡɪv.ən/',
  taken: '/ˈteɪ.kən/',
  known: '/noʊn/',
  shown: '/ʃoʊn/',
  grown: '/ɡroʊn/',
  seen: '/siːn/',
  done: '/dʌn/',
  gone: '/ɡɔːn/',
  bought: '/bɔːt/',
  brought: '/brɔːt/',
  caught: '/kɔːt/',
  taught: '/tɔːt/',
  thought: '/θɔːt/',
  fought: '/fɔːt/',
  sought: '/sɔːt/',
  felt: '/felt/',
  kept: '/kept/',
  left: '/left/',
  meant: '/ment/',
  met: '/met/',
  sent: '/sent/',
  spent: '/spent/',
  built: '/bɪlt/',
  dealt: '/delt/',
  held: '/held/',
  told: '/toʊld/',
  sold: '/soʊld/',
  found: '/faʊnd/',
  bound: '/baʊnd/',
  understood: '/ˌʌn.dərˈstʊd/',
  misunderstood: '/ˌmɪs.ʌn.dərˈstʊd/',
  stood: '/stʊd/',
  sat: '/sæt/',
  ran: '/ræn/',
  began: '/bɪˈɡæn/',
  begun: '/bɪˈɡʌn/',
  came: '/keɪm/',
  became: '/bɪˈkeɪm/',
  knew: '/nuː/',
  grew: '/ɡruː/',
  flew: '/fluː/',
  drew: '/druː/',
  threw: '/θruː/',
  blew: '/bluː/',
  wrote: '/roʊt/',
  spoke: '/spoʊk/',
  broke: '/broʊk/',
  chose: '/tʃoʊz/',
  drove: '/droʊv/',
  gave: '/ɡeɪv/',
  took: '/tʊk/',
  saw: '/sɔː/',
  ate: '/eɪt/',
  eaten: '/ˈiː.tən/',
  drank: '/dræŋk/',
  drunk: '/drʌŋk/',
  sang: '/sæŋ/',
  sung: '/sʌŋ/',
  swam: '/swæm/',
  swum: '/swʌm/',
  rang: '/ræŋ/',
  rung: '/rʌŋ/',
  won: '/wʌn/',
  lost: '/lɔːst/',
  slept: '/slept/',
  woke: '/woʊk/',
  woken: '/ˈwoʊ.kən/',
  forgotten: '/fərˈɡɑːt.ən/',
  forgot: '/fərˈɡɑːt/',
  gotten: '/ˈɡɑːt.ən/',
  fallen: '/ˈfɔː.lən/',
  fell: '/fel/',
  hidden: '/ˈhɪd.ən/',
  hid: '/hɪd/',
  risen: '/ˈrɪz.ən/',
  rose: '/roʊz/',
  worn: '/wɔːrn/',
  wore: '/wɔːr/',
  torn: '/tɔːrn/',
  tore: '/tɔːr/',
  drawn: '/drɔːn/',
  thrown: '/θroʊn/',
  blown: '/bloʊn/',
  flown: '/floʊn/',
  proven: '/ˈpruː.vən/',
  led: '/led/',
  fed: '/fed/',
  bred: '/bred/',
  fled: '/fled/',
  bled: '/bled/',
  sped: '/sped/',
  lit: '/lɪt/',
  slid: '/slɪd/',
  stuck: '/stʌk/',
  struck: '/strʌk/',
  hung: '/hʌŋ/',
  dug: '/dʌɡ/',
  lent: '/lent/',
  bent: '/bent/',
  sleek: '/sliːk/',

  // Common stress-shifted / elided adverbs & derivatives
  truly: '/ˈtruː.li/',
  wholly: '/ˈhoʊl.li/',
  duly: '/ˈduː.li/',
  publicly: '/ˈpʌb.lɪk.li/',
  gently: '/ˈdʒent.li/',
  simply: '/ˈsɪm.pli/',
  ably: '/ˈeɪ.bli/',
  nobly: '/ˈnoʊ.bli/',
  subtly: '/ˈsʌt.li/',
  basically: '/ˈbeɪ.sɪ.kli/',
  specifically: '/spəˈsɪf.ɪ.kli/',
  automatically: '/ˌɔː.təˈmæt.ɪ.kli/',
  dramatically: '/drəˈmæt.ɪ.kli/',
  realistically: '/ˌriː.əˈlɪs.tɪ.kli/',
  systematically: '/ˌsɪs.təˈmæt.ɪ.kli/',
  practically: '/ˈpræk.tɪ.kli/',
  typically: '/ˈtɪp.ɪ.kli/',
  logically: '/ˈlɑː.dʒɪ.kli/',
  critically: '/ˈkrɪt.ɪ.kli/',
  ethically: '/ˈeθ.ɪ.kli/',
  physically: '/ˈfɪz.ɪ.kli/',
  politically: '/pəˈlɪt.ɪ.kli/',
  economically: '/ˌiː.kəˈnɑː.mɪ.kli/',
  strategically: '/strəˈtiː.dʒɪ.kli/',
  mentally: '/ˈmen.təl.i/',
  actually: '/ˈæk.tʃu.ə.li/',
  usually: '/ˈjuː.ʒu.ə.li/',
  especially: '/ɪˈspeʃ.əl.i/',
  finally: '/ˈfaɪ.nəl.i/',
  naturally: '/ˈnætʃ.ər.ə.li/',
  generally: '/ˈdʒen.ər.ə.li/',
  literally: '/ˈlɪt.ər.ə.li/',
  normally: '/ˈnɔːr.mə.li/',
  locally: '/ˈloʊ.kə.li/',
  socially: '/ˈsoʊ.ʃə.li/',
  globally: '/ˈɡloʊ.bə.li/',
  culturally: '/ˈkʌl.tʃər.ə.li/',
  financially: '/faɪˈnæn.ʃə.li/',
  emotionally: '/ɪˈmoʊ.ʃə.nə.li/',
  professionally: '/prəˈfeʃ.ə.nə.li/',
  personally: '/ˈpɜːr.sə.nə.li/',
  eventually: '/ɪˈven.tʃu.ə.li/',
  gradually: '/ˈɡrædʒ.u.ə.li/',
  frequently: '/ˈfriː.kwənt.li/',
  constantly: '/ˈkɑːn.stənt.li/',
  currently: '/ˈkɜːr.ənt.li/',
  recently: '/ˈriː.sənt.li/',
  directly: '/dəˈrekt.li/',
  exactly: '/ɪɡˈzækt.li/',
  accurately: '/ˈæk.jər.ət.li/',
  immediately: '/ɪˈmiː.di.ət.li/',
  definitely: '/ˈdef.ə.nət.li/',
  probably: '/ˈprɑː.bə.bli/',
  possibly: '/ˈpɑː.sə.bli/',
  comfortable: '/ˈkʌmf.tər.bəl/',
  comfortably: '/ˈkʌmf.tər.bli/',
  uncomfortable: '/ʌnˈkʌmf.tər.bəl/',
  uncomfortably: '/ʌnˈkʌmf.tər.bli/',
  reasonable: '/ˈriː.zə.nə.bəl/',
  reasonably: '/ˈriː.zə.nə.bli/',
  unreasonable: '/ʌnˈriː.zə.nə.bəl/',
  available: '/əˈveɪ.lə.bəl/',
  unavailable: '/ˌʌn.əˈveɪ.lə.bəl/',
  reliable: '/rɪˈlaɪ.ə.bəl/',
  unreliable: '/ˌʌn.rɪˈlaɪ.ə.bəl/',
  fluently: '/ˈfluː.ənt.li/',
  smoothly: '/ˈsmuːð.li/',
  cleanly: '/ˈkliːn.li/',
  clearly: '/ˈklɪr.li/',
  calmly: '/ˈkɑːm.li/',
  sharply: '/ˈʃɑːrp.li/',
  concisely: '/kənˈsaɪs.li/',
  politely: '/pəˈlaɪt.li/',
  quickly: '/ˈkwɪk.li/',
  slowly: '/ˈsloʊ.li/',
  easily: '/ˈiː.zə.li/',
  happily: '/ˈhæp.ə.li/',
  heavily: '/ˈhev.ə.li/',
  steadily: '/ˈsted.ə.li/',
  readily: '/ˈred.ə.li/',
  briefly: '/ˈbriːf.li/',
  deeply: '/ˈdiːp.li/',
  widely: '/ˈwaɪd.li/',
  closely: '/ˈkloʊs.li/',
  strictly: '/ˈstrɪkt.li/',
  strongly: '/ˈstrɔːŋ.li/',
  firmly: '/ˈfɜːrm.li/',
  warmly: '/ˈwɔːrm.li/',
  safely: '/ˈseɪf.li/',
  fairly: '/ˈfer.li/',
  nearly: '/ˈnɪr.li/',
  merely: '/ˈmɪr.li/',
  rarely: '/ˈrer.li/',
  barely: '/ˈber.li/',
  purely: '/ˈpjʊr.li/',
  surely: '/ˈʃʊr.li/',
  mostly: '/ˈmoʊst.li/',
  partly: '/ˈpɑːrt.li/',
  largely: '/ˈlɑːrdʒ.li/',
  mainly: '/ˈmeɪn.li/',
  highly: '/ˈhaɪ.li/',
  lightly: '/ˈlaɪt.li/',
  tightly: '/ˈtaɪt.li/',
  slightly: '/ˈslaɪt.li/',
  softly: '/ˈsɔːft.li/',
  quietly: '/ˈkwaɪ.ət.li/',
  loudly: '/ˈlaʊd.li/',
  openly: '/ˈoʊ.pən.li/',
  honestly: '/ˈɑː.nɪst.li/',
  truly_: '/ˈtruː.li/',
  simply_: '/ˈsɪm.pli/',
};

// Clean up any accidental helper keys
delete IRREGULAR_AFFIX_IPA.truly_;
delete IRREGULAR_AFFIX_IPA.simply_;

interface PrefixRule {
  prefix: string;
  ipa: string;
  minRest: number;
}

const PREFIX_RULES: PrefixRule[] = [
  { prefix: 'counter', ipa: 'ˌkaʊn.tər', minRest: 3 },
  { prefix: 'pseudo', ipa: 'ˌsuː.doʊ', minRest: 3 },
  { prefix: 'inter', ipa: 'ˌɪn.tər', minRest: 3 },
  { prefix: 'super', ipa: 'ˌsuː.pər', minRest: 3 },
  { prefix: 'under', ipa: 'ˌʌn.dər', minRest: 3 },
  { prefix: 'multi', ipa: 'ˌmʌl.ti', minRest: 3 },
  { prefix: 'micro', ipa: 'ˌmaɪ.kroʊ', minRest: 3 },
  { prefix: 'macro', ipa: 'ˌmæk.roʊ', minRest: 3 },
  { prefix: 'extra', ipa: 'ˌek.strə', minRest: 3 },
  { prefix: 'hyper', ipa: 'ˌhaɪ.pər', minRest: 3 },
  { prefix: 'ultra', ipa: 'ˌʌl.trə', minRest: 3 },
  { prefix: 'trans', ipa: 'trænz', minRest: 3 },
  { prefix: 'cross', ipa: 'krɔːs', minRest: 3 },
  { prefix: 'over', ipa: 'ˌoʊ.vər', minRest: 3 },
  { prefix: 'anti', ipa: 'ˌæn.ti', minRest: 3 },
  { prefix: 'semi', ipa: 'ˌsem.i', minRest: 3 },
  { prefix: 'auto', ipa: 'ˌɔː.toʊ', minRest: 3 },
  { prefix: 'self', ipa: 'ˌself', minRest: 3 },
  { prefix: 'post', ipa: 'poʊst', minRest: 3 },
  { prefix: 'fore', ipa: 'fɔːr', minRest: 3 },
  { prefix: 'mini', ipa: 'ˌmɪn.i', minRest: 3 },
  { prefix: 'tele', ipa: 'ˌtel.ə', minRest: 3 },
  { prefix: 'down', ipa: 'daʊn', minRest: 3 },
  { prefix: 'dis', ipa: 'dɪs', minRest: 3 },
  { prefix: 'pre', ipa: 'priː', minRest: 3 },
  { prefix: 'non', ipa: 'nɑːn', minRest: 3 },
  { prefix: 'mis', ipa: 'mɪs', minRest: 3 },
  { prefix: 'sub', ipa: 'sʌb', minRest: 3 },
  { prefix: 'out', ipa: 'aʊt', minRest: 3 },
  { prefix: 'mid', ipa: 'mɪd', minRest: 3 },
  { prefix: 'neo', ipa: 'ˌniː.oʊ', minRest: 3 },
  { prefix: 'tri', ipa: 'traɪ', minRest: 3 },
  { prefix: 'un', ipa: 'ʌn', minRest: 3 },
  { prefix: 're', ipa: 'riː', minRest: 3 },
  { prefix: 'co', ipa: 'koʊ', minRest: 3 },
  { prefix: 'de', ipa: 'diː', minRest: 4 },
  { prefix: 'im', ipa: 'ɪm', minRest: 4 },
  { prefix: 'in', ipa: 'ɪn', minRest: 4 },
  { prefix: 'il', ipa: 'ɪl', minRest: 4 },
  { prefix: 'ir', ipa: 'ɪr', minRest: 4 },
  { prefix: 'bi', ipa: 'baɪ', minRest: 4 },
  { prefix: 'up', ipa: 'ʌp', minRest: 3 },
];

export function stripIpaDelimiters(rawIpa: string): string {
  const firstVariant = rawIpa.split(/[,;]/)[0] || rawIpa;
  return firstVariant
    .trim()
    .replace(/^[/[\s]+|[/\]\s]+$/g, '')
    .trim();
}

export function formatIpa(inner: string): string {
  const clean = inner
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return clean ? `/${clean}/` : '';
}

function hasStress(inner: string): boolean {
  return inner.includes('ˈ') || inner.includes('ˌ');
}

function ensurePrimaryStress(inner: string): string {
  if (!inner) return inner;
  if (hasStress(inner)) return inner;
  return `ˈ${inner}`;
}

/**
 * Inspects the final phoneme of an IPA transcription (ignoring tie bars, length marks,
 * superscripts, and trailing punctuation) for voicing and sibilant assimilation.
 */
function getFinalPhoneme(inner: string): string {
  const cleaned = inner
    .replace(/[͜͡ːˑʰʲʷʼ.,ˈˌ\s]+$/g, '')
    .replace(/͡|͜/g, '');
  if (!cleaned) return '';
  if (cleaned.endsWith('tʃ')) return 'tʃ';
  if (cleaned.endsWith('dʒ')) return 'dʒ';
  if (cleaned.endsWith('ts')) return 's';
  if (cleaned.endsWith('dz')) return 'z';
  return cleaned[cleaned.length - 1];
}

const SIBILANT_FINALS = new Set(['s', 'z', 'ʃ', 'ʒ', 'tʃ', 'dʒ']);
const VOICELESS_NON_SIBILANT_S = new Set(['p', 't', 'k', 'f', 'θ']);
const ALVEOLAR_STOP_FINALS = new Set(['t', 'd', 'ɾ', 't̬']);
const VOICELESS_ED_FINALS = new Set(['p', 'k', 'f', 's', 'ʃ', 'tʃ', 'θ']);

export function inflectIpaForS(baseIpa: string): string {
  const inner = stripIpaDelimiters(baseIpa);
  if (!inner) return '';
  const final = getFinalPhoneme(inner);

  if (SIBILANT_FINALS.has(final)) {
    const stressed = ensurePrimaryStress(inner);
    return formatIpa(`${stressed}.ɪz`);
  }
  if (VOICELESS_NON_SIBILANT_S.has(final)) {
    return formatIpa(`${inner}s`);
  }
  return formatIpa(`${inner}z`);
}

export function inflectIpaForEd(baseIpa: string): string {
  const inner = stripIpaDelimiters(baseIpa);
  if (!inner) return '';
  const final = getFinalPhoneme(inner);

  if (ALVEOLAR_STOP_FINALS.has(final)) {
    const stressed = ensurePrimaryStress(inner);
    return formatIpa(`${stressed}.ɪd`);
  }
  if (VOICELESS_ED_FINALS.has(final)) {
    return formatIpa(`${inner}t`);
  }
  return formatIpa(`${inner}d`);
}

export function inflectIpaForIng(baseIpa: string): string {
  const inner = stripIpaDelimiters(baseIpa);
  if (!inner) return '';
  const stressed = ensurePrimaryStress(inner);
  return formatIpa(`${stressed}.ɪŋ`);
}

export function inflectIpaForEr(baseIpa: string): string {
  const inner = stripIpaDelimiters(baseIpa);
  if (!inner) return '';
  const stressed = ensurePrimaryStress(inner);
  if (stressed.endsWith('ər') || stressed.endsWith('ɚ')) {
    return formatIpa(stressed);
  }
  return formatIpa(`${stressed}.ər`);
}

export function inflectIpaForEst(baseIpa: string): string {
  const inner = stripIpaDelimiters(baseIpa);
  if (!inner) return '';
  const stressed = ensurePrimaryStress(inner);
  return formatIpa(`${stressed}.ɪst`);
}

export function applySuffixToIpa(baseIpa: string, suffix: SuffixKind, rawSuffix = ''): string {
  const inner = stripIpaDelimiters(baseIpa);
  if (!inner) return '';

  switch (suffix) {
    case 's':
      return inflectIpaForS(inner);
    case 'ed':
      return inflectIpaForEd(inner);
    case 'ing':
      return inflectIpaForIng(inner);
    case 'er':
      return inflectIpaForEr(inner);
    case 'est':
      return inflectIpaForEst(inner);
    case 'ly': {
      const stressed = ensurePrimaryStress(inner);
      if (rawSuffix === 'ally' && stressed.endsWith('ɪk')) {
        return formatIpa(`${stressed}.li`);
      }
      if (rawSuffix === 'y' && stressed.endsWith('əl')) {
        return formatIpa(`${stressed.slice(0, -2)}li`);
      }
      if (stressed.endsWith('əl') || stressed.endsWith('l')) {
        return formatIpa(`${stressed}.i`);
      }
      if (stressed.endsWith('i') && rawSuffix === 'ily') {
        return formatIpa(`${stressed.slice(0, -1)}ə.li`);
      }
      return formatIpa(`${stressed}.li`);
    }
    case 'ness':
      return formatIpa(`${ensurePrimaryStress(inner)}.nəs`);
    case 'ment':
      return formatIpa(`${ensurePrimaryStress(inner)}.mənt`);
    case 'ful':
      return formatIpa(`${ensurePrimaryStress(inner)}.fəl`);
    case 'less':
      return formatIpa(`${ensurePrimaryStress(inner)}.ləs`);
    case 'able':
      return formatIpa(`${ensurePrimaryStress(inner)}.ə.bəl`);
    case 'ish':
      return formatIpa(`${ensurePrimaryStress(inner)}.ɪʃ`);
    case 'ship':
      return formatIpa(`${ensurePrimaryStress(inner)}.ʃɪp`);
    case 'hood':
      return formatIpa(`${ensurePrimaryStress(inner)}.hʊd`);
    case 'ward':
      return formatIpa(`${ensurePrimaryStress(inner)}.wərd`);
    case 'wards':
      return formatIpa(`${ensurePrimaryStress(inner)}.wərdz`);
    case 'like':
      return formatIpa(`${ensurePrimaryStress(inner)}.laɪk`);
    case 'ize':
      return formatIpa(`${ensurePrimaryStress(inner)}.aɪz`);
    case 'ist':
      return formatIpa(`${ensurePrimaryStress(inner)}.ɪst`);
    case 'ism':
      return formatIpa(`${ensurePrimaryStress(inner)}.ɪz.əm`);
    case 'en':
      return formatIpa(`${ensurePrimaryStress(inner)}.ən`);
    case 'y':
      return formatIpa(`${ensurePrimaryStress(inner)}.i`);
    case 'al':
      return formatIpa(`${ensurePrimaryStress(inner)}.əl`);
    case 'ive':
      return formatIpa(`${ensurePrimaryStress(inner)}.ɪv`);
    case 'ous':
      return formatIpa(`${ensurePrimaryStress(inner)}.əs`);
    default:
      return formatIpa(inner);
  }
}

export function applyPrefixToIpa(baseIpa: string, prefixIpa: string): string {
  const inner = stripIpaDelimiters(baseIpa);
  if (!inner) return '';
  const cleanPrefix = stripIpaDelimiters(prefixIpa);
  if (!cleanPrefix) return formatIpa(inner);

  // If the root already carries primary stress at the start (e.g. ˈhelp.fəl), attach directly
  // so `un-` + `ˈhelp.fəl` -> `/ʌnˈhelp.fəl/`.
  if (inner.startsWith('ˈ')) {
    return formatIpa(`${cleanPrefix}${inner}`);
  }
  // If root already has primary stress internally (e.g. əˈɡriːd), join with a syllable dot
  // and give the prefix secondary stress if it doesn't already have one.
  if (inner.includes('ˈ')) {
    const prefixed = hasStress(cleanPrefix) ? cleanPrefix : `ˌ${cleanPrefix}`;
    return formatIpa(`${prefixed}.${inner}`);
  }
  // Monosyllabic root (e.g. wɜːrkt -> riːˈwɜːrkt)
  return formatIpa(`${cleanPrefix}ˈ${inner}`);
}

export function applyAffixStepsToIpa(baseIpa: string, steps: AffixStep[]): string {
  let current = baseIpa;
  for (const step of steps) {
    if (!current) return '';
    if (step.kind === 'suffix') {
      current = applySuffixToIpa(current, step.suffix, step.rawSuffix);
    } else {
      current = applyPrefixToIpa(current, step.ipa);
    }
  }
  return current;
}

interface SuffixPeelCandidate {
  stem: string;
  suffix: SuffixKind;
  rawSuffix: string;
}

function isConsonantLetter(ch: string): boolean {
  return /^[bcdfghjklmnpqrstvwxyz]$/.test(ch);
}

function isDoubledConsonant(stem: string): boolean {
  if (stem.length < 3) return false;
  const last = stem[stem.length - 1];
  const prev = stem[stem.length - 2];
  return last === prev && isConsonantLetter(last) && !/[lsfz]/.test(last)
    ? true
    : last === prev && isConsonantLetter(last);
}

function prefersSilentE(stem: string): boolean {
  // Single vowel followed by a single consonant (excluding w, x, y, h) strongly indicates
  // a dropped silent -e (e.g. using -> use, noted -> note, caring -> care, hated -> hate,
  // hoping -> hope, taped -> tape), whereas CVC verbs double the consonant (stopping, hopped).
  return /(?:^|[^aeiou])[aeiou][bcdfgjklmnpqrstvz]$/.test(stem);
}

/**
 * Generates ordered (stem, suffix) peels for a single lowercase English word.
 */
export function peelSuffixes(word: string): SuffixPeelCandidate[] {
  const out: SuffixPeelCandidate[] = [];
  if (word.length < 3 || word.includes(' ') || word.includes('-')) return out;

  const pushUnique = (stem: string, suffix: SuffixKind, rawSuffix: string) => {
    if (stem.length < 2) return;
    if (!out.some((c) => c.stem === stem && c.suffix === suffix)) {
      out.push({ stem, suffix, rawSuffix });
    }
  };

  // Possessive 's
  if (word.endsWith("'s") && word.length > 3) {
    pushUnique(word.slice(0, -2), 's', "'s");
  }

  // -ies -> -y (replies -> reply, cities -> city)
  if (word.endsWith('ies') && word.length >= 4) {
    pushUnique(`${word.slice(0, -3)}y`, 's', 'ies');
    pushUnique(word.slice(0, -1), 's', 's'); // ties -> tie, lies -> lie
  }

  // -ied -> -y (studied -> study, tried -> try)
  if (word.endsWith('ied') && word.length >= 4) {
    pushUnique(`${word.slice(0, -3)}y`, 'ed', 'ied');
    pushUnique(word.slice(0, -1), 'ed', 'd'); // tied -> tie, died -> die
  }

  // -es (watches, boxes, closes, focuses, reflexes, clauses, uses, goes)
  if (word.endsWith('es') && word.length >= 4) {
    const stemMinus2 = word.slice(0, -2);
    const stemMinus1 = word.slice(0, -1); // keeps trailing 'e' (closes -> close, clauses -> clause, uses -> use)
    if (/(?:ch|sh|x|z|ss)$/.test(stemMinus2)) {
      pushUnique(stemMinus2, 's', 'es');
      pushUnique(stemMinus1, 's', 's');
    } else {
      pushUnique(stemMinus1, 's', 's');
      pushUnique(stemMinus2, 's', 'es');
    }
  }

  // -s (years, lips, tips, names, days, pivots, shifts, points)
  if (
    word.endsWith('s') &&
    !word.endsWith('ss') &&
    !word.endsWith('us') &&
    !word.endsWith('is') &&
    word.length >= 3
  ) {
    pushUnique(word.slice(0, -1), 's', 's');
  }

  // -ing (using, going, doing, making, stopping, introducing, freezing, discussing, listening)
  if (word.endsWith('ing') && word.length >= 5) {
    const stem = word.slice(0, -3);
    if (isDoubledConsonant(stem)) {
      pushUnique(stem.slice(0, -1), 'ing', 'ing');
      pushUnique(stem, 'ing', 'ing');
    } else if (prefersSilentE(stem)) {
      pushUnique(`${stem}e`, 'ing', 'ing');
      pushUnique(stem, 'ing', 'ing');
    } else {
      pushUnique(stem, 'ing', 'ing');
      pushUnique(`${stem}e`, 'ing', 'ing');
    }
    if (stem.endsWith('ck')) {
      pushUnique(stem.slice(0, -1), 'ing', 'ing'); // panicking -> panic
    }
  }

  // -ed (used, closed, worked, needed, extended, dropped, focused, agreed, noted, cared)
  if (word.endsWith('ed') && word.length >= 4) {
    const stem = word.slice(0, -2);
    if (isDoubledConsonant(stem)) {
      pushUnique(stem.slice(0, -1), 'ed', 'ed');
      pushUnique(stem, 'ed', 'ed');
    } else if (prefersSilentE(stem)) {
      pushUnique(`${stem}e`, 'ed', 'ed');
      pushUnique(stem, 'ed', 'ed');
    } else {
      pushUnique(stem, 'ed', 'ed');
      pushUnique(`${stem}e`, 'ed', 'ed');
    }
    if (stem.endsWith('ck')) {
      pushUnique(stem.slice(0, -1), 'ed', 'ed');
    }
  }

  // -ier / -iest (easier -> easy, happiest -> happy)
  if (word.endsWith('ier') && word.length >= 5) {
    pushUnique(`${word.slice(0, -3)}y`, 'er', 'ier');
  }
  if (word.endsWith('iest') && word.length >= 6) {
    pushUnique(`${word.slice(0, -4)}y`, 'est', 'iest');
  }

  // -er (faster, speaker, worker, listener, softener, closer, user, writer)
  if (word.endsWith('er') && word.length >= 4) {
    const stem = word.slice(0, -2);
    if (isDoubledConsonant(stem)) {
      pushUnique(stem.slice(0, -1), 'er', 'er');
      pushUnique(stem, 'er', 'er');
    } else if (prefersSilentE(stem)) {
      pushUnique(`${stem}e`, 'er', 'er');
      pushUnique(stem, 'er', 'er');
    } else {
      pushUnique(stem, 'er', 'er');
      pushUnique(`${stem}e`, 'er', 'er');
    }
  }

  // -est (fastest, closest, biggest, cleanest, latest)
  if (word.endsWith('est') && word.length >= 5) {
    const stem = word.slice(0, -3);
    if (isDoubledConsonant(stem)) {
      pushUnique(stem.slice(0, -1), 'est', 'est');
      pushUnique(stem, 'est', 'est');
    } else if (prefersSilentE(stem)) {
      pushUnique(`${stem}e`, 'est', 'est');
      pushUnique(stem, 'est', 'est');
    } else {
      pushUnique(stem, 'est', 'est');
      pushUnique(`${stem}e`, 'est', 'est');
    }
  }

  // -ally / -ily / -ly (naturally, easily, smoothly, clearly, simply, basically)
  if (word.endsWith('ally') && word.length > 6) {
    pushUnique(word.slice(0, -4), 'ly', 'ally'); // basically -> basic
    pushUnique(word.slice(0, -2), 'ly', 'ly'); // naturally -> natural
  }
  if (word.endsWith('ily') && word.length > 5) {
    pushUnique(`${word.slice(0, -3)}y`, 'ly', 'ily'); // easily -> easy
  }
  if (word.endsWith('ly') && word.length > 4) {
    const stem = word.slice(0, -2);
    pushUnique(stem, 'ly', 'ly');
    if (stem.endsWith('b') || stem.endsWith('p') || stem.endsWith('t') || stem.endsWith('g')) {
      pushUnique(`${stem}le`, 'ly', 'y'); // simply -> simple, gently -> gentle
    }
    pushUnique(`${stem}e`, 'ly', 'ly');
  }

  // Derivational suffixes
  if (word.endsWith('ness') && word.length > 6) {
    const stem = word.slice(0, -4);
    pushUnique(stem, 'ness', 'ness');
    if (stem.endsWith('i')) pushUnique(`${stem.slice(0, -1)}y`, 'ness', 'iness');
  }
  if (word.endsWith('ment') && word.length > 6) {
    const stem = word.slice(0, -4);
    pushUnique(stem, 'ment', 'ment');
    pushUnique(`${stem}e`, 'ment', 'ment');
  }
  if (word.endsWith('ful') && word.length > 5) {
    const stem = word.slice(0, -3);
    pushUnique(stem, 'ful', 'ful');
    if (stem.endsWith('i')) pushUnique(`${stem.slice(0, -1)}y`, 'ful', 'iful');
  }
  if (word.endsWith('less') && word.length > 6) {
    const stem = word.slice(0, -4);
    pushUnique(stem, 'less', 'less');
    if (stem.endsWith('i')) pushUnique(`${stem.slice(0, -1)}y`, 'less', 'iless');
  }
  if ((word.endsWith('able') || word.endsWith('ible')) && word.length > 6) {
    const stem = word.slice(0, -4);
    pushUnique(stem, 'able', word.slice(-4));
    pushUnique(`${stem}e`, 'able', word.slice(-4));
    if (stem.endsWith('i')) pushUnique(`${stem.slice(0, -1)}y`, 'able', 'iable');
    if (isDoubledConsonant(stem)) pushUnique(stem.slice(0, -1), 'able', word.slice(-4));
  }
  if (word.endsWith('ship') && word.length > 6) {
    pushUnique(word.slice(0, -4), 'ship', 'ship');
  }
  if (word.endsWith('hood') && word.length > 6) {
    pushUnique(word.slice(0, -4), 'hood', 'hood');
  }
  if (word.endsWith('wards') && word.length > 7) {
    pushUnique(word.slice(0, -5), 'wards', 'wards');
  }
  if (word.endsWith('ward') && word.length > 6) {
    pushUnique(word.slice(0, -4), 'ward', 'ward');
  }
  if (word.endsWith('like') && word.length > 6) {
    pushUnique(word.slice(0, -4), 'like', 'like');
  }
  if ((word.endsWith('ize') || word.endsWith('ise')) && word.length > 5) {
    const stem = word.slice(0, -3);
    pushUnique(stem, 'ize', word.slice(-3));
    pushUnique(`${stem}e`, 'ize', word.slice(-3));
  }
  if (word.endsWith('ism') && word.length > 5) {
    const stem = word.slice(0, -3);
    pushUnique(stem, 'ism', 'ism');
    pushUnique(`${stem}e`, 'ism', 'ism');
  }
  if (word.endsWith('ist') && word.length > 5) {
    const stem = word.slice(0, -3);
    pushUnique(stem, 'ist', 'ist');
    pushUnique(`${stem}e`, 'ist', 'ist');
  }
  if (word.endsWith('ish') && word.length > 5) {
    const stem = word.slice(0, -3);
    pushUnique(stem, 'ish', 'ish');
    pushUnique(`${stem}e`, 'ish', 'ish');
  }
  if (word.endsWith('en') && word.length > 5) {
    const stem = word.slice(0, -2);
    pushUnique(stem, 'en', 'en');
    pushUnique(`${stem}e`, 'en', 'en');
    if (isDoubledConsonant(stem)) pushUnique(stem.slice(0, -1), 'en', 'en');
  }
  if (word.endsWith('al') && word.length > 5) {
    const stem = word.slice(0, -2);
    pushUnique(stem, 'al', 'al');
    pushUnique(`${stem}e`, 'al', 'al');
  }
  if (word.endsWith('ive') && word.length > 5) {
    const stem = word.slice(0, -3);
    pushUnique(stem, 'ive', 'ive');
    pushUnique(`${stem}e`, 'ive', 'ive');
  }
  if (word.endsWith('ous') && word.length > 5) {
    const stem = word.slice(0, -3);
    pushUnique(stem, 'ous', 'ous');
    pushUnique(`${stem}e`, 'ous', 'ous');
  }
  if (word.endsWith('y') && word.length > 4 && !word.endsWith('ly') && !word.endsWith('ey')) {
    const stem = word.slice(0, -1);
    pushUnique(stem, 'y', 'y');
    pushUnique(`${stem}e`, 'y', 'y');
    if (isDoubledConsonant(stem)) pushUnique(stem.slice(0, -1), 'y', 'y');
  }

  return out;
}

export function peelPrefixes(word: string): Array<{ rest: string; prefix: string; ipa: string }> {
  const out: Array<{ rest: string; prefix: string; ipa: string }> = [];
  if (word.length < 5 || word.includes(' ') || word.includes('-')) return out;
  for (const rule of PREFIX_RULES) {
    if (word.startsWith(rule.prefix) && word.length - rule.prefix.length >= rule.minRest) {
      out.push({
        rest: word.slice(rule.prefix.length),
        prefix: rule.prefix,
        ipa: rule.ipa,
      });
    }
  }
  return out;
}

/**
 * Generates ordered morphological decomposition plans (root + ordered affix steps to
 * re-apply) for use by backend APIs (dictionaryapi.dev / Wiktionary) when the exact
 * inflected or affixed word lacks a direct IPA entry.
 */
export function getMorphologicalPlans(rawWord: string, maxPlans = 12): MorphologicalPlan[] {
  const word = rawWord.trim().toLowerCase();
  if (!word || word.includes(' ') || word.includes('-')) return [];

  const plans: MorphologicalPlan[] = [];
  const seenRoots = new Set<string>([word]);

  const addPlan = (root: string, steps: AffixStep[]) => {
    if (plans.length >= maxPlans) return;
    if (seenRoots.has(root) || root.length < 2) return;
    seenRoots.add(root);
    plans.push({ root, steps });
  };

  // Level 1: single suffix peel
  const l1Suffixes = peelSuffixes(word);
  for (const c of l1Suffixes) {
    addPlan(c.stem, [{ kind: 'suffix', suffix: c.suffix, rawSuffix: c.rawSuffix }]);
  }

  // Level 1: single prefix peel
  const l1Prefixes = peelPrefixes(word);
  for (const p of l1Prefixes) {
    addPlan(p.rest, [{ kind: 'prefix', prefix: p.prefix, ipa: p.ipa }]);
  }

  // Level 2: prefix + suffix (e.g. reworked -> re + work + ed; unhelpful -> un + help + ful)
  for (const p of l1Prefixes) {
    for (const c of peelSuffixes(p.rest)) {
      addPlan(c.stem, [
        { kind: 'suffix', suffix: c.suffix, rawSuffix: c.rawSuffix },
        { kind: 'prefix', prefix: p.prefix, ipa: p.ipa },
      ]);
    }
  }

  // Level 2: double suffix (e.g. softeners -> soften + er + s; carelessly -> care + less + ly)
  for (const c1 of l1Suffixes.slice(0, 6)) {
    for (const c2 of peelSuffixes(c1.stem).slice(0, 4)) {
      addPlan(c2.stem, [
        { kind: 'suffix', suffix: c2.suffix, rawSuffix: c2.rawSuffix },
        { kind: 'suffix', suffix: c1.suffix, rawSuffix: c1.rawSuffix },
      ]);
    }
  }

  // Level 3: prefix + double suffix (e.g. unhelpfully -> un + help + ful + ly)
  for (const p of l1Prefixes.slice(0, 3)) {
    for (const c1 of peelSuffixes(p.rest).slice(0, 4)) {
      for (const c2 of peelSuffixes(c1.stem).slice(0, 3)) {
        addPlan(c2.stem, [
          { kind: 'suffix', suffix: c2.suffix, rawSuffix: c2.rawSuffix },
          { kind: 'suffix', suffix: c1.suffix, rawSuffix: c1.rawSuffix },
          { kind: 'prefix', prefix: p.prefix, ipa: p.ipa },
        ]);
      }
    }
  }

  return plans;
}

/**
 * Resolves IPA for any English word (exact, irregular, inflected, prefixed, suffixed,
 * multi-affixed, or hyphenated compound) given a synchronous base lookup function.
 */
export function resolveMorphologicalIpa<T>(
  rawWord: string,
  lookupBase: (candidate: string) => { ipa: string; meta?: T } | null,
  depth = 0
): MorphologicalIpaResult<T> | null {
  const word = rawWord.trim().toLowerCase();
  if (!word) return null;

  // 1. Exact curated irregular/homograph override (e.g. closed -> /kloʊzd/, smoothly -> /ˈsmuːð.li/)
  const irregularIpa = IRREGULAR_AFFIX_IPA[word];
  if (irregularIpa) {
    const exactBase = lookupBase(word);
    return {
      ipa: irregularIpa,
      root: word,
      steps: [],
      baseMeta: exactBase?.meta,
      exact: true,
    };
  }

  // 2. Direct exact base hit
  const direct = lookupBase(word);
  if (direct && direct.ipa) {
    return {
      ipa: direct.ipa,
      root: word,
      steps: [],
      baseMeta: direct.meta,
      exact: true,
    };
  }

  // 3. Hyphenated compound (e.g. name-introduction, role-play, twenty-five, follow-ups)
  if (word.includes('-') && depth === 0) {
    const parts = word.split('-').filter(Boolean);
    if (parts.length >= 2 && parts.length <= 4) {
      const partIpas: string[] = [];
      for (const part of parts) {
        const res = resolveMorphologicalIpa(part, lookupBase, 1);
        if (!res || !res.ipa) return null;
        partIpas.push(stripIpaDelimiters(res.ipa));
      }
      return {
        ipa: formatIpa(partIpas.join(' ')),
        root: word,
        steps: [],
        exact: false,
      };
    }
  }

  if (depth >= 3 || word.includes(' ') || word.length < 3) return null;

  // 4. Suffix peel (recursive so stacked suffixes like softeners / carelessly work cleanly)
  for (const cand of peelSuffixes(word)) {
    const stemRes = resolveMorphologicalIpa(cand.stem, lookupBase, depth + 1);
    if (stemRes && stemRes.ipa) {
      const step: AffixStep = {
        kind: 'suffix',
        suffix: cand.suffix,
        rawSuffix: cand.rawSuffix,
      };
      const inflected = applySuffixToIpa(stemRes.ipa, cand.suffix, cand.rawSuffix);
      if (inflected) {
        return {
          ipa: inflected,
          root: stemRes.root,
          steps: [...stemRes.steps, step],
          baseMeta: stemRes.baseMeta,
          exact: false,
        };
      }
    }
  }

  // 5. Prefix peel (recursive so prefix + suffix like reworked / unhelpful / disagreed work)
  for (const pref of peelPrefixes(word)) {
    const restRes = resolveMorphologicalIpa(pref.rest, lookupBase, depth + 1);
    if (restRes && restRes.ipa) {
      const step: AffixStep = {
        kind: 'prefix',
        prefix: pref.prefix,
        ipa: pref.ipa,
      };
      const prefixed = applyPrefixToIpa(restRes.ipa, pref.ipa);
      if (prefixed) {
        return {
          ipa: prefixed,
          root: restRes.root,
          steps: [...restRes.steps, step],
          baseMeta: restRes.baseMeta,
          exact: false,
        };
      }
    }
  }

  return null;
}
