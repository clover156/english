import { LessonDay } from '../types/curriculum';
import { LessonDifficultyProfile } from './levelProfile';
import { deterministicShuffle, getLessonScene, SceneAsset } from './practiceBuilders';

function seedHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickSeeded<T>(arr: T[], seed: string): T {
  return arr[seedHash(seed) % arr.length];
}

function cleanPhrase(raw: string): string {
  return raw
    .split('/')[0]
    .replace(/\[[^\]]+\]|\([^)]+\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ============================================================
// 1. FIND THE ODD ONE OUT (Listening · A0–A2)
// ============================================================
export interface OddOneOutChoice {
  id: string;
  letter: string;
  audioText: string;
  displayHintVi: string;
  isOdd: boolean;
}

export interface OddOneOutItem {
  id: string;
  index: number;
  promptEn: string;
  promptVi: string;
  explanationEn: string;
  explanationVi: string;
  choices: OddOneOutChoice[];
}

interface OddCategory {
  key: string;
  labelEn: string;
  labelVi: string;
  items: Array<{ en: string; vi: string }>;
}

const ODD_OUT_CATEGORIES: OddCategory[] = [
  {
    key: 'food_drink',
    labelEn: 'Food & Drinks',
    labelVi: 'Đồ ăn & thức uống',
    items: [
      { en: 'iced coffee', vi: 'cà phê đá' },
      { en: 'orange juice', vi: 'nước cam' },
      { en: 'chicken soup', vi: 'súp gà' },
      { en: 'grilled sandwich', vi: 'bánh mì nướng' },
    ],
  },
  {
    key: 'transport',
    labelEn: 'Travel & Getting Around',
    labelVi: 'Đi lại & phương tiện',
    items: [
      { en: 'boarding pass', vi: 'thẻ lên máy bay' },
      { en: 'train station', vi: 'ga tàu hỏa' },
      { en: 'bus ticket', vi: 'vé xe buýt' },
      { en: 'window seat', vi: 'ghế cạnh cửa sổ' },
    ],
  },
  {
    key: 'work_office',
    labelEn: 'Office & Meetings',
    labelVi: 'Công việc & cuộc họp',
    items: [
      { en: 'project deadline', vi: 'hạn chót dự án' },
      { en: 'meeting agenda', vi: 'chương trình họp' },
      { en: 'weekly report', vi: 'báo cáo tuần' },
      { en: 'team feedback', vi: 'phản hồi nhóm' },
    ],
  },
  {
    key: 'health_body',
    labelEn: 'Health & Rest',
    labelVi: 'Sức khỏe & nghỉ ngơi',
    items: [
      { en: 'take some medicine', vi: 'uống thuốc' },
      { en: 'get enough sleep', vi: 'ngủ đủ giấc' },
      { en: 'see a doctor', vi: 'đi khám bác sĩ' },
      { en: 'drink warm water', vi: 'uống nước ấm' },
    ],
  },
  {
    key: 'shopping_money',
    labelEn: 'Shopping & Prices',
    labelVi: 'Mua sắm & giá cả',
    items: [
      { en: 'pay by card', vi: 'trả bằng thẻ' },
      { en: 'ask for a receipt', vi: 'xin hóa đơn' },
      { en: 'check the discount', vi: 'xem giảm giá' },
      { en: 'try a medium size', vi: 'thử cỡ vừa' },
    ],
  },
  {
    key: 'weather_outdoors',
    labelEn: 'Weather & Outdoors',
    labelVi: 'Thời tiết & ngoài trời',
    items: [
      { en: 'heavy rain', vi: 'mưa to' },
      { en: 'sunny afternoon', vi: 'chiều nắng đẹp' },
      { en: 'cool breeze', vi: 'gió mát' },
      { en: 'cloudy morning', vi: 'sáng nhiều mây' },
    ],
  },
];

const SOUND_ODD_SETS: Array<{
  groupEn: string;
  groupVi: string;
  same: Array<{ en: string; vi: string }>;
  odd: { en: string; vi: string };
  whyEn: string;
  whyVi: string;
}> = [
  {
    groupEn: 'long /iː/ vowel sound',
    groupVi: 'nguyên âm dài /iː/',
    same: [
      { en: 'seat', vi: 'chỗ ngồi /siːt/' },
      { en: 'leave', vi: 'rời đi /liːv/' },
      { en: 'cheap', vi: 'rẻ /tʃiːp/' },
    ],
    odd: { en: 'sit', vi: 'ngồi /sɪt/ (âm ngắn /ɪ/)' },
    whyEn: 'Seat, leave, and cheap all have the long /iː/ sound, while "sit" uses the short /ɪ/.',
    whyVi: 'Seat, leave và cheap đều có âm /iː/ kéo dài, còn "sit" là âm ngắn /ɪ/.',
  },
  {
    groupEn: 'polite requests',
    groupVi: 'câu nhờ vả lịch sự',
    same: [
      { en: 'Could you help me for a second?', vi: 'Bạn giúp mình một chút được không?' },
      { en: 'Would you mind repeating that?', vi: 'Bạn nhắc lại giúp mình nhé?' },
      { en: 'Can I get a glass of water, please?', vi: 'Cho mình xin một ly nước nhé?' },
    ],
    odd: { en: 'The train leaves at half past eight.', vi: 'Chuyến tàu rời bến lúc 8:30.' },
    whyEn: 'Three clips are polite requests; the odd one simply states a schedule fact.',
    whyVi: '3 câu là lời nhờ vả lịch sự, chỉ có 1 câu đang thông báo giờ tàu chạy.',
  },
  {
    groupEn: 'agreeing warmly',
    groupVi: 'câu đồng tình',
    same: [
      { en: 'That sounds like a great plan.', vi: 'Nghe kế hoạch hay lắm.' },
      { en: 'I totally agree with you.', vi: 'Mình hoàn toàn đồng ý.' },
      { en: 'Sure, let’s go with that.', vi: 'Chắc chắn rồi, chốt phương án đó nhé.' },
    ],
    odd: { en: 'I am afraid I cannot make it.', vi: 'Mình e là không tham gia được.' },
    whyEn: 'Three speakers agree enthusiastically, while the odd speaker politely declines.',
    whyVi: '3 người nói đều đồng ý, chỉ có 1 người đang từ chối lịch sự.',
  },
  {
    groupEn: 'past-tense -ed ending',
    groupVi: 'động từ kể chuyện quá khứ',
    same: [
      { en: 'We visited the museum yesterday.', vi: 'Hôm qua tụi mình ghé bảo tàng.' },
      { en: 'She finished the project last night.', vi: 'Tối qua cô ấy xong dự án.' },
      { en: 'I walked home in the rain.', vi: 'Mình đã đi bộ về dưới mưa.' },
    ],
    odd: { en: 'They are going to fly tomorrow.', vi: 'Ngày mai họ sẽ bay.' },
    whyEn: 'Three sentences describe completed past events; the odd one talks about a future plan.',
    whyVi: '3 câu kể chuyện đã xảy ra trong quá khứ, còn câu lạc nhịp nói về kế hoạch tương lai.',
  },
  {
    groupEn: 'voiceless /ʃ/ ("sh") sound',
    groupVi: 'âm đầu /ʃ/ ("sh")',
    same: [
      { en: 'shop', vi: 'cửa hàng /ʃɒp/' },
      { en: 'share', vi: 'chia sẻ /ʃer/' },
      { en: 'short', vi: 'ngắn /ʃɔːrt/' },
    ],
    odd: { en: 'same', vi: 'giống nhau /seɪm/ (âm /s/)' },
    whyEn: 'Shop, share, and short begin with /ʃ/ ("sh"), whereas "same" starts with crisp /s/.',
    whyVi: 'Shop, share và short bắt đầu bằng âm /ʃ/ (chu môi nhẹ), còn "same" bắt đầu bằng âm /s/.',
  },
];

export function buildOddOneOut(lesson: LessonDay): OddOneOutItem[] {
  const scene = getLessonScene(lesson);
  const items: OddOneOutItem[] = [];

  // Item 1: 3 vocabulary phrases from TODAY'S lesson vs 1 out-of-topic phrase
  const lessonVocab = lesson.vocab
    .map((v) => ({ en: cleanPhrase(v.word), vi: v.meaningVi.split(/[;(]/)[0].trim() }))
    .filter((v) => v.en.length >= 2)
    .slice(0, 3);

  const contrastingCat = ODD_OUT_CATEGORIES.find((c) => {
    const k = scene.key;
    if ((k === 'food' || k === 'cafe') && c.key === 'food_drink') return false;
    if ((k === 'airport' || k === 'directions') && c.key === 'transport') return false;
    if ((k === 'office' || k === 'meeting' || k === 'interview') && c.key === 'work_office') return false;
    if (k === 'health' && c.key === 'health_body') return false;
    if ((k === 'shopping' || k === 'finance') && c.key === 'shopping_money') return false;
    if (k === 'weather' && c.key === 'weather_outdoors') return false;
    return true;
  }) || ODD_OUT_CATEGORIES[0];

  const outsider = pickSeeded(contrastingCat.items, `${lesson.id}-odd-1`);

  if (lessonVocab.length >= 3) {
    const rawChoices = deterministicShuffle(
      [
        ...lessonVocab.map((v, i) => ({
          id: `odd1-s-${i}`,
          audioText: v.en,
          displayHintVi: v.vi,
          isOdd: false,
        })),
        {
          id: 'odd1-out',
          audioText: outsider.en,
          displayHintVi: outsider.vi,
          isOdd: true,
        },
      ],
      `${lesson.id}-odd-set1`
    ).map((c, idx) => ({ ...c, letter: String.fromCharCode(65 + idx) }));

    items.push({
      id: `${lesson.id}-odd-1`,
      index: 1,
      promptEn: 'Listen to 4 phrases. Which ONE does NOT belong to today’s topic?',
      promptVi: 'Nghe 4 cụm từ. Cụm nào KHÔNG thuộc chủ điểm bài học hôm nay?',
      explanationEn: `Three phrases come directly from "${lesson.title.en}". "${outsider.en}" belongs to ${contrastingCat.labelEn}.`,
      explanationVi: `3 cụm thuộc trực tiếp chủ đề "${lesson.title.vi}". Riêng "${outsider.en}" thuộc nhóm ${contrastingCat.labelVi}.`,
      choices: rawChoices,
    });
  }

  // Items 2 & 3: Sound / Function odd-one-out rotating cleanly by week & day
  const shuffledSets = deterministicShuffle(SOUND_ODD_SETS, `${lesson.id}-odd-fn`);
  shuffledSets.slice(0, 2).forEach((s, idx) => {
    const rawChoices = deterministicShuffle(
      [
        ...s.same.map((x, i) => ({
          id: `odd${idx + 2}-s-${i}`,
          audioText: x.en,
          displayHintVi: x.vi,
          isOdd: false,
        })),
        {
          id: `odd${idx + 2}-out`,
          audioText: s.odd.en,
          displayHintVi: s.odd.vi,
          isOdd: true,
        },
      ],
      `${lesson.id}-odd-set-${idx + 2}`
    ).map((c, i) => ({ ...c, letter: String.fromCharCode(65 + i) }));

    items.push({
      id: `${lesson.id}-odd-${idx + 2}`,
      index: items.length + 1,
      promptEn: 'Listen to A, B, C, and D. Which ONE sounds or functions differently?',
      promptVi: 'Nghe cả 4 câu A, B, C, D rồi chọn 1 đáp án khác nhóm âm hoặc khác mục đích giao tiếp.',
      explanationEn: s.whyEn,
      explanationVi: s.whyVi,
      choices: rawChoices,
    });
  });

  return items;
}

// ============================================================
// 2. L7: SOUND DISCRIMINATION & CONNECTED SPEECH (A0–B1)
// ============================================================
export interface SoundDrillItem {
  id: string;
  index: number;
  mode: 'minimal_pair' | 'connected_speech';
  focusTagEn: string;
  focusTagVi: string;
  audioText: string;
  questionEn: string;
  questionVi: string;
  options: Array<{
    id: string;
    labelEn: string;
    ipa?: string;
    meaningVi: string;
    isCorrect: boolean;
  }>;
  tipEn: string;
  tipVi: string;
}

const MINIMAL_PAIR_BANK = [
  {
    focusEn: 'Short /ɪ/ vs Long /iː/',
    focusVi: 'Âm ngắn /ɪ/ vs Âm dài /iː/',
    wordA: { w: 'ship', ipa: '/ʃɪp/', vi: 'con tàu' },
    wordB: { w: 'sheep', ipa: '/ʃiːp/', vi: 'con cừu' },
    sentA: 'We saw a big ship near the harbor.',
    sentB: 'We saw a white sheep on the hill.',
    tipEn: 'Stretch /iː/ slightly with a smile (sheep); keep /ɪ/ short and relaxed (ship).',
    tipVi: 'Âm /iː/ căng miệng kéo nhẹ (sheep); âm /ɪ/ thả lỏng, dứt nhanh (ship).',
  },
  {
    focusEn: 'Short /ɪ/ vs Long /iː/',
    focusVi: 'Âm ngắn /ɪ/ vs Âm dài /iː/',
    wordA: { w: 'live', ipa: '/lɪv/', vi: 'sống ở' },
    wordB: { w: 'leave', ipa: '/liːv/', vi: 'rời đi' },
    sentA: 'I live ten minutes from the office.',
    sentB: 'I leave ten minutes before the meeting.',
    tipEn: '"Leave" holds the vowel noticeably longer than "live".',
    tipVi: '"Leave" kéo dài nguyên âm rõ hơn hẳn "live".',
  },
  {
    focusEn: 'Open /æ/ vs Mid /e/',
    focusVi: 'Âm mở rộng /æ/ vs /e/',
    wordA: { w: 'bad', ipa: '/bæd/', vi: 'tệ / xấu' },
    wordB: { w: 'bed', ipa: '/bed/', vi: 'cái giường' },
    sentA: 'That was a really bad day at work.',
    sentB: 'That is a really soft bed in the hotel.',
    tipEn: 'Drop your jaw wider for /æ/ in "bad"; keep lips narrower for /e/ in "bed".',
    tipVi: 'Hạ hàm mở rộng cho âm /æ/ (bad); âm /e/ (bed) mở miệng gọn hơn.',
  },
  {
    focusEn: 'Crisp /s/ vs Soft /ʃ/',
    focusVi: 'Âm /s/ vs /ʃ/ ("sh")',
    wordA: { w: 'seat', ipa: '/siːt/', vi: 'chỗ ngồi' },
    wordB: { w: 'sheet', ipa: '/ʃiːt/', vi: 'tờ giấy / ga giường' },
    sentA: 'Please take a seat near the window.',
    sentB: 'Please hand me a sheet of clean paper.',
    tipEn: 'For /ʃ/, round your lips forward gently like saying "shh".',
    tipVi: 'Khi nói /ʃ/ (sheet), hơi chu môi về trước như tiếng "suỵt".',
  },
  {
    focusEn: 'Dental /θ/ vs /t/',
    focusVi: 'Âm "th" /θ/ vs /t/',
    wordA: { w: 'three', ipa: '/θriː/', vi: 'số ba' },
    wordB: { w: 'tree', ipa: '/triː/', vi: 'cái cây' },
    sentA: 'We ordered three cups of coffee.',
    sentB: 'We sat under a large tree in the park.',
    tipEn: 'Place the tip of your tongue gently between your teeth for /θ/ in "three".',
    tipVi: 'Đặt nhẹ đầu lưỡi giữa hai hàm răng rồi đẩy hơi cho âm /θ/ (three).',
  },
  {
    focusEn: 'Final /t/ vs /d/',
    focusVi: 'Âm cuối /t/ vs /d/',
    wordA: { w: 'wrote', ipa: '/roʊt/', vi: 'đã viết' },
    wordB: { w: 'road', ipa: '/roʊd/', vi: 'con đường' },
    sentA: 'She wrote a quick note before lunch.',
    sentB: 'She crossed the quiet road near home.',
    tipEn: 'Vowels before voiced /d/ ("road") sound slightly longer than before /t/ ("wrote").',
    tipVi: 'Nguyên âm trước âm hữu thanh /d/ (road) nghe dài và êm hơn trước /t/ (wrote).',
  },
  {
    focusEn: 'Numbers: -teen vs -ty',
    focusVi: 'Phân biệt đuôi -teen và -ty',
    wordA: { w: 'fifteen', ipa: '/ˌfɪfˈtiːn/', vi: '15 (nhấn cuối)' },
    wordB: { w: 'fifty', ipa: '/ˈfɪf.ti/', vi: '50 (nhấn đầu)' },
    sentA: 'The ticket costs fifteen dollars total.',
    sentB: 'The ticket costs fifty dollars total.',
    tipEn: '"Fifteen" stresses the second syllable (-TEEN); "fifty" stresses the first (FIF-ty).',
    tipVi: '"Fifteen" nhấn âm sau (-TEEN), còn "fifty" nhấn mạnh âm đầu (FIF-ty).',
  },
  {
    focusEn: 'Aspirated /p/ vs Voiced /b/',
    focusVi: 'Âm bật hơi /p/ vs /b/',
    wordA: { w: 'pack', ipa: '/pæk/', vi: 'đóng gói' },
    wordB: { w: 'back', ipa: '/bæk/', vi: 'quay lại / phía sau' },
    sentA: 'Let’s pack everything tonight.',
    sentB: 'Let’s head back before sunset.',
    tipEn: '/p/ releases a clear puff of air; /b/ vibrates your throat with no puff.',
    tipVi: 'Âm /p/ bật luồng hơi rõ ra ngoài, còn /b/ rung cổ họng nhẹ.',
  },
];

const CONNECTED_SPEECH_BANK = [
  {
    focusEn: 'Reduction: "going to" → gonna',
    focusVi: 'Giảm âm: "going to" → gonna',
    audioText: 'We are going to review the client timeline right after lunch.',
    targetLabel: 'going to (sounds like "gonna")',
    targetVi: 'sắp / dự định làm gì',
    distractorLabel: 'got to (sounds like "gotta")',
    distractorVi: 'phải làm gì ngay',
    tipEn: 'In fast speech, "going to + verb" links smoothly into "gonna".',
    tipVi: 'Trong giao tiếp tự nhiên, "going to + V" thường lướt nhanh thành "gonna".',
  },
  {
    focusEn: 'Reduction: "want to" → wanna',
    focusVi: 'Giảm âm: "want to" → wanna',
    audioText: 'Do you want to double-check the numbers before we send the email?',
    targetLabel: 'want to (sounds like "wanna")',
    targetVi: 'muốn làm gì',
    distractorLabel: 'went to (past tense)',
    distractorVi: 'đã đi tới đâu',
    tipEn: 'Native speakers soften the /t/ in "want to", making it sound like "wanna".',
    tipVi: 'Người bản xứ nối nhẹ âm /t/ trong "want to" thành "wanna".',
  },
  {
    focusEn: 'Modal Reduction: "should have" → should’ve',
    focusVi: 'Nối âm: "should have" → should’ve',
    audioText: 'We should have confirmed the room booking yesterday afternoon.',
    targetLabel: 'should have (sounds like "shoulda / should’ve")',
    targetVi: 'lẽ ra nên làm (nhưng chưa làm)',
    distractorLabel: 'should be (present/future)',
    distractorVi: 'nên ở trạng thái hiện tại',
    tipEn: '"Have" reduces to /əv/ after modals: should’ve, could’ve, would’ve.',
    tipVi: '"Have" sau should/could/would rút gọn rất nhẹ thành /əv/ ("shoulda").',
  },
  {
    focusEn: 'Linking: "did you" → didja',
    focusVi: 'Nối âm: "did you" → didja',
    audioText: 'Did you get a chance to look at the revised schedule?',
    targetLabel: 'Did you (linked as "didja")',
    targetVi: 'Bạn đã ... chưa?',
    distractorLabel: 'Do you (present habit)',
    distractorVi: 'Bạn có thường ... không?',
    tipEn: '/d/ + /j/ blends into a soft /dʒ/ sound: "did you" → /ˈdɪdʒə/.',
    tipVi: 'Âm /d/ gặp /j/ (you) nối thành âm /dʒ/: "did you" nghe như "đít-chờ".',
  },
  {
    focusEn: 'Reduction: "have to" → hafta',
    focusVi: 'Giảm âm: "have to" → hafta',
    audioText: 'We have to wrap up the demo by three o’clock sharp.',
    targetLabel: 'have to (sounds like "hafta")',
    targetVi: 'phải làm gì (bắt buộc)',
    distractorLabel: 'had to (past obligation)',
    distractorVi: 'đã phải làm (quá khứ)',
    tipEn: 'Before voiceless /t/, the /v/ in "have to" becomes /f/: "hafta".',
    tipVi: 'Trước âm /t/ vô thanh, âm /v/ trong "have to" đổi thành /f/ nghe như "haf-ta".',
  },
  {
    focusEn: 'Softener: "kind of" → kinda',
    focusVi: 'Giảm âm: "kind of" → kinda',
    audioText: 'The new workflow is kind of confusing at first, but it saves time.',
    targetLabel: 'kind of (sounds like "kinda")',
    targetVi: 'hơi hơi / khá là',
    distractorLabel: 'can’t have (impossibility)',
    distractorVi: 'không thể nào đã',
    tipEn: '"Of" drops its /f/ before consonants, turning "kind of" into "kinda".',
    tipVi: 'Từ "of" lướt cực nhẹ nên "kind of" nghe liền mạch thành "kinda".',
  },
];

export function buildSoundDiscrimination(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): SoundDrillItem[] {
  const isConnected = profile.stageIndex >= 2;
  if (!isConnected) {
    const picked = deterministicShuffle(MINIMAL_PAIR_BANK, `${lesson.id}-l7-mp`).slice(0, 3);
    return picked.map((p, idx) => {
      const useA = seedHash(`${lesson.id}-l7-ab-${idx}`) % 2 === 0;
      const opts = deterministicShuffle(
        [
          {
            id: `mp-${idx}-a`,
            labelEn: p.wordA.w,
            ipa: p.wordA.ipa,
            meaningVi: p.wordA.vi,
            isCorrect: useA,
          },
          {
            id: `mp-${idx}-b`,
            labelEn: p.wordB.w,
            ipa: p.wordB.ipa,
            meaningVi: p.wordB.vi,
            isCorrect: !useA,
          },
        ],
        `${lesson.id}-l7-opt-${idx}`
      );
      return {
        id: `${lesson.id}-l7-${idx}`,
        index: idx + 1,
        mode: 'minimal_pair',
        focusTagEn: p.focusEn,
        focusTagVi: p.focusVi,
        audioText: useA ? p.sentA : p.sentB,
        questionEn: 'Listen to the sentence. Which word did the speaker actually say?',
        questionVi: 'Nghe câu vừa rồi. Người nói đã đọc chính xác từ nào trong cặp dưới đây?',
        options: opts,
        tipEn: p.tipEn,
        tipVi: p.tipVi,
      };
    });
  }

  const picked = deterministicShuffle(CONNECTED_SPEECH_BANK, `${lesson.id}-l7-cs`).slice(0, 3);
  return picked.map((c, idx) => {
    const opts = deterministicShuffle(
      [
        {
          id: `cs-${idx}-ok`,
          labelEn: c.targetLabel,
          meaningVi: c.targetVi,
          isCorrect: true,
        },
        {
          id: `cs-${idx}-no`,
          labelEn: c.distractorLabel,
          meaningVi: c.distractorVi,
          isCorrect: false,
        },
      ],
      `${lesson.id}-l7-csopt-${idx}`
    );
    return {
      id: `${lesson.id}-l7-${idx}`,
      index: idx + 1,
      mode: 'connected_speech',
      focusTagEn: c.focusEn,
      focusTagVi: c.focusVi,
      audioText: c.audioText,
      questionEn: 'Listen at natural speed. Which linked structure did you hear?',
      questionVi: 'Nghe ở tốc độ tự nhiên. Người nói đã dùng cụm nối âm nào?',
      options: opts,
      tipEn: c.tipEn,
      tipVi: c.tipVi,
    };
  });
}

// ============================================================
// 3. L6: NUMBERS, TIMES, PRICES & SPELLING (A0–B1)
// ============================================================
export interface NumberSpellingItem {
  id: string;
  index: number;
  kind: 'time_price' | 'code_phone' | 'spelling';
  badgeEn: string;
  badgeVi: string;
  audioText: string;
  promptEn: string;
  promptVi: string;
  placeholderEn: string;
  placeholderVi: string;
  answer: string;
  acceptedAnswers: string[];
}

const SPELL_NAMES = [
  'MARTIN', 'CLAIRE', 'DANIEL', 'SOPHIE', 'HANNAH', 'LUCAS', 'MEGAN',
  'OLIVER', 'RACHEL', 'VICTOR', 'GRACE', 'HENRY', 'JULIA', 'KEVIN',
];

function spellOutForTts(word: string): string {
  return word.split('').join(', ');
}

export function buildNumbersSpelling(lesson: LessonDay): NumberSpellingItem[] {
  const scene = getLessonScene(lesson);
  const h = seedHash(`${lesson.id}-l6`);
  const hours = [8, 9, 10, 11, 2, 3, 4, 6, 7];
  const mins = [15, 30, 45];
  const hour = hours[h % hours.length];
  const min = mins[(h >>> 3) % mins.length];
  const meridiem = hour >= 8 && hour <= 11 ? 'AM' : 'PM';
  const timeStr = `${hour}:${String(min).padStart(2, '0')}`;

  const prices = [14, 18, 25, 32, 45, 58, 65, 74, 85];
  const price = prices[(h >>> 5) % prices.length];
  const usePrice = (h % 2 === 1) && (scene.key === 'shopping' || scene.key === 'food' || scene.key === 'cafe' || scene.key === 'finance');

  const d1 = 2 + (h % 7);
  const d2 = 1 + ((h >>> 2) % 8);
  const d3 = 3 + ((h >>> 4) % 6);
  const d4 = 1 + ((h >>> 6) % 8);
  const codeNum = `${d1}${d2}${d3}${d4}`;
  const codeSpoken = `${d1}, ${d2}, ${d3}, ${d4}`;

  const name = SPELL_NAMES[(h >>> 7) % SPELL_NAMES.length];

  const item1: NumberSpellingItem = usePrice
    ? {
        id: `${lesson.id}-l6-1`,
        index: 1,
        kind: 'time_price',
        badgeEn: 'Price',
        badgeVi: 'Giá tiền',
        audioText: `Your total comes to ${price} dollars, including service.`,
        promptEn: 'Write the exact total price (number only or with $).',
        promptVi: 'Gõ chính xác tổng số tiền bạn nghe được (chỉ cần số hoặc kèm $).',
        placeholderEn: 'e.g. 25 or $25',
        placeholderVi: 'VD: 25 hoặc $25',
        answer: `$${price}`,
        acceptedAnswers: [`${price}`, `$${price}`, `${price} dollars`],
      }
    : {
        id: `${lesson.id}-l6-1`,
        index: 1,
        kind: 'time_price',
        badgeEn: 'Schedule Time',
        badgeVi: 'Giờ hẹn',
        audioText: `Let’s meet at ${timeStr} ${meridiem} sharp so we can finish on time.`,
        promptEn: 'Write the exact time mentioned (e.g. 9:30).',
        promptVi: 'Gõ chính xác giờ hẹn bạn nghe được (VD: 9:30).',
        placeholderEn: 'e.g. 9:30',
        placeholderVi: 'VD: 9:30',
        answer: `${timeStr} ${meridiem}`,
        acceptedAnswers: [
          timeStr,
          `0${timeStr}`,
          `${timeStr} ${meridiem.toLowerCase()}`,
          `${timeStr}${meridiem.toLowerCase()}`,
        ],
      };

  const item2: NumberSpellingItem = {
    id: `${lesson.id}-l6-2`,
    index: 2,
    kind: 'code_phone',
    badgeEn: 'Booking / Ext. Code',
    badgeVi: 'Mã xác nhận / Số máy lẻ',
    audioText: `Please note down confirmation number ${codeSpoken}. Again, that is ${codeSpoken}.`,
    promptEn: 'Type the 4-digit confirmation number you heard.',
    promptVi: 'Gõ đúng mã xác nhận gồm 4 chữ số vừa nghe.',
    placeholderEn: '4 digits (e.g. 4825)',
    placeholderVi: '4 chữ số (VD: 4825)',
    answer: codeNum,
    acceptedAnswers: [codeNum],
  };

  const item3: NumberSpellingItem = {
    id: `${lesson.id}-l6-3`,
    index: 3,
    kind: 'spelling',
    badgeEn: 'Name Spelling',
    badgeVi: 'Đánh vần tên riêng',
    audioText: `The booking is under ${name.charAt(0) + name.slice(1).toLowerCase()}. That is spelled ${spellOutForTts(name)}.`,
    promptEn: 'Listen to the spelling and type the exact name.',
    promptVi: 'Nghe đánh vần từng chữ cái và gõ đúng tên người liên hệ.',
    placeholderEn: 'Type the spelled name…',
    placeholderVi: 'Gõ tên vừa nghe đánh vần…',
    answer: name.charAt(0) + name.slice(1).toLowerCase(),
    acceptedAnswers: [name.toLowerCase()],
  };

  return [item1, item2, item3];
}

// ============================================================
// 4. L9: LISTEN & ORDER SEQUENCE (A0–B2)
// ============================================================
export interface SequenceStep {
  id: string;
  correctOrder: number; // 1..4
  labelEn: string;
  labelVi: string;
}

export interface SequenceOrderingTask {
  id: string;
  contextEn: string;
  contextVi: string;
  audioText: string;
  shuffledSteps: SequenceStep[];
}

const DOMAIN_SEQUENCES: Partial<
  Record<
    SceneAsset['key'],
    {
      contextEn: string;
      contextVi: string;
      audioText: string;
      steps: Array<{ en: string; vi: string }>;
    }
  >
> = {
  airport: {
    contextEn: 'Airport check-in & boarding instructions',
    contextVi: 'Hướng dẫn làm thủ tục tại sân bay',
    audioText:
      'First, print your boarding pass at the kiosk. Next, drop off your suitcase at counter twelve. After that, walk through security screening. Finally, head to gate fourteen twenty minutes before departure.',
    steps: [
      { en: 'Print the boarding pass at the kiosk', vi: 'In thẻ lên máy bay tại máy tự động' },
      { en: 'Drop off the suitcase at counter 12', vi: 'Gửi hành lý tại quầy số 12' },
      { en: 'Go through security screening', vi: 'Đi qua cổng kiểm tra an ninh' },
      { en: 'Head to gate 14 before departure', vi: 'Di chuyển ra cửa số 14 trước giờ bay' },
    ],
  },
  cafe: {
    contextEn: 'Ordering & picking up at a busy coffee shop',
    contextVi: 'Quy trình gọi món tại quán cà phê đông khách',
    audioText:
      'First, scan the menu board by the entrance. Second, tell the barista your drink size and ice level. Then, tap your card to pay at the counter. Finally, wait by the pickup shelf for your name.',
    steps: [
      { en: 'Check the menu board by the entrance', vi: 'Xem bảng thực đơn gần cửa vào' },
      { en: 'Choose drink size and ice level', vi: 'Chọn cỡ ly và lượng đá với nhân viên' },
      { en: 'Pay by card at the counter', vi: 'Chạm thẻ thanh toán tại quầy' },
      { en: 'Wait at the pickup shelf for your name', vi: 'Chờ gọi tên tại quầy nhận đồ' },
    ],
  },
  food: {
    contextEn: 'Booking and enjoying dinner with friends',
    contextVi: 'Trình tự đặt bàn và dùng bữa tại nhà hàng',
    audioText:
      'First, call ahead to reserve a quiet corner table. Next, look over the seasonal specials when you arrive. After ordering, share two starters while waiting for the main dish. Finally, split the bill evenly at the table.',
    steps: [
      { en: 'Call ahead to reserve a quiet table', vi: 'Gọi trước để đặt bàn góc yên tĩnh' },
      { en: 'Check the seasonal specials on arrival', vi: 'Xem thực đơn món đặc biệt theo mùa' },
      { en: 'Share two starters before the main dish', vi: 'Dùng chung 2 món khai vị trước món chính' },
      { en: 'Split the bill evenly at the end', vi: 'Chia đều hóa đơn vào cuối bữa' },
    ],
  },
  office: {
    contextEn: 'Running a smooth morning work routine',
    contextVi: 'Trình tự xử lý công việc buổi sáng hiệu quả',
    audioText:
      'First, scan urgent client messages for five minutes. Second, pick the top two tasks for the morning. Next, silence notifications for a ninety-minute focus block. Finally, send a quick progress update before lunch.',
    steps: [
      { en: 'Check urgent messages for 5 minutes', vi: 'Lướt nhanh tin nhắn khẩn trong 5 phút' },
      { en: 'Pick the top two morning priorities', vi: 'Chọn 2 đầu việc ưu tiên nhất buổi sáng' },
      { en: 'Silence notifications for deep focus', vi: 'Tắt thông báo để tập trung làm sâu' },
      { en: 'Send a quick update before lunch', vi: 'Gửi cập nhật tiến độ trước giờ trưa' },
    ],
  },
  meeting: {
    contextEn: 'Leading a focused 20-minute team sync',
    contextVi: 'Trình tự điều phối cuộc họp nhóm 20 phút',
    audioText:
      'First, state the single goal of the meeting clearly. Next, invite each person to share key blockers. After that, compare two practical options as a team. Finally, confirm who owns each action item and the deadline.',
    steps: [
      { en: 'State the main goal clearly', vi: 'Nêu rõ mục tiêu chính của cuộc họp' },
      { en: 'Share current blockers briefly', vi: 'Mỗi người nêu nhanh vướng mắc hiện tại' },
      { en: 'Compare two practical options', vi: 'Cân nhắc 2 phương án xử lý khả thi' },
      { en: 'Assign owners and deadlines', vi: 'Chốt người phụ trách và hạn hoàn thành' },
    ],
  },
  fix: {
    contextEn: 'Handling an unexpected service delay calmly',
    contextVi: 'Các bước xử lý sự cố chậm tiến độ',
    audioText:
      'First, acknowledge the delay honestly without making excuses. Second, check what caused the bottleneck. Next, offer a realistic backup timeline right away. Finally, follow up once the issue is fully resolved.',
    steps: [
      { en: 'Acknowledge the delay honestly', vi: 'Thẳng thắn ghi nhận sự chậm trễ' },
      { en: 'Identify the root bottleneck', vi: 'Kiểm tra nguyên nhân gây nghẽn' },
      { en: 'Propose a realistic backup timeline', vi: 'Đưa ngay mốc thời gian dự phòng khả thi' },
      { en: 'Follow up after resolving the issue', vi: 'Nhắn xác nhận lại khi sự cố đã xử lý xong' },
    ],
  },
  health: {
    contextEn: 'Visiting a clinic for a quick checkup',
    contextVi: 'Quy trình đi khám sức khỏe tại phòng khám',
    audioText:
      'First, check in at the front desk with your ID. Next, wait for the nurse to measure your blood pressure. After that, describe your symptoms clearly to the doctor. Finally, pick up your prescription at the pharmacy counter.',
    steps: [
      { en: 'Check in at the front desk', vi: 'Đăng ký tại quầy lễ tân' },
      { en: 'Have the nurse check blood pressure', vi: 'Y tá đo huyết áp và chỉ số cơ bản' },
      { en: 'Explain symptoms to the doctor', vi: 'Mô tả rõ triệu chứng với bác sĩ' },
      { en: 'Pick up medicine at the pharmacy', vi: 'Lấy thuốc tại quầy dược' },
    ],
  },
  interview: {
    contextEn: 'Preparing for a job interview cleanly',
    contextVi: 'Trình tự chuẩn bị buổi phỏng vấn xin việc',
    audioText:
      'First, research the company’s latest product launch. Second, prepare two concrete stories using real results. Next, test your microphone and camera ten minutes early. Finally, send a brief thank-you note after the call.',
    steps: [
      { en: 'Research the company’s recent updates', vi: 'Tìm hiểu sản phẩm mới của công ty' },
      { en: 'Prepare two result-backed stories', vi: 'Chuẩn bị 2 câu chuyện có kết quả cụ thể' },
      { en: 'Test mic and camera 10 minutes early', vi: 'Kiểm tra micro và camera trước 10 phút' },
      { en: 'Send a brief thank-you note afterward', vi: 'Gửi email cảm ơn ngắn gọn sau buổi phỏng vấn' },
    ],
  },
};

export function buildSequenceOrdering(lesson: LessonDay): SequenceOrderingTask {
  const scene = getLessonScene(lesson);
  const domain = DOMAIN_SEQUENCES[scene.key];

  if (domain) {
    const steps: SequenceStep[] = domain.steps.map((s, idx) => ({
      id: `${lesson.id}-seq-${idx + 1}`,
      correctOrder: idx + 1,
      labelEn: s.en,
      labelVi: s.vi,
    }));
    let shuffled = deterministicShuffle(steps, `${lesson.id}-l9-shuf`);
    if (shuffled.every((s, idx) => s.correctOrder === idx + 1)) {
      shuffled = [shuffled[1], shuffled[3], shuffled[0], shuffled[2]];
    }
    return {
      id: `${lesson.id}-l9`,
      contextEn: domain.contextEn,
      contextVi: domain.contextVi,
      audioText: domain.audioText,
      shuffledSteps: shuffled,
    };
  }

  // Build directly from the lesson's 4 audioScript turns so it matches ANY topic cleanly!
  const lines = lesson.audioScript.slice(0, 4);
  if (lines.length >= 4) {
    const audioText = lines.map((l) => l.text.trim()).join(' ');
    const steps: SequenceStep[] = lines.map((l, idx) => ({
      id: `${lesson.id}-seq-${idx + 1}`,
      correctOrder: idx + 1,
      labelEn: l.text.length > 78 ? `${l.text.slice(0, 75).trim()}…` : l.text,
      labelVi: l.text.length > 78 ? `${l.text.slice(0, 75).trim()}…` : l.text,
    }));
    let shuffled = deterministicShuffle(steps, `${lesson.id}-l9-dial`);
    if (shuffled.every((s, idx) => s.correctOrder === idx + 1)) {
      shuffled = [shuffled[2], shuffled[0], shuffled[3], shuffled[1]];
    }
    return {
      id: `${lesson.id}-l9`,
      contextEn: `Follow the conversation flow: ${lesson.title.en}`,
      contextVi: `Nghe diễn biến hội thoại và xếp đúng thứ tự: ${lesson.title.vi}`,
      audioText,
      shuffledSteps: shuffled,
    };
  }

  // Fallback general practical routine
  const fallback = DOMAIN_SEQUENCES.office!;
  const steps: SequenceStep[] = fallback.steps.map((s, idx) => ({
    id: `${lesson.id}-seq-${idx + 1}`,
    correctOrder: idx + 1,
    labelEn: s.en,
    labelVi: s.vi,
  }));
  let shuffled = deterministicShuffle(steps, `${lesson.id}-l9-fb`);
  if (shuffled.every((s, idx) => s.correctOrder === idx + 1)) {
    shuffled = [shuffled[1], shuffled[3], shuffled[0], shuffled[2]];
  }
  return {
    id: `${lesson.id}-l9`,
    contextEn: fallback.contextEn,
    contextVi: fallback.contextVi,
    audioText: fallback.audioText,
    shuffledSteps: shuffled,
  };
}

// ============================================================
// 5. L11: TRUE / FALSE / NOT GIVEN (A2–C2)
// ============================================================
export type TfngAnswer = 'true' | 'false' | 'not_given';

export interface TfngStatement {
  id: string;
  statementEn: string;
  statementVi: string;
  correct: TfngAnswer;
  evidenceEn: string;
  evidenceVi: string;
}

export interface TfngTask {
  id: string;
  audioText: string;
  statements: TfngStatement[];
}

function flipStatementToFalse(lineEn: string, lineVi: string): { en: string; vi: string } {
  // Clean semantic contradiction transformations
  const swaps: Array<[RegExp, string, string]> = [
    [/\balways\b/i, 'never', 'Không bao giờ (trái ngược với đoạn nghe)'],
    [/\bevery day\b/i, 'only once a month', 'Chỉ một tháng một lần (sai tần suất)'],
    [/\bmorning\b/i, 'late at night', 'Vào đêm muộn (sai thời điểm)'],
    [/\bagree\b/i, 'completely disagree', 'Hoàn toàn phản đối (ngược ý người nói)'],
    [/\bcan\b/i, 'cannot', 'Không thể thực hiện (trái với đoạn nghe)'],
    [/\bwill\b/i, 'will definitely not', 'Chắc chắn sẽ không làm (ngược ý)'],
    [/\bneed to\b/i, 'do not need to', 'Không cần phải làm điều đó (ngược ý)'],
    [/\bgreat\b|\bgood\b|\bhelpful\b|\bnice\b/i, 'disappointing', 'Gây thất vọng (ngược thái độ)'],
  ];

  for (const [re, rep] of swaps) {
    if (re.test(lineEn)) {
      return {
        en: lineEn.replace(re, rep),
        vi: `Người nói khẳng định ngược lại: không đúng với ý "${lineVi}"`,
      };
    }
  }

  return {
    en: `The speaker says the exact opposite: they reject the idea in "${lineEn.slice(0, 62)}${lineEn.length > 62 ? '…' : ''}"`,
    vi: `Người nói bác bỏ hoàn toàn ý: "${lineVi.slice(0, 68)}${lineVi.length > 68 ? '…' : ''}"`,
  };
}

const NOT_GIVEN_BANK = [
  {
    en: 'The speaker mentions that the total cost doubled compared to last year.',
    vi: 'Người nói cho biết tổng chi phí đã tăng gấp đôi so với năm ngoái.',
  },
  {
    en: 'Both speakers already booked flight tickets to Singapore for next month.',
    vi: 'Cả hai người nói đều đã đặt vé máy bay sang Singapore vào tháng tới.',
  },
  {
    en: 'A manager from the London branch joined the conversation midway.',
    vi: 'Một quản lý từ chi nhánh London đã tham gia vào giữa cuộc trao đổi.',
  },
  {
    en: 'The speakers decided to cancel everything because of heavy rain outside.',
    vi: 'Hai người quyết định hủy toàn bộ kế hoạch vì bên ngoài đang mưa lớn.',
  },
  {
    en: 'They agreed to pay a 20% extra fee for express weekend delivery.',
    vi: 'Họ đồng ý trả thêm 20% phụ phí để giao hàng hỏa tốc cuối tuần.',
  },
];

export function buildTrueFalseNg(lesson: LessonDay): TfngTask {
  const blocks = lesson.audioScript.filter((b) => b.text.trim().split(/\s+/).length >= 4);
  const usedBlocks = blocks.slice(0, 5);
  const audioText = usedBlocks.map((b) => b.text.trim()).join(' ');

  const statements: TfngStatement[] = [];

  if (usedBlocks[0]) {
    statements.push({
      id: `${lesson.id}-tfng-1`,
      statementEn: `According to the clip: ${usedBlocks[0].text}`,
      statementVi: `Theo đoạn nghe: "${usedBlocks[0].text}"`,
      correct: 'true',
      evidenceEn: `Directly stated: "${usedBlocks[0].text}"`,
      evidenceVi: `Được nêu trực tiếp trong bài nghe: "${usedBlocks[0].text}"`,
    });
  }

  const falseSource = usedBlocks[Math.min(2, usedBlocks.length - 1)] || usedBlocks[0];
  if (falseSource) {
    const flipped = flipStatementToFalse(falseSource.text, falseSource.text);
    statements.push({
      id: `${lesson.id}-tfng-2`,
      statementEn: flipped.en,
      statementVi: flipped.vi,
      correct: 'false',
      evidenceEn: `Contradicted by the clip: "${falseSource.text}"`,
      evidenceVi: `Trái ngược với thông tin nghe được: "${falseSource.text}"`,
    });
  }

  const ng = pickSeeded(NOT_GIVEN_BANK, `${lesson.id}-ng-1`);
  statements.push({
    id: `${lesson.id}-tfng-3`,
    statementEn: ng.en,
    statementVi: ng.vi,
    correct: 'not_given',
    evidenceEn: 'This detail is never mentioned anywhere in the recording.',
    evidenceVi: 'Thông tin này hoàn toàn không được nhắc tới trong đoạn nghe.',
  });

  if (usedBlocks[3]) {
    statements.push({
      id: `${lesson.id}-tfng-4`,
      statementEn: `One speaker clearly points out: ${usedBlocks[3].text}`,
      statementVi: `Một người nói nhấn mạnh: "${usedBlocks[3].text}"`,
      correct: 'true',
      evidenceEn: `Confirmed verbatim: "${usedBlocks[3].text}"`,
      evidenceVi: `Khớp đúng nội dung nghe được: "${usedBlocks[3].text}"`,
    });
  }

  return {
    id: `${lesson.id}-l11`,
    audioText,
    statements: deterministicShuffle(statements, `${lesson.id}-l11-order`),
  };
}

// ============================================================
// 6. MAKE A DECISION + L10/L12 ACTION BRIEF (A2–C2)
// ============================================================
export interface DecisionOption {
  id: string;
  letter: string;
  titleEn: string;
  titleVi: string;
  specsEn: string[];
  specsVi: string[];
  isBest: boolean;
}

export interface MakeDecisionTask {
  id: string;
  scenarioTitleEn: string;
  scenarioTitleVi: string;
  audioText: string;
  questionEn: string;
  questionVi: string;
  options: DecisionOption[];
  reasonEn: string;
  reasonVi: string;
  // Optional L10/L12 Action Item check for B1+–C2
  actionQuestion?: {
    promptEn: string;
    promptVi: string;
    choices: Array<{ id: string; textEn: string; textVi: string; isCorrect: boolean }>;
  };
}

interface DecisionScenarioSeed {
  scenes: SceneAsset['key'][];
  minStage: number;
  titleEn: string;
  titleVi: string;
  audioText: string;
  questionEn: string;
  questionVi: string;
  reasonEn: string;
  reasonVi: string;
  options: Array<{
    titleEn: string;
    titleVi: string;
    specsEn: string[];
    specsVi: string[];
    isBest: boolean;
  }>;
  actionPromptEn: string;
  actionPromptVi: string;
  actionOkEn: string;
  actionOkVi: string;
  actionWrongEn: string[];
  actionWrongVi: string[];
}

const DECISION_SCENARIOS: DecisionScenarioSeed[] = [
  {
    scenes: ['food', 'cafe', 'family', 'hello'],
    minStage: 1,
    titleEn: 'Voicemail: Team Welcome Lunch',
    titleVi: 'Tin nhắn thoại: Chọn quán ăn trưa đón đồng nghiệp mới',
    audioText:
      'Hi, it’s Maya! We’re taking our new teammate out for lunch at twelve-thirty today. Our budget is under twenty dollars per person, it has to be within a five-minute walk of the office, and we need at least two vegetarian dishes. Please book the table by eleven AM and drop the confirmation in the team chat.',
    questionEn: 'Which restaurant meets ALL three constraints from Maya’s voicemail?',
    questionVi: 'Quán nào đáp ứng ĐỦ cả 3 yêu cầu trong tin nhắn thoại của Maya?',
    reasonEn: 'Green Bowl Bistro is $16/person, 3 minutes away, and offers 6 vegetarian dishes.',
    reasonVi: 'Green Bowl Bistro giá $16/người, đi bộ 3 phút và có sẵn 6 món chay — đạt đủ cả 3 tiêu chí.',
    options: [
      {
        titleEn: 'Green Bowl Bistro',
        titleVi: 'Green Bowl Bistro',
        specsEn: ['$16 per person', '3-min walk', '6 vegetarian bowls'],
        specsVi: ['$16 / người', 'Đi bộ 3 phút', '6 món chay phong phú'],
        isBest: true,
      },
      {
        titleEn: 'Prime Grill House',
        titleVi: 'Prime Grill House',
        specsEn: ['$28 per person', '2-min walk', 'Steakhouse only'],
        specsVi: ['$28 / người (vượt ngân sách)', 'Đi bộ 2 phút', 'Chuyên thịt nướng'],
        isBest: false,
      },
      {
        titleEn: 'Lotus Garden Cafe',
        titleVi: 'Lotus Garden Cafe',
        specsEn: ['$14 per person', '18-min taxi ride', 'Full vegetarian menu'],
        specsVi: ['$14 / người', 'Đi taxi 18 phút (quá xa)', 'Thực đơn chay'],
        isBest: false,
      },
    ],
    actionPromptEn: 'Action Item (L10): What must be done by 11:00 AM?',
    actionPromptVi: 'Việc cần chốt (L10): Bạn cần hoàn thành việc gì trước 11:00 sáng?',
    actionOkEn: 'Book the table and post confirmation in team chat',
    actionOkVi: 'Đặt bàn xong và nhắn xác nhận vào nhóm chat',
    actionWrongEn: [
      'Pre-order steak sets and pay cash upfront',
      'Move lunch to 2:30 PM tomorrow',
    ],
    actionWrongVi: [
      'Đặt trước phần bít tết và trả tiền mặt ngay',
      'Dời bữa trưa sang 2:30 chiều ngày mai',
    ],
  },
  {
    scenes: ['airport', 'directions', 'weather'],
    minStage: 1,
    titleEn: 'Travel Update: Choosing the Best Flight',
    titleVi: 'Thông báo lịch công tác: Chọn chuyến bay phù hợp',
    audioText:
      'Quick update on Friday’s client visit: our workshop starts at two PM sharp, so I must land before noon. Company policy caps economy tickets at three hundred dollars, and I cannot take an overnight layover. Once you pick the flight, please send the itinerary to Minh before five PM today.',
    questionEn: 'Which flight should you book based on the speaker’s constraints?',
    questionVi: 'Bạn nên chốt chuyến bay nào để thỏa mãn mọi điều kiện vừa nghe?',
    reasonEn: 'Flight VN214 lands at 10:40 AM, costs $265, and is direct (no layover).',
    reasonVi: 'Chuyến VN214 hạ cánh 10:40 sáng, giá $265 và bay thẳng không quá cảnh.',
    options: [
      {
        titleEn: 'Flight VN214 · Direct',
        titleVi: 'Chuyến VN214 · Bay thẳng',
        specsEn: ['Lands 10:40 AM', '$265 Economy', 'Non-stop (2h 10m)'],
        specsVi: ['Hạ cánh 10:40 sáng', '$265 phổ thông', 'Bay thẳng 2g10p'],
        isBest: true,
      },
      {
        titleEn: 'Flight Pacific 88 · Direct',
        titleVi: 'Chuyến Pacific 88 · Bay thẳng',
        specsEn: ['Lands 1:45 PM', '$210 Economy', 'Non-stop (2h 05m)'],
        specsVi: ['Hạ cánh 1:45 chiều (trễ giờ họp)', '$210 phổ thông', 'Bay thẳng'],
        isBest: false,
      },
      {
        titleEn: 'Flight AirLink 502',
        titleVi: 'Chuyến AirLink 502',
        specsEn: ['Lands 9:15 AM', '$390 Flex', 'Overnight layover'],
        specsVi: ['Hạ cánh 9:15 sáng', '$390 (vượt trần $300)', 'Quá cảnh qua đêm'],
        isBest: false,
      },
    ],
    actionPromptEn: 'Action Item (L12): Who needs the itinerary and by when?',
    actionPromptVi: 'Chốt đầu việc (L12): Cần gửi lịch trình cho ai và trước mấy giờ?',
    actionOkEn: 'Send itinerary to Minh before 5:00 PM today',
    actionOkVi: 'Gửi lịch trình bay cho Minh trước 5:00 chiều hôm nay',
    actionWrongEn: [
      'Email the hotel front desk next Monday',
      'Cancel the 2:00 PM workshop immediately',
    ],
    actionWrongVi: [
      'Gửi email cho lễ tân khách sạn vào thứ Hai tới',
      'Hủy buổi workshop lúc 2:00 chiều ngay lập tức',
    ],
  },
  {
    scenes: ['office', 'meeting', 'fix', 'milestone', 'skills'],
    minStage: 2,
    titleEn: 'Project Sync: Picking the Rollout Plan',
    titleVi: 'Cuộc họp dự án: Chọn phương án triển khai tối ưu',
    audioText:
      'Team, we have three weeks before the public launch, and engineering capacity is tight. We cannot risk downtime for existing customers, and we need measurable feedback within ten days so we can adjust quickly. Let’s have Daniel lead the pilot checklist and share the metrics by next Thursday.',
    questionEn: 'Which rollout plan fits the team’s risk and timeline constraints?',
    questionVi: 'Phương án triển khai nào khớp đúng với ràng buộc rủi ro và tiến độ của nhóm?',
    reasonEn: 'Option A (10% beta pilot) avoids full downtime, runs on tight capacity, and gives real metrics in 7 days.',
    reasonVi: 'Phương án Pilot 10% tránh sập hệ thống diện rộng, vừa sức đội kỹ thuật và có số liệu thật sau 7 ngày.',
    options: [
      {
        titleEn: '10% Beta Pilot First',
        titleVi: 'Thử nghiệm 10% nhóm khách trước',
        specsEn: ['Zero core downtime', 'Metrics ready in 7 days', 'Low engineering load'],
        specsVi: ['Không gián đoạn hệ thống chính', 'Có số liệu sau 7 ngày', 'Vừa sức đội ngũ'],
        isBest: true,
      },
      {
        titleEn: 'All-at-Once Global Switch',
        titleVi: 'Bật toàn bộ người dùng cùng lúc',
        specsEn: ['2-hour planned downtime', 'Instant full rollout', 'High rollback risk'],
        specsVi: ['Cần bảo trì tắt hệ thống 2 giờ', 'Bật toàn bộ ngay', 'Rủi ro lỗi cao'],
        isBest: false,
      },
      {
        titleEn: 'Full Rebuild Next Quarter',
        titleVi: 'Làm lại toàn bộ vào quý sau',
        specsEn: ['No feedback for 60 days', 'Needs 4 extra engineers', 'Misses launch window'],
        specsVi: ['60 ngày mới có số liệu', 'Cần thêm 4 kỹ sư', 'Lỡ mốc ra mắt'],
        isBest: false,
      },
    ],
    actionPromptEn: 'Meeting Action Item (L12): Who owns the metrics update and when is it due?',
    actionPromptVi: 'Chốt Action Item (L12): Ai phụ trách báo cáo số liệu và hạn chót là khi nào?',
    actionOkEn: 'Daniel leads the pilot checklist and shares metrics by next Thursday',
    actionOkVi: 'Daniel phụ trách checklist pilot và gửi số liệu trước thứ Năm tuần tới',
    actionWrongEn: [
      'Engineering pauses all work until next quarter',
      'Customers test without any tracking metrics',
    ],
    actionWrongVi: [
      'Đội kỹ thuật tạm dừng toàn bộ tới quý sau',
      'Khách hàng tự dùng thử không cần đo lường',
    ],
  },
  {
    scenes: ['shopping', 'finance', 'home', 'hobbies', 'health', 'interview', 'live', 'phone', 'past', 'routine'],
    minStage: 1,
    titleEn: 'Smart Decision: Choosing a Training Plan',
    titleVi: 'Cân nhắc phương án: Chọn gói học/dịch vụ phù hợp',
    audioText:
      'I work full-time until six PM, so live morning sessions won’t work for me. I want speaking feedback every week, and I’d like to keep the monthly budget under sixty dollars. Let’s sign up tonight and schedule my first speaking check for Saturday morning.',
    questionEn: 'Which plan matches the speaker’s schedule, goal, and budget?',
    questionVi: 'Gói nào phù hợp đồng thời với giờ giấc, mục tiêu và ngân sách người nói nêu ra?',
    reasonEn: 'Flex Evening + Weekly Coach is $49/month, runs evenings/weekends, and includes weekly speaking feedback.',
    reasonVi: 'Gói Linh hoạt Tối & Cuối tuần có giá $49/tháng, học ngoài giờ hành chính và có phản hồi nói hằng tuần.',
    options: [
      {
        titleEn: 'Flex Evening + Weekly Coach',
        titleVi: 'Linh hoạt Tối & Cuối tuần + Sửa nói',
        specsEn: ['$49 / month', 'Evening & weekend slots', 'Weekly speaking feedback'],
        specsVi: ['$49 / tháng', 'Học buổi tối & cuối tuần', 'Có sửa bài nói mỗi tuần'],
        isBest: true,
      },
      {
        titleEn: 'Morning Intensive Bootcamp',
        titleVi: 'Khóa cấp tốc buổi sáng',
        specsEn: ['$55 / month', '8:00 AM live daily', 'Group speaking'],
        specsVi: ['$55 / tháng', '8:00 sáng mỗi ngày (trùng giờ làm)', 'Luyện theo nhóm'],
        isBest: false,
      },
      {
        titleEn: 'Private 1-on-1 VIP',
        titleVi: 'Kèm riêng 1-1 VIP',
        specsEn: ['$190 / month', 'Anytime flexible', 'Daily 1-on-1 coach'],
        specsVi: ['$190 / tháng (vượt ngân sách)', 'Giờ linh hoạt', 'Kèm 1-1 mỗi ngày'],
        isBest: false,
      },
    ],
    actionPromptEn: 'Next Step (L10): When is the first speaking check scheduled?',
    actionPromptVi: 'Bước tiếp theo (L10): Buổi kiểm tra nói đầu tiên được đặt vào lúc nào?',
    actionOkEn: 'Sign up tonight and book the first check for Saturday morning',
    actionOkVi: 'Đăng ký tối nay và đặt buổi kiểm tra nói vào sáng thứ Bảy',
    actionWrongEn: [
      'Wait until next month to decide',
      'Join the 8:00 AM weekday session',
    ],
    actionWrongVi: [
      'Đợi sang tháng sau mới quyết định',
      'Tham gia lớp 8:00 sáng các ngày trong tuần',
    ],
  },
];

export function buildMakeDecision(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): MakeDecisionTask {
  const scene = getLessonScene(lesson);
  const matching = DECISION_SCENARIOS.filter((s) => s.scenes.includes(scene.key));
  const pool = matching.length > 0 ? matching : DECISION_SCENARIOS;
  const chosen = pool[seedHash(`${lesson.id}-dec`) % pool.length];

  const options = deterministicShuffle(chosen.options, `${lesson.id}-dec-opts`).map((o, idx) => ({
    id: `${lesson.id}-dec-opt-${idx}`,
    letter: String.fromCharCode(65 + idx),
    ...o,
  }));

  const task: MakeDecisionTask = {
    id: `${lesson.id}-l-decision`,
    scenarioTitleEn: chosen.titleEn,
    scenarioTitleVi: chosen.titleVi,
    audioText: chosen.audioText,
    questionEn: chosen.questionEn,
    questionVi: chosen.questionVi,
    options,
    reasonEn: chosen.reasonEn,
    reasonVi: chosen.reasonVi,
  };

  if (profile.stageIndex >= 2) {
    const rawChoices = deterministicShuffle(
      [
        { id: 'act-ok', textEn: chosen.actionOkEn, textVi: chosen.actionOkVi, isCorrect: true },
        ...chosen.actionWrongEn.map((en, i) => ({
          id: `act-no-${i}`,
          textEn: en,
          textVi: chosen.actionWrongVi[i] || en,
          isCorrect: false,
        })),
      ],
      `${lesson.id}-dec-act`
    );
    task.actionQuestion = {
      promptEn: chosen.actionPromptEn,
      promptVi: chosen.actionPromptVi,
      choices: rawChoices,
    };
  }

  return task;
}

// ============================================================
// 7. L13: LISTENING FOR IMPLIED MEANING (A2+ -> C2)
// ============================================================
export interface ImpliedMeaningItem {
  id: string;
  index: number;
  contextEn: string;
  contextVi: string;
  audioText: string;
  questionEn: string;
  questionVi: string;
  options: Array<{ id: string; textEn: string; textVi: string; isCorrect: boolean }>;
  clueEn: string;
  clueVi: string;
}

const IMPLIED_BANK_INTERMEDIATE = [
  {
    contextEn: 'Two coworkers talking before a Friday deadline',
    contextVi: 'Hai đồng nghiệp trao đổi trước hạn chót thứ Sáu',
    audioText: 'I love the design concept, honestly—I’m just not sure we can code all five pages before Friday afternoon.',
    okEn: 'She thinks the scope is too big for the current deadline and wants to trim it.',
    okVi: 'Cô ấy khéo léo báo rằng khối lượng quá nhiều so với hạn thứ Sáu và muốn rút gọn bớt.',
    wrong: [
      { en: 'She dislikes the visual design completely.', vi: 'Cô ấy không thích bản thiết kế chút nào.' },
      { en: 'She is confident they will finish early on Thursday.', vi: 'Cô ấy tự tin nhóm sẽ làm xong sớm từ thứ Năm.' },
    ],
    clueEn: '"I love X, honestly—I’m just not sure…" is a classic polite pushback on timeline/scope.',
    clueVi: 'Cấu trúc "I love…, I’m just not sure…" là cách từ chối/cảnh báo tiến độ lịch sự.',
  },
  {
    contextEn: 'Inviting a friend to dinner',
    contextVi: 'Rủ bạn đi ăn tối',
    audioText: 'That restaurant looks amazing, though I’ve had a really long week and I still have a mountain of emails waiting.',
    okEn: 'He is politely turning down the invitation for tonight.',
    okVi: 'Anh ấy đang từ chối khéo lời mời đi ăn tối hôm nay.',
    wrong: [
      { en: 'He wants you to book a table there right now.', vi: 'Anh ấy muốn bạn đặt bàn ngay bây giờ.' },
      { en: 'He thinks the restaurant food is too expensive.', vi: 'Anh ấy chê đồ ăn ở quán đó quá đắt.' },
    ],
    clueEn: 'Praising the idea followed by "though + heavy workload" signals a gentle refusal.',
    clueVi: 'Khen trước rồi nối bằng "though + lý do bận/mệt" là dấu hiệu từ chối khéo rất phổ biến.',
  },
  {
    contextEn: 'Checking on a delayed package',
    contextVi: 'Hỏi thăm đơn hàng bị trễ',
    audioText: 'Well, the tracker has said "out for delivery" since nine this morning, and it is already six PM.',
    okEn: 'She doubts the package will actually arrive today and feels frustrated.',
    okVi: 'Cô ấy nghi ngờ kiện hàng khó giao kịp hôm nay và đang hơi sốt ruột.',
    wrong: [
      { en: 'She is thrilled that delivery was faster than expected.', vi: 'Cô ấy vui mừng vì hàng giao nhanh hơn dự kiến.' },
      { en: 'She forgot she ordered anything online.', vi: 'Cô ấy quên mất mình từng đặt hàng.' },
    ],
    clueEn: 'Contrasting "since 9 AM" with "already 6 PM" implies skepticism without saying "it’s late".',
    clueVi: 'Đặt đối lập mốc "từ 9 giờ sáng" với "đã 6 giờ tối rồi" ngụ ý sự nghi ngờ/thất vọng.',
  },
  {
    contextEn: 'Reviewing a team proposal',
    contextVi: 'Góp ý cho bản đề xuất của nhóm',
    audioText: 'It is certainly an ambitious budget. Have we checked what happens if sales grow slower than ten percent?',
    okEn: 'He thinks the budget assumptions are too optimistic and wants a backup scenario.',
    okVi: 'Anh ấy cho rằng dự toán đang quá lạc quan và muốn có phương án dự phòng.',
    wrong: [
      { en: 'He wants to approve the budget immediately without changes.', vi: 'Anh ấy muốn duyệt ngân sách ngay không cần sửa.' },
      { en: 'He believes sales will definitely grow over twenty percent.', vi: 'Anh ấy tin chắc doanh số sẽ tăng trên 20%.' },
    ],
    clueEn: 'Calling a budget "ambitious" + asking a "what if slower" question gently challenges overly rosy numbers.',
    clueVi: 'Từ "ambitious" kết hợp câu hỏi "nếu tăng chậm hơn thì sao?" là cách phản biện mềm về số liệu.',
  },
];

const IMPLIED_BANK_ADVANCED = [
  {
    contextEn: 'Executive committee reviewing a vendor contract',
    contextVi: 'Ban lãnh đạo rà soát hợp đồng nhà cung cấp',
    audioText: 'Their pitch deck was certainly polished, yet I noticed the pricing appendix left out implementation support.',
    okEn: 'She suspects hidden post-sale costs and warns against signing too quickly.',
    okVi: 'Cô ấy nghi ngờ có chi phí ẩn sau bán hàng và cảnh báo không nên ký vội.',
    wrong: [
      { en: 'She is convinced the vendor offers free full support.', vi: 'Cô ấy tin chắc nhà cung cấp hỗ trợ triển khai miễn phí.' },
      { en: 'She only cares about slide formatting quality.', vi: 'Cô ấy chỉ quan tâm tới hình thức trình bày slide.' },
    ],
    clueEn: '"Certainly polished, yet…" signals diplomatic skepticism pointing to a missing contractual risk.',
    clueVi: 'Cặp "certainly…, yet…" là sắc thái nghi ngại khéo léo để chỉ ra rủi ro bị bỏ sót.',
  },
  {
    contextEn: 'Post-launch retrospective meeting',
    contextVi: 'Cuộc họp tổng kết sau khi ra mắt sản phẩm',
    audioText: 'Let’s just say the rollout taught us a lot about testing under real traffic before making big promises.',
    okEn: 'The launch hit serious stability issues that embarrassed the team.',
    okVi: 'Đợt ra mắt đã gặp sự cố lớn về tải thực tế khiến nhóm rút ra bài học đắt giá.',
    wrong: [
      { en: 'The rollout was completely flawless from minute one.', vi: 'Đợt ra mắt diễn ra hoàn hảo không một lỗi nhỏ.' },
      { en: 'The team plans to skip load testing next time.', vi: 'Nhóm dự định bỏ qua bước kiểm thử tải ở lần tới.' },
    ],
    clueEn: 'Understatement ("Let’s just say… taught us a lot") is how fluent speakers refer to a rough setback diplomatically.',
    clueVi: 'Lối nói giảm nói tránh ("Let’s just say… taught us a lot") ngụ ý đợt chạy thật đã gặp trục trặc lớn.',
  },
  {
    contextEn: 'Negotiating project ownership across teams',
    contextVi: 'Thống nhất trách nhiệm giữa hai phòng ban',
    audioText: 'We’re happy to support the launch, provided the analytics sign-off stays squarely with the product team.',
    okEn: 'They will help only under a strict boundary: they refuse to own analytics approval.',
    okVi: 'Họ chỉ đồng ý hỗ trợ nếu giữ ranh giới rõ: không nhận trách nhiệm ký duyệt phần dữ liệu.',
    wrong: [
      { en: 'They volunteered to take over all analytics work permanently.', vi: 'Họ xung phong gánh toàn bộ mảng dữ liệu lâu dài.' },
      { en: 'They refused to collaborate on the launch at all.', vi: 'Họ từ chối hợp tác hoàn toàn trong đợt ra mắt.' },
    ],
    clueEn: '"Happy to…, provided…" expresses conditional agreement with a firm boundary.',
    clueVi: '"Provided…" đánh dấu sự đồng thuận có điều kiện cứng nhằm giữ ranh giới trách nhiệm.',
  },
  {
    contextEn: 'Manager giving feedback on a draft report',
    contextVi: 'Quản lý góp ý cho bản nháp báo cáo',
    audioText: 'The research is thorough—if you can bring the main recommendation up to page one, executives won’t have to hunt for it.',
    okEn: 'The conclusion is currently buried too deep and needs to move to the very top.',
    okVi: 'Bản báo cáo đang giấu kết luận quá sâu và cần đưa kiến nghị chính lên ngay trang đầu.',
    wrong: [
      { en: 'The report lacks enough research data.', vi: 'Bản báo cáo đang thiếu dữ liệu nghiên cứu.' },
      { en: 'Executives prefer reading long background sections first.', vi: 'Lãnh đạo thích đọc phần nền dài dòng trước.' },
    ],
    clueEn: '"Won’t have to hunt for it" gently flags poor structure while praising the research effort.',
    clueVi: 'Cụm "không phải đi tìm" là cách góp ý tinh tế rằng bố cục đang bị giấu ý chính.',
  },
];

export function buildImpliedMeaning(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): ImpliedMeaningItem[] {
  const pool =
    profile.stageIndex >= 4
      ? [...IMPLIED_BANK_ADVANCED, ...IMPLIED_BANK_INTERMEDIATE]
      : profile.stageIndex === 3
        ? [...IMPLIED_BANK_INTERMEDIATE.slice(0, 2), ...IMPLIED_BANK_ADVANCED.slice(0, 2)]
        : IMPLIED_BANK_INTERMEDIATE;

  const picked = deterministicShuffle(pool, `${lesson.id}-l13`).slice(0, 3);
  return picked.map((item, idx) => {
    const opts = deterministicShuffle(
      [
        { id: `imp-${idx}-ok`, textEn: item.okEn, textVi: item.okVi, isCorrect: true },
        ...item.wrong.map((w, wi) => ({
          id: `imp-${idx}-w-${wi}`,
          textEn: w.en,
          textVi: w.vi,
          isCorrect: false,
        })),
      ],
      `${lesson.id}-l13-opt-${idx}`
    );
    return {
      id: `${lesson.id}-l13-${idx}`,
      index: idx + 1,
      contextEn: item.contextEn,
      contextVi: item.contextVi,
      audioText: item.audioText,
      questionEn: 'What does the speaker REALLY imply?',
      questionVi: 'Ý ngầm thật sự của người nói là gì?',
      options: opts,
      clueEn: item.clueEn,
      clueVi: item.clueVi,
    };
  });
}

// ============================================================
// 8. S8: IDENTIFY MISSING INFORMATION (Information Gap Speaking · A0–B2)
// ============================================================
export interface InfoGapRow {
  id: string;
  fieldEn: string;
  fieldVi: string;
  givenValueEn?: string;
  givenValueVi?: string;
  isMissing: boolean;
  askPromptEn?: string;
  askPromptVi?: string;
  starterQuestionEn?: string;
  partnerAnswerAudioEn?: string;
  revealedValueEn?: string;
  revealedValueVi?: string;
}

export interface MissingInfoTask {
  id: string;
  cardTitleEn: string;
  cardTitleVi: string;
  partnerName: string;
  scenarioEn: string;
  scenarioVi: string;
  rows: InfoGapRow[];
}

interface MissingInfoTemplate {
  scenes: SceneAsset['key'][];
  cardTitleEn: string;
  cardTitleVi: string;
  partnerName: string;
  scenarioEn: string;
  scenarioVi: string;
  rows: Omit<InfoGapRow, 'id'>[];
}

const MISSING_INFO_TEMPLATES: MissingInfoTemplate[] = [
  {
    scenes: ['meeting', 'office', 'interview', 'milestone', 'skills', 'live'],
    cardTitleEn: 'Client Workshop Brief',
    cardTitleVi: 'Phiếu thông tin buổi Workshop',
    partnerName: 'Alex',
    scenarioEn: 'Three details are missing from your schedule. Speak a polite English question for each blank, then listen to Alex’s reply to fill it in.',
    scenarioVi: 'Lịch làm việc của bạn đang thiếu 3 ô thông tin. Hãy bấm micro nói câu hỏi bằng tiếng Anh cho từng ô trống, rồi bấm Nghe Alex trả lời để điền đủ bảng.',
    rows: [
      { fieldEn: 'Topic', fieldVi: 'Chủ đề', givenValueEn: 'Q3 Client Kickoff', givenValueVi: 'Khởi động dự án Quý 3', isMissing: false },
      {
        fieldEn: 'Start Time',
        fieldVi: 'Giờ bắt đầu',
        isMissing: true,
        askPromptEn: 'Ask Alex what time the workshop starts.',
        askPromptVi: 'Hỏi Alex xem buổi workshop bắt đầu lúc mấy giờ.',
        starterQuestionEn: 'What time does the workshop start?',
        partnerAnswerAudioEn: 'It starts at ten-thirty AM sharp, so let’s log in five minutes early.',
        revealedValueEn: '10:30 AM',
        revealedValueVi: '10:30 sáng',
      },
      { fieldEn: 'Host', fieldVi: 'Người điều phối', givenValueEn: 'Hannah Tran', givenValueVi: 'Hannah Trần', isMissing: false },
      {
        fieldEn: 'Location / Room',
        fieldVi: 'Phòng họp / Địa điểm',
        isMissing: true,
        askPromptEn: 'Ask where the session is being held.',
        askPromptVi: 'Hỏi xem buổi họp diễn ra ở phòng nào hoặc online.',
        starterQuestionEn: 'Where is the workshop taking place?',
        partnerAnswerAudioEn: 'We booked Meeting Room B on the fourth floor, with a backup Zoom link.',
        revealedValueEn: 'Room B · 4th Floor',
        revealedValueVi: 'Phòng B · Tầng 4',
      },
      {
        fieldEn: 'What to Bring',
        fieldVi: 'Cần chuẩn bị gì',
        isMissing: true,
        askPromptEn: 'Ask what you should prepare or bring.',
        askPromptVi: 'Hỏi xem bạn cần chuẩn bị hoặc mang theo tài liệu gì.',
        starterQuestionEn: 'Do I need to bring anything to the session?',
        partnerAnswerAudioEn: 'Just bring your laptop and two slides summarizing last month’s numbers.',
        revealedValueEn: 'Laptop + 2 summary slides',
        revealedValueVi: 'Laptop + 2 slide tóm tắt số liệu',
      },
    ],
  },
  {
    scenes: ['airport', 'directions', 'weather', 'fix'],
    cardTitleEn: 'Hotel & Airport Pickup Card',
    cardTitleVi: 'Phiếu đặt phòng & đưa đón sân bay',
    partnerName: 'Maya',
    scenarioEn: 'Your travel sheet has 3 blank fields. Ask Maya aloud in English to get each missing detail, then reveal her answer.',
    scenarioVi: 'Phiếu lịch trình du lịch của bạn bị trống 3 ô. Bấm micro đặt câu hỏi bằng tiếng Anh cho Maya, sau đó nghe câu trả lời để điền đầy đủ.',
    rows: [
      { fieldEn: 'Hotel Name', fieldVi: 'Tên khách sạn', givenValueEn: 'Riverside Boutique Hotel', givenValueVi: 'Khách sạn Riverside Boutique', isMissing: false },
      {
        fieldEn: 'Check-in Time',
        fieldVi: 'Giờ nhận phòng',
        isMissing: true,
        askPromptEn: 'Ask what time you can check in.',
        askPromptVi: 'Hỏi xem mấy giờ bạn có thể nhận phòng.',
        starterQuestionEn: 'What time can I check in?',
        partnerAnswerAudioEn: 'Standard check-in opens at two PM, and we can hold your luggage earlier.',
        revealedValueEn: '2:00 PM (luggage drop earlier)',
        revealedValueVi: '14:00 (gửi hành lý trước được)',
      },
      {
        fieldEn: 'Airport Shuttle Fee',
        fieldVi: 'Phí xe đưa đón sân bay',
        isMissing: true,
        askPromptEn: 'Ask how much the airport shuttle costs.',
        askPromptVi: 'Hỏi xem xe đưa đón sân bay giá bao nhiêu.',
        starterQuestionEn: 'How much does the airport shuttle cost?',
        partnerAnswerAudioEn: 'It is eighteen dollars one way, or free if you stay three nights.',
        revealedValueEn: '$18 one way (free for 3+ nights)',
        revealedValueVi: '$18 / lượt (miễn phí từ 3 đêm)',
      },
      { fieldEn: 'Breakfast', fieldVi: 'Bữa sáng', givenValueEn: 'Included (6:30–10:00 AM)', givenValueVi: 'Đã bao gồm (6:30–10:00)', isMissing: false },
      {
        fieldEn: 'Driver Meeting Point',
        fieldVi: 'Điểm hẹn tài xế',
        isMissing: true,
        askPromptEn: 'Ask where the driver will wait for you.',
        askPromptVi: 'Hỏi xem tài xế sẽ đứng chờ bạn ở cổng nào.',
        starterQuestionEn: 'Where will the driver meet me at the airport?',
        partnerAnswerAudioEn: 'He will wait right outside Arrival Gate 3 holding a blue sign with your name.',
        revealedValueEn: 'Outside Arrival Gate 3',
        revealedValueVi: 'Ngay ngoài Cửa đến số 3',
      },
    ],
  },
  {
    scenes: ['food', 'cafe', 'shopping', 'finance', 'family', 'home', 'hobbies', 'health', 'hello', 'phone', 'past', 'routine'],
    cardTitleEn: 'Weekend Meetup & Booking Card',
    cardTitleVi: 'Phiếu lịch hẹn cuối tuần',
    partnerName: 'Sam',
    scenarioEn: 'Your invitation card is missing 3 key details. Ask Sam complete English questions aloud, then listen to his reply.',
    scenarioVi: 'Thiệp hẹn cuối tuần đang bị khuyết 3 chi tiết quan trọng. Bấm micro nói câu hỏi bằng tiếng Anh cho từng ô trống, rồi nghe Sam trả lời.',
    rows: [
      { fieldEn: 'Activity', fieldVi: 'Hoạt động', givenValueEn: 'Coffee & Weekend Catch-up', givenValueVi: 'Cà phê & trò chuyện cuối tuần', isMissing: false },
      {
        fieldEn: 'Day & Time',
        fieldVi: 'Thứ & giờ hẹn',
        isMissing: true,
        askPromptEn: 'Ask Sam which day and time you are meeting.',
        askPromptVi: 'Hỏi Sam xem mình gặp nhau vào thứ mấy và mấy giờ.',
        starterQuestionEn: 'What day and time are we meeting?',
        partnerAnswerAudioEn: 'Let’s meet this Saturday morning at nine-fifteen.',
        revealedValueEn: 'Saturday · 9:15 AM',
        revealedValueVi: 'Thứ Bảy · 9:15 sáng',
      },
      {
        fieldEn: 'Exact Address',
        fieldVi: 'Địa chỉ quán',
        isMissing: true,
        askPromptEn: 'Ask where the place is located.',
        askPromptVi: 'Hỏi địa chỉ quán ở đâu.',
        starterQuestionEn: 'Where is the cafe located?',
        partnerAnswerAudioEn: 'It’s at twenty-four Maple Street, right across from the central park.',
        revealedValueEn: '24 Maple Street (across from the park)',
        revealedValueVi: '24 Maple Street (đối diện công viên)',
      },
      { fieldEn: 'Who’s Coming', fieldVi: 'Ai tham gia', givenValueEn: 'You, Sam & Linh', givenValueVi: 'Bạn, Sam & Linh', isMissing: false },
      {
        fieldEn: 'Parking / Transit',
        fieldVi: 'Gửi xe / Di chuyển',
        isMissing: true,
        askPromptEn: 'Ask whether parking or bus access is available nearby.',
        askPromptVi: 'Hỏi xem gần đó có chỗ gửi xe hoặc trạm xe buýt không.',
        starterQuestionEn: 'Is there parking or a bus stop nearby?',
        partnerAnswerAudioEn: 'Yes, free motorbike parking is behind the building, and Bus 12 stops right outside.',
        revealedValueEn: 'Free parking behind building / Bus 12',
        revealedValueVi: 'Gửi xe miễn phí sau nhà / Xe buýt số 12',
      },
    ],
  },
];

export function buildMissingInfoTask(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): MissingInfoTask {
  const scene = getLessonScene(lesson);
  const match = MISSING_INFO_TEMPLATES.find((t) => t.scenes.includes(scene.key));
  const chosen = match || MISSING_INFO_TEMPLATES[seedHash(`${lesson.id}-s8`) % MISSING_INFO_TEMPLATES.length];

  // For A0-A1 beginners, keep 2 missing rows so it feels super approachable; A2+ gets all 3
  let missingSeen = 0;
  const maxMissing = profile.stageIndex === 0 ? 2 : 3;

  const rows: InfoGapRow[] = chosen.rows.map((r, idx) => {
    if (r.isMissing) {
      missingSeen += 1;
      if (missingSeen > maxMissing) {
        return {
          id: `${lesson.id}-gap-${idx}`,
          fieldEn: r.fieldEn,
          fieldVi: r.fieldVi,
          givenValueEn: r.revealedValueEn,
          givenValueVi: r.revealedValueVi,
          isMissing: false,
        };
      }
    }
    return { id: `${lesson.id}-gap-${idx}`, ...r };
  });

  return {
    id: `${lesson.id}-s8`,
    cardTitleEn: `${chosen.cardTitleEn} · ${lesson.title.en}`,
    cardTitleVi: `${chosen.cardTitleVi}`,
    partnerName: chosen.partnerName,
    scenarioEn: chosen.scenarioEn,
    scenarioVi: chosen.scenarioVi,
    rows,
  };
}

// ============================================================
// 9. S9: 4-STEP GUIDED STORYTELLING (A0–B2)
// ============================================================
export interface StoryBeat {
  step: number;
  labelEn: string;
  labelVi: string;
  connectorEn: string;
  promptEn: string;
  promptVi: string;
}

export interface StorytellingTask {
  id: string;
  titleEn: string;
  titleVi: string;
  targetSec: number;
  beats: StoryBeat[];
  modelOpeningEn: string;
}

export function buildStorytellingTask(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): StorytellingTask {
  const scene = getLessonScene(lesson);
  const kw1 = cleanPhrase(lesson.vocab[0]?.word || 'everyday plan');
  const kw2 = cleanPhrase(lesson.vocab[1]?.word || 'quick solution');
  const isUpper = profile.stageIndex >= 2;

  return {
    id: `${lesson.id}-s9`,
    titleEn: `Tell a real 4-step story about: ${scene.labelEn} (${lesson.title.en})`,
    titleVi: `Kể một câu chuyện thật theo 4 bước gắn với chủ đề: ${lesson.title.vi}`,
    targetSec: Math.min(75, Math.max(35, profile.soloSpeakingSec)),
    modelOpeningEn: isUpper
      ? `A couple of weeks ago, I had a memorable moment with ${kw1}…`
      : `Last week, I had a simple story about ${kw1}. First, I…`,
    beats: [
      {
        step: 1,
        labelEn: 'Setting',
        labelVi: 'Bối cảnh',
        connectorEn: isUpper ? 'Recently / A while back,' : 'First / Last week,',
        promptEn: `Say when and where it happened (${scene.labelEn.toLowerCase()}).`,
        promptVi: `Nêu thời gian, địa điểm và bạn đang đi cùng ai (${scene.labelVi.toLowerCase()}).`,
      },
      {
        step: 2,
        labelEn: 'Main Event',
        labelVi: 'Diễn biến',
        connectorEn: isUpper ? 'At first / Before long,' : 'Next / Then,',
        promptEn: `Describe what you planned to do using "${kw1}".`,
        promptVi: `Kể điều bạn dự định làm (thử lồng cụm "${kw1}").`,
      },
      {
        step: 3,
        labelEn: 'Twist / Detail',
        labelVi: 'Điểm đáng nhớ',
        connectorEn: isUpper ? 'Unexpectedly / However,' : 'Suddenly / But then,',
        promptEn: `Share one small surprise, challenge, or turning point ("${kw2}").`,
        promptVi: `Kể một chi tiết bất ngờ hoặc khó khăn nhỏ xảy ra (gợi ý: "${kw2}").`,
      },
      {
        step: 4,
        labelEn: 'Outcome',
        labelVi: 'Kết quả & cảm nhận',
        connectorEn: isUpper ? 'In the end / Looking back,' : 'Finally / In the end,',
        promptEn: 'Wrap up how it ended and what you learned or felt.',
        promptVi: 'Chốt lại kết quả cuối cùng và cảm nhận hoặc bài học của bạn.',
      },
    ],
  };
}

// ============================================================
// 10. S10: INFORMATION TRANSFER — LISTEN/READ & RETELL (A2+–C2)
// ============================================================
export interface InfoTransferTask {
  id: string;
  audienceEn: string;
  audienceVi: string;
  sourceAudioEn: string;
  headlineEn: string;
  headlineVi: string;
  facts: Array<{ labelEn: string; labelVi: string; valueEn: string; valueVi: string }>;
  missionEn: string;
  missionVi: string;
  paraphraseTipsEn: string[];
  targetSec: number;
  hideNotesByDefault: boolean;
}

export function buildInfoTransferTask(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): InfoTransferTask {
  const scene = getLessonScene(lesson);
  const v1 = cleanPhrase(lesson.vocab[0]?.word || 'key priority');
  const v2 = cleanPhrase(lesson.vocab[1]?.word || 'practical change');
  const v3 = cleanPhrase(lesson.vocab[2]?.word || 'clear follow-up');
  const line1 = lesson.audioScript[0]?.text || `Today’s focus is ${lesson.title.en}.`;
  const line2 = lesson.audioScript[1]?.text || `The key point is making ${v1} clear for everyone.`;
  const line3 = lesson.audioScript[2]?.text || `As a next step, we should apply ${v2} this week.`;
  const isAdvanced = profile.stageIndex >= 4;

  const sourceAudioEn = `${line1} ${line2} ${line3}`;

  return {
    id: `${lesson.id}-s10`,
    audienceEn: isAdvanced
      ? 'Brief a busy director in 60–90 seconds (executive summary)'
      : 'Update a teammate who missed the conversation (45–60 seconds)',
    audienceVi: isAdvanced
      ? 'Tóm tắt lại cho sếp/đối tác bận rộn trong 60–90 giây bằng lời của chính bạn'
      : 'Thuật lại ngắn gọn cho đồng nghiệp/bạn bè vắng mặt (45–60 giây, không đọc nguyên văn)',
    sourceAudioEn,
    headlineEn: `${scene.labelEn} · ${lesson.title.en}`,
    headlineVi: `${scene.labelVi} · ${lesson.title.vi}`,
    facts: [
      {
        labelEn: 'Context',
        labelVi: 'Bối cảnh',
        valueEn: lesson.goal.en,
        valueVi: lesson.goal.vi,
      },
      {
        labelEn: 'Key Point 1',
        labelVi: 'Ý chính 1',
        valueEn: line1,
        valueVi: line1,
      },
      {
        labelEn: 'Key Point 2',
        labelVi: 'Ý chính 2',
        valueEn: line2,
        valueVi: line2,
      },
      {
        labelEn: 'Focus Terms',
        labelVi: 'Từ khóa cần chuyển tải',
        valueEn: `${v1} · ${v2} · ${v3}`,
        valueVi: `${v1} · ${v2} · ${v3}`,
      },
    ],
    missionEn: isAdvanced
      ? 'Listen to the source brief, hide the notes, and synthesize the core takeaway plus your recommendation in your own words.'
      : 'Listen to the source clip or scan the 4 facts below, then retell the main message naturally in your own words.',
    missionVi: isAdvanced
      ? 'Nghe bản tin nguồn, ẩn bảng ghi chú và tổng hợp lại cốt lõi + đề xuất bằng cách diễn đạt của riêng bạn.'
      : 'Nghe đoạn nguồn hoặc xem nhanh 4 dòng dữ liệu dưới đây, sau đó thuật lại mạch lạc bằng lời của bạn (tránh đọc chép nguyên văn).',
    paraphraseTipsEn: isAdvanced
      ? [
          'Open with the bottom line: "To sum up the core issue…"',
          'Connect cause & impact: "What this means in practice is…"',
          'Close with one clear next step: "My recommendation is that we…"',
        ]
      : [
          'Start smoothly: "Basically, the main update is…"',
          'Highlight the key detail: "The important part to note is…"',
          'End clearly: "So the next step is to…"',
        ],
    targetSec: Math.min(90, Math.max(45, profile.soloSpeakingSec)),
    hideNotesByDefault: profile.stageIndex >= 4,
  };
}

// ============================================================
// 11. S12 / S13: STRUCTURED PRESENTATION (PREP / STAR) + TOUGH Q&A (B1–C2)
// ============================================================
export interface StructuredPresentationTask {
  id: string;
  framework: 'PREP' | 'STAR';
  topicEn: string;
  topicVi: string;
  targetSec: number;
  blocks: Array<{
    code: string;
    nameEn: string;
    nameVi: string;
    guideEn: string;
    guideVi: string;
    starterEn: string;
  }>;
  followUpQa?: {
    interviewerName: string;
    questionEn: string;
    questionVi: string;
    targetSec: number;
    tacticEn: string;
    tacticVi: string;
  };
}

export function buildStructuredPresentation(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): StructuredPresentationTask {
  const useStar = (lesson.weekNumber + lesson.dayNumber) % 2 === 1;
  const kw1 = cleanPhrase(lesson.vocab[0]?.word || 'core approach');
  const kw2 = cleanPhrase(lesson.vocab[1]?.word || 'real impact');
  const isAdvanced = profile.stageIndex >= 4;

  const blocks = useStar
    ? [
        {
          code: 'S',
          nameEn: 'Situation',
          nameVi: 'Tình huống',
          guideEn: `Set the real context related to "${lesson.title.en}".`,
          guideVi: `Nêu ngắn gọn bối cảnh thật gắn với "${lesson.title.vi}".`,
          starterEn: 'A recent situation I handled involved…',
        },
        {
          code: 'T',
          nameEn: 'Task',
          nameVi: 'Mục tiêu / Thách thức',
          guideEn: 'Explain what you needed to achieve and why it mattered.',
          guideVi: 'Nêu rõ vấn đề hoặc mục tiêu bạn cần giải quyết.',
          starterEn: 'My main responsibility was to…',
        },
        {
          code: 'A',
          nameEn: 'Action',
          nameVi: 'Hành động cụ thể',
          guideEn: `Walk through 2 clear steps you took (try using "${kw1}").`,
          guideVi: `Kể 2 bước hành động cụ thể bạn đã làm (lồng cụm "${kw1}").`,
          starterEn: 'First, I decided to… and then I…',
        },
        {
          code: 'R',
          nameEn: 'Result',
          nameVi: 'Kết quả & Bài học',
          guideEn: `Share the measurable outcome or takeaway ("${kw2}").`,
          guideVi: `Chốt kết quả đo được hoặc bài học rút ra ("${kw2}").`,
          starterEn: 'As a result, we managed to…',
        },
      ]
    : [
        {
          code: 'P',
          nameEn: 'Point',
          nameVi: 'Luận điểm chính',
          guideEn: `State your clear stance on "${lesson.title.en}" in 1 sentence.`,
          guideVi: `Nêu thẳng quan điểm chính của bạn về "${lesson.title.vi}" trong 1 câu.`,
          starterEn: isAdvanced
            ? 'My core view on this is that…'
            : 'In my view, the most effective approach is…',
        },
        {
          code: 'R',
          nameEn: 'Reason',
          nameVi: 'Lý do thuyết phục',
          guideEn: `Explain WHY it matters using "${kw1}".`,
          guideVi: `Giải thích 1–2 lý do chính (gợi ý dùng "${kw1}").`,
          starterEn: 'The main reason is that…',
        },
        {
          code: 'E',
          nameEn: 'Example',
          nameVi: 'Ví dụ thực tế',
          guideEn: `Back it up with a concrete work or daily example ("${kw2}").`,
          guideVi: `Đưa 1 ví dụ cụ thể trong công việc hoặc đời sống ("${kw2}").`,
          starterEn: 'For instance, in my own experience…',
        },
        {
          code: 'P',
          nameEn: 'Point (Wrap-up)',
          nameVi: 'Chốt lại thông điệp',
          guideEn: 'Restate your takeaway crisply with one call to action.',
          guideVi: 'Nhấn lại thông điệp cuối cùng để người nghe nhớ ngay.',
          starterEn: 'So overall, that is why I recommend…',
        },
      ];

  const qaPrompts = [
    {
      name: 'Director Claire',
      en: 'Fair point—but what if a skeptical stakeholder says this takes too much time and budget right now?',
      vi: 'Quan điểm hay đấy—nhưng nếu một bên liên quan phản đối rằng cách này tốn quá nhiều thời gian và chi phí lúc này thì bạn đáp sao?',
      tacticEn: 'Acknowledge the concern first ("That is a valid concern…"), then offer a small low-risk pilot.',
      tacticVi: 'Ghi nhận lo ngại trước ("That is a valid concern…"), rồi đề xuất thử nghiệm nhỏ ít rủi ro.',
    },
    {
      name: 'Client Marcus',
      en: 'Sounds solid in theory. What is the single biggest risk if this goes wrong, and how would you prevent it?',
      vi: 'Nghe lý thuyết rất ổn. Vậy rủi ro lớn nhất nếu triển khai trục trặc là gì, và bạn phòng ngừa ra sao?',
      tacticEn: 'Name one realistic risk transparently, then immediately pair it with a concrete safeguard.',
      tacticVi: 'Chỉ thẳng 1 rủi ro thực tế, rồi nối ngay biện pháp phòng ngừa cụ thể.',
    },
    {
      name: 'Lead Reviewer Linh',
      en: 'If you had to cut your plan in half to deliver results in one week, which part would you keep first?',
      vi: 'Nếu buộc phải cắt một nửa kế hoạch để có kết quả ngay trong 1 tuần, bạn giữ lại phần nào đầu tiên?',
      tacticEn: 'Prioritize ruthlessly: state the #1 highest-leverage action and explain what can safely wait.',
      tacticVi: 'Chốt dứt khoát 1 ưu tiên tác động lớn nhất và nói rõ phần nào có thể lùi lại an toàn.',
    },
  ];

  const qa = pickSeeded(qaPrompts, `${lesson.id}-s12-qa`);

  return {
    id: `${lesson.id}-s12`,
    framework: useStar ? 'STAR' : 'PREP',
    topicEn: useStar
      ? `Deliver a structured STAR story connected to: ${lesson.title.en}`
      : `Deliver a crisp PREP mini-presentation on: ${lesson.title.en}`,
    topicVi: useStar
      ? `Trình bày câu chuyện thực tế theo khung STAR gắn với: ${lesson.title.vi}`
      : `Trình bày bài nói ngắn mạch lạc theo khung PREP về: ${lesson.title.vi}`,
    targetSec: Math.min(120, Math.max(60, profile.soloSpeakingSec)),
    blocks,
    followUpQa:
      profile.stageIndex >= 3
        ? {
            interviewerName: qa.name,
            questionEn: qa.en,
            questionVi: qa.vi,
            targetSec: profile.followUpSec || 35,
            tacticEn: qa.tacticEn,
            tacticVi: qa.tacticVi,
          }
        : undefined,
  };
}
