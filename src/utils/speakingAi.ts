export interface SpeakingAiCorrection {
  heard: string;
  naturalEn: string;
  tipVi: string;
  tipEn: string;
  focus: 'pronunciation' | 'grammar' | 'vocabulary' | 'fluency';
}

export interface SpeakingAiFeedback {
  heardNothing: boolean;
  audioUnclear?: boolean;
  transcript: string;
  overallScore: number;
  cefrEstimate: string;
  pronunciationScore: number;
  fluencyScore: number;
  grammarVocabScore: number;
  strengthsVi: string;
  strengthsEn: string;
  corrections: SpeakingAiCorrection[];
  upgradedSampleEn: string;
  nextTipVi: string;
  nextTipEn: string;
}

export interface SpeakingAiContext {
  promptEn: string;
  lessonTitle?: string;
  cefrLevel?: string;
  targetChunks?: string[];
  activityType?: string;
  sampleHintEn?: string;
}

/**
 * Gentle STT rule: treat silent, noisy, muffled, or <2-word clips as "unclear audio"
 * rather than punishing the learner with an unfair red fail score.
 */
export function isUnclearSpeechResult(feedback: SpeakingAiFeedback): boolean {
  if (feedback.heardNothing || feedback.audioUnclear) return true;
  const words = (feedback.transcript || '')
    .replace(/[^a-zA-Z0-9'\s]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.length < 2;
}

const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Could not encode audio recording.'));
        return;
      }
      resolve(result.slice(commaIdx + 1));
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

export async function evaluateSpeakingAudio(
  blob: Blob,
  ctx: SpeakingAiContext
): Promise<SpeakingAiFeedback> {
  if (!blob || blob.size === 0) {
    throw new Error('EMPTY_AUDIO');
  }
  if (blob.size > MAX_AUDIO_BYTES) {
    throw new Error('AUDIO_TOO_LARGE');
  }

  const audioBase64 = await blobToBase64(blob);
  const rawMime = (blob.type || 'audio/webm').split(';')[0].trim().toLowerCase();

  const payload = JSON.stringify({
    audioBase64,
    mimeType: rawMime || 'audio/webm',
    promptEn: ctx.promptEn,
    lessonTitle: ctx.lessonTitle || '',
    cefrLevel: ctx.cefrLevel || 'A2',
    targetChunks: (ctx.targetChunks || []).slice(0, 6),
    activityType: ctx.activityType || 'speaking',
  });

  let resp: Response | null = null;
  let lastNetworkErr: unknown = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 45_000);
    try {
      resp = await fetch('/api/speaking/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (attempt === 0 && (resp.status === 502 || resp.status === 503 || resp.status === 504)) {
        await new Promise((r) => window.setTimeout(r, 1200));
        continue;
      }
      break;
    } catch (err) {
      window.clearTimeout(timer);
      lastNetworkErr = err;
      if (attempt === 0) {
        await new Promise((r) => window.setTimeout(r, 1000));
        continue;
      }
    }
  }

  if (!resp) {
    const isAbort = lastNetworkErr instanceof DOMException && lastNetworkErr.name === 'AbortError';
    throw new Error(
      isAbort
        ? 'AI phản hồi hơi lâu do mạng chậm. Bạn thử bấm chấm lại hoặc thu ngắn hơn 60 giây nhé.'
        : 'Mất kết nối tạm thời tới máy chủ chấm bài. Bạn kiểm tra mạng và bấm thử lại nhé.'
    );
  }

  const contentType = (resp.headers.get('content-type') || '').toLowerCase();
  const data = contentType.includes('application/json')
    ? ((await resp.json().catch(() => ({}))) as Partial<SpeakingAiFeedback> & { error?: string })
    : {};

  if (!resp.ok) {
    throw new Error(data.error || `Không thể chấm bài lúc này (mã ${resp.status}). Bạn thử lại nhé.`);
  }
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Máy chủ chưa kích hoạt endpoint chấm bài AI (/api/speaking/evaluate). Hãy kiểm tra cấu hình deploy.'
    );
  }

  return {
    heardNothing: Boolean(data.heardNothing),
    audioUnclear: Boolean(data.audioUnclear),
    transcript: typeof data.transcript === 'string' ? data.transcript : '',
    overallScore: typeof data.overallScore === 'number' ? Math.round(data.overallScore) : 0,
    cefrEstimate: typeof data.cefrEstimate === 'string' ? data.cefrEstimate : ctx.cefrLevel || 'A2',
    pronunciationScore:
      typeof data.pronunciationScore === 'number' ? Math.round(data.pronunciationScore) : 0,
    fluencyScore: typeof data.fluencyScore === 'number' ? Math.round(data.fluencyScore) : 0,
    grammarVocabScore:
      typeof data.grammarVocabScore === 'number' ? Math.round(data.grammarVocabScore) : 0,
    strengthsVi: typeof data.strengthsVi === 'string' ? data.strengthsVi : '',
    strengthsEn: typeof data.strengthsEn === 'string' ? data.strengthsEn : '',
    corrections: Array.isArray(data.corrections) ? data.corrections.slice(0, 4) : [],
    upgradedSampleEn: typeof data.upgradedSampleEn === 'string' ? data.upgradedSampleEn : '',
    nextTipVi: typeof data.nextTipVi === 'string' ? data.nextTipVi : '',
    nextTipEn: typeof data.nextTipEn === 'string' ? data.nextTipEn : '',
  };
}
