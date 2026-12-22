import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

declare const Netlify:
  | { env: { get(name: string): string | undefined } }
  | undefined;

interface NetlifyConfig {
  path: string | string[];
  method?: string[];
}

const ALLOWED_SPEAKING_MIMES = new Set([
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/aac',
  'audio/m4a',
  'audio/x-m4a',
]);

function readEnv(name: string): string {
  const fromNetlify = typeof Netlify !== 'undefined' ? Netlify.env.get(name) : undefined;
  return (fromNetlify || process.env[name] || '').trim();
}

export default async (req: Request): Promise<Response> => {
  const apiKey =
    readEnv('GEMINI_API_KEY') || readEnv('API_KEY') || readEnv('GOOGLE_API_KEY');
  if (!apiKey) {
    return Response.json(
      {
        error:
          'Tính năng AI chấm & sửa bài chưa có khóa GEMINI_API_KEY trên Netlify. Hãy thêm biến GEMINI_API_KEY trong Site configuration > Environment variables rồi deploy lại nhé.',
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 });
  }

  const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
  const rawMime =
    typeof body.mimeType === 'string'
      ? body.mimeType.split(';')[0].trim().toLowerCase()
      : 'audio/webm';
  const mimeType =
    rawMime === 'audio/m4a' || rawMime === 'audio/x-m4a'
      ? 'audio/mp4'
      : ALLOWED_SPEAKING_MIMES.has(rawMime)
        ? rawMime
        : 'audio/webm';

  if (!audioBase64 || audioBase64.length < 100 || audioBase64.length > 5_800_000) {
    return Response.json(
      { error: 'Đoạn thu âm chưa hợp lệ hoặc quá dài (tối đa khoảng 90 giây).' },
      { status: 400 }
    );
  }

  const promptEn = typeof body.promptEn === 'string' ? body.promptEn.trim().slice(0, 600) : '';
  const lessonTitle =
    typeof body.lessonTitle === 'string' ? body.lessonTitle.trim().slice(0, 140) : '';
  const cefrLevel = typeof body.cefrLevel === 'string' ? body.cefrLevel.trim().slice(0, 12) : 'A2';
  const activityType =
    typeof body.activityType === 'string' ? body.activityType.trim().slice(0, 40) : 'speaking';
  const targetChunks = Array.isArray(body.targetChunks)
    ? body.targetChunks
        .filter((x: unknown): x is string => typeof x === 'string')
        .map((s: string) => s.trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const instruction = `You are a warm, sharp, practical English speaking & pronunciation coach for Vietnamese learners.
Listen carefully to the learner's real audio recording and evaluate it honestly and constructively.

Context:
- Target CEFR level: ${cefrLevel}
- Activity type: ${activityType}
- Lesson topic: ${lessonTitle || 'Everyday English speaking'}
- Speaking prompt: ${promptEn || 'Speak naturally on the topic'}
- Optional target phrases from lesson: ${targetChunks.length > 0 ? targetChunks.join(', ') : '(none)'}

Rules:
1. Transcribe accurately what the learner ACTUALLY spoke in English. If the clip is completely silent, noise-only, or unintelligible with zero words, set heardNothing=true, audioUnclear=true, and keep scores at 0. If the audio has heavy background noise, muffled mic pickup, or cut-off speech where you cannot reliably judge the learner's English, set audioUnclear=true so the app can gently ask them to retry instead of giving an unfair low score.
2. Listen closely for common Vietnamese-speaker pronunciation issues (missing final consonants /s/, /t/, /d/, /k/, /ed/; /θ/ & /ð/; /r/ vs /z/; word stress; flat intonation) AND grammar/naturalness issues.
3. Give realistic, encouraging, level-appropriate scores (0–100) for pronunciation, fluency, and grammar/vocabulary.
4. Provide 0 to 4 concrete, high-impact corrections ONLY when there is a real grammar, vocabulary, phrasing, or specific pronunciation/stress point to improve. If the learner's sentence is already completely correct and natural, return an empty corrections array [] — NEVER echo the exact same sentence as both "heard" and "naturalEn" just to say it is already correct.
5. Write an "upgradedSampleEn": a natural, human-sounding improved or slightly richer version of what the learner was trying to express (matching their intended meaning and target CEFR level, concise enough to shadow aloud).
6. Keep all Vietnamese explanations natural, warm, and jargon-free.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        heardNothing: { type: Type.BOOLEAN },
        audioUnclear: { type: Type.BOOLEAN },
        transcript: { type: Type.STRING },
        overallScore: { type: Type.INTEGER },
        cefrEstimate: { type: Type.STRING },
        pronunciationScore: { type: Type.INTEGER },
        fluencyScore: { type: Type.INTEGER },
        grammarVocabScore: { type: Type.INTEGER },
        strengthsVi: { type: Type.STRING },
        strengthsEn: { type: Type.STRING },
        corrections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              heard: { type: Type.STRING },
              naturalEn: { type: Type.STRING },
              tipVi: { type: Type.STRING },
              tipEn: { type: Type.STRING },
              focus: {
                type: Type.STRING,
                enum: ['pronunciation', 'grammar', 'vocabulary', 'fluency'],
              },
            },
            required: ['heard', 'naturalEn', 'tipVi', 'tipEn', 'focus'],
          },
        },
        upgradedSampleEn: { type: Type.STRING },
        nextTipVi: { type: Type.STRING },
        nextTipEn: { type: Type.STRING },
      },
      required: [
        'heardNothing',
        'audioUnclear',
        'transcript',
        'overallScore',
        'cefrEstimate',
        'pronunciationScore',
        'fluencyScore',
        'grammarVocabScore',
        'strengthsVi',
        'strengthsEn',
        'corrections',
        'upgradedSampleEn',
        'nextTipVi',
        'nextTipEn',
      ],
    };

    const attempts: Array<{ model: string; thinkingLevel?: ThinkingLevel; timeoutMs: number }> = [
      { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 12_000 },
      { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 12_000 },
      { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 14_000 },
      { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 14_000 },
    ];

    let rawText = '';
    let lastErr: unknown = null;

    for (let i = 0; i < attempts.length; i += 1) {
      const { model, thinkingLevel, timeoutMs } = attempts[i];
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType, data: audioBase64 } },
                { text: instruction },
              ],
            },
          ],
          config: {
            abortSignal: controller.signal,
            ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
            responseMimeType: 'application/json',
            responseSchema,
          },
        });
        rawText = (response.text ?? '').trim();
        if (rawText) break;
        lastErr = new Error('Empty AI response');
      } catch (err) {
        lastErr = err;
        const errMsg = err instanceof Error ? err.message : String(err);
        if (
          errMsg.includes('API_KEY_INVALID') ||
          errMsg.includes('PERMISSION_DENIED') ||
          errMsg.includes('403')
        ) {
          break;
        }
        if (i < attempts.length - 1) {
          await new Promise((r) => setTimeout(r, 500 * (i + 1)));
        }
      } finally {
        clearTimeout(timer);
      }
    }

    if (!rawText) {
      throw lastErr || new Error('Empty AI speaking evaluation.');
    }

    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
    return Response.json(parsed);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'AI evaluation failed.';
    if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
      return Response.json(
        { error: 'Khóa GEMINI_API_KEY không hợp lệ. Kiểm tra lại trong Environment variables nhé.' },
        { status: 403 }
      );
    }
    if (
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('429') ||
      msg.includes('503') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('high demand')
    ) {
      return Response.json(
        { error: 'Hệ thống AI chấm bài đang cao tải trong giây lát. Bạn đợi 5–10 giây rồi bấm lại nhé.' },
        { status: 503 }
      );
    }
    return Response.json(
      { error: 'Không thể chấm bản thu âm lúc này. Bạn thử bấm lại nhé.' },
      { status: 502 }
    );
  }
};

export const config: NetlifyConfig = {
  path: '/api/speaking/evaluate',
  method: ['POST'],
};
