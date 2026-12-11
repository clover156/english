declare const Netlify:
  | { env: { get(name: string): string | undefined } }
  | undefined;

interface NetlifyContext {
  ip?: string;
}

interface NetlifyConfig {
  path: string | string[];
  method?: string[];
}

const REVIEW_WINDOW_MS = 10 * 60 * 1000;
const REVIEW_MAX_PER_WINDOW = 15;
const hitsByIp = new Map<string, number[]>();

const VALID_DIFFS = new Set(['too_easy', 'just_right', 'too_hard']);
const VALID_TAGS = new Set(['audio', 'vocab', 'pronunciation', 'exercises', 'pace', 'typo_bug']);

const DIFF_LABELS: Record<string, string> = {
  too_easy: 'Hơi dễ',
  just_right: 'Vừa sức',
  too_hard: 'Hơi khó',
};

const TAG_LABELS: Record<string, string> = {
  audio: 'Giọng đọc / Audio',
  vocab: 'Từ vựng & ví dụ',
  pronunciation: 'Chỉnh phát âm',
  exercises: 'Bài tập thực hành',
  pace: 'Thời lượng bài',
  typo_bug: 'Lỗi chữ / Giao diện',
};

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getEnv(name: string): string {
  return (
    (typeof Netlify !== 'undefined' ? Netlify.env.get(name) : undefined) ||
    process.env[name] ||
    ''
  ).trim();
}

export default async (req: Request, context?: NetlifyContext): Promise<Response> => {
  const ip =
    context?.ip ||
    req.headers.get('x-nf-client-connection-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const now = Date.now();
  const recent = (hitsByIp.get(ip) || []).filter((t) => now - t < REVIEW_WINDOW_MS);
  if (recent.length >= REVIEW_MAX_PER_WINDOW) {
    return Response.json(
      { error: 'Bạn gửi đánh giá hơi nhanh, vui lòng đợi vài phút rồi thử lại nhé.' },
      { status: 429 }
    );
  }
  recent.push(now);
  hitsByIp.set(ip, recent);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim().slice(0, 40) : '';
  const rating =
    typeof body.rating === 'number' && Number.isFinite(body.rating) ? Math.round(body.rating) : 0;
  if (!lessonId || rating < 1 || rating > 5) {
    return Response.json({ error: 'Vui lòng chọn số sao từ 1 đến 5.' }, { status: 400 });
  }

  const learnerName =
    typeof body.learnerName === 'string' && body.learnerName.trim()
      ? body.learnerName.trim().slice(0, 100)
      : 'Học viên';
  const learnerEmail =
    typeof body.learnerEmail === 'string' ? body.learnerEmail.trim().slice(0, 254) : '';
  const weekNumber =
    typeof body.weekNumber === 'number' && Number.isFinite(body.weekNumber)
      ? Math.max(1, Math.min(596, Math.round(body.weekNumber)))
      : 1;
  const dayNumber =
    typeof body.dayNumber === 'number' && Number.isFinite(body.dayNumber)
      ? Math.max(1, Math.min(7, Math.round(body.dayNumber)))
      : 1;
  const lessonTitle =
    typeof body.lessonTitle === 'string' && body.lessonTitle.trim()
      ? body.lessonTitle.trim().slice(0, 160)
      : lessonId;
  const difficulty =
    typeof body.difficulty === 'string' && VALID_DIFFS.has(body.difficulty)
      ? body.difficulty
      : 'just_right';
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === 'string' && VALID_TAGS.has(t)).slice(0, 6)
    : [];
  const comment = typeof body.comment === 'string' ? body.comment.trim().slice(0, 800) : '';

  const reviewId = `rev_${now}_${Math.random().toString(36).slice(2, 8)}`;

  const resendApiKey = getEnv('RESEND_API_KEY');
  const adminEmails = (
    getEnv('ADMIN_NOTIFY_EMAIL') || 'vothithuthao15677@gmail.com,hello.escapeless@gmail.com'
  )
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.includes('@'));
  const fromEmail = getEnv('RESEND_FROM_EMAIL') || 'Escapeless English <onboarding@resend.dev>';

  if (!resendApiKey || adminEmails.length === 0) {
    return Response.json({ ok: true, id: reviewId, emailed: false });
  }

  const tagSummary = tags.map((t) => TAG_LABELS[t] || t).join(', ') || '(Không chọn mục cụ thể)';
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #18181B; max-width: 560px; line-height: 1.6;">
      <h2 style="margin: 0 0 12px; color: #0F766E;">Đánh giá tài liệu mới · Tuần ${weekNumber} · Ngày ${dayNumber}</h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #64748B; width: 140px;">Bài học:</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(lessonTitle)} (${escapeHtml(lessonId)})</td></tr>
        <tr><td style="padding: 6px 0; color: #64748B;">Học viên:</td><td style="padding: 6px 0;">${escapeHtml(learnerName)}${learnerEmail ? ` (${escapeHtml(learnerEmail)})` : ''}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748B;">Đánh giá:</td><td style="padding: 6px 0; font-weight: 600;">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} (${rating}/5) · ${escapeHtml(DIFF_LABELS[difficulty] || difficulty)}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748B;">Mục góp ý:</td><td style="padding: 6px 0;">${escapeHtml(tagSummary)}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748B; vertical-align: top;">Nhận xét:</td><td style="padding: 6px 0;">${escapeHtml(comment || '(Không có ghi chú thêm)')}</td></tr>
      </table>
    </div>
  `;

  try {
    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: adminEmails,
        subject: `[Escapeless Review ${rating}★] Tuần ${weekNumber} Ngày ${dayNumber} · ${learnerName}`,
        html: htmlBody,
        ...(learnerEmail.includes('@') ? { reply_to: learnerEmail } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    });
    return Response.json({ ok: true, id: reviewId, emailed: emailRes.ok });
  } catch {
    return Response.json({ ok: true, id: reviewId, emailed: false });
  }
};

export const config: NetlifyConfig = {
  path: ['/api/lesson-review', '/api/lesson-reviews'],
  method: ['POST'],
};
