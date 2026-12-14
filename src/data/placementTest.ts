export type CefrBand = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type PlacementSkill = 'listening' | 'grammar' | 'usage';
export type PlacementQuestionType = 'mcq' | 'audio-fill' | 'open-cloze' | 'sentence-build';

export interface PlacementQuestion {
  id: string;
  band: CefrBand;
  type: PlacementQuestionType;
  weekTag: { vi: string; en: string };
  skill: PlacementSkill;
  prompt: { vi: string; en: string };
  audioText?: string;
  audioRate?: number;
  maxAudioPlays?: number;
  /** Used for mcq */
  options?: { id: string; text: string; textEn?: string }[];
  correctOptionId?: string;
  /** Used for audio-fill and open-cloze */
  beforeBlank?: string;
  afterBlank?: string;
  acceptedAnswers?: string[];
  inputPlaceholder?: { vi: string; en: string };
  /** Used for sentence-build */
  wordTiles?: string[];
  targetSentence?: string;
  distractorCount?: number;
  explanation: { vi: string; en: string };
}

export interface SkillBreakdownItem {
  skill: PlacementSkill;
  correct: number;
  total: number;
}

export interface BandBreakdownItem {
  band: CefrBand;
  correct: number;
  total: number;
  passed: boolean;
}

export interface PlacementResult {
  /** Normalized 0..12 score for cloud profile compatibility */
  score: number;
  /** Always 12 for legacy cloud score compatibility */
  total: number;
  /** Exact number of correct answers on the 16-question diagnostic */
  rawScore?: number;
  rawTotal?: number;
  skippedCount?: number;
  recommendedWeek: number;
  cefrBand: CefrBand;
  levelLabel: string;
  weekTitle: { vi: string; en: string };
  headline: { vi: string; en: string };
  advice: { vi: string; en: string };
  listeningNote?: { vi: string; en: string };
  recommendedLessonId: string;
  ctaLabel: { vi: string; en: string };
  skillBreakdown?: SkillBreakdownItem[];
  bandBreakdown?: BandBreakdownItem[];
}

export const UNSURE_OPTION_ID = '__unsure__';

