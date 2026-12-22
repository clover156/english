import { BilingualText, LessonDay, RubricCriterion } from '../types/curriculum';
import { CEFR_STAGES } from '../data/cefrRoadmap';

export type StageId = 'a0-a1' | 'a1-a2' | 'a2-b1' | 'b1-b2' | 'b2-c1' | 'c1-c2';
export type DifficultyPhase = 'early' | 'mid' | 'stretch' | 'mastery';
export type ScaffoldingLevel = 'full' | 'frame' | 'keywords' | 'none';
export type TimerMode = 'off' | 'soft' | 'timed';
export type ListeningActivityType =
  | 'L1'
  | 'L2'
  | 'L3'
  | 'L5'
  | 'L6'
  | 'L7'
  | 'L9'
  | 'L11'
  | 'L12'
  | 'L13'
  | 'ODD';
export type SpeakingActivityType = 'S1' | 'S2' | 'S3' | 'S4' | 'S8' | 'S9' | 'S10' | 'S12';
export type LabTabId =
  | 'l1_photo'
  | 'l2_mcq'
  | 'l3_notes'
  | 'l5_match'
  | 'l6_numbers'
  | 'l7_sound'
  | 'l9_order'
  | 'l11_tfng'
  | 'l_odd_one'
  | 'l_decision'
  | 'l13_implied'
  | 's1_qa'
  | 's2_photo'
  | 's3_pair'
  | 's4_discuss'
  | 's8_missing'
  | 's9_story'
  | 's10_transfer'
  | 's12_present';
export type NoteFillTier = 'basic' | 'practical' | 'collocation' | 'nuance';

export interface LessonDifficultyProfile {
  stageId: StageId;
  stageIndex: number; // 0 (A0->A1) .. 5 (C1->C2)
  stageCode: string;
  phase: DifficultyPhase;
  phaseLabel: BilingualText;
  phaseIndex: number; // 0..3
  isCheckpointWeek: boolean;

  // Audio & listening calibration
  defaultAudioSpeed: number; // snapped to supported player speeds (0.85 | 1.0 | 1.15)
  requiredListens: number; // 3 for gentle early stages, 2 for standard fluency listening
  noteFillBlanks: number; // 2..5 blanks in L3 note-completion
  noteFillWordBank: boolean; // show clickable word bank in lower levels/early phases
  noteFillTier: NoteFillTier; // strictly controls which words/collocations can be blanked
  showMatchingTask: boolean; // enable L5 speaker/point matching
  matchingDistractors: number; // 0..2 extra options

  // Speaking & scaffolding calibration
  scaffolding: ScaffoldingLevel;
  scaffoldingLabel: BilingualText;
  timerMode: TimerMode;
  timerLabel: BilingualText;
  soloSpeakingSec: number; // 20..120s target solo speaking
  followUpSec: number; // 0 for A0-B1, 30s for B1+-C1, 45s for C2
  targetChunkCount: number; // 2..4 target chunks (T3) to weave into speech
  photoCountForS2: 0 | 1 | 2; // 0 at A0-A1, 1 photo at A2-B1, 2 contrasting photos at B1-C2

  // Level- and phase-distinct activity tabs rendered in AdaptivePracticeLab
  labTabs: LabTabId[];

  // Primary activity recommendations
  primaryListening: ListeningActivityType;
  primarySpeaking: SpeakingActivityType;
  listeningFocusTag: BilingualText;
  speakingFocusTag: BilingualText;

  // Level-calibrated 4-criteria rubric (CEFR real-world communication aligned)
  rubricTitle: BilingualText;
  rubricCriteria: RubricCriterion[];
}

const PHASE_LABELS: Record<DifficultyPhase, BilingualText> = {
  early: { vi: 'Đầu cấp · Nền tảng', en: 'Early · Foundation' },
  mid: { vi: 'Giữa cấp · Vững nhịp', en: 'Mid · Build' },
  stretch: { vi: 'Nâng cấp · Tăng tốc', en: 'Stretch · Fluency' },
  mastery: { vi: 'Cuối cấp · Thành thạo', en: 'Mastery · Independent' },
};

