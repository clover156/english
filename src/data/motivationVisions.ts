import studentImg from '../assets/images/vision_student_1797925076189.jpg';
import scholarshipImg from '../assets/images/vision_scholarship_1797924505838.jpg';
import careerImg from '../assets/images/vision_career_1797924504827.jpg';
import travelImg from '../assets/images/vision_travel_1797924505891.jpg';
import prestigeImg from '../assets/images/vision_prestige_1797924507777.jpg';
import remoteImg from '../assets/images/vision_remote_1797924507396.jpg';
import { getTodayVnKey } from '../utils/streak';

export type MotivationVisionId =
  | 'student'
  | 'scholarship'
  | 'career'
  | 'travel'
  | 'prestige'
  | 'remote';
export type VisionPreference = MotivationVisionId | 'rotate';

export interface MotivationVision {
  id: MotivationVisionId;
  image: string;
  labelVi: string;
  labelEn: string;
  headlineVi: string;
  headlineEn: string;
  sublineVi: string;
  sublineEn: string;
  defaultGoalVi: string;
  defaultGoalEn: string;
  dailyQuotes: Array<{ vi: string; en: string }>;
}

export const MOTIVATION_VISIONS: MotivationVision[] = [
  {
    id: 'student',
    image: studentImg,
    labelVi: 'Điểm 9–10 & Thi đỉnh',
    labelEn: 'Ace Exams & Top Scores',
    headlineVi: 'Đứng lớp phát biểu tiếng Anh cực mượt, điểm 9–10 dễ như ăn kẹo',
    headlineEn: 'Own every class presentation and make top scores look effortless',
    sublineVi:
      'Học sinh hay sinh viên đều vậy: tiếng Anh mà đỉnh thì từ kiểm tra miệng tới IELTS hay tốt nghiệp đều nhẹ tênh!',
    sublineEn:
      'From class quizzes to IELTS and graduation, strong spoken English turns every exam into a breeze.',
    defaultGoalVi: 'Nói tiếng Anh trôi chảy, giật điểm 9–10 và qua môn nhẹ như lông hồng',
    defaultGoalEn: 'Speak fluently, ace every English test, and stand out in class',
    dailyQuotes: [
      {
        vi: 'Lướt video 1 tiếng thì vèo cái hết, bỏ 60 giây chạm 3 từ để mai lên bảng cả lớp mắt chữ A mồm chữ O coi nào!',
        en: 'Spare 60 seconds from scrolling and watch the whole class drop their jaws next time you speak!',
      },
      {
        vi: 'Bạn cùng bàn đang cày game còn bạn vừa giữ thêm 1 chấm xanh — tới kỳ thi ai cười tươi hơn là biết liền!',
        en: 'Your deskmate is gaming while you just locked in today’s dot — guess who’s smiling on exam day!',
      },
      {
        vi: 'Mỗi ngày góp 60 giây thôi, cuối kỳ nhìn bảng điểm tiếng Anh lại tự hỏi “ủa sao mình giỏi dữ vậy trời?”',
        en: '60 seconds a day adds up fast — future-you is going to love that report card!',
      },
    ],
  },
  {
    id: 'career',
    image: careerImg,
    labelVi: 'Job xịn & Lương x2',
    labelEn: 'Dream Job & 2x Pay',
    headlineVi: 'Deal lương x2 bằng tiếng Anh, sếp gật đầu không kịp chớp mắt',
    headlineEn: 'Negotiate that 2x global offer while they nod in awe',
    sublineVi:
      'Chuyên môn bạn đỉnh sẵn rồi, thêm quả tiếng Anh mượt nữa là HR tự xếp hàng mời về luôn.',
    sublineEn:
      'You already have the skills — add smooth spoken English and watch recruiters chase you.',
    defaultGoalVi: 'Bắn tiếng Anh mượt để nhảy job xịn, deal lương cao chót vót',
    defaultGoalEn: 'Speak fluently to land a dream global role and double my pay',
    dailyQuotes: [
      {
        vi: 'Lướt mạng 1 tiếng thì nhanh lắm, bỏ 60 giây chạm 3 từ để mai mốt deal lương tiền chục triệu coi nào!',
        en: 'You scrolled for an hour already — spare 60 seconds for 3 words to fund future-you’s raise!',
      },
      {
        vi: 'Đối thủ ứng tuyển đang ngủ gật còn bạn vừa mở app lên — tự nhiên dẫn trước một khúc rồi đó!',
        en: 'Other candidates are snoozing while you just showed up — easy head start.',
      },
      {
        vi: 'Đừng để tới lúc thấy job lương thơm 30–50 củ lại ngồi ước “giá hồi đó chịu mở miệng nói”.',
        en: 'Don’t wait until a dream offer pops up to wish you’d practiced 60 seconds a day.',
      },
    ],
  },
  {
    id: 'scholarship',
    image: scholarshipImg,
    labelVi: 'Săn học bổng xịn',
    labelEn: 'Win Scholarships',
    headlineVi: 'Cầm thư đậu học bổng toàn phần, sang trời Tây check-in sang xịn mịn',
    headlineEn: 'Frame that full-ride scholarship letter and pack your bags',
    sublineVi:
      'Suất học bổng miễn phí đang gọi tên — đừng để mấy cơn lười cản đường đi du học xịn sò nha!',
    sublineEn:
      'Full scholarships are out there waiting — don’t let a lazy evening steal your seat.',
    defaultGoalVi: 'Chinh phục tiếng Anh để rinh học bổng quốc tế toàn phần',
    defaultGoalEn: 'Crush English and win my dream international scholarship',
    dailyQuotes: [
      {
        vi: 'Chạm 3 từ có 60 giây thôi — chẳng lẽ nhường suất học bổng toàn phần cho người khác hả?',
        en: 'It’s literally 60 seconds — are you really going to hand that scholarship to someone else?',
      },
      {
        vi: 'Bật mí nè: mấy anh chị đậu học bổng cũng hay lười y chang bạn, khác mỗi cái họ vẫn ráng nghe 3 từ mỗi ngày.',
        en: 'Plot twist: scholarship winners get lazy too — they just tap 3 words anyway.',
      },
      {
        vi: 'Một chấm xanh hôm nay = thêm một bước tới cảnh đi dạo trời Âu tay cầm ly cà phê cực chill.',
        en: 'One green check today = one step closer to golden-hour coffee on your dream campus.',
      },
    ],
  },
  {
    id: 'travel',
    image: travelImg,
    labelVi: 'Du lịch tự do',
    labelEn: 'Travel Like a Local',
    headlineVi: 'Ra nước ngoài gọi món, trả giá, tám chuyện với dân bản xứ khỏi cần mở app dịch',
    headlineEn: 'Order street food, bargain, and make local friends with zero translate apps',
    sublineVi:
      'Đi du lịch mà cứ giơ điện thoại Google Dịch hơi quê nhẹ — luyện nói mượt để đi đâu cũng tự tin cực ngầu!',
    sublineEn:
      'Waving a translate screen around is old news — talk naturally and unlock the real adventure.',
    defaultGoalVi: 'Đi du lịch nước ngoài tự túc, bắn tiếng Anh mượt như dân bản xứ',
    defaultGoalEn: 'Travel the world freely and chat effortlessly with locals',
    dailyQuotes: [
      {
        vi: 'Cái gì chứ đi nước ngoài mà gọi món, xin đường, bắt chuyện vèo vèo là thấy bản thân ngầu lên 200% liền!',
        en: 'Nothing beats the instant +200% cool factor of chatting effortlessly abroad.',
      },
      {
        vi: 'Vé máy bay thì từ từ săn sale, còn tiếng Anh xịn thì nạp trước 60 giây hôm nay đi bạn ơi!',
        en: 'Flight deals can wait — pack 60 seconds of real English today first!',
      },
      {
        vi: 'Tưởng tượng ngồi quán cà phê ven sông châu Âu, cười nói rôm rả với bàn kế bên bằng tiếng Anh… nghe đã chưa!',
        en: 'Picture laughing with locals at a riverside café abroad — worth 60 seconds right now, right?',
      },
    ],
  },
  {
    id: 'prestige',
    image: prestigeImg,
    labelVi: 'Tăng uy tín cực ngầu',
    labelEn: 'Instant Presence',
    headlineVi: 'Mở miệng nói tiếng Anh 1 câu thôi là cả lớp lẫn phòng họp tự động quay sang nể',
    headlineEn: 'Drop one crisp English sentence and watch the whole room lean in',
    sublineVi:
      'Đi học thuyết trình hay đi làm họp hành đều ăn điểm: phát âm chuẩn + nhấn nhá mượt = bật aura uy tín liền tay!',
    sublineEn:
      'Whether presenting in class or leading a meeting, clean pronunciation equals instant respect.',
    defaultGoalVi: 'Phát âm chuẩn Tây, giao tiếp sắc bén để nâng tầm uy tín cá nhân',
    defaultGoalEn: 'Speak crisply and persuasively so every room listens',
    dailyQuotes: [
      {
        vi: 'Luyện đúng 1 âm đuôi chuẩn hôm nay thôi, tháng sau bạn bè đồng nghiệp lại hỏi “ủa mới đi du học về hả?”',
        en: 'Nail one ending sound today and everyone will ask if you secretly lived abroad.',
      },
      {
        vi: 'Đẹp trai xinh gái là điểm cộng, nhưng mở miệng bắn tiếng Anh chuẩn chỉnh mới là cú chốt hạ uy tín!',
        en: 'Style gets attention, but crisp spoken English seals the respect.',
      },
      {
        vi: 'Phiên bản “nói tiếng Anh cực cuốn” của bạn đang sạc pin — vô chạm 60 giây bơm năng lượng nào!',
        en: 'Your effortlessly articulate self is charging — plug in for 60 seconds now!',
      },
    ],
  },
  {
    id: 'remote',
    image: remoteImg,
    labelVi: 'Job Remote lương USD',
    labelEn: 'Remote USD Freedom',
    headlineVi: 'Sáng ngồi quán cà phê view biển, chiều nhận lương USD ting ting về ví',
    headlineEn: 'Morning ocean-view coffee, afternoon global paycheck ping',
    sublineVi:
      'Cùng một kỹ năng bạn đang có, làm cho team quốc tế trả tiền đô nghe sướng tai hơn hẳn — chìa khóa chỉ có mỗi tiếng Anh!',
    sublineEn:
      'Same skills you already have, global paychecks instead — English is literally the master key.',
    defaultGoalVi: 'Giỏi tiếng Anh để nhận job remote quốc tế, tự do làm việc mọi nơi',
    defaultGoalEn: 'Master English for global remote work and total schedule freedom',
    dailyQuotes: [
      {
        vi: 'Còn nằm lười là lương đô chạy qua túi người khác đó nha. Vô chạm 3 từ giữ chuỗi cái rẹt liền!',
        en: 'Stay on the couch and someone else takes that remote USD gig — tap 3 words right now!',
      },
      {
        vi: 'Sáng mở laptop bên bờ biển, chiều tắt máy đi dạo — hành trình đó bắt đầu từ 60 giây hôm nay nè.',
        en: 'Laptop by the sea starts with winning this tiny 60-second battle today.',
      },
      {
        vi: '60 giây hôm nay nghe nhỏ xíu, chứ tích đều mấy tháng là đủ tự tin gửi CV quốc tế hốt job liền!',
        en: '60 seconds feels tiny today — stacked up, it buys your freedom.',
      },
    ],
  },
];

