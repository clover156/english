import { BilingualText, LessonDay, RubricCriterion } from '../types/curriculum';
import { CEFR_STAGES } from '../data/cefrRoadmap';

export type StageId = 'a0-a1' | 'a1-a2' | 'a2-b1' | 'b1-b2' | 'b2-c1' | 'c1-c2';
export type DifficultyPhase = 'early' | 'mid' | 'stretch' | 'mastery';
export type ScaffoldingLevel = 'full' | 'frame' | 'keywords' | 'none';
export type TimerMode = 'off' | 'soft' | 'timed';
export type ListeningActivityType = 'L1' | 'L2' | 'L3' | 'L5';
export type SpeakingActivityType = 'S1' | 'S2' | 'S3' | 'S4';
export type LabTabId =
  | 'l1_photo'
  | 'l2_mcq'
  | 'l3_notes'
  | 'l5_match'
  | 's1_qa'
  | 's2_photo'
  | 's3_pair'
  | 's4_discuss';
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
            en: 'Control common structures and weave in 3 target phrases.',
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

  // Truly level- and phase-distinct activity set covering ALL 11 formats (L1-L5, S1-S4, T2-T3)
  let labTabs: LabTabId[];
  if (stageIndex === 0) {
    // A0 -> A1: visual listening (L1), guided note-fill with word bank (L3), personal Q&A (S1)
    labTabs = phaseIndex <= 1
      ? ['l1_photo', 'l3_notes', 's1_qa']
      : ['l1_photo', 'l3_notes', 's1_qa'];
  } else if (stageIndex === 1) {
    // A1 -> A2: transitions from photo listening (L1) -> short text MCQ (L2) -> matching (L5), introduces pair choices (S3)
    if (phaseIndex === 0) {
      labTabs = ['l1_photo', 'l3_notes', 's1_qa'];
    } else if (phaseIndex === 1) {
      labTabs = ['l1_photo', 'l2_mcq', 's1_qa', 's3_pair'];
    } else if (phaseIndex === 2) {
      labTabs = ['l2_mcq', 'l3_notes', 's3_pair'];
    } else {
      labTabs = hasRichDialogue
        ? ['l3_notes', 'l5_match', 's1_qa', 's3_pair']
        : ['l2_mcq', 'l3_notes', 's1_qa', 's3_pair'];
    }
  } else if (stageIndex === 2) {
    // A2 -> B1: introduces S2 (1-photo solo talk 45-60s), combines L1/L2, unassisted L3, and S3 pair tasks
    labTabs = phaseIndex === 0
      ? ['l1_photo', 'l3_notes', 's1_qa', 's2_photo']
      : ['l2_mcq', 'l3_notes', 's2_photo', 's3_pair'];
  } else if (stageIndex === 3) {
    // B1 -> B2: S2 upgrades to 2 contrasting photos (60s), L3 targets real collocations, shifts to L5 matching + S4 extended opinion
    if (phaseIndex <= 1) {
      labTabs = ['l2_mcq', 'l3_notes', 's2_photo', 's3_pair'];
    } else {
      labTabs = hasRichDialogue
        ? ['l3_notes', 'l5_match', 's2_photo', 's4_discuss']
        : ['l2_mcq', 'l3_notes', 's2_photo', 's4_discuss'];
    }
  } else if (stageIndex === 4) {
    // B2 -> C1: drops basic photo/short MCQ; focuses on nuanced L3, L5 with distractors, 2-context S2 (90s), S3/S4
    const listenPair: LabTabId[] = hasRichDialogue ? ['l3_notes', 'l5_match'] : ['l3_notes', 'l2_mcq'];
    labTabs = phaseIndex <= 1
      ? [...listenPair, 's2_photo', 's3_pair']
      : [...listenPair, 's2_photo', 's4_discuss'];
  } else {
    // C1 -> C2: zero basic cues; nuanced L3 (5 blanks), L5 + 2 distractors, 2-context S2 (120s), S4 pushback debate (45s)
    const listenPair: LabTabId[] = hasRichDialogue ? ['l3_notes', 'l5_match'] : ['l3_notes', 'l2_mcq'];
    labTabs = [...listenPair, 's2_photo', 's4_discuss'];
  }

  // Primary activity labels aligned with labTabs
  const primaryListening: ListeningActivityType = labTabs.includes('l5_match') && (lesson.dayNumber % 2 === 0 || stageIndex >= 4)
    ? 'L5'
    : labTabs[0] === 'l1_photo'
      ? 'L1'
      : labTabs[0] === 'l2_mcq'
        ? 'L2'
        : 'L3';

  const primarySpeaking: SpeakingActivityType = labTabs.includes('s4_discuss')
    ? 'S4'
    : labTabs.includes('s3_pair')
      ? 'S3'
      : labTabs.includes('s2_photo')
        ? 'S2'
        : 'S1';

  const listeningFocusTag: BilingualText =
    primaryListening === 'L1'
      ? { vi: 'Nghe ngắn & chọn hình', en: 'Short Audio · Pick Photo' }
      : primaryListening === 'L2'
        ? { vi: 'Nghe ngắn & chọn ý đúng', en: 'Short Audio · Key Meaning' }
        : primaryListening === 'L5'
          ? {
              vi: stageIndex >= 4 ? 'Nghe nắm hàm ý & nối quan điểm' : 'Nghe nhiều lượt & nối ý chính',
              en: stageIndex >= 4 ? 'Subtext & Stance Matching' : 'Multi-Turn Idea Matching',
            }
          : {
              vi:
                noteFillTier === 'collocation' || noteFillTier === 'nuance'
                  ? `Nghe điền ${noteFillBlanks} cụm trọng tâm`
                  : `Nghe điền ${noteFillBlanks} từ khóa`,
              en:
                noteFillTier === 'collocation' || noteFillTier === 'nuance'
                  ? `Note-Fill (${noteFillBlanks} key phrases)`
                  : `Note-Fill (${noteFillBlanks} key blanks)`,
            };

  const speakingFocusTag: BilingualText =
    primarySpeaking === 'S1'
      ? { vi: `Hỏi–đáp cá nhân · ${targetChunkCount} cụm`, en: `Personal Q&A · ${targetChunkCount} chunks` }
      : primarySpeaking === 'S3'
        ? { vi: `Thảo luận cặp · ${targetChunkCount} cụm`, en: `Pair Task · ${targetChunkCount} chunks` }
        : primarySpeaking === 'S4'
          ? {
              vi: `Nói ${soloSpeakingSec}s + thảo luận mở rộng ${followUpSec || 30}s`,
              en: `${soloSpeakingSec}s talk + ${followUpSec || 30}s discussion`,
            }
          : {
              vi: `Nói theo ${photoCountForS2 === 2 ? '2 ảnh' : 'ảnh'} ${soloSpeakingSec}s`,
              en: `${photoCountForS2 === 2 ? '2-photo' : 'Photo'} talk (${soloSpeakingSec}s)`,
            };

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