export const CEFR_BAND_ORDER: CefrBand[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function normalizePlacementText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u2018\u2019`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isPlacementAnswerCorrect(q: PlacementQuestion, rawAnswer?: string): boolean {
  if (!rawAnswer || rawAnswer === UNSURE_OPTION_ID) return false;
  if (q.type === 'mcq') {
    return rawAnswer === q.correctOptionId;
  }
  const normalized = normalizePlacementText(rawAnswer);
  if (!normalized) return false;

  if (q.type === 'sentence-build') {
    const target = normalizePlacementText(q.targetSentence || '');
    return target.length > 0 && normalized === target;
  }

  const accepted = q.acceptedAnswers || [];
  return accepted.some((ans) => normalizePlacementText(ans) === normalized);
}

export function getCorrectAnswerDisplay(
  q: PlacementQuestion,
  languageMode: 'vi' | 'bilingual' | 'en'
): string {
  if (q.type === 'mcq' && q.options) {
    const opt = q.options.find((o) => o.id === q.correctOptionId);
    if (!opt) return '';
    return languageMode === 'en' ? opt.textEn || opt.text : opt.text;
  }
  if (q.type === 'sentence-build') {
    return q.targetSentence || '';
  }
  return q.acceptedAnswers?.[0] || '';
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // ===================== A0 (2 questions: 1 gentle MCQ + 1 Sentence Build) =====================
  {
    id: 'p1',
    band: 'A0',
    type: 'mcq',
    weekTag: { vi: 'A0 · Nghe hiểu cơ bản', en: 'A0 · Basic Listening' },
    skill: 'listening',
    prompt: {
      vi: 'Nghe đoạn giới thiệu ngắn rồi chọn đáp án đúng: Linh chia sẻ những thông tin nào?',
      en: 'Listen to the short introduction: which details does Linh share?',
    },
    audioText: "Hi! I'm Linh. I live in Da Nang and I work at a bank.",
    audioRate: 0.92,
    maxAudioPlays: 3,
    options: [
      { id: 'a', text: 'Tên, nơi đang sống và chỗ làm việc', textEn: 'Her name, city, and workplace' },
      { id: 'b', text: 'Tên, độ tuổi và sở thích cuối tuần', textEn: 'Her name, age, and weekend hobby' },
      { id: 'c', text: 'Tên, quê quán và trường đại học', textEn: 'Her name, hometown, and university' },
      { id: 'd', text: 'Tên, số điện thoại và giờ đi làm', textEn: 'Her name, phone number, and work hours' },
    ],
    correctOptionId: 'a',
    explanation: {
      vi: 'Linh nói tên ("I\'m Linh"), nơi sống ("live in Da Nang") và nơi làm việc ("work at a bank").',
      en: 'Linh shares her name, city (Da Nang), and workplace (a bank).',
    },
  },
  {
    id: 'p2',
    band: 'A0',
    type: 'sentence-build',
    weekTag: { vi: 'A0 · Ghép câu nền tảng', en: 'A0 · Sentence Building' },
    skill: 'grammar',
    prompt: {
      vi: 'Bấm lần lượt các thẻ từ bên dưới để ghép thành câu đúng nghĩa: “Có một chiếc bàn nhỏ trong phòng của tôi.”',
      en: 'Tap the word tiles in order to build: “There is a small desk in my room.”',
    },
    wordTiles: ['in', 'small', 'There', 'my room', 'is', 'a', 'desk'],
    targetSentence: 'There is a small desk in my room',
    distractorCount: 0,
    explanation: {
      vi: 'Cấu trúc cơ bản chỉ sự tồn tại với danh từ số ít: "There is + a small desk + in my room."',
      en: 'Basic singular existential pattern: "There is a small desk in my room."',
    },
  },

  // ===================== A1 (2 questions: 1 Audio Fill + 1 Open Cloze) =====================
  {
    id: 'p3',
    band: 'A1',
    type: 'audio-fill',
    weekTag: { vi: 'A1 · Nghe điền từ thực tế', en: 'A1 · Listening Gap-Fill' },
    skill: 'listening',
    prompt: {
      vi: 'Nghe lời gọi món ở quán cà phê rồi gõ chính xác 2 từ còn thiếu (không cần viết hoa):',
      en: 'Listen to the café order and type the exact 2 missing words:',
    },
    audioText: 'Excuse me, could I get an iced latte with oat milk and less sugar, please?',
    audioRate: 0.94,
    maxAudioPlays: 3,
    beforeBlank: 'An iced latte with',
    afterBlank: 'and less sugar.',
    acceptedAnswers: ['oat milk'],
    inputPlaceholder: { vi: 'Gõ 2 từ bạn nghe được…', en: 'Type the 2 words you hear…' },
    explanation: {
      vi: 'Người nói gọi “an iced latte with oat milk and less sugar” (latte đá với sữa yến mạch và ít đường).',
      en: 'The speaker asks for “oat milk” in their iced latte.',
    },
  },
  {
    id: 'p4',
    band: 'A1',
    type: 'open-cloze',
    weekTag: { vi: 'A1 · Tự điền động từ quá khứ', en: 'A1 · Past Simple Recall' },
    skill: 'grammar',
    prompt: {
      vi: 'Điền 1 động từ thì quá khứ đơn phù hợp để hoàn thành câu (kể về việc tối qua về nhà sớm):',
      en: 'Type 1 past-simple verb to complete the sentence naturally:',
    },
    beforeBlank: 'Yesterday I had dinner with my friend and',
    afterBlank: 'home early.',
    acceptedAnswers: ['went', 'got', 'came', 'headed', 'walked', 'drove', 'returned'],
    inputPlaceholder: { vi: 'Gõ 1 động từ quá khứ…', en: 'Type 1 past verb…' },
    explanation: {
      vi: 'Kể việc đã xảy ra tối qua ("Yesterday") dùng quá khứ đơn: "went home early" (hoặc "got / came / headed home early").',
      en: 'Simple past irregular verb: "went home early" (also accepts got / came / headed / walked / returned).',
    },
  },

  // ===================== A2 (2 questions: 1 Audio Fill + 1 Sentence Build with Trap) =====================
  {
    id: 'p5',
    band: 'A2',
    type: 'audio-fill',
    weekTag: { vi: 'A2 · Nghe bắt chi tiết hẹn gặp', en: 'A2 · Practical Listening Fill' },
    skill: 'listening',
    prompt: {
      vi: 'Nghe tin nhắn thoại và điền đúng 2 từ chỉ địa điểm hai người hẹn gặp lúc 6:15:',
      en: 'Listen to the voice message and type the exact 2-word meeting spot:',
    },
    audioText:
      "Hey, the train leaves at six thirty, so let's meet by the ticket machine at six fifteen to grab coffee first.",
    audioRate: 0.96,
    maxAudioPlays: 3,
    beforeBlank: "Let's meet by the",
    afterBlank: 'at 6:15 before grabbing coffee.',
    acceptedAnswers: ['ticket machine'],
    inputPlaceholder: { vi: 'Gõ 2 từ địa điểm nghe được…', en: 'Type the 2-word spot…' },
    explanation: {
      vi: 'Người nói hẹn gặp cạnh “ticket machine” (máy bán vé) lúc 6:15 trước khi tàu chạy lúc 6:30.',
      en: 'The speaker suggests meeting by the “ticket machine” at 6:15.',
    },
  },
  {
    id: 'p6',
    band: 'A2',
    type: 'sentence-build',
    weekTag: { vi: 'A2 · Hiện tại hoàn thành (có 1 từ thừa)', en: 'A2 · Present Perfect Build (1 extra tile)' },
    skill: 'grammar',
    prompt: {
      vi: 'Ghép thành câu đúng nghĩa: “Tôi đã làm việc ở đây được ba năm.” (Lưu ý: có 1 thẻ từ bẫy cần bỏ lại!)',
      en: 'Build the accurate sentence: “I’ve worked here for three years.” (Note: leave 1 distractor tile unused!)',
    },
    wordTiles: ['since', 'three years', 'worked', "I've", 'for', 'here'],
    targetSentence: "I've worked here for three years",
    distractorCount: 1,
    explanation: {
      vi: 'Với khoảng thời gian ("three years") phải dùng "for", không dùng "since" (dùng cho mốc thời gian như 2022).',
      en: 'Use "for" with a duration ("three years") and leave out the distractor "since".',
    },
  },

  // ===================== B1 (3 questions: Audio Fill + Sentence Build w/ Trap + Open Cloze) =====================
  {
    id: 'p7',
    band: 'B1',
    type: 'audio-fill',
    weekTag: { vi: 'B1 · Nghe cập nhật công việc', en: 'B1 · Workplace Listening Fill' },
    skill: 'listening',
    prompt: {
      vi: 'Nghe đồng nghiệp cập nhật lịch họp rồi gõ đúng 1 động từ còn thiếu bạn nghe được:',
      en: 'Listen to your colleague’s update and type the exact 1 missing verb you hear:',
    },
    audioText:
      'We had to reschedule the client review to Thursday afternoon because the design team is still finalizing the prototype.',
    audioRate: 0.98,
    maxAudioPlays: 3,
    beforeBlank: 'We had to',
    afterBlank: 'the client review to Thursday afternoon.',
    acceptedAnswers: ['reschedule'],
    inputPlaceholder: { vi: 'Gõ 1 động từ bạn nghe được…', en: 'Type the exact verb you hear…' },
    explanation: {
      vi: 'Động từ trong audio là "reschedule" (dời lịch sang thời điểm khác).',
      en: 'The speaker says they had to “reschedule” the client review to Thursday afternoon.',
    },
  },
  {
    id: 'p8',
    band: 'B1',
    type: 'sentence-build',
    weekTag: { vi: 'B1 · Câu hỏi gián tiếp lịch sự (có 1 từ thừa)', en: 'B1 · Indirect Question (1 extra tile)' },
    skill: 'grammar',
    prompt: {
      vi: 'Ghép thành câu hỏi lịch sự đúng ngữ pháp: “Bạn có thể cho mình biết mấy giờ tàu chạy không?” (Có 1 từ bẫy cần bỏ lại!)',
      en: 'Build the polite indirect question accurately (leave 1 distractor tile unused!):',
    },
    wordTiles: ['does', 'what time', 'Could you', 'leaves', 'tell me', 'the train'],
    targetSentence: 'Could you tell me what time the train leaves',
    distractorCount: 1,
    explanation: {
      vi: 'Trong câu hỏi gián tiếp sau "Could you tell me...", trật tự giữ như câu trần thuật ("what time the train leaves"), KHÔNG mượn trợ động từ "does".',
      en: 'Indirect questions keep statement word order ("what time the train leaves") without "does".',
    },
  },
  {
    id: 'p9',
    band: 'B1',
    type: 'open-cloze',
    weekTag: { vi: 'B1 · Cụm động từ giao tiếp', en: 'B1 · Phrasal Verb Recall' },
    skill: 'usage',
    prompt: {
      vi: 'Điền đúng 1 giới từ để diễn đạt ý “gọi hai lần nhưng không kết nối được với nhà cung cấp”:',
      en: 'Type 1 particle to mean “couldn’t connect by phone”:',
    },
    beforeBlank: "I called the supplier twice, but I couldn't get",
    afterBlank: ', so I left a message.',
    acceptedAnswers: ['through'],
    inputPlaceholder: { vi: 'Gõ 1 từ còn thiếu…', en: 'Type 1 missing word…' },
    explanation: {
      vi: '"Get through (to someone)" = kết nối được qua điện thoại.',
      en: '"Get through" is the natural phrasal verb for connecting by phone.',
    },
  },

  // ===================== B2 (3 questions: Audio Fill + Anti-Trick Register MCQ + Open Cloze) =====================
  {
    id: 'p10',
    band: 'B2',
    type: 'audio-fill',
    weekTag: { vi: 'B2 · Nghe thái độ & sắc thái người nói', en: 'B2 · Nuanced Listening Fill' },
    skill: 'listening',
    prompt: {
      vi: 'Nghe quản lý nhận xét về chiến dịch mới và gõ đúng 1 tính từ trong audio thể hiện thái độ “còn ngần ngại / chưa muốn”:',
      en: 'Listen to the manager’s assessment and type the exact 1 adjective meaning “hesitant / unwilling”:',
    },
    audioText:
      'On paper, the campaign doubled sign-ups, which looks impressive. Still, until we see whether those users stick around past day thirty, I am reluctant to scale the ad spend.',
    audioRate: 1.0,
    maxAudioPlays: 3,
    beforeBlank: 'Until we see 30-day retention, I am',
    afterBlank: 'to scale the ad spend.',
    acceptedAnswers: ['reluctant'],
    inputPlaceholder: { vi: 'Gõ 1 tính từ bạn nghe được…', en: 'Type the exact adjective…' },
    explanation: {
      vi: 'Người nói dùng tính từ "reluctant" ("I am reluctant to scale the ad spend") để diễn đạt sự thận trọng, chưa sẵn sàng tăng chi.',
      en: 'The manager says “I am reluctant to scale the ad spend” until 30-day retention is proven.',
    },
  },
  {
    id: 'p11',
    band: 'B2',
    type: 'mcq',
    weekTag: { vi: 'B2 · Văn phong phản biện tinh tế', en: 'B2 · Diplomatic Register' },
    skill: 'usage',
    prompt: {
      vi: 'Cả 4 câu dưới đây đều đúng ngữ pháp. Câu nào dùng sắc thái chuyên nghiệp, khách quan và khéo léo nhất khi phản biện trong cuộc họp với khách hàng?',
      en: 'All four sentences are grammatical. Which one strikes the most constructive, diplomatic B2 tone in a client meeting?',
    },
    options: [
      {
        id: 'a',
        text: 'The timeline has clear appeal, yet we should verify the data before locking it in.',
      },
      {
        id: 'b',
        text: 'The timeline looks totally unrealistic, so we cannot possibly endorse it right now.',
      },
      {
        id: 'c',
        text: 'The timeline might maybe work, I guess, if nobody runs into any weird surprises.',
      },
      {
        id: 'd',
        text: 'The timeline was poorly planned, though we will wait for your team to fix it.',
      },
    ],
    correctOptionId: 'a',
    explanation: {
      vi: 'Đáp án A công nhận điểm mạnh ("clear appeal") rồi đề xuất bước xác minh khách quan ("verify the data before locking it in") — tránh giọng công kích (B, D) hoặc quá thiếu chắc chắn (C).',
      en: 'Option A balances genuine acknowledgment with a concrete verification step, avoiding blunt dismissal (B, D) or overly casual hedging (C).',
    },
  },
  {
    id: 'p12',
    band: 'B2',
    type: 'open-cloze',
    weekTag: { vi: 'B2 · Kết hợp từ (Collocation)', en: 'B2 · Collocation Recall' },
    skill: 'usage',
    prompt: {
      vi: 'Điền 1 động từ kết hợp tự nhiên nhất với “the gap” (thu hẹp / nối liền khoảng cách giữa trường nông thôn và thành thị):',
      en: 'Type 1 verb that collocates naturally with “the gap”:',
    },
    beforeBlank: 'The new program is designed to',
    afterBlank: 'the gap between rural and urban schools.',
    acceptedAnswers: ['bridge', 'narrow', 'close', 'reduce'],
    inputPlaceholder: { vi: 'Gõ 1 động từ phù hợp…', en: 'Type 1 natural verb…' },
    explanation: {
      vi: 'Cụm từ tự nhiên nhất là "bridge the gap" (hoặc "narrow / close the gap").',
      en: '"Bridge the gap" (as well as "narrow / close the gap") is the standard B2 collocation.',
    },
  },

  // ===================== C1 (2 questions: Audio Fill + Sentence Build Inversion w/ Trap) =====================
  {
    id: 'p13',
    band: 'C1',
    type: 'audio-fill',
    weekTag: { vi: 'C1 · Nghe từ vựng chuyên sâu', en: 'C1 · Executive Listening Fill' },
    skill: 'listening',
    prompt: {
      vi: 'Nghe đồng nghiệp rút kinh nghiệm sự cố quý 1 và gõ đúng 1 danh từ chỉ “nút thắt / điểm nghẽn” bạn nghe được:',
      en: 'Listen to the Q1 debrief and type the exact 1 noun meaning “a point of congestion/delay”:',
    },
    audioText:
      'Had we flagged the compliance bottleneck in Q1, we would not be scrambling now — so make sure Legal signs off in writing before tomorrow.',
    audioRate: 1.02,
    maxAudioPlays: 3,
    beforeBlank: 'Had we flagged the compliance',
    afterBlank: 'in Q1, we would not be scrambling now.',
    acceptedAnswers: ['bottleneck', 'bottlenecks'],
    inputPlaceholder: { vi: 'Gõ 1 danh từ bạn nghe được…', en: 'Type the exact noun you hear…' },
    explanation: {
      vi: 'Danh từ trong audio là "bottleneck" ("compliance bottleneck" = điểm nghẽn về quy trình tuân thủ).',
      en: 'The speaker refers to a “compliance bottleneck” that should have been flagged in Q1.',
    },
  },
  {
    id: 'p14',
    band: 'C1',
    type: 'sentence-build',
    weekTag: { vi: 'C1 · Đảo ngữ phủ định đầu câu (có 1 từ thừa)', en: 'C1 · Negative Inversion (1 extra tile)' },
    skill: 'grammar',
    prompt: {
      vi: 'Ghép thành câu đảo ngữ chuẩn C1 (ý: “Hiếm khi nào chúng tôi thấy tỷ lệ giữ chân cao đến vậy” — bỏ lại 1 từ bẫy!):',
      en: 'Build the accurate C1 fronted-inversion sentence (leave 1 distractor tile unused!):',
    },
    wordTiles: ['did', 'strong retention', 'we', 'Rarely', 'such', 'have', 'seen'],
    targetSentence: 'Rarely have we seen such strong retention',
    distractorCount: 1,
    explanation: {
      vi: 'Sau trạng từ phủ định đầu câu "Rarely" phải đảo trợ động từ lên trước chủ ngữ: "Rarely have we seen..." (phân từ 2 "seen" đi với "have", loại bỏ bẫy "did").',
      en: 'Fronted "Rarely" triggers auxiliary inversion with past participle "seen": "Rarely have we seen such strong retention."',
    },
  },

  // ===================== C2 (2 questions: Precision Lexical MCQ + Subjunctive Open Cloze) =====================
  {
    id: 'p15',
    band: 'C2',
    type: 'mcq',
    weekTag: { vi: 'C2 · Sắc thái từ vựng tinh tế', en: 'C2 · Lexical Precision' },
    skill: 'usage',
    prompt: {
      vi: 'Chọn tính từ khớp sắc thái nhất: “Her critique was _______ — incisive enough to expose the flaw, yet measured enough to keep the team aligned.”',
      en: 'Choose the exact C2 adjective: “Her critique was _______ — incisive enough to expose the flaw, yet measured enough to keep the team aligned.”',
    },
    options: [
      { id: 'a', text: 'judicious' },
      { id: 'b', text: 'scathing' },
      { id: 'c', text: 'flippant' },
      { id: 'd', text: 'capricious' },
    ],
    correctOptionId: 'a',
    explanation: {
      vi: '"Judicious" = sáng suốt, chừng mực — khớp với "incisive yet measured". "Scathing" quá gay gắt, "flippant" cợt nhả, "capricious" thất thường.',
      en: '"Judicious" means showing sharp judgment with restraint; "scathing" is harsh, "flippant" dismissive, "capricious" erratic.',
    },
  },
  {
    id: 'p16',
    band: 'C2',
    type: 'open-cloze',
    weekTag: { vi: 'C2 · Thức giả định trang trọng', en: 'C2 · Mandative Subjunctive' },
    skill: 'grammar',
    prompt: {
      vi: 'Điền đúng 1 từ theo thức giả định trang trọng (mandative subjunctive) trong biên bản họp hội đồng:',
      en: 'Type the exact 1 word required by the formal mandative subjunctive:',
    },
    beforeBlank: 'The board insisted that the audit',
    afterBlank: 'completed prior to any further disbursement of funds.',
    acceptedAnswers: ['be'],
    inputPlaceholder: { vi: 'Gõ 1 từ chuẩn ngữ pháp…', en: 'Type 1 exact word…' },
    explanation: {
      vi: 'Sau "insisted that..." dùng động từ nguyên mẫu không chia ("be completed"), không dùng "is" hay "was".',
      en: 'Formal mandative subjunctive after "insisted that" takes the bare infinitive "be".',
    },
  },
];

interface PlacementProfileDef {
  recommendedWeek: number;
  cefrBand: CefrBand;
  levelLabel: string;
  weekTitle: { vi: string; en: string };
  headline: { vi: string; en: string };
  advice: { vi: string; en: string };
  recommendedLessonId: string;
  ctaLabel: { vi: string; en: string };
}

const PLACEMENT_PROFILES: Record<number, PlacementProfileDef> = {
  1: {
    recommendedWeek: 1,
    cefrBand: 'A0',
    levelLabel: 'Level A0',
    weekTitle: {
      vi: 'Tuần 1 · Chào hỏi & Tự giới thiệu',
      en: 'Week 1 · Greetings & Self-Introduction',
    },
    headline: {
      vi: 'Điểm xuất phát phù hợp nhất: Tuần 1 (A0)',
      en: 'Best starting point: Week 1 (A0)',
    },
    advice: {
      vi: 'Bạn đang ở điểm bắt đầu rất lý tưởng để xây nền từ con số 0. Đi chậm rãi từ Tuần 1 sẽ giúp bạn làm quen cách nghe, âm cuối và tự giới thiệu thật tự tin.',
      en: 'You are in a great spot to build a solid foundation from zero. Start calmly with Week 1 to master greetings, ending sounds, and self-introductions.',
    },
    recommendedLessonId: 'a0-w1-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 1 · Ngày 1', en: 'Start Week 1 · Day 1 Now' },
  },
  4: {
    recommendedWeek: 4,
    cefrBand: 'A0',
    levelLabel: 'Level A0',
    weekTitle: {
      vi: 'Tuần 4 · Nhu cầu, Mua sắm & Giá cả',
      en: 'Week 4 · Needs, Shopping & Prices',
    },
    headline: {
      vi: 'Lộ trình gợi ý: Bắt đầu từ Tuần 4 (A0)',
      en: 'Recommended start: Week 4 (A0)',
    },
    advice: {
      vi: 'Bạn đã nghe hiểu được lời chào hỏi cơ bản. Bắt đầu từ Tuần 4 giúp bạn củng cố mẫu câu sinh hoạt, mua sắm và hỏi đáp tự nhiên mà không bị quá chậm.',
      en: 'You already handle basic greetings. Starting at Week 4 builds shopping, pricing, and daily needs without repeating basics.',
    },
    recommendedLessonId: 'a0-w4-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 4 · Ngày 1', en: 'Start Week 4 · Day 1 Now' },
  },
  8: {
    recommendedWeek: 8,
    cefrBand: 'A0',
    levelLabel: 'Level A0',
    weekTitle: {
      vi: 'Tuần 8 · Công việc & Giao tiếp văn phòng',
      en: 'Week 8 · Work & Office Communication',
    },
    headline: {
      vi: 'Lộ trình gợi ý: Bắt đầu từ Tuần 8 (A0)',
      en: 'Recommended start: Week 8 (A0)',
    },
    advice: {
      vi: 'Nền tảng A0 ban đầu của bạn đã ổn! Vào thẳng Tuần 8 để hoàn thiện phản xạ giao tiếp cơ bản, chuẩn bị chắc chắn trước khi bước sang chặng A1.',
      en: 'Your early A0 foundation is solid! Start at Week 8 to lock in workplace basics before stepping up to A1.',
    },
    recommendedLessonId: 'a0-w8-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 8 · Ngày 1', en: 'Start Week 8 · Day 1 Now' },
  },
  13: {
    recommendedWeek: 13,
    cefrBand: 'A1',
    levelLabel: 'Level A1 Daily',
    weekTitle: {
      vi: 'Tuần 13 · Gia đình & Bạn bè (Nghe–Nói A1)',
      en: 'Week 13 · Family & Friends (A1 Listening)',
    },
    headline: {
      vi: 'Rất tốt! Bạn vào thẳng Tuần 13 (A1 Daily)',
      en: 'Great job! Jump straight into Week 13 (A1 Daily)',
    },
    advice: {
      vi: 'Nền tảng A0 của bạn đã vững, không cần học lại từ Tuần 1. Vào thẳng Tuần 13 để luyện nghe không nhìn chữ và nói liền mạch về đời sống hằng ngày.',
      en: 'Your A0 foundation is solid — jump straight into Week 13 to sharpen blind listening and 1-minute unscripted speaking.',
    },
    recommendedLessonId: 'a1-w13-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 13 · Ngày 1', en: 'Start Week 13 · Day 1 Now' },
  },
  37: {
    recommendedWeek: 37,
    cefrBand: 'A2',
    levelLabel: 'Level A1→A2',
    weekTitle: {
      vi: 'Tuần 37 · Thói quen & Mức độ thường xuyên (A1→A2)',
      en: 'Week 37 · Adverbs of Frequency & Routines (A1→A2)',
    },
    headline: {
      vi: 'Tuyệt vời! Bạn vào thẳng Chặng 2 · Tuần 37 (A1→A2)',
      en: 'Awesome! Start Stage 2 · Week 37 (A1→A2)',
    },
    advice: {
      vi: 'Bạn đã nắm chắc nền tảng A0–A1! Chặng A1→A2 (Tuần 37–86) sẽ giúp bạn kể chuyện tự nhiên, dùng thì linh hoạt và nói hội thoại 2–3 phút mượt mà.',
      en: 'Your A0–A1 foundation is solid! Stage 2 (Weeks 37–86) upgrades you to fluent 2–3 minute dialogues and independent workplace English.',
    },
    recommendedLessonId: 'a2-w37-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 37 · Ngày 1', en: 'Start Week 37 · Day 1 Now' },
  },
  87: {
    recommendedWeek: 87,
    cefrBand: 'B1',
    levelLabel: 'Level A2→B1',
    weekTitle: {
      vi: 'Tuần 87 · Cân bằng công việc & Thói quen hiện đại (A2→B1)',
      en: 'Week 87 · Work-Life Balance & Modern Habits (A2→B1)',
    },
    headline: {
      vi: 'Rất chắc tay! Bạn vào thẳng Chặng 3 · Tuần 87 (A2→B1)',
      en: 'Strong foundation! Jump into Stage 3 · Week 87 (A2→B1)',
    },
    advice: {
      vi: 'Bạn đã làm chủ giao tiếp A2 cả nghe chép từ lẫn đặt câu. Chặng A2→B1 (Tuần 87–176) giúp bạn trình bày quan điểm rõ ràng, họp nhóm và xử lý tình huống phát sinh tự nhiên.',
      en: 'You handle A2 listening and sentence building comfortably. Stage 3 (Weeks 87–176) builds clear opinions, meetings, and spontaneous problem-solving.',
    },
    recommendedLessonId: 'b1-w87-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 87 · Ngày 1', en: 'Start Week 87 · Day 1 Now' },
  },
  177: {
    recommendedWeek: 177,
    cefrBand: 'B2',
    levelLabel: 'Level B1→B2',
    weekTitle: {
      vi: 'Tuần 177 · Lập luận chặt chẽ: Claim, Evidence & Reasoning (B1→B2)',
      en: 'Week 177 · Building a Logical Argument (B1→B2)',
    },
    headline: {
      vi: 'Ấn tượng! Bạn sẵn sàng vào Chặng 4 · Tuần 177 (B1→B2)',
      en: 'Impressive! Start Stage 4 · Week 177 (B1→B2)',
    },
    advice: {
      vi: 'Nền tảng B1 của bạn đã rất vững ở cả nghe chủ động lẫn tự tạo câu! Bắt đầu từ Tuần 177 để luyện lập luận thuyết phục, thuyết trình công việc và phản biện sắc bén ở chuẩn B2.',
      en: 'Your B1 listening and active sentence control are solid! Start at Week 177 to master persuasive argumentation, presentations, and nuanced B2 discussions.',
    },
    recommendedLessonId: 'b2-w177-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 177 · Ngày 1', en: 'Start Week 177 · Day 1 Now' },
  },
  287: {
    recommendedWeek: 287,
    cefrBand: 'C1',
    levelLabel: 'Level B2→C1',
    weekTitle: {
      vi: 'Tuần 287 · Tư duy chiến lược & Diễn đạt sắc thái cao cấp (B2→C1)',
      en: 'Week 287 · Executive Framing & Nuanced Expression (B2→C1)',
    },
    headline: {
      vi: 'Xuất sắc! Bạn sẵn sàng vào Chặng 5 · Tuần 287 (B2→C1)',
      en: 'Excellent! Start Stage 5 · Week 287 (B2→C1)',
    },
    advice: {
      vi: 'Bạn đã chứng minh độ vững chắc ở mức B2 qua các bài nghe điền từ và tự diễn đạt không đoán mò. Chặng B2→C1 (Tuần 287–421) giúp bạn nói có chiều sâu, dùng sắc thái tinh tế và điều hành cuộc họp quốc tế.',
      en: 'You proved solid B2 control across active listening and production. Stage 5 (Weeks 287–421) refines executive nuance, implication, and precision.',
    },
    recommendedLessonId: 'c1-w287-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 287 · Ngày 1', en: 'Start Week 287 · Day 1 Now' },
  },
  422: {
    recommendedWeek: 422,
    cefrBand: 'C2',
    levelLabel: 'Level C1→C2',
    weekTitle: {
      vi: 'Tuần 422 · Ngôn ngữ bản xứ & Tu từ tinh tế (C1→C2)',
      en: 'Week 422 · Near-Native Rhetoric & Precision (C1→C2)',
    },
    headline: {
      vi: 'Đẳng cấp! Bạn vào thẳng Chặng 6 · Tuần 422 (C1→C2)',
      en: 'Outstanding! Enter Stage 6 · Week 422 (C1→C2)',
    },
    advice: {
      vi: 'Bạn đã vượt qua chuẩn C1 rất thuyết phục kể cả nghe từ chuyên sâu lẫn đảo ngữ tự tạo câu! Chặng C1→C2 (Tuần 422–596) giúp bạn trau chuốt độ chính xác ngôn từ và sắc thái gần như bản xứ.',
      en: 'You cleared C1 with confidence across active listening and syntax! Stage 6 (Weeks 422–596) sharpens near-native register and high-stakes persuasion.',
    },
    recommendedLessonId: 'c2-w422-d1',
    ctaLabel: { vi: 'Bắt đầu ngay Tuần 422 · Ngày 1', en: 'Start Week 422 · Day 1 Now' },
  },
};

function profileForWeek(week: number): PlacementProfileDef {
  if (week >= 422) return PLACEMENT_PROFILES[422];
  if (week >= 287) return PLACEMENT_PROFILES[287];
  if (week >= 177) return PLACEMENT_PROFILES[177];
  if (week >= 87) return PLACEMENT_PROFILES[87];
  if (week >= 37) return PLACEMENT_PROFILES[37];
  if (week >= 13) return PLACEMENT_PROFILES[13];
  if (week >= 8) return PLACEMENT_PROFILES[8];
  if (week >= 4) return PLACEMENT_PROFILES[4];
  return PLACEMENT_PROFILES[1];
}

/**
 * Active-production-gated diagnostic evaluator for the 16-question CEFR Placement Test.
 * Uses 4 formats (audio-fill, sentence-build with traps, open-cloze, and balanced MCQs)
 * so MCQ guessing tricks cannot inflate a learner's placed level.
 */
export function evaluatePlacementAnswers(answers: Record<string, string>): PlacementResult {
  const rawTotal = PLACEMENT_QUESTIONS.length;
  let rawScore = 0;
  let skippedCount = 0;
  let activeProductionCorrect = 0;

  const skillTotals: Record<PlacementSkill, { correct: number; total: number }> = {
    listening: { correct: 0, total: 0 },
    grammar: { correct: 0, total: 0 },
    usage: { correct: 0, total: 0 },
  };

  const bandTotals: Record<CefrBand, { correct: number; total: number; activeCorrect: number }> = {
    A0: { correct: 0, total: 0, activeCorrect: 0 },
    A1: { correct: 0, total: 0, activeCorrect: 0 },
    A2: { correct: 0, total: 0, activeCorrect: 0 },
    B1: { correct: 0, total: 0, activeCorrect: 0 },
    B2: { correct: 0, total: 0, activeCorrect: 0 },
    C1: { correct: 0, total: 0, activeCorrect: 0 },
    C2: { correct: 0, total: 0, activeCorrect: 0 },
  };

  for (const q of PLACEMENT_QUESTIONS) {
    const picked = answers[q.id];
    skillTotals[q.skill].total += 1;
    bandTotals[q.band].total += 1;

    if (!picked || picked === UNSURE_OPTION_ID) {
      skippedCount += 1;
      continue;
    }

    if (isPlacementAnswerCorrect(q, picked)) {
      rawScore += 1;
      skillTotals[q.skill].correct += 1;
      bandTotals[q.band].correct += 1;
      if (q.type !== 'mcq') {
        activeProductionCorrect += 1;
        bandTotals[q.band].activeCorrect += 1;
      }
    }
  }

  const isStrongPass = (b: CefrBand) => {
    const { correct, total } = bandTotals[b];
    if (total <= 2) return correct === total;
    return correct >= 2;
  };
  const isHalfPass = (b: CefrBand) => {
    const { correct, total } = bandTotals[b];
    return total > 0 && correct / total >= 0.5;
  };

  const bandBreakdown: BandBreakdownItem[] = CEFR_BAND_ORDER.map((band) => ({
    band,
    correct: bandTotals[band].correct,
    total: bandTotals[band].total,
    passed: isStrongPass(band),
  }));

  // Walk upward from A0 to C2 with strict active-production gating at every step
  let recommendedWeek = 1;

  const a0 = bandTotals.A0.correct; // /2 (1 MCQ + 1 build)
  const a1 = bandTotals.A1.correct; // /2 (1 audio-fill + 1 open-cloze)
  const a2 = bandTotals.A2.correct; // /2 (1 audio-fill + 1 build w/ trap)
  const b1 = bandTotals.B1.correct; // /3 (all 3 active production!)
  const b2 = bandTotals.B2.correct; // /3 (2 active + 1 register MCQ)
  const b2Active = bandTotals.B2.activeCorrect; // /2
  const c1 = bandTotals.C1.correct; // /2 (both active!)
  const c2 = bandTotals.C2.correct; // /2 (1 MCQ + 1 subjunctive cloze)

  if (a0 === 0 && a1 === 0) {
    recommendedWeek = 1;
  } else if (a0 === 1 && a1 === 0) {
    recommendedWeek = 4;
  } else if (a0 <= 1 && a1 <= 1 && a2 === 0) {
    recommendedWeek = 8;
  } else {
    // Passed A0 basics -> A1 (Week 13)
    recommendedWeek = 13;

    // Clear A1 -> enter Stage 2 (A1->A2, Week 37)
    // Requires at least 1 active production win at A1/A2 so MCQ alone cannot jump to A2
    const clearedA1 =
      (a0 + a1 >= 3 && a1 >= 1) || (a1 === 2 && a2 >= 1);
    if (clearedA1) {
      recommendedWeek = 37;

      // Clear A2 -> enter Stage 3 (A2->B1, Week 87)
      // Must nail both A2 active tasks OR 1 A2 + >=2 B1 active tasks
      const clearedA2 =
        a2 === 2 || (a2 >= 1 && b1 >= 2 && activeProductionCorrect >= 4);
      if (clearedA2) {
        recommendedWeek = 87;

        // Clear B1 -> enter Stage 4 (B1->B2, Week 177)
        // Must clear >=2/3 active B1 tasks AND strong A2+B1 base
        const clearedB1 =
          b1 >= 2 && a2 + b1 >= 4 && activeProductionCorrect >= 5;
        if (clearedB1) {
          recommendedWeek = 177;

          // Clear B2 -> enter Stage 5 (B2->C1, Week 287)
          // Must pass >=2 B2 items including at least 1 B2 active-production item
          const clearedB2 =
            b2 >= 2 && b2Active >= 1 && b1 + b2 >= 5 && activeProductionCorrect >= 7;
          if (clearedB2) {
            recommendedWeek = 287;

            // Clear C1 -> enter Stage 6 (C1->C2, Week 422)
            const clearedC1 =
              c1 === 2 || (c1 >= 1 && c2 === 2 && b2 === 3);
            if (clearedC1) {
              recommendedWeek = 422;
            }
          }
        }
      }
    }
  }

  // Listening Guardrail: If learner scores low on active listening compared to grammar/usage,
  // cap placement by 1 stage so real-speed audio remains motivating and accurate.
  let listeningNote: { vi: string; en: string } | undefined;
  const listeningRatio =
    skillTotals.listening.total > 0
      ? skillTotals.listening.correct / skillTotals.listening.total
      : 1;
  const readingGrammarCorrect = skillTotals.grammar.correct + skillTotals.usage.correct;
  const readingGrammarTotal = skillTotals.grammar.total + skillTotals.usage.total;
  const readingGrammarRatio =
    readingGrammarTotal > 0 ? readingGrammarCorrect / readingGrammarTotal : 0;

  if (recommendedWeek >= 87 && listeningRatio < 0.45 && readingGrammarRatio >= 0.55) {
    const stepBackMap: Record<number, number> = {
      422: 287,
      287: 177,
      177: 87,
      87: 37,
    };
    recommendedWeek = stepBackMap[recommendedWeek] ?? recommendedWeek;
    listeningNote = {
      vi: 'Ngữ pháp & cấu trúc viết của bạn khá tốt, nhưng phần Nghe bắt từ ở tốc độ tự nhiên còn cần rèn thêm. Hệ thống lùi nhẹ 1 chặng để bạn luyện nghe–nói thật chắc mà không bị ngợp.',
      en: 'Your grammar and written accuracy are strong, while natural-speed listening needs more practice. We stepped back one stage so your listening & speaking stay balanced.',
    };
  } else if (listeningRatio >= 0.8 && readingGrammarRatio < 0.5 && recommendedWeek >= 13) {
    listeningNote = {
      vi: 'Tai nghe tiếng Anh của bạn rất nhạy! Bắt đầu từ tuần gợi ý này sẽ giúp bạn củng cố thêm ngữ pháp và cách ghép câu chuẩn khi nói dài.',
      en: 'Your listening ear is sharp! Starting here will quickly tighten your grammar and sentence accuracy when speaking.',
    };
  }

  const bandThresholdWeek: Record<CefrBand, number> = {
    A0: 13,
    A1: 37,
    A2: 87,
    B1: 177,
    B2: 287,
    C1: 422,
    C2: 597,
  };
  const enrichedBands = bandBreakdown.map((item) => ({
    ...item,
    passed: item.passed || (isHalfPass(item.band) && recommendedWeek >= bandThresholdWeek[item.band]),
  }));

  const normalizedCloudScore = Math.max(0, Math.min(12, Math.round((rawScore / rawTotal) * 12)));
  const profile = profileForWeek(recommendedWeek);

  return {
    ...profile,
    score: normalizedCloudScore,
    total: 12,
    rawScore,
    rawTotal,
    skippedCount,
    listeningNote,
    skillBreakdown: [
      { skill: 'listening', ...skillTotals.listening },
      { skill: 'grammar', ...skillTotals.grammar },
      { skill: 'usage', ...skillTotals.usage },
    ],
    bandBreakdown: enrichedBands,
  };
}

/**
 * Restores a PlacementResult from cloud/localStorage (compatible with both legacy 0..12
 * score and explicit recommendedWeek 1..596).
 */
export function evaluatePlacement(score: number, recommendedWeekOverride?: number | null): PlacementResult {
  const safeScore = Math.max(0, Math.min(12, Math.round(score)));

  if (typeof recommendedWeekOverride === 'number' && recommendedWeekOverride >= 1) {
    const profile = profileForWeek(recommendedWeekOverride);
    return {
      ...profile,
      score: safeScore,
      total: 12,
    };
  }

  let week = 1;
  if (safeScore <= 1) week = 1;
  else if (safeScore <= 3) week = 4;
  else if (safeScore <= 5) week = 8;
  else if (safeScore <= 7) week = 13;
  else if (safeScore <= 8) week = 37;
  else if (safeScore <= 9) week = 87;
  else if (safeScore <= 10) week = 177;
  else if (safeScore === 11) week = 287;
  else week = 422;

  return {
    ...profileForWeek(week),
    score: safeScore,
    total: 12,
  };
}