const SCAFFOLDING_LABELS: Record<ScaffoldingLevel, BilingualText> = {
  full: { vi: 'Mẫu đầy đủ', en: 'Full model' },
  frame: { vi: 'Khung câu', en: 'Sentence frame' },
  keywords: { vi: 'Từ khóa', en: 'Keywords only' },
  none: { vi: 'Tự nói không gợi ý', en: 'No hints' },
};

const TIMER_LABELS: Record<TimerMode, BilingualText> = {
  off: { vi: 'Thoải mái giờ', en: 'Untimed' },
  soft: { vi: 'Gợi ý giờ', en: 'Soft timer' },
  timed: { vi: 'Đếm giờ thực chiến', en: 'Live timer' },
};

function buildRubricCriteria(stageIndex: number): {
  title: BilingualText;
  criteria: RubricCriterion[];
} {
  if (stageIndex === 0) {
    return {
      title: { vi: 'Tự đánh giá Nói · Cấp độ A0→A1', en: 'Speaking Check · Level A0→A1' },
      criteria: [
        {
          id: 'clarity',
          label: { vi: 'Phát âm rõ từng từ khóa', en: 'Clear Key Words' },
          description: {
            vi: 'Đọc đúng trọng âm và âm cuối của các từ/cụm chính hôm nay.',
            en: 'Key words and endings are clear and recognizable.',
          },
          maxPoints: 5,
        },
        {
          id: 'chunks',
          label: { vi: 'Dùng được cụm từ bài học', en: 'Core Chunks Used' },
          description: {
            vi: 'Nói trọn cụm quen thuộc thay vì ghép rời từng từ đơn.',
            en: 'Use learned phrases as whole chunks rather than isolated words.',
          },
          maxPoints: 5,
        },
        {
          id: 'sentences',
          label: { vi: 'Nói đủ câu có chủ–vị', en: 'Complete Short Sentences' },
          description: {
            vi: 'Trả lời được bằng câu ngắn hoàn chỉnh, không chỉ nói 1–2 từ.',
            en: 'Answer in short complete sentences instead of single words.',
          },
          maxPoints: 5,
        },
        {
          id: 'confidence',
          label: { vi: 'Bật phản xạ tự tin', en: 'Steady Response' },
          description: {
            vi: 'Bắt đầu nói trong vài giây mà không ngần ngại quá lâu.',
            en: 'Start speaking within a few seconds without freezing.',
          },
          maxPoints: 5,
        },
      ],
    };
  }

  if (stageIndex === 1) {
    return {
      title: { vi: 'Tự đánh giá Nói · Cấp độ A1→A2', en: 'Speaking Check · Level A1→A2' },
      criteria: [
        {
          id: 'gv',
          label: { vi: 'Từ vựng & Cấu trúc câu', en: 'Grammar & Vocabulary' },
          description: {
            vi: 'Dùng đúng thì cơ bản và đưa được 2+ cụm từ hôm nay vào câu.',
            en: 'Accurate basic tenses and at least 2 lesson phrases used.',
          },
          maxPoints: 5,
        },
        {
          id: 'pron',
          label: { vi: 'Phát âm & Ngữ điệu', en: 'Pronunciation' },
          description: {
            vi: 'Người nghe hiểu ngay mà không phải đoán từ.',
            en: 'Easy to understand with clear stress on key words.',
          },
          maxPoints: 5,
        },
        {
          id: 'detail',
          label: { vi: 'Nói có lý do & chi tiết', en: 'Reasons & Details' },
          description: {
            vi: 'Mở rộng câu trả lời bằng because / so / ví dụ cụ thể.',
            en: 'Add a simple reason or detail (because / so / example).',
          },
          maxPoints: 5,
        },
        {
          id: 'ic',
          label: { vi: 'Tương tác hai chiều', en: 'Interactive Communication' },
          description: {
            vi: 'Đáp lại đúng ý người hỏi và giữ nhịp hội thoại mượt.',
            en: 'Respond directly to prompts and keep the exchange going.',
          },
          maxPoints: 5,
        },
      ],
    };
  }

  if (stageIndex === 2) {
    return {
      title: { vi: 'Tự đánh giá Nói · Cấp độ A2→B1', en: 'Speaking Check · Level A2→B1' },
      criteria: [
        {
          id: 'gv',
          label: { vi: 'Ngữ pháp & Cụm từ (Grammar & Vocab)', en: 'Grammar & Vocabulary' },
          description: {
            vi: 'Linh hoạt thì và dùng tự nhiên 3 cụm từ mục tiêu của bài.',
            en: 'Control common structures and use 3 target phrases naturally.',
          },
          maxPoints: 5,
        },
        {
          id: 'dm',
          label: { vi: 'Mạch ý liên kết (Discourse)', en: 'Discourse Management' },
          description: {
            vi: 'Nói liền mạch đủ 1 phút, dùng từ nối (however, first, actually…).',
            en: 'Sustain a 1-minute turn with clear connectors and few pauses.',
          },
          maxPoints: 5,
        },
        {
          id: 'pron',
          label: { vi: 'Phát âm & Nhịp câu (Pronunciation)', en: 'Pronunciation' },
          description: {
            vi: 'Nhấn đúng từ quan trọng, ngắt nghỉ tự nhiên theo cụm.',
            en: 'Natural phrasing, sentence stress, and clear articulation.',
          },
          maxPoints: 5,
        },
        {
          id: 'ic',
          label: { vi: 'Tương tác & Hỏi lại (Interaction)', en: 'Interactive Communication' },
          description: {
            vi: 'Phản hồi sát ý, biết mở rộng hoặc đặt câu hỏi ngược lại.',
            en: 'Respond thoughtfully, build on ideas, and keep dialogue active.',
          },
          maxPoints: 5,
        },
      ],
    };
  }

  if (stageIndex === 3) {
    return {
      title: { vi: 'Tự đánh giá Nói 4 tiêu chí · Cấp độ B1→B2', en: '4-Criteria Speaking Check · Level B1→B2' },
      criteria: [
        {
          id: 'gv',
          label: { vi: 'Grammar & Vocabulary', en: 'Grammar & Vocabulary' },
          description: {
            vi: 'Kết hợp câu phức, collocation chính xác và 3+ cụm mục tiêu.',
            en: 'Accurate complex structures, collocations, and 3+ target chunks.',
          },
          maxPoints: 5,
        },
        {
          id: 'dm',
          label: { vi: 'Discourse Management', en: 'Discourse Management' },
          description: {
            vi: 'Lập luận có mở–thân–kết trong 60 giây, liên kết ý chặt chẽ.',
            en: 'Coherent 60s argument with clear signposting and minimal hesitation.',
          },
          maxPoints: 5,
        },
        {
          id: 'pron',
          label: { vi: 'Pronunciation', en: 'Pronunciation' },
          description: {
            vi: 'Ngữ điệu lên xuống đúng thái độ, nối âm mượt mà.',
            en: 'Expressive intonation, accurate word/sentence stress, smooth linking.',
          },
          maxPoints: 5,
        },
        {
          id: 'ic',
          label: { vi: 'Interactive Communication', en: 'Interactive Communication' },
          description: {
            vi: 'Xử lý nhanh câu hỏi phản hồi 30 giây, biết thương lượng/chốt ý.',
            en: 'Handle the 30s follow-up naturally, negotiate, and move discussion forward.',
          },
          maxPoints: 5,
        },
      ],
    };
  }

  if (stageIndex === 4) {
    return {
      title: { vi: 'Tự đánh giá Nói 4 tiêu chí · Cấp độ B2→C1', en: '4-Criteria Speaking Check · Level B2→C1' },
      criteria: [
        {
          id: 'gv',
          label: { vi: 'Lexical & Grammatical Range', en: 'Lexical & Grammatical Range' },
          description: {
            vi: 'Dùng từ chính xác sắc thái, cấu trúc linh hoạt và tránh lặp từ.',
            en: 'Precise nuance, varied complex syntax, and natural paraphrasing.',
          },
          maxPoints: 5,
        },
        {
          id: 'dm',
          label: { vi: 'Coherent Discourse (90s)', en: 'Coherent Discourse (90s)' },
          description: {
            vi: 'Triển khai lập luận 90 giây có cấu trúc, cân nhắc hai mặt vấn đề.',
            en: 'Well-structured 90s contribution weighing trade-offs smoothly.',
          },
          maxPoints: 5,
        },
        {
          id: 'pron',
          label: { vi: 'Prosody & Natural Delivery', en: 'Prosody & Natural Delivery' },
          description: {
            vi: 'Nhịp nhấn tự nhiên giúp nổi bật luận điểm và sắc thái (hedging/emphasis).',
            en: 'Intonation and emphasis actively reinforce meaning and stance.',
          },
          maxPoints: 5,
        },
        {
          id: 'ic',
          label: { vi: 'Nuanced Interaction & Pushback', en: 'Nuanced Interaction & Pushback' },
          description: {
            vi: 'Phản biện khéo léo trong 30 giây, điều chỉnh giọng điệu đúng ngữ cảnh.',
            en: 'Respond to 30s pushback diplomatically with appropriate register.',
          },
          maxPoints: 5,
        },
      ],
    };
  }

  return {
    title: { vi: 'Tự đánh giá Nói 4 tiêu chí · Cấp độ C1→C2', en: '4-Criteria Speaking Check · Level C1→C2' },
    criteria: [
      {
        id: 'gv',
        label: { vi: 'Precision & Idiomatic Control', en: 'Precision & Idiomatic Control' },
        description: {
          vi: 'Diễn đạt tinh tế, chính xác tuyệt đối, dùng thành ngữ/cụm học thuật tự nhiên.',
          en: 'Effortless precision, idiomatic control, and zero awkward phrasing.',
        },
        maxPoints: 5,
      },
      {
        id: 'dm',
        label: { vi: 'Rhetorical Coherence (2 min)', en: 'Rhetorical Coherence (2 min)' },
        description: {
          vi: 'Tổng hợp và thuyết phục mạch lạc trong 2 phút như diễn giả bản xứ.',
          en: 'Sustained 2-minute synthesis with seamless rhetorical flow.',
        },
        maxPoints: 5,
      },
      {
        id: 'pron',
        label: { vi: 'Native-like Prosody & Register', en: 'Native-like Prosody & Register' },
        description: {
          vi: 'Kiểm soát nhịp, khoảng lặng và sắc thái trang trọng/đời thường tinh tế.',
          en: 'Subtle control of pacing, pausing, emphasis, and pragmatic register.',
        },
        maxPoints: 5,
      },
      {
        id: 'ic',
        label: { vi: 'Strategic Rebuttal (45s)', en: 'Strategic Rebuttal (45s)' },
        description: {
          vi: 'Phản ứng tức thì trước góc nhìn đối lập, mở rộng vấn đề có chiều sâu.',
          en: 'Deliver a sharp, poised 45s counterpoint and reframe the debate.',
        },
        maxPoints: 5,
      },
    ],
  };
}

