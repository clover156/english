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

  // Content-aware, CEFR-matched practice tab selection.
  // Golden rule: NEVER force or pad unnatural/off-topic formats just to look varied.
  // Every tab shown must genuinely fit THIS lesson's topic, audioScript, and CEFR level!
  const day = Math.max(1, Math.min(7, lesson.dayNumber || 1));
  const rotIdx = day <= 5 ? (day - 1 + (lesson.weekNumber % 5)) % 5 : day - 1;

  // Lightweight content signals derived strictly from THIS lesson
  const seenAudio = new Set<string>();
  const distinctLongAudio = lesson.audioScript.filter((b) => {
    const t = b.text.trim();
    const norm = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (t.split(/\s+/).length < 4 || seenAudio.has(norm)) return false;
    seenAudio.add(norm);
    return true;
  });
  const hasRichNarrative = distinctLongAudio.length >= 4;
  const hasImpliedDepth = distinctLongAudio.filter((b) => b.text.split(/\s+/).length >= 6).length >= 3;
  const hasRealQuestions =
    (lesson.speedDrill && lesson.speedDrill.length >= 2) ||
    lesson.audioScript.filter((b) => b.text.trim().endsWith('?')).length >= 2 ||
    lesson.vocab.filter((v) => v.word.includes('?') || (v.exampleEn.includes('?') && /[—–-]/.test(v.exampleEn))).length >= 2;

  const fullText = [
    lesson.title.en,
    lesson.goal.en,
    ...lesson.vocab.map((v) => `${v.word} ${v.exampleEn}`),
    ...lesson.patterns.map((p) => `${p.template} ${p.exampleEn}`),
    ...lesson.audioScript.map((b) => b.text),
  ].join(' ');

  const hasNumericFocus =
    /\b(1[0-2]|0?[1-9]):[0-5]\d\b/.test(fullText) ||
    /\b\d+\s*(a\.?m\.?|p\.?m\.?|dollars?|euros?|pounds?|years?\s+old|minutes?|hours?|percent|%)\b/i.test(fullText) ||
    /[$£€]\s*\d+/.test(fullText) ||
    /\b(thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)(?:-(?:one|two|three|four|five|six|seven|eight|nine))?\b/i.test(fullText);

  const hasVisualConcrete =
    /\b(1[0-2]|0?[1-9]):[0-5]\d\b|\b(1[0-2]|[1-9])\s*(a\.?m\.?|p\.?m\.?|o['’]?clock)\b/i.test(fullText) ||
    /[$£€]\s*\d+|\b\d+\s*(dollars?|euros?|pounds?)\b/i.test(fullText) ||
    /\b(coffee|cafe|restaurant|dinner|lunch|breakfast|airport|flight|passport|hotel|street|subway|bus|doctor|clinic|hospital|office|laptop|meeting|interview|park|weather|rain|umbrella|supermarket|jacket|shirt|apartment|kitchen|bedroom|pharmacy|library)\b/i.test(
      fullText
    );

  const isStoryFriendlyTopic =
    stageIndex >= 1 &&
    /\b(story|weekend|yesterday|last\s+(?:week|month|year|night)|past|trip|travel|memory|experience|event|incident|challenge|mistake|routine|vacation|holiday|visit|visited|went|happened|problem|fix|delay)\b/i.test(
      `${lesson.title.en} ${lesson.goal.en} ${lesson.audioScript.map((b) => b.text).join(' ')}`
    );

  const hasWordVocab = lesson.vocab.length >= 3;

  // Filter any candidate tab against its strict naturalness gate
  const isTabNatural = (tab: LabTabId): boolean => {
    switch (tab) {
      case 'l6_numbers':
        return hasNumericFocus;
      case 'l1_photo':
        return hasVisualConcrete;
      case 'l9_order':
        return hasRichNarrative && stageIndex >= 1;
      case 'l5_match':
        return hasRichDialogue && distinctLongAudio.length >= 4 && stageIndex >= 1;
      case 'l11_tfng':
        return distinctLongAudio.length >= 4 && stageIndex >= 1;
      case 'l_odd_one':
        return hasWordVocab && stageIndex <= 1;
      case 'l_decision':
        return distinctLongAudio.length >= 3 && stageIndex >= 2;
      case 'l13_implied':
        return hasImpliedDepth && stageIndex >= 2;
      case 's8_missing':
        return hasRealQuestions;
      case 's9_story':
        return isStoryFriendlyTopic;
      case 's10_transfer':
        return distinctLongAudio.length >= 3 && stageIndex >= 2;
      case 's2_photo':
        return hasVisualConcrete && stageIndex >= 2;
      case 's3_pair':
        return hasVisualConcrete && stageIndex >= 1 && stageIndex <= 4;
      case 's12_present':
        return stageIndex >= 3;
      case 's4_discuss':
        return stageIndex >= 3;
      default:
        return true; // l2_mcq, l3_notes, l7_sound, s1_qa are ALWAYS 100% derived from the lesson
    }
  };

  // Pick up to `maxL` natural listening tabs + up to `maxS` natural speaking tabs (deduped, NEVER padded!)
  const pickNaturalTabs = (
    preferredListening: LabTabId[],
    preferredSpeaking: LabTabId[],
    maxL: number,
    maxS: number
  ): LabTabId[] => {
    const lOut: LabTabId[] = [];
    for (const t of preferredListening) {
      if (lOut.length >= maxL) break;
      if (!lOut.includes(t) && isTabNatural(t)) lOut.push(t);
    }
    // Always guarantee at least 1 crisp on-topic listening drill
    if (lOut.length === 0) lOut.push('l3_notes');

    const sOut: LabTabId[] = [];
    for (const t of preferredSpeaking) {
      if (sOut.length >= maxS) break;
      if (!sOut.includes(t) && isTabNatural(t)) sOut.push(t);
    }
    // Always guarantee at least 1 crisp on-topic speaking drill
    if (sOut.length === 0) sOut.push('s1_qa');

    return [...lOut, ...sOut];
  };

  let labTabs: LabTabId[];
  if (stageIndex === 0) {
    // A0 -> A1: Clean, confidence-first, 100% on-topic (2 Listening + 1 Speaking = 3 tabs max; zero forced 4-step stories or sequence drills!)
    const lPriorities: LabTabId[][] = [
      ['l6_numbers', 'l1_photo', 'l7_sound', 'l3_notes', 'l2_mcq'],
      ['l6_numbers', 'l7_sound', 'l3_notes', 'l2_mcq', 'l1_photo'],
      ['l6_numbers', 'l1_photo', 'l2_mcq', 'l7_sound', 'l3_notes'],
      ['l6_numbers', 'l7_sound', 'l3_notes', 'l_odd_one', 'l2_mcq'],
      ['l6_numbers', 'l3_notes', 'l7_sound', 'l2_mcq', 'l1_photo'],
      ['l6_numbers', 'l7_sound', 'l2_mcq', 'l3_notes'],
      ['l1_photo', 'l3_notes', 'l2_mcq', 'l7_sound'],
    ];
    const sPriorities: LabTabId[][] = [
      ['s1_qa', 's8_missing'],
      ['s1_qa', 's8_missing'],
      ['s8_missing', 's1_qa'],
      ['s1_qa', 's8_missing'],
      ['s1_qa', 's8_missing'],
      ['s1_qa', 's8_missing'],
      ['s1_qa', 's8_missing'],
    ];
    labTabs = pickNaturalTabs(lPriorities[rotIdx] || lPriorities[0], sPriorities[rotIdx] || ['s1_qa'], 2, 1);
  } else if (stageIndex === 1) {
    // A1 -> A2: Practical everyday listening & focused speaking (2 Listening + 1–2 Speaking)
    const lPriorities: LabTabId[][] = [
      ['l6_numbers', 'l1_photo', 'l7_sound', 'l3_notes', 'l2_mcq'],
      ['l6_numbers', 'l3_notes', 'l2_mcq', 'l7_sound'],
      ['l9_order', 'l2_mcq', 'l3_notes', 'l_odd_one', 'l7_sound'],
      ['l2_mcq', 'l11_tfng', 'l3_notes', 'l7_sound'],
      ['l3_notes', 'l7_sound', 'l1_photo', 'l2_mcq'],
      ['l6_numbers', 'l7_sound', 'l2_mcq', 'l3_notes'],
      ['l2_mcq', 'l5_match', 'l3_notes', 'l9_order'],
    ];
    const sPriorities: LabTabId[][] = [
      ['s1_qa', 's8_missing'],
      ['s9_story', 's1_qa'],
      ['s3_pair', 's1_qa'],
      ['s8_missing', 's1_qa', 's3_pair'],
      ['s9_story', 's3_pair', 's1_qa'],
      ['s1_qa', 's8_missing'],
      ['s3_pair', 's1_qa'],
    ];
    labTabs = pickNaturalTabs(lPriorities[rotIdx] || lPriorities[0], sPriorities[rotIdx] || ['s1_qa'], 2, 2);
  } else if (stageIndex === 2) {
    // A2 -> B1: Bridge with S2 1-photo talk, S10 Info Transfer, L7 connected speech, L11 TFNG, L12/L13 when rich
    const lPriorities: LabTabId[][] = [
      ['l2_mcq', 'l7_sound', 'l3_notes'],
      ['l6_numbers', 'l3_notes', 'l2_mcq', 'l7_sound'],
      ['l9_order', 'l11_tfng', 'l3_notes', 'l2_mcq'],
      ['l_decision', 'l3_notes', 'l2_mcq', 'l7_sound'],
      ['l13_implied', 'l1_photo', 'l3_notes', 'l2_mcq'],
      ['l7_sound', 'l2_mcq', 'l3_notes'],
      ['l_decision', 'l3_notes', 'l5_match', 'l2_mcq'],
    ];
    const sPriorities: LabTabId[][] = [
      ['s2_photo', 's1_qa', 's8_missing'],
      ['s9_story', 's1_qa', 's10_transfer'],
      ['s10_transfer', 's3_pair', 's1_qa'],
      ['s2_photo', 's10_transfer', 's1_qa'],
      ['s9_story', 's3_pair', 's1_qa'],
      ['s10_transfer', 's2_photo', 's1_qa'],
      ['s3_pair', 's10_transfer', 's1_qa'],
    ];
    labTabs = pickNaturalTabs(lPriorities[rotIdx] || lPriorities[0], sPriorities[rotIdx] || ['s1_qa'], 2, 2);
  } else if (stageIndex === 3) {
    // B1 -> B2: Workplace & real fluency — 2-photo S2, collocation L3, L11 TFNG, L12 Decision, L13 Implied, S10 Transfer, S12 PREP/STAR, S4
    const lPriorities: LabTabId[][] = [
      ['l2_mcq', 'l3_notes', 'l7_sound'],
      ['l11_tfng', 'l_decision', 'l3_notes', 'l2_mcq'],
      ['l7_sound', 'l9_order', 'l3_notes', 'l2_mcq'],
      ['l13_implied', 'l3_notes', 'l2_mcq'],
      ['l5_match', 'l_decision', 'l3_notes', 'l2_mcq'],
      ['l11_tfng', 'l3_notes', 'l2_mcq'],
      ['l13_implied', 'l5_match', 'l3_notes', 'l2_mcq'],
    ];
    const sPriorities: LabTabId[][] = [
      ['s2_photo', 's10_transfer', 's12_present'],
      ['s3_pair', 's8_missing', 's10_transfer', 's4_discuss'],
      ['s9_story', 's12_present', 's10_transfer'],
      ['s10_transfer', 's4_discuss', 's12_present'],
      ['s2_photo', 's12_present', 's4_discuss'],
      ['s3_pair', 's4_discuss', 's10_transfer'],
      ['s10_transfer', 's12_present', 's4_discuss'],
    ];
    labTabs = pickNaturalTabs(lPriorities[rotIdx] || lPriorities[0], sPriorities[rotIdx] || ['s10_transfer'], 2, 2);
  } else if (stageIndex === 4) {
    // B2 -> C1: Nuanced L3, L5, L11 TFNG, L12 Decision, L13 Implied, S10 Retell, S12 Executive + Q&A, S2/S3/S4
    const lPriorities: LabTabId[][] = [
      ['l3_notes', 'l13_implied', 'l2_mcq'],
      ['l_decision', 'l5_match', 'l3_notes', 'l2_mcq'],
      ['l11_tfng', 'l3_notes', 'l2_mcq'],
      ['l13_implied', 'l_decision', 'l3_notes'],
      ['l5_match', 'l11_tfng', 'l3_notes'],
      ['l13_implied', 'l11_tfng', 'l3_notes'],
      ['l_decision', 'l5_match', 'l3_notes'],
    ];
    const sPriorities: LabTabId[][] = [
      ['s10_transfer', 's2_photo', 's4_discuss'],
      ['s12_present', 's3_pair', 's4_discuss'],
      ['s2_photo', 's4_discuss', 's12_present'],
      ['s10_transfer', 's12_present', 's4_discuss'],
      ['s3_pair', 's4_discuss', 's10_transfer'],
      ['s10_transfer', 's4_discuss', 's12_present'],
      ['s12_present', 's4_discuss', 's10_transfer'],
    ];
    labTabs = pickNaturalTabs(lPriorities[rotIdx] || lPriorities[0], sPriorities[rotIdx] || ['s4_discuss'], 2, 2);
  } else {
    // C1 -> C2: Mastery pragmatics — L13 Subtext, L12 Strategic Decision, L5, L11 TFNG, L3 nuance, S10 Synthesis, S12 Keynote + Q&A, S4 Pushback
    const lPriorities: LabTabId[][] = [
      ['l13_implied', 'l3_notes', 'l2_mcq'],
      ['l_decision', 'l5_match', 'l11_tfng', 'l3_notes'],
      ['l11_tfng', 'l13_implied', 'l3_notes'],
      ['l3_notes', 'l_decision', 'l13_implied'],
      ['l5_match', 'l11_tfng', 'l13_implied', 'l3_notes'],
      ['l_decision', 'l3_notes', 'l13_implied'],
      ['l13_implied', 'l5_match', 'l3_notes'],
    ];
    const sPriorities: LabTabId[][] = [
      ['s10_transfer', 's4_discuss', 's12_present'],
      ['s12_present', 's2_photo', 's4_discuss'],
      ['s10_transfer', 's12_present', 's4_discuss'],
      ['s2_photo', 's4_discuss', 's12_present'],
      ['s12_present', 's4_discuss', 's10_transfer'],
      ['s10_transfer', 's4_discuss', 's12_present'],
      ['s12_present', 's4_discuss', 's10_transfer'],
    ];
    labTabs = pickNaturalTabs(lPriorities[rotIdx] || lPriorities[0], sPriorities[rotIdx] || ['s4_discuss'], 2, 2);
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
