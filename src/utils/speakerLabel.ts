import { LanguageMode } from '../types/curriculum';

const VI_DIACRITIC_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

const STANDALONE_VI_LABELS: Record<string, string> = {
  Khách: 'Customer',
  'Khách hàng': 'Customer',
  'Nhân viên': 'Staff',
  Bạn: 'You',
  'Bạn A': 'Speaker A',
  'Bạn B': 'Speaker B',
  'Đồng nghiệp': 'Colleague',
  'Quản lý': 'Manager',
  'Người gọi': 'Caller',
  'Kiểm tra A0': 'A0 Check',
  'Hỏi nhanh': 'Quick Q&A',
  'Phục vụ': 'Server',
  'Chủ shop': 'Shop Owner',
  'Du khách': 'Traveler',
  'Phỏng vấn': 'Interviewer',
  'Bạn mới': 'New Friend',
  'Bạn bè': 'Friend',
  'Bác sĩ': 'Doctor',
  'Bệnh nhân': 'Patient',
  'Giáo viên': 'Teacher',
  'Học viên': 'Learner',
  'Tài xế': 'Driver',
  'Lễ tân': 'Receptionist',
};

/**
 * Normalizes speaker labels and role-play role names so English mode never leaks
 * Vietnamese labels such as "Bạn (Role B)", "Khách", or "Team Lead (Người chủ trì)".
 */
export function formatSpeakerLabel(
  label: string | undefined,
  languageMode: LanguageMode,
  fallbackSpeaker?: 'A' | 'B'
): string {
  const raw = (label || '').trim();
  if (!raw) {
    return fallbackSpeaker ? `Speaker ${fallbackSpeaker}` : '';
  }
  if (languageMode !== 'en') return raw;
  if (!VI_DIACRITIC_RE.test(raw)) return raw;

  if (STANDALONE_VI_LABELS[raw]) return STANDALONE_VI_LABELS[raw];

  const questionMatch = raw.match(/^Câu hỏi\s+(\d+)$/i);
  if (questionMatch) return `Question ${questionMatch[1]}`;

  const parenMatch = raw.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    const outer = parenMatch[1].trim();
    const inner = parenMatch[2].trim();
    const outerHasVi = VI_DIACRITIC_RE.test(outer);
    const innerHasVi = VI_DIACRITIC_RE.test(inner);

    // e.g. "Team Lead (Người chủ trì cuộc họp)" -> "Team Lead"
    if (!outerHasVi && innerHasVi) return outer;

    // e.g. "Bạn (Role B)" -> "You", "Bạn (Project Lead)" -> "You (Project Lead)"
    if (outerHasVi && !innerHasVi) {
      if (/^bạn$/i.test(outer)) {
        return /^role\s*b$/i.test(inner) ? 'You' : `You (${inner})`;
      }
      return inner;
    }
  }

  return fallbackSpeaker === 'B'
    ? 'You'
    : fallbackSpeaker === 'A'
      ? 'Partner'
      : 'Speaker';
}