export function getLessonDifficultyProfile(lesson: LessonDay): LessonDifficultyProfile {
  const stageIdxFound = CEFR_STAGES.findIndex(
    (s) => lesson.weekNumber >= s.weekStart && lesson.weekNumber <= s.weekEnd
  );
  const stageIndex = stageIdxFound >= 0 ? stageIdxFound : 0;
  const stage = CEFR_STAGES[stageIndex];
  const stageId = stage.id as StageId;

  const span = Math.max(1, stage.weekEnd - stage.weekStart + 1);
  const progressInStage = (lesson.weekNumber - stage.weekStart) / span;

  const titleLower = `${lesson.title.vi} ${lesson.title.en}`.toLowerCase();
  const isCheckpointWeek =
    titleLower.includes('checkpoint') ||
    titleLower.includes('tổng kết') ||
    titleLower.includes('graduation') ||
    lesson.weekNumber === stage.weekEnd;

  let phase: DifficultyPhase;
  if (isCheckpointWeek || progressInStage >= 0.75) {
    phase = 'mastery';
  } else if (progressInStage >= 0.5) {
    phase = 'stretch';
  } else if (progressInStage >= 0.25) {
    phase = 'mid';
  } else {
    phase = 'early';
  }
  const phaseIndex = phase === 'early' ? 0 : phase === 'mid' ? 1 : phase === 'stretch' ? 2 : 3;

  // Audio speed snaps cleanly to the player's 0.85x / 1.0x / 1.15x presets
  let defaultAudioSpeed = 1.0;
  if (stageIndex === 0) {
    defaultAudioSpeed = 0.85;
  } else if (stageIndex === 1) {
    defaultAudioSpeed = phaseIndex <= 1 ? 0.85 : 1.0;
  } else if (stageIndex === 2) {
    defaultAudioSpeed = phaseIndex === 0 ? 0.85 : 1.0;
  } else if (stageIndex === 3) {
    defaultAudioSpeed = 1.0;
  } else if (stageIndex === 4) {
    defaultAudioSpeed = phaseIndex === 3 ? 1.15 : 1.0;
  } else {
    defaultAudioSpeed = phaseIndex >= 2 ? 1.15 : 1.0;
  }

  // Required listens: 3 at A0-A2 early phase for gentle ear-building, 2 everywhere else
  const requiredListens = stageIndex <= 1 && phase === 'early' ? 3 : 2;

  // Scaffolding fades cleanly within EVERY stage: full -> frame -> keywords -> none
  // At B2-C2, even early starts at 'frame' so advanced learners aren't over-babied.
  let scaffolding: ScaffoldingLevel;
  if (stageIndex >= 4) {
    scaffolding = phaseIndex === 0 ? 'frame' : phaseIndex === 1 ? 'keywords' : 'none';
  } else {
    scaffolding =
      phaseIndex === 0 ? 'full' : phaseIndex === 1 ? 'frame' : phaseIndex === 2 ? 'keywords' : 'none';
  }

  // Speaking timer progression within each stage
  let timerMode: TimerMode;
  if (stageIndex === 0) {
    timerMode = phaseIndex === 3 ? 'soft' : 'off';
  } else if (stageIndex <= 2) {
    timerMode = phaseIndex <= 1 ? 'off' : phaseIndex === 2 ? 'soft' : 'timed';
  } else {
    timerMode = phaseIndex === 0 ? 'soft' : 'timed';
  }

  // Solo speaking target duration & follow-up/rebuttal by CEFR stage
  const soloByStage = [25, 40, 60, 60, 90, 120];
  const followUpByStage = [0, 0, 0, 30, 35, 45];
  const soloSpeakingSec =
    stageIndex === 0 && phaseIndex <= 1 ? 20 : soloByStage[stageIndex];
  const followUpSec =
    stageIndex >= 3 && phaseIndex >= 1 ? followUpByStage[stageIndex] : stageIndex >= 4 ? 35 : 0;

  // Target chunks (T3) to integrate in spoken turn
  const targetChunkCount =
    stageIndex === 0 ? 2 : stageIndex === 1 ? 2 : stageIndex <= 4 ? 3 : 4;

  // Photo count for S2 solo picture speaking
  const photoCountForS2: 0 | 1 | 2 = stageIndex <= 1 ? 0 : stageIndex === 2 ? 1 : 2;

  // Note-fill blank count, word bank support & CEFR blank difficulty tier
  const noteFillBlanks =
    stageIndex === 0
      ? Math.min(3, 2 + (phaseIndex >= 2 ? 1 : 0))
      : stageIndex === 1
        ? 3
        : stageIndex === 2
          ? 4
          : Math.min(5, 4 + (phaseIndex >= 2 ? 1 : 0));
  const noteFillWordBank = stageIndex === 0 || (stageIndex === 1 && phaseIndex <= 1);
  const noteFillTier: NoteFillTier =
    stageIndex === 0
      ? 'basic'
      : stageIndex <= 2
        ? 'practical'
        : stageIndex <= 4
          ? 'collocation'
          : 'nuance';

  // L5 Multi-speaker / Idea Matching availability & distractors
  const hasRichDialogue = lesson.audioScript.length >= 4;
  const showMatchingTask =
    hasRichDialogue &&
    ((stageIndex === 1 && phaseIndex === 3) ||
      (stageIndex === 3 && phaseIndex >= 2) ||
      stageIndex >= 4);
  const matchingDistractors =
    stageIndex >= 5 ? 2 : stageIndex === 4 ? (phaseIndex >= 1 ? 2 : 1) : stageIndex === 3 ? (phaseIndex >= 3 ? 2 : 1) : 0;

  // Smart Level × Day (1–7) × Week rotation across all 19 Listening & Speaking formats.
  // Keeps every single day clean (3–4 tabs: 2 Listening + 2 Speaking) while rotating
  // formats so consecutive days and weeks stay fresh, practical, and CEFR-matched.
  const day = Math.max(1, Math.min(7, lesson.dayNumber || 1));
  // Shift Days 1–5 by week parity so consecutive weeks don't open with the exact same pair
  const rotIdx = day <= 5 ? (day - 1 + (lesson.weekNumber % 5)) % 5 : day - 1;
  const matchOr = (fallback: LabTabId): LabTabId => (hasRichDialogue ? 'l5_match' : fallback);

  let labTabs: LabTabId[];
  if (stageIndex === 0) {
    // A0 -> A1: gentle, visual, ear-building & confidence-first (3–4 tabs/day)
    const schedule: LabTabId[][] = [
      ['l1_photo', 'l_odd_one', 's1_qa'],
      ['l7_sound', 'l3_notes', 's1_qa'],
      ['l1_photo', 'l6_numbers', 's8_missing'],
      ['l_odd_one', 'l9_order', 's1_qa', 's9_story'],
      ['l7_sound', 'l3_notes', 's8_missing'],
      ['l1_photo', 'l6_numbers', 's1_qa'],
      ['l1_photo', 'l3_notes', 's1_qa', 's9_story'],
    ];
    labTabs = schedule[rotIdx] || schedule[0];
  } else if (stageIndex === 1) {
    // A1 -> A2: practical everyday listening & pair/gap speaking
    const schedule: LabTabId[][] = [
      ['l1_photo', 'l7_sound', 's1_qa', 's8_missing'],
      ['l6_numbers', 'l3_notes', 's9_story', 's1_qa'],
      ['l_odd_one', 'l9_order', 's3_pair', 's1_qa'],
      ['l2_mcq', 'l11_tfng', 's8_missing', 's3_pair'],
      ['l_decision', 'l3_notes', 's9_story', 's3_pair'],
      ['l7_sound', 'l6_numbers', 's1_qa', 's3_pair'],
      ['l2_mcq', matchOr('l3_notes'), 's8_missing', 's3_pair'],
    ];
    labTabs = schedule[rotIdx] || schedule[0];
  } else if (stageIndex === 2) {
    // A2 -> B1: full bridge with S2 1-photo solo talk, S10 Info Transfer, Make a Decision, L7 connected speech
    const schedule: LabTabId[][] = [
      ['l2_mcq', 'l7_sound', 's2_photo', 's8_missing'],
      ['l6_numbers', 'l3_notes', 's9_story', 's1_qa'],
      ['l9_order', 'l11_tfng', 's10_transfer', 's3_pair'],
      ['l_decision', 'l3_notes', 's2_photo', 's8_missing'],
      ['l1_photo', 'l13_implied', 's9_story', 's3_pair'],
      ['l7_sound', 'l2_mcq', 's10_transfer', 's2_photo'],
      ['l_decision', 'l3_notes', 's3_pair', 's12_present'],
    ];
    labTabs = schedule[rotIdx] || schedule[0];
  } else if (stageIndex === 3) {
    // B1 -> B2: workplace & real fluency — 2-photo S2, collocation L3, L11 TFNG, L12 Decision, L13 Implied, S10 Transfer, S12 PREP/STAR, S4
    const schedule: LabTabId[][] = [
      ['l2_mcq', 'l3_notes', 's2_photo', 's10_transfer'],
      ['l11_tfng', 'l_decision', 's8_missing', 's3_pair'],
      ['l7_sound', 'l9_order', 's9_story', 's12_present'],
      ['l13_implied', 'l3_notes', 's10_transfer', 's4_discuss'],
      [matchOr('l2_mcq'), 'l_decision', 's2_photo', 's12_present'],
      ['l11_tfng', 'l3_notes', 's3_pair', 's4_discuss'],
      ['l13_implied', matchOr('l3_notes'), 's10_transfer', 's12_present'],
    ];
    labTabs = schedule[rotIdx] || schedule[0];
  } else if (stageIndex === 4) {
    // B2 -> C1: zero basic drills — nuanced L3, L5 + distractors, L11 TFNG, L12 Decision/Action, L13 Implied, S10 Retell, S12 Executive + Q&A, S2/S3/S4
    const schedule: LabTabId[][] = [
      ['l3_notes', 'l13_implied', 's10_transfer', 's2_photo'],
      ['l_decision', matchOr('l2_mcq'), 's12_present', 's3_pair'],
      ['l11_tfng', 'l3_notes', 's2_photo', 's4_discuss'],
      ['l13_implied', 'l_decision', 's10_transfer', 's12_present'],
      [matchOr('l11_tfng'), 'l3_notes', 's3_pair', 's4_discuss'],
      ['l13_implied', 'l11_tfng', 's10_transfer', 's4_discuss'],
      ['l_decision', matchOr('l3_notes'), 's12_present', 's4_discuss'],
    ];
    labTabs = schedule[rotIdx] || schedule[0];
  } else {
    // C1 -> C2: mastery pragmatics — L13 Implied/Subtext, L12 Strategic Decision, L5 + 2 distractors, L11 TFNG, L3 nuance, S10 Synthesis, S12 Keynote + Q&A, S4 Pushback
    const schedule: LabTabId[][] = [
      ['l13_implied', 'l3_notes', 's10_transfer', 's4_discuss'],
      ['l_decision', matchOr('l11_tfng'), 's12_present', 's2_photo'],
      ['l11_tfng', 'l13_implied', 's10_transfer', 's12_present'],
      ['l3_notes', 'l_decision', 's2_photo', 's4_discuss'],
      [matchOr('l11_tfng'), 'l13_implied', 's12_present', 's4_discuss'],
      ['l_decision', 'l3_notes', 's10_transfer', 's4_discuss'],
      ['l13_implied', matchOr('l3_notes'), 's12_present', 's4_discuss'],
    ];
    labTabs = schedule[rotIdx] || schedule[0];
  }

  // Primary activity labels aligned with the first listening & speaking tab of today
  const TAB_TO_L: Partial<Record<LabTabId, ListeningActivityType>> = {
    l1_photo: 'L1',
    l2_mcq: 'L2',
    l3_notes: 'L3',
    l5_match: 'L5',
    l6_numbers: 'L6',
    l7_sound: 'L7',
    l9_order: 'L9',
    l11_tfng: 'L11',
    l_odd_one: 'ODD',
    l_decision: 'L12',
    l13_implied: 'L13',
  };
  const TAB_TO_S: Partial<Record<LabTabId, SpeakingActivityType>> = {
    s1_qa: 'S1',
    s2_photo: 'S2',
    s3_pair: 'S3',
    s4_discuss: 'S4',
    s8_missing: 'S8',
    s9_story: 'S9',
    s10_transfer: 'S10',
    s12_present: 'S12',
  };

  const firstLTab = labTabs.find((t) => t in TAB_TO_L) || 'l3_notes';
  const firstSTab = labTabs.find((t) => t in TAB_TO_S) || 's1_qa';
  const primaryListening: ListeningActivityType = TAB_TO_L[firstLTab] || 'L3';
  const primarySpeaking: SpeakingActivityType = TAB_TO_S[firstSTab] || 'S1';

  const LISTENING_FOCUS_MAP: Record<ListeningActivityType, BilingualText> = {
    L1: { vi: 'Nghe ngắn & chọn hình', en: 'Short Audio · Pick Photo' },
    L2: { vi: 'Nghe ngắn & chọn ý đúng', en: 'Short Audio · Key Meaning' },
    L3: {
      vi:
        noteFillTier === 'collocation' || noteFillTier === 'nuance'
          ? `Nghe điền ${noteFillBlanks} cụm trọng tâm`
          : `Nghe điền ${noteFillBlanks} từ khóa`,
      en:
        noteFillTier === 'collocation' || noteFillTier === 'nuance'
          ? `Note-Fill (${noteFillBlanks} key phrases)`
          : `Note-Fill (${noteFillBlanks} key blanks)`,
    },
    L5: {
      vi: stageIndex >= 4 ? 'Nghe nắm hàm ý & nối quan điểm' : 'Nghe nhiều lượt & nối ý chính',
      en: stageIndex >= 4 ? 'Subtext & Stance Matching' : 'Multi-Turn Idea Matching',
    },
    L6: { vi: 'Nghe số liệu, giờ, giá & đánh vần', en: 'Numbers, Times & Spelling' },
    L7: {
      vi: stageIndex >= 2 ? 'Nghe nối âm & giảm âm tự nhiên' : 'Phân biệt cặp âm dễ nhầm',
      en: stageIndex >= 2 ? 'Connected Speech Drill' : 'Minimal Pairs Drill',
    },
    L9: { vi: 'Nghe & sắp xếp đúng trình tự', en: 'Listen & Order Steps' },
    L11: { vi: 'Nghe Đúng / Sai / Không đề cập', en: 'True · False · Not Given' },
    L12: { vi: 'Nghe tình huống & chốt quyết định', en: 'Make a Decision · Action Brief' },
    L13: { vi: 'Nghe thái độ & ý ngầm (Implied)', en: 'Listening for Implied Meaning' },
    ODD: { vi: 'Nghe tìm đáp án khác biệt', en: 'Find the Odd One Out' },
  };

  const SPEAKING_FOCUS_MAP: Record<SpeakingActivityType, BilingualText> = {
    S1: { vi: `Hỏi–đáp cá nhân · ${targetChunkCount} cụm`, en: `Personal Q&A · ${targetChunkCount} chunks` },
    S2: {
      vi: `Nói theo ${photoCountForS2 === 2 ? '2 ảnh' : 'ảnh'} ${soloSpeakingSec}s`,
      en: `${photoCountForS2 === 2 ? '2-photo' : 'Photo'} talk (${soloSpeakingSec}s)`,
    },
    S3: { vi: `Thảo luận cặp · ${targetChunkCount} cụm`, en: `Pair Task · ${targetChunkCount} chunks` },
    S4: {
      vi: `Nói ${soloSpeakingSec}s + thảo luận mở rộng ${followUpSec || 30}s`,
      en: `${soloSpeakingSec}s talk + ${followUpSec || 30}s discussion`,
    },
    S8: { vi: 'Hỏi để điền bảng thông tin thiếu', en: 'Identify Missing Information' },
    S9: { vi: 'Kể chuyện nối tiếp 4 bước', en: '4-Step Guided Storytelling' },
    S10: { vi: 'Nghe/Xem dữ liệu & thuật lại', en: 'Information Transfer & Retell' },
    S12: {
      vi: stageIndex >= 4 ? 'Trình bày cấu trúc + Phản biện Q&A' : 'Trình bày ngắn PREP / STAR',
      en: stageIndex >= 4 ? 'Structured Briefing + Q&A' : 'PREP / STAR Mini-Presentation',
    },
  };

  const listeningFocusTag = LISTENING_FOCUS_MAP[primaryListening];
  const speakingFocusTag = SPEAKING_FOCUS_MAP[primarySpeaking];

  const rubric = buildRubricCriteria(stageIndex);

  return {
    stageId,
    stageIndex,
    stageCode: stage.code,
    phase,
    phaseLabel: PHASE_LABELS[phase],
    phaseIndex,
    isCheckpointWeek,
    defaultAudioSpeed,
    requiredListens,
    noteFillBlanks,
    noteFillWordBank,
    noteFillTier,
    showMatchingTask,
    matchingDistractors,
    scaffolding,
    scaffoldingLabel: SCAFFOLDING_LABELS[scaffolding],
    timerMode,
    timerLabel: TIMER_LABELS[timerMode],
    soloSpeakingSec,
    followUpSec,
    targetChunkCount,
    photoCountForS2,
    labTabs,
    primaryListening,
    primarySpeaking,
    listeningFocusTag,
    speakingFocusTag,
    rubricTitle: rubric.title,
    rubricCriteria: rubric.criteria,
  };
}