const VISION_PREF_KEY = 'escapeless-vision-pref';
const VISION_POPUP_ENABLED_KEY = 'escapeless-vision-popup-enabled';
const VISION_POPUP_SEEN_DAY_KEY = 'escapeless-vision-popup-seen-day';

export function readVisionPreference(): VisionPreference {
  try {
    const raw = localStorage.getItem(VISION_PREF_KEY);
    if (
      raw === 'student' ||
      raw === 'scholarship' ||
      raw === 'career' ||
      raw === 'travel' ||
      raw === 'prestige' ||
      raw === 'remote' ||
      raw === 'rotate'
    ) {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'rotate';
}

export function writeVisionPreference(pref: VisionPreference): VisionPreference {
  try {
    localStorage.setItem(VISION_PREF_KEY, pref);
  } catch {
    // ignore
  }
  return pref;
}

export function readMotivationPopupEnabled(): boolean {
  try {
    return localStorage.getItem(VISION_POPUP_ENABLED_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function writeMotivationPopupEnabled(enabled: boolean): boolean {
  try {
    localStorage.setItem(VISION_POPUP_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
  return enabled;
}

export function hasSeenMotivationPopupToday(): boolean {
  try {
    return localStorage.getItem(VISION_POPUP_SEEN_DAY_KEY) === getTodayVnKey(0);
  } catch {
    return false;
  }
}

export function markMotivationPopupSeenToday(): void {
  try {
    localStorage.setItem(VISION_POPUP_SEEN_DAY_KEY, getTodayVnKey(0));
  } catch {
    // ignore
  }
}

function getDayNumberSeed(): number {
  const key = getTodayVnKey(0);
  const [y, m, d] = key.split('-').map(Number);
  return (y || 2026) * 372 + (m || 1) * 31 + (d || 1);
}

export function resolveTodayVision(pref: VisionPreference): MotivationVision {
  if (pref !== 'rotate') {
    const found = MOTIVATION_VISIONS.find((v) => v.id === pref);
    if (found) return found;
  }
  const idx = getDayNumberSeed() % MOTIVATION_VISIONS.length;
  return MOTIVATION_VISIONS[idx];
}

export function getTodayQuoteForVision(vision: MotivationVision): { vi: string; en: string } {
  const idx = getDayNumberSeed() % vision.dailyQuotes.length;
  return vision.dailyQuotes[idx];
}
