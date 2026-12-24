import { LessonDay } from '../types/curriculum';
import { getWeekTheme } from '../components/LessonIllustration';
import { LessonDifficultyProfile, NoteFillTier } from './levelProfile';

export interface SceneAsset {
  key:
    | 'hello'
    | 'routine'
    | 'food'
    | 'cafe'
    | 'shopping'
    | 'grocery'
    | 'tech_store'
    | 'finance'
    | 'directions'
    | 'airport'
    | 'past'
    | 'office'
    | 'phone'
    | 'meeting'
    | 'interview'
    | 'fix'
    | 'milestone'
    | 'family'
    | 'home'
    | 'health'
    | 'skills'
    | 'hobbies'
    | 'live'
    | 'weather';
  src: string;
  labelEn: string;
  labelVi: string;
  keywords: string[];
  contrastKey: SceneAsset['key'];
}

export const LOCAL_SCENES: SceneAsset[] = [
  {
    key: 'hello',
    src: '/assets/lessons/hello.jpg',
    labelEn: 'Meeting Someone New',
    labelVi: 'Gặp gỡ & làm quen',
    keywords: ['nice to meet', 'my name is', 'introduce', 'introduction', 'greet', 'greeting', 'stranger', 'first time', 'first day here', 'small talk', 'handshake', 'làm quen', 'chào hỏi', 'giới thiệu'],
    contrastKey: 'cafe',
  },
  {
    key: 'cafe',
    src: '/assets/lessons/cafe.jpg',
    labelEn: 'Coffee Shop & Catching Up',
    labelVi: 'Quán cà phê & trò chuyện',
    keywords: ['coffee', 'iced coffee', 'latte', 'cappuccino', 'espresso', 'tea', 'iced tea', 'milk tea', 'cafe', 'cafes', 'café', 'cafés', 'coffee shop', 'barista', 'pastry', 'pastries', 'croissant', 'catch up', 'cup of coffee', 'cup of tea', 'smoothie', 'cà phê', 'trò chuyện', 'hẹn bạn'],
    contrastKey: 'office',
  },
  {
    key: 'food',
    src: '/assets/lessons/food.jpg?v=2',
    labelEn: 'Dining Out & Ordering Meals',
    labelVi: 'Nhà hàng & ăn uống',
    keywords: ['restaurant', 'menu', 'dinner menu', 'lunch menu', 'ready to order', 'order some', 'order food', 'order dinner', 'order lunch', 'table for', 'waiter', 'reservation', 'eat out', 'dining out', 'spicy food', 'fast food', 'delicious', 'tasty', 'dish', 'soup', 'salad', 'noodles', 'rice', 'pizza', 'burger', 'chicken', 'hungry', 'bakery', 'bread', 'cake', 'chef', 'grilled', 'allergic', 'recipe', 'have lunch with', 'for dinner', 'ăn uống', 'nhà hàng', 'đặt bàn', 'món ăn'],
    contrastKey: 'cafe',
  },
  {
    key: 'routine',
    src: '/assets/lessons/routine.jpg',
    labelEn: 'Daily Routine & Schedule',
    labelVi: 'Nhịp sinh hoạt hằng ngày',
    keywords: ['every morning', 'in the morning', 'morning routine', 'wake up', 'woke up', 'get up', 'brush my teeth', 'routine', 'daily schedule', 'weekly schedule', 'habit', 'daily life', 'daily routine', 'commute', 'alarm', 'time management', 'early bird', 'đời sống', 'hằng ngày', 'sinh hoạt', 'lịch trình'],
    contrastKey: 'hobbies',
  },
  {
    key: 'shopping',
    src: '/assets/lessons/clothing_store.jpg',
    labelEn: 'Clothing & Retail Store',
    labelVi: 'Cửa hàng quần áo & mua sắm',
    keywords: ['jacket', 'winter jacket', 'shirt', 'white shirt', 'dress', 'jeans', 'clothes', 'clothing', 'formal clothes', 'light clothes', 'fitting room', 'medium size', 'large size', 'small size', 'bigger size', 'larger size', 'smaller size', 'another size', 'what size', 'try it on', 'on sale', 'return policy', 'refund', 'receipt', 'price tags', 'tags are still on', 'percent off', 'a real bargain', 'shopping mall', 'mall', 'clothing store', 'department store', 'boutique', 'shopping', 'cashier', 'how much is', 'how much are', 'good price', 'very cheap', 'too expensive', 'buy new', 'buy a', 'mua sắm', 'giá cả', 'cửa hàng'],
    contrastKey: 'finance',
  },
  {
    key: 'grocery',
    src: '/assets/lessons/shopping.jpg',
    labelEn: 'Grocery & Fresh Market',
    labelVi: 'Siêu thị & mua thực phẩm',
    keywords: ['grocery', 'groceries', 'grocery shopping', 'supermarket', 'fresh market', 'night market', 'flea market', 'vegetables', 'fruit', 'fruits', 'fresh produce', 'local produce', 'organic food', 'buy food', 'siêu thị', 'đi chợ', 'thực phẩm'],
    contrastKey: 'food',
  },
  {
    key: 'tech_store',
    src: '/assets/lessons/tech_store.jpg',
    labelEn: 'Electronics & Tech Store',
    labelVi: 'Cửa hàng điện tử & công nghệ',
    keywords: ['new laptop', 'buy a laptop', 'buy a phone', 'new phone', 'new headphones', 'electronics store', 'tech store', 'gadget', 'gadgets', 'smartwatch', 'warranty', 'cửa hàng điện tử', 'mua laptop'],
    contrastKey: 'office',
  },
  {
    key: 'finance',
    src: '/assets/lessons/finance.jpg',
    labelEn: 'Budgeting & Personal Finance',
    labelVi: 'Tài chính & quản lý ngân sách',
    keywords: ['budget', 'salary', 'bank', 'banking', 'savings', 'save money', 'invest', 'investment', 'invoice', 'tax', 'expense', 'expenses', 'cash', 'credit card', 'money', 'bill', 'utility', 'compensation', 'economy', 'financial', 'deductible', 'out-of-pocket', 'copay', 'insurance', 'ngân sách', 'tài chính', 'tiết kiệm', 'lương', 'hóa đơn'],
    contrastKey: 'shopping',
  },
  {
    key: 'airport',
    src: '/assets/lessons/airport.jpg',
    labelEn: 'Airport & International Travel',
    labelVi: 'Sân bay & chuyến bay',
    keywords: ['airport', 'flight', 'boarding', 'boarding pass', 'airport gate', 'boarding gate', 'departure gate', 'passport', 'luggage', 'suitcase', 'check-in', 'baggage', 'airline', 'departure', 'arrival', 'rebook', 'connecting flight', 'airplane', 'plane', 'sân bay', 'chuyến bay', 'hành lý', 'hộ chiếu'],
    contrastKey: 'directions',
  },
  {
    key: 'directions',
    src: '/assets/lessons/directions.jpg',
    labelEn: 'City Streets & Getting Around',
    labelVi: 'Đi lại & khám phá phố phường',
    keywords: ['street', 'bus', 'train', 'hotel', 'city map', 'street map', 'on the map', 'turn left', 'turn right', 'how do i get to', 'directions', 'station', 'travel', 'trip', 'heavy traffic', 'traffic jam', 'morning traffic', 'in traffic', 'traffic lights', 'route', 'subway', 'metro', 'sightseeing', 'taxi', 'bicycle', 'crosswalk', 'the bridge', 'museum', 'downtown', 'district', 'avenue', 'du lịch', 'đi lại', 'chỉ đường', 'khách sạn'],
    contrastKey: 'airport',
  },
  {
    key: 'health',
    src: '/assets/lessons/health.jpg',
    labelEn: 'Health & Clinic Visit',
    labelVi: 'Sức khỏe & khám bệnh',
    keywords: ['doctor', 'clinic', 'hospital', 'dentist', 'nurse', 'mental health', 'physical health', 'my health', 'your health', 'good health', 'health check', 'stay healthy', 'staying healthy', 'healthy', 'sick', 'fever', 'headache', 'cough', 'sore throat', 'under the weather', 'referral', 'medical exam', 'quick exam', 'medicine', 'pharmacy', 'symptoms', 'flu symptoms', 'cold symptoms', 'checkup', 'vitamin', 'prescription', 'sức khỏe', 'bác sĩ', 'khám bệnh', 'thuốc'],
    contrastKey: 'routine',
  },
  {
    key: 'past',
    src: '/assets/lessons/past.jpg',
    labelEn: 'Past Stories & Reflections',
    labelVi: 'Kỷ niệm & trải nghiệm đã qua',
    keywords: ['memory', 'memories', 'childhood', 'when i was young', 'when i was a child', 'photo album', 'photo albums', 'old photos', 'nostalgia', 'nostalgic', 'years ago', 'family history', 'personal history', 'world history', 'ancient history', 'remember when', 'looking back', 'kỷ niệm', 'quá khứ', 'hồi nhỏ'],
    contrastKey: 'milestone',
  },
  {
    key: 'office',
    src: '/assets/lessons/office.jpg',
    labelEn: 'Office Desk & Computer Work',
    labelVi: 'Bàn làm việc & công sở',
    keywords: ['office', 'laptop', 'computer', 'email', 'emails', 'deadline', 'project', 'task', 'report', 'client', 'remote work', 'desk', 'document', 'draft', 'memo', 'proposal', 'async', 'workplace', 'coworker', 'colleague', 'overtime', 'spreadsheet', 'spreadsheets', 'send this file', 'print this', 'version history', 'shared folder', 'view-only', 'edit access', 'ai prompt', 'clear prompt', 'ai tool', 'ai tools', 'báo cáo', 'văn phòng', 'công sở'],
    contrastKey: 'meeting',
  },
  {
    key: 'phone',
    src: '/assets/lessons/phone.jpg',
    labelEn: 'Phone & Video Calls',
    labelVi: 'Gọi điện & trao đổi từ xa',
    keywords: ['phone call', 'call you', 'call back', 'called', 'calling you', 'calling back', 'calling from', 'calling about', 'calling to', 'phone', 'phone charger', 'out of battery', 'leave a message', 'wrong number', 'who is speaking', 'is speaking', 'speaking, please', 'can i speak to', 'message', 'texted', 'zoom', 'video call', 'video calls', 'voicemail', 'phone signal', 'lost signal', 'mute', 'phone ring', 'ringing', 'give you a ring', 'hotline', 'gọi điện', 'tin nhắn'],
    contrastKey: 'meeting',
  },
  {
    key: 'meeting',
    src: '/assets/lessons/meeting.jpg',
    labelEn: 'Meeting Room & Team Talk',
    labelVi: 'Phòng họp & thảo luận nhóm',
    keywords: ['meeting', 'meetings', 'agenda', 'discuss', 'discussion', 'stakeholder', 'stakeholders', 'align', 'blind spot', 'sync', 'negotiate', 'debate', 'consensus', 'team meeting', 'group discussion', 'cuộc họp', 'thảo luận', 'tranh luận'],
    contrastKey: 'office',
  },
  {
    key: 'interview',
    src: '/assets/lessons/interview.jpg',
    labelEn: 'Job Interview & Career Talk',
    labelVi: 'Phỏng vấn & phát triển sự nghiệp',
    keywords: ['interview', 'resume', 'cv', 'hire', 'hiring', 'candidate', 'recruiter', 'career', 'promotion', 'job interview', 'job offer', 'apply for', 'applied for', 'phỏng vấn', 'xin việc', 'sự nghiệp', 'thăng tiến'],
    contrastKey: 'meeting',
  },
  {
    key: 'fix',
    src: '/assets/lessons/fix.jpg?v=2',
    labelEn: 'Handling an Unexpected Issue',
    labelVi: 'Xử lý sự cố phát sinh',
    keywords: ['small problem', 'a problem', 'the problem', 'technical issue', 'issue', 'fix', 'bug', 'broken', 'printer', 'delay', 'delayed', 'mistake', 'error', 'solution', 'complaint', 'apologize', 'repair', 'urgent', 'backup', 'bottleneck', 'emergency', 'emergencies', 'unexpected', 'troubleshoot', 'sự cố', 'khẩn cấp', 'phàn nàn', 'bất ngờ'],
    contrastKey: 'directions',
  },
  {
    key: 'family',
    src: '/assets/lessons/family.jpg',
    labelEn: 'Family & Close Friends',
    labelVi: 'Gia đình & bạn bè thân thiết',
    keywords: ['family', 'parent', 'parents', 'mother', 'father', 'mom', 'dad', 'sister', 'brother', 'grandma', 'grandpa', 'grandmother', 'grandfather', 'cousin', 'uncle', 'aunt', 'husband', 'wife', 'friend', 'friends', 'child', 'kid', 'wedding', 'birthday', 'birthday party', 'dinner party', 'house party', 'family party', 'close relationship', 'family relationship', 'friendship', 'gia đình', 'bạn bè'],
    contrastKey: 'home',
  },
  {
    key: 'home',
    src: '/assets/lessons/home.jpg',
    labelEn: 'Home & Living Space',
    labelVi: 'Nhà cửa & không gian sống',
    keywords: ['at home', 'stay home', 'stayed home', 'go home', 'my home', 'work from home', 'working from home', 'home office', 'cook dinner', 'cooked dinner', 'cook at home', 'breakfast at home', 'dinner at home', 'house', 'apartment', 'studio', 'rent', 'neighbor', 'neighborhood', 'furniture', 'sofa', 'couch', 'bed', 'bedroom', 'living room', 'kitchen', 'balcony', 'lamp', 'curtain', 'paintings', 'watched tv', 'housing', 'nhà cửa', 'căn hộ', 'chỗ ở'],
    contrastKey: 'directions',
  },
  {
    key: 'skills',
    src: '/assets/lessons/skills.jpg?v=2',
    labelEn: 'Learning, Study & Research',
    labelVi: 'Học tập, nghiên cứu & kỹ năng',
    keywords: ['learn', 'learning', 'study', 'studying', 'skill', 'skills', 'online course', 'english course', 'training course', 'take a course', 'book', 'books', 'bookstore', 'english book', 'reading books', 'research', 'training', 'mentor', 'academic', 'university', 'final exam', 'english exam', 'school exam', 'pass the exam', 'entrance exam', 'class', 'teacher', 'student', 'homework', 'library', 'textbook', 'study notes', 'in my notebook', 'study english', 'learn english', 'học thuật', 'học tập', 'kỹ năng', 'nghiên cứu'],
    contrastKey: 'interview',
  },
  {
    key: 'hobbies',
    src: '/assets/lessons/hobbies.jpg',
    labelEn: 'Free Time & Weekend Park',
    labelVi: 'Thư giãn & sở thích cuối tuần',
    keywords: ['hobby', 'hobbies', 'free time', 'music', 'movie', 'cinema', 'sport', 'gym', 'do exercise', 'get exercise', 'exercise regularly', 'morning exercise', 'i exercise', 'you exercise', 'to exercise', 'and exercise', 'podcast', 'weekend', 'weekends', 'relax', 'art', 'guitar', 'park', 'picnic', 'jogging', 'swimming', 'soccer', 'football', 'yoga', 'concert', 'garden', 'beach', 'sở thích', 'giải trí', 'cuối tuần'],
    contrastKey: 'routine',
  },
  {
    key: 'live',
    src: '/assets/lessons/live.jpg',
    labelEn: 'Speaking & Presenting Live',
    labelVi: 'Trình bày & thuyết trình trước nhóm',
    keywords: ['presentation', 'pitch', 'live audience', 'in front of an audience', 'speak to an audience', 'engage the audience', 'stage', 'slide', 'slides', 'storytelling', 'demo', 'public speaking', 'keynote', 'thuyết trình', 'trình bày'],
    contrastKey: 'phone',
  },
  {
    key: 'weather',
    src: '/assets/lessons/weather.jpg',
    labelEn: 'Weather & Outdoor Plans',
    labelVi: 'Thời tiết & hoạt động ngoài trời',
    keywords: ['weather', 'rain', 'raining', 'rainy', 'pouring', 'sunny', 'warm and sunny', 'cool and sunny', 'hot and humid', 'cloudy and windy', 'dark clouds', 'degrees', 'temperature', 'cold weather', 'hot weather', 'freezing', 'windy', 'snow', 'snowing', 'cloudy', 'humid', 'weather forecast', 'season', 'climate', 'environment', 'outdoor', 'umbrella', 'storm', 'nature', 'thời tiết', 'khí hậu', 'môi trường'],
    contrastKey: 'hobbies',
  },
  {
    key: 'milestone',
    src: '/assets/lessons/milestone.jpg?v=2',
    labelEn: 'Goals & Future Plans',
    labelVi: 'Mục tiêu & kế hoạch',
    keywords: ['goal', 'goals', 'study plan', 'action plan', 'future plan', 'future plans', 'milestone', 'milestones', 'roadmap', 'my progress', 'career progress', 'steady progress', 'track progress', 'achieve', 'vision', 'strategy', 'long-term goal', 'career goal', 'mục tiêu', 'kế hoạch', 'chiến lược'],
    contrastKey: 'past',
  },
];

const SCENE_BY_KEY: Record<SceneAsset['key'], SceneAsset> = Object.fromEntries(
  LOCAL_SCENES.map((s) => [s.key, s])
) as Record<SceneAsset['key'], SceneAsset>;

/**
 * Natural 7-day sub-scene families so Day 1..Day 7 of the same week
 * stay 100% relevant to the week's topic while never repeating the exact same photo day after day.
 */
const RELATED_SCENES: Record<SceneAsset['key'], SceneAsset['key'][]> = {
  hello: ['hello', 'cafe', 'family', 'phone', 'hobbies', 'office', 'milestone'],
  cafe: ['cafe', 'food', 'hello', 'hobbies', 'family', 'shopping', 'weather'],
  food: ['food', 'cafe', 'grocery', 'home', 'family', 'routine', 'hobbies'],
  routine: ['routine', 'home', 'health', 'cafe', 'hobbies', 'office', 'milestone'],
  shopping: ['shopping', 'grocery', 'tech_store', 'finance', 'cafe', 'directions', 'home'],
  grocery: ['grocery', 'shopping', 'food', 'home', 'finance', 'routine', 'family'],
  tech_store: ['tech_store', 'shopping', 'office', 'finance', 'phone', 'fix', 'skills'],
  finance: ['finance', 'office', 'shopping', 'milestone', 'meeting', 'interview', 'skills'],
  airport: ['airport', 'directions', 'fix', 'weather', 'cafe', 'phone', 'past'],
  directions: ['directions', 'airport', 'weather', 'cafe', 'fix', 'hobbies', 'past'],
  health: ['health', 'routine', 'hobbies', 'food', 'home', 'family', 'weather'],
  past: ['past', 'family', 'cafe', 'hobbies', 'directions', 'milestone', 'live'],
  office: ['office', 'meeting', 'phone', 'milestone', 'skills', 'finance', 'live'],
  phone: ['phone', 'office', 'meeting', 'cafe', 'fix', 'hello', 'interview'],
  meeting: ['meeting', 'office', 'live', 'milestone', 'interview', 'phone', 'finance'],
  interview: ['interview', 'skills', 'office', 'meeting', 'milestone', 'live', 'finance'],
  fix: ['fix', 'phone', 'airport', 'directions', 'meeting', 'office', 'health'],
  family: ['family', 'home', 'food', 'hobbies', 'past', 'cafe', 'weather'],
  home: ['home', 'routine', 'family', 'food', 'grocery', 'hobbies', 'finance'],
  skills: ['skills', 'interview', 'office', 'live', 'milestone', 'meeting', 'cafe'],
  hobbies: ['hobbies', 'weather', 'cafe', 'family', 'routine', 'past', 'directions'],
  live: ['live', 'meeting', 'skills', 'interview', 'milestone', 'office', 'cafe'],
  weather: ['weather', 'hobbies', 'directions', 'airport', 'health', 'routine', 'home'],
  milestone: ['milestone', 'skills', 'meeting', 'office', 'interview', 'finance', 'past'],
};

export function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(lowerText: string, kw: string): boolean {
  if (/[^\x00-\x7f]/.test(kw)) {
    return lowerText.includes(kw);
  }
  // Always enforce word boundaries on ASCII keywords (both single-word and multi-word)
  // so e.g. 'table for' never matches 'comfor[table for]' and 'get up' never matches 'bud[get up]date'.
  const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i');
  return re.test(lowerText);
}

const PRICE_OR_BUYING_CUE_RE =
  /([$£€]\s*\d|\b(?:dollars?|euros?|pounds?|on sale|how much|cheap|expensive|discount|good price|price tag|buy|bought|for sale|percent off)\b)/i;
const OFFICE_WORK_CUE_RE =
  /\b(office|desk|report|deadline|email|emails|project|client|colleague|coworker|workplace|spreadsheet|document|draft|memo|send this file|print this)\b/i;
const PHONE_CALL_CUE_RE =
  /\b(who is speaking|is speaking|speaking,\s*please|wrong number|can i speak to|leave a message|call you back|phone call|phone charger|out of battery)\b/i;
const TECH_PRODUCT_CUE_RE =
  /\b(laptop|computer|headphones|tablet|smartwatch|smartphone|keyboard|monitor|camera|speaker|earbuds)\b/i;

function rankScenesForText(
  text: string,
  titleText = ''
): Array<{ scene: SceneAsset; score: number }> {
  const lower = text.toLowerCase();
  const lowerTitle = titleText.toLowerCase();
  const combined = `${lowerTitle} ${lower}`;
  const isPricingOrBuying = PRICE_OR_BUYING_CUE_RE.test(combined);
  const hasOfficeWorkCue = OFFICE_WORK_CUE_RE.test(combined);
  const isPhoneCall = PHONE_CALL_CUE_RE.test(combined);
  const hasTechProduct = TECH_PRODUCT_CUE_RE.test(combined);

  return LOCAL_SCENES.map((scene) => {
    let score = 0;
    for (const kw of scene.keywords) {
      const weight = kw.includes(' ') ? 3 : 2;
      if (lowerTitle && matchesKeyword(lowerTitle, kw)) {
        score += weight * 3;
      } else if (matchesKeyword(lower, kw)) {
        score += weight;
      }
    }

    // Semantic disambiguation guards to prevent misleading photo matches:
    // 1. Talking about buying/pricing a laptop or gadget is a Tech Store scene, NOT Office Work.
    if (isPricingOrBuying && hasTechProduct && !hasOfficeWorkCue) {
      if (scene.key === 'office') score = 0;
      if (scene.key === 'tech_store') score += 5;
    }
    // 2. Phone-call greetings ("Hello, this is Linh speaking", "wrong number") belong to Phone, NOT Meeting Someone New.
    if (isPhoneCall && scene.key === 'hello') {
      score = 0;
    }
    // 3. Time markers ("before lunch", "after lunch") are NOT restaurant/dining scenes unless food/menu is also mentioned.
    if (scene.key === 'food' && /\b(before|after)\s+lunch\b/i.test(lower) && !/\b(restaurant|menu|order|noodles|soup|salad|pizza|burger|dish)\b/i.test(lower)) {
      score = 0;
    }
    // 4. Idioms "under the weather" (feeling sick) and "rain check" (postponing plans) are NOT actual Weather scenes!
    if (
      scene.key === 'weather' &&
      (/\bunder the weather\b/i.test(lower) || /\brain check\b/i.test(lower)) &&
      !/\b(sunny|raining|rainy|snow|snowing|cloudy|windy|humid|degrees|temperature|forecast|storm|umbrella)\b/i.test(lower)
    ) {
      score = 0;
    }
    // 5. Insurance deductible / out-of-pocket medical cost is Finance/Health, NOT Clothing & Retail Store.
    if (scene.key === 'shopping' && /\b(deductible|out-of-pocket|copay|insurance)\b/i.test(lower)) {
      score = 0;
    }

    return { scene, score };
  }).sort((a, b) => b.score - a.score);
}

function detectSceneForText(
  text: string,
  fallbackKey: SceneAsset['key'],
  titleText = '',
  avoidKeys?: Set<SceneAsset['key']>
): SceneAsset {
  const ranked = rankScenesForText(text, titleText);
  const topHit = ranked.find(
    (r) => r.score > 0 && (!avoidKeys || !avoidKeys.has(r.scene.key))
  );
  if (topHit) return topHit.scene;
  const fallback = SCENE_BY_KEY[fallbackKey];
  if (fallback && (!avoidKeys || !avoidKeys.has(fallback.key))) return fallback;
  const anyUnused = LOCAL_SCENES.find((s) => !avoidKeys || !avoidKeys.has(s.key));
  return anyUnused || LOCAL_SCENES[0];
}

/**
 * Picks a topic-accurate scene for a week card in CurriculumOverview,
 * avoiding recently used neighbor keys so adjacent week cards look visually fresh.
 */
export function getWeekScene(
  week: {
    weekNumber: number;
    title: { en: string; vi: string };
    focus: { en: string; vi: string };
  },
  avoidKeys?: Set<SceneAsset['key']>
): SceneAsset {
  const fallbackKey = getWeekTheme(week.weekNumber).key as SceneAsset['key'];
  const titleText = `${week.title.en} ${week.title.vi}`;
  const focusText = `${week.focus.en} ${week.focus.vi}`;
  const ranked = rankScenesForText(focusText, titleText);

  const primary = ranked[0]?.score > 0 ? ranked[0].scene : SCENE_BY_KEY[fallbackKey] || LOCAL_SCENES[0];
  if (!avoidKeys || !avoidKeys.has(primary.key)) return primary;

  // Prefer another strong keyword match for this week
  const secondMatch = ranked.find((r) => r.score > 0 && !avoidKeys.has(r.scene.key));
  if (secondMatch) return secondMatch.scene;

  // Otherwise pick the closest on-topic family member not in avoidKeys
  const family = RELATED_SCENES[primary.key] || [];
  for (const fk of family) {
    if (!avoidKeys.has(fk)) return SCENE_BY_KEY[fk];
  }
  return primary;
}

/**
 * Picks the true primary scene matched specifically to THIS day's title, goal, vocab,
 * dialogue, and roleplay. Never rotates to an unrelated sub-scene across days so that
 * downstream speaking/listening exercises stay 100% faithful to the lesson's topic.
 */
export function getLessonScene(lesson: LessonDay): SceneAsset {
  const weekThemeKey = getWeekTheme(lesson.weekNumber).key as SceneAsset['key'];
  const titleText = `${lesson.title.en} ${lesson.title.vi} ${lesson.subtitle?.en || ''} ${lesson.goal?.en || ''}`;
  const bodyText = [
    lesson.vocab.map((v) => `${v.word} ${v.meaningVi} ${v.exampleEn}`).join(' '),
    lesson.patterns.map((p) => `${p.template} ${p.exampleEn}`).join(' '),
    lesson.audioScript.slice(0, 5).map((b) => b.text).join(' '),
    lesson.rolePlay?.scenario?.en || '',
    lesson.rolePlay?.scenario?.vi || '',
  ].join(' ');

  const ranked = rankScenesForText(bodyText, titleText);
  // Require a clear semantic hit; otherwise trust the week's authored theme cleanly.
  if (ranked[0] && ranked[0].score >= 4) {
    return ranked[0].scene;
  }
  const weekScene = SCENE_BY_KEY[weekThemeKey];
  if (weekScene) return weekScene;
  if (ranked[0] && ranked[0].score > 0) return ranked[0].scene;
  return LOCAL_SCENES[0];
}

// ============================================================
// INFLECTION-AWARE VOCAB MATCHER & CEFR-CALIBRATED BLANKING (L3)
// ============================================================
const IRREGULAR_FORMS: Record<string, string[]> = {
  be: ['be', 'am', 'is', 'are', 'was', 'were', 'been', 'being'],
  have: ['have', 'has', 'had', 'having'],
  do: ['do', 'does', 'did', 'done', 'doing'],
  go: ['go', 'goes', 'went', 'gone', 'going'],
  take: ['take', 'takes', 'took', 'taken', 'taking'],
  make: ['make', 'makes', 'made', 'making'],
  give: ['give', 'gives', 'gave', 'given', 'giving'],
  get: ['get', 'gets', 'got', 'gotten', 'getting'],
  come: ['come', 'comes', 'came', 'coming'],
  keep: ['keep', 'keeps', 'kept', 'keeping'],
  hold: ['hold', 'holds', 'held', 'holding'],
  bring: ['bring', 'brings', 'brought', 'bringing'],
  build: ['build', 'builds', 'built', 'building'],
  find: ['find', 'finds', 'found', 'finding'],
  run: ['run', 'runs', 'ran', 'running'],
  set: ['set', 'sets', 'setting'],
  put: ['put', 'puts', 'putting'],
  cut: ['cut', 'cuts', 'cutting'],
  fall: ['fall', 'falls', 'fell', 'fallen', 'falling'],
  break: ['break', 'breaks', 'broke', 'broken', 'breaking'],
  speak: ['speak', 'speaks', 'spoke', 'spoken', 'speaking'],
  write: ['write', 'writes', 'wrote', 'written', 'writing'],
  choose: ['choose', 'chooses', 'chose', 'chosen', 'choosing'],
  draw: ['draw', 'draws', 'drew', 'drawn', 'drawing'],
  drive: ['drive', 'drives', 'drove', 'driven', 'driving'],
  feel: ['feel', 'feels', 'felt', 'feeling'],
  hear: ['hear', 'hears', 'heard', 'hearing'],
  leave: ['leave', 'leaves', 'left', 'leaving'],
  meet: ['meet', 'meets', 'met', 'meeting'],
  pay: ['pay', 'pays', 'paid', 'paying'],
  say: ['say', 'says', 'said', 'saying'],
  see: ['see', 'sees', 'saw', 'seen', 'seeing'],
  sell: ['sell', 'sells', 'sold', 'selling'],
  send: ['send', 'sends', 'sent', 'sending'],
  show: ['show', 'shows', 'showed', 'shown', 'showing'],
  stand: ['stand', 'stands', 'stood', 'standing'],
  tell: ['tell', 'tells', 'told', 'telling'],
  think: ['think', 'thinks', 'thought', 'thinking'],
  understand: ['understand', 'understands', 'understood', 'understanding'],
  win: ['win', 'wins', 'won', 'winning'],
  lead: ['lead', 'leads', 'led', 'leading'],
  grow: ['grow', 'grows', 'grew', 'grown', 'growing'],
  rise: ['rise', 'rises', 'rose', 'risen', 'rising'],
  lose: ['lose', 'loses', 'lost', 'losing'],
  spend: ['spend', 'spends', 'spent', 'spending'],
  catch: ['catch', 'catches', 'caught', 'catching'],
  teach: ['teach', 'teaches', 'taught', 'teaching'],
  buy: ['buy', 'buys', 'bought', 'buying'],
  know: ['know', 'knows', 'knew', 'known', 'knowing'],
  begin: ['begin', 'begins', 'began', 'begun', 'beginning'],
  let: ['let', 'lets', 'letting'],
  sit: ['sit', 'sits', 'sat', 'sitting'],
  read: ['read', 'reads', 'reading'],
};

function buildInflectedTokenPattern(rawWord: string): string {
  const lower = rawWord.toLowerCase();
  if (IRREGULAR_FORMS[lower]) {
    return `(?:${IRREGULAR_FORMS[lower].map(escapeRegExp).join('|')})`;
  }
  const esc = escapeRegExp(rawWord);
  if (lower.length < 3) return esc;
  if (lower.endsWith('y') && !/[aeiou]y$/.test(lower)) {
    const stem = escapeRegExp(rawWord.slice(0, -1));
    return `(?:${esc}(?:s|ing)?|${stem}(?:ies|ied|ier|iest))`;
  }
  if (lower.endsWith('e') && !lower.endsWith('ee')) {
    const stem = escapeRegExp(rawWord.slice(0, -1));
    return `(?:${esc}(?:s|d|r|st)?|${stem}ing)`;
  }
  return `${esc}(?:s|es|ed|ing|er|est)?`;
}

function buildVocabMatchRegex(phrase: string): RegExp {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return new RegExp(`\\b(${buildInflectedTokenPattern(words[0])})\\b`, 'i');
  }
  const parts = words.map((w, idx) => {
    if (idx === 0 || idx === words.length - 1) {
      return buildInflectedTokenPattern(w);
    }
    return escapeRegExp(w);
  });
  return new RegExp(`\\b(${parts.join('\\s+')})\\b`, 'i');
}

const BASIC_STOPWORDS = new Set([
  'the', 'and', 'that', 'this', 'these', 'those', 'with', 'from', 'have', 'been', 'were',
  'they', 'them', 'their', 'there', 'here', 'what', 'when', 'where', 'which', 'whose',
  'whom', 'while', 'would', 'could', 'should', 'might', 'shall', 'must', 'about', 'above',
  'below', 'under', 'over', 'into', 'onto', 'upon', 'around', 'before', 'after', 'during',
  'between', 'through', 'without', 'within', 'against', 'toward', 'towards', 'across',
  'along', 'behind', 'beside', 'beyond', 'since', 'until', 'unless', 'whether', 'because',
  'although', 'though', 'however', 'therefore', 'instead', 'otherwise', 'moreover',
  'every', 'each', 'either', 'neither', 'other', 'another', 'others', 'some', 'many',
  'much', 'more', 'most', 'less', 'least', 'few', 'several', 'whole', 'both', 'half',
  'something', 'anything', 'nothing', 'everything', 'someone', 'anyone', 'noone',
  'everyone', 'somebody', 'anybody', 'nobody', 'everybody', 'somewhere', 'anywhere',
  'sometimes', 'always', 'usually', 'often', 'never', 'seldom', 'rarely', 'already',
  'still', 'just', 'only', 'even', 'also', 'almost', 'nearly', 'quite', 'rather', 'pretty',
  'really', 'actually', 'very', 'enough', 'maybe', 'perhaps', 'probably', 'certainly',
  'clearly', 'simply', 'quickly', 'slowly', 'gently', 'quietly', 'easily', 'early',
  'later', 'again', 'today', 'tomorrow', 'yesterday', 'tonight', 'first', 'second',
  'third', 'fourth', 'last', 'next', 'once', 'twice', 'times', 'thing', 'things',
  'people', 'person', 'place', 'places', 'handful', 'number', 'kind', 'sort', 'type',
  'part', 'parts', 'point', 'case', 'fact', 'idea', 'way', 'ways', 'same', 'different',
  'good', 'great', 'nice', 'fine', 'best', 'better', 'worse', 'worst', 'right', 'wrong',
  'true', 'false', 'real', 'sure', 'free', 'full', 'high', 'long', 'short', 'small',
  'large', 'big', 'little', 'young', 'old', 'new', 'own', 'able', 'ready', 'happy',
  'sorry', 'thank', 'thanks', 'please', 'hello', 'okay', 'well', 'then', 'than',
  'make', 'makes', 'made', 'making', 'take', 'takes', 'took', 'taken', 'taking',
  'give', 'gives', 'gave', 'given', 'giving', 'come', 'comes', 'came', 'coming',
  'know', 'knows', 'knew', 'known', 'knowing', 'think', 'thinks', 'thought', 'thinking',
  'want', 'wants', 'wanted', 'need', 'needs', 'needed', 'look', 'looks', 'looked',
  'going', 'doing', 'being', 'having', 'getting', 'saying', 'using', 'trying',
  'working', 'asking', 'telling', 'seeing', 'feeling', 'leaving', 'calling', 'keeping',
  'putting', 'showing', 'hearing', 'moving', 'living', 'start', 'starts',
  'started', 'begin', 'begins', 'keep', 'keeps', 'seem', 'seems', 'seemed', 'become',
  'becomes', 'became', 'mean', 'means', 'meant', 'help', 'helps', 'helped', 'talk',
  'talks', 'talked', 'turn', 'turns', 'turned', 'play', 'plays', 'played', 'move',
  'live', 'lives', 'lived', 'work', 'works', 'worked', 'call', 'calls', 'called',
  'find', 'finds', 'found', 'hear', 'heard', 'leave', 'left', 'feel', 'felt',
  'bring', 'brought', 'hold', 'held', 'tell', 'told', 'show', 'showed',
  'yours', 'ours', 'mine', 'theirs', 'myself', 'yourself', 'himself', 'herself',
  'itself', 'ourselves', 'themselves', 'you', 'her', 'his', 'she', 'him', 'its',
  'who', 'why', 'how', 'one', 'two', 'three', 'did', 'had', 'has', 'was', 'are',
  'can', 'may', 'does', 'didn', 'doesn', 'don', 'isn', 'aren', 'wasn', 'weren',
  'haven', 'hasn', 'hadn', 'won', 'wouldn', 'couldn', 'shouldn', 'cannot', 'will',
  "don't", "didn't", "doesn't", "isn't", "aren't", "wasn't", "weren't", "won't",
  "can't", "couldn't", "wouldn't", "shouldn't", "haven't", "hasn't", "hadn't",
  'your', 'our', 'not', 'but', 'for', 'all', 'any', 'out', 'off',
  'down', 'back', 'away', 'around', 'here', 'ever', 'else', 'too', 'yet', 'nor',
]);

const SENTENCE_STARTER_BLOCK = new Set([
  'every', 'sometimes', 'usually', 'often', 'always', 'never', 'other', 'another',
  'once', 'when', 'while', 'after', 'before', 'because', 'although', 'though',
  'however', 'actually', 'basically', 'honestly', 'frankly', 'maybe', 'perhaps',
  'today', 'yesterday', 'tomorrow', 'first', 'second', 'third', 'finally', 'then',
  'next', 'meanwhile', 'instead', 'otherwise', 'overall', 'still', 'just', 'even',
  'good', 'great', 'many', 'most', 'some', 'several', 'both', 'neither', 'either',
]);

export interface NoteBlankItem {
  id: string;
  blockIndex: number;
  speaker: 'A' | 'B';
  speakerLabel: string;
  fullText: string;
  beforeBlank: string;
  answer: string;
  afterBlank: string;
  meaningHintVi?: string;
}

export function buildNoteBlanks(
  lesson: LessonDay,
  maxBlanks: number,
  tier: NoteFillTier = 'practical'
): {
  blanks: NoteBlankItem[];
  wordBank: string[];
} {
  const blanks: NoteBlankItem[] = [];
  const usedAnswers = new Set<string>();

  const expandedVocab: Array<{ clean: string; meaningVi: string; wordCount: number }> = [];
  for (const v of lesson.vocab) {
    const parts = v.word.split('/').map((p) =>
      p.replace(/\[[^\]]+\]|\([^)]+\)|[?!.,]+$/g, '').trim()
    );
    for (const part of parts) {
      const wc = part.split(/\s+/).filter(Boolean).length;
      if (part.length >= 3 && wc <= 3) {
        expandedVocab.push({ clean: part, meaningVi: v.meaningVi, wordCount: wc });
      }
    }
  }
  expandedVocab.sort((a, b) => b.wordCount - a.wordCount || b.clean.length - a.clean.length);

  const isAdvancedTier = tier === 'collocation' || tier === 'nuance';
  const minWordLen = tier === 'basic' ? 4 : tier === 'practical' ? 5 : 6;

  const candidateLines: Array<{
    idSuffix: string;
    blockIndex: number;
    speaker: 'A' | 'B';
    speakerLabel: string;
    text: string;
  }> = lesson.audioScript.map((b) => ({
    idSuffix: `b${b.index}`,
    blockIndex: b.index,
    speaker: b.speaker,
    speakerLabel: b.speakerLabel || `Speaker ${b.speaker}`,
    text: b.text.trim(),
  }));

  lesson.vocab.forEach((v, idx) => {
    const ex = v.exampleEn?.trim();
    if (ex && ex.split(/\s+/).length >= 5 && !candidateLines.some((c) => c.text === ex)) {
      candidateLines.push({
        idSuffix: `v${idx}`,
        blockIndex: 100 + idx,
        speaker: idx % 2 === 0 ? 'A' : 'B',
        speakerLabel: idx % 2 === 0 ? 'Speaker A' : 'Speaker B',
        text: ex,
      });
    }
  });

  const pickBestBlankInLine = (text: string) => {
    let bestScore = -1;
    let bestMatch: { index: number; text: string; meaningVi?: string } | null = null;

    for (const v of expandedVocab) {
      const normKey = v.clean.toLowerCase();
      if (usedAnswers.has(normKey)) continue;
      const re = buildVocabMatchRegex(v.clean);
      const m = re.exec(text);
      if (m && m.index !== undefined) {
        const matched = m[1];
        if (usedAnswers.has(matched.toLowerCase())) continue;
        if (isAdvancedTier && !matched.includes(' ') && BASIC_STOPWORDS.has(matched.toLowerCase())) {
          continue;
        }
        const score = 120 + (v.wordCount > 1 ? 25 : 0) + matched.length * 2;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { index: m.index, text: matched, meaningVi: v.meaningVi };
        }
      }
    }

    if (bestMatch) return bestMatch;

    const numMatch = /\b(\d{1,2}:\d{2}(?:\s?[ap]m)?|\$\d+(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?%|\d+\s?(?:minutes?|hours?|days?|weeks?|months?|years?|dollars?|euros?))\b/i.exec(
      text
    );
    if (numMatch && numMatch.index !== undefined && !usedAnswers.has(numMatch[1].toLowerCase())) {
      return { index: numMatch.index, text: numMatch[1] };
    }

    if (tier !== 'basic') {
      const pairRegex = /\b([A-Za-z][a-z-]{3,})\s+([A-Za-z][a-z-]{3,})\b/g;
      for (const m of text.matchAll(pairRegex)) {
        if (m.index === undefined) continue;
        const w1 = m[1];
        const w2 = m[2];
        const l1 = w1.toLowerCase();
        const l2 = w2.toLowerCase();
        if (m.index === 0 && SENTENCE_STARTER_BLOCK.has(l1)) continue;
        if (BASIC_STOPWORDS.has(l1) || BASIC_STOPWORDS.has(l2)) continue;
        if (l1.endsWith('ly') || l2.endsWith('ly')) continue;
        const charAfter = text[m.index + m[0].length] || '';
        const charAfterW1 = text[m.index + w1.length] || '';
        if (charAfter === "'" || charAfter === '\u2019' || charAfterW1 === "'" || charAfterW1 === '\u2019') {
          continue;
        }
        const phrase = `${w1} ${w2}`;
        if (usedAnswers.has(phrase.toLowerCase())) continue;
        const score = 68 + phrase.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { index: m.index, text: phrase };
        }
      }
    }

    const wordMatches = Array.from(text.matchAll(/\b([A-Za-z][A-Za-z'-]{3,})\b/g));
    for (const m of wordMatches) {
      if (m.index === undefined) continue;
      const w = m[1];
      const lower = w.toLowerCase();
      if (w.length < minWordLen) continue;
      if (BASIC_STOPWORDS.has(lower)) continue;
      if (usedAnswers.has(lower)) continue;
      if (m.index === 0 && SENTENCE_STARTER_BLOCK.has(lower)) continue;
      if (isAdvancedTier && lower.endsWith('ly') && w.length < 9) continue;

      let score = 35 + w.length * 2.5;
      if (m.index === 0) score -= 22;
      if (lower.endsWith('ly')) score -= 12;
      if (w.includes('-')) score += 10;

      if (score > bestScore) {
        bestScore = score;
        bestMatch = { index: m.index, text: w };
      }
    }

    return bestMatch;
  };

  for (const line of candidateLines) {
    if (blanks.length >= maxBlanks) break;
    if (line.text.split(/\s+/).length < 4) continue;

    const chosen = pickBestBlankInLine(line.text);
    if (chosen) {
      usedAnswers.add(chosen.text.toLowerCase());
      for (const v of expandedVocab) {
        if (buildVocabMatchRegex(v.clean).test(chosen.text)) {
          usedAnswers.add(v.clean.toLowerCase());
        }
      }
      blanks.push({
        id: `${lesson.id}-blank-${line.idSuffix}`,
        blockIndex: line.blockIndex,
        speaker: line.speaker,
        speakerLabel: line.speakerLabel,
        fullText: line.text,
        beforeBlank: line.text.slice(0, chosen.index),
        answer: chosen.text,
        afterBlank: line.text.slice(chosen.index + chosen.text.length),
        meaningHintVi: chosen.meaningVi,
      });
    }
  }

  const bankItems = blanks.map((b) => b.answer);
  for (const v of expandedVocab) {
    if (bankItems.length >= blanks.length + 2) break;
    if (!bankItems.some((x) => x.toLowerCase() === v.clean.toLowerCase())) {
      bankItems.push(v.clean);
    }
  }

  return {
    blanks,
    wordBank: deterministicShuffle(bankItems, `${lesson.id}-bank`),
  };
}

// ============================================================
// L1: SHORT AUDIO -> PICK 1 OF 3 DISTINCT VISUAL CARDS / PHOTOS
// ============================================================
export interface VisualFactCard {
  kind: 'time' | 'price' | 'calendar' | 'quantity' | 'place' | 'item';
  headline: string;
  subEn: string;
  subVi: string;
  iconKey?: string;
  hour?: number;
  minute?: number;
  accent: 'teal' | 'amber' | 'sky' | 'rose' | 'violet';
}

export interface PhotoListeningOption {
  id: string;
  src: string;
  labelEn: string;
  labelVi: string;
  isCorrect: boolean;
  visualCard?: VisualFactCard;
}

export interface PhotoListeningItem {
  id: string;
  index: number;
  audioText: string;
  speaker: 'A' | 'B';
  questionEn: string;
  questionVi: string;
  options: PhotoListeningOption[];
}

const WEEKDAYS_LIST = [
  { en: 'Monday', short: 'MON', vi: 'Thứ Hai' },
  { en: 'Tuesday', short: 'TUE', vi: 'Thứ Ba' },
  { en: 'Wednesday', short: 'WED', vi: 'Thứ Tư' },
  { en: 'Thursday', short: 'THU', vi: 'Thứ Năm' },
  { en: 'Friday', short: 'FRI', vi: 'Thứ Sáu' },
  { en: 'Saturday', short: 'SAT', vi: 'Thứ Bảy' },
  { en: 'Sunday', short: 'SUN', vi: 'Chủ Nhật' },
];

const WORD_NUMBERS: Record<string, number> = {
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
};

const ORDINAL_FLOORS: Record<string, { num: number; en: string; vi: string }> = {
  first: { num: 1, en: '1st floor', vi: 'Tầng 1' },
  '1st': { num: 1, en: '1st floor', vi: 'Tầng 1' },
  second: { num: 2, en: '2nd floor', vi: 'Tầng 2' },
  '2nd': { num: 2, en: '2nd floor', vi: 'Tầng 2' },
  third: { num: 3, en: '3rd floor', vi: 'Tầng 3' },
  '3rd': { num: 3, en: '3rd floor', vi: 'Tầng 3' },
  fourth: { num: 4, en: '4th floor', vi: 'Tầng 4' },
  '4th': { num: 4, en: '4th floor', vi: 'Tầng 4' },
  fifth: { num: 5, en: '5th floor', vi: 'Tầng 5' },
  '5th': { num: 5, en: '5th floor', vi: 'Tầng 5' },
  sixth: { num: 6, en: '6th floor', vi: 'Tầng 6' },
  '6th': { num: 6, en: '6th floor', vi: 'Tầng 6' },
  seventh: { num: 7, en: '7th floor', vi: 'Tầng 7' },
  '7th': { num: 7, en: '7th floor', vi: 'Tầng 7' },
  eighth: { num: 8, en: '8th floor', vi: 'Tầng 8' },
  '8th': { num: 8, en: '8th floor', vi: 'Tầng 8' },
  ninth: { num: 9, en: '9th floor', vi: 'Tầng 9' },
  '9th': { num: 9, en: '9th floor', vi: 'Tầng 9' },
  tenth: { num: 10, en: '10th floor', vi: 'Tầng 10' },
  '10th': { num: 10, en: '10th floor', vi: 'Tầng 10' },
};

interface WayfindingPlaceDef {
  id: string;
  group: 'office' | 'city';
  patterns: RegExp[];
  headline: string;
  labelEn: string;
  labelVi: string;
  subEn: string;
  subVi: string;
}

const WAYFINDING_PLACES: WayfindingPlaceDef[] = [
  // Office / Building facilities
  { id: 'meeting_room', group: 'office', patterns: [/\bmeeting room\b/i, /\bconference room\b/i, /\bboardroom\b/i], headline: 'Meeting Room', labelEn: 'Meeting Room', labelVi: 'Phòng họp', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  { id: 'restroom', group: 'office', patterns: [/\brestroom\b/i, /\bwashroom\b/i, /\bbathroom\b/i, /\btoilet\b/i], headline: 'Restroom', labelEn: 'Restroom', labelVi: 'Nhà vệ sinh', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  { id: 'reception', group: 'office', patterns: [/\breception(?:\s+desk)?\b/i, /\bfront desk\b/i], headline: 'Reception Desk', labelEn: 'Reception Desk', labelVi: 'Quầy lễ tân', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  { id: 'elevator', group: 'office', patterns: [/\belevator\b/i, /\blift\b/i], headline: 'Elevator', labelEn: 'Elevator / Lift', labelVi: 'Thang máy', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  { id: 'cafeteria', group: 'office', patterns: [/\bcafeteria\b/i, /\bbreak room\b/i, /\bpantry\b/i, /\bcanteen\b/i], headline: 'Break Room', labelEn: 'Cafeteria / Break Room', labelVi: 'Khu nghỉ & pantry', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  { id: 'lobby', group: 'office', patterns: [/\blobby\b/i, /\bmain entrance\b/i], headline: 'Main Lobby', labelEn: 'Main Lobby', labelVi: 'Sảnh chính', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  { id: 'printer', group: 'office', patterns: [/\bprinter(?:\s+room)?\b/i, /\bcopy room\b/i], headline: 'Print Area', labelEn: 'Printer / Copy Area', labelVi: 'Khu máy in', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  { id: 'exit', group: 'office', patterns: [/\bmain exit\b/i, /\bemergency exit\b/i, /\bparking(?:\s+lot|\s+garage)?\b/i], headline: 'Main Exit', labelEn: 'Exit / Parking', labelVi: 'Lối ra / Bãi xe', subEn: 'Office sign', subVi: 'Biển chỉ dẫn văn phòng' },
  // City / Neighborhood landmarks
  { id: 'pharmacy', group: 'city', patterns: [/\bpharmacy\b/i, /\bdrugstore\b/i], headline: 'Pharmacy', labelEn: 'Pharmacy', labelVi: 'Hiệu thuốc', subEn: 'Place sign', subVi: 'Địa điểm' },
  { id: 'post_office', group: 'city', patterns: [/\bpost office\b/i], headline: 'Post Office', labelEn: 'Post Office', labelVi: 'Bưu điện', subEn: 'Place sign', subVi: 'Địa điểm' },
  { id: 'train_station', group: 'city', patterns: [/\btrain station\b/i, /\bsubway station\b/i, /\bmetro station\b/i], headline: 'Train Station', labelEn: 'Train / Metro Station', labelVi: 'Nhà ga / Tàu điện', subEn: 'Place sign', subVi: 'Địa điểm' },
  { id: 'bus_stop', group: 'city', patterns: [/\bbus stop\b/i, /\bbus station\b/i], headline: 'Bus Stop', labelEn: 'Bus Stop', labelVi: 'Trạm xe buýt', subEn: 'Place sign', subVi: 'Địa điểm' },
  { id: 'library', group: 'city', patterns: [/\blibrary\b/i], headline: 'Library', labelEn: 'Public Library', labelVi: 'Thư viện', subEn: 'Place sign', subVi: 'Địa điểm' },
  { id: 'bank', group: 'city', patterns: [/\bbank\b/i, /\batm\b/i], headline: 'Bank / ATM', labelEn: 'Bank / ATM', labelVi: 'Ngân hàng / ATM', subEn: 'Place sign', subVi: 'Địa điểm' },
  { id: 'supermarket', group: 'city', patterns: [/\bsupermarket\b/i, /\bgrocery store\b/i], headline: 'Supermarket', labelEn: 'Supermarket', labelVi: 'Siêu thị', subEn: 'Place sign', subVi: 'Địa điểm' },
  { id: 'bakery', group: 'city', patterns: [/\bbakery\b/i], headline: 'Bakery', labelEn: 'Bakery', labelVi: 'Tiệm bánh', subEn: 'Place sign', subVi: 'Địa điểm' },
];

function findMatchingWayfindingPlaces(text: string): WayfindingPlaceDef[] {
  return WAYFINDING_PLACES.filter((p) => p.patterns.some((re) => re.test(text)));
}

const SPOKEN_ONES: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};

const SPOKEN_TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

function parseSpokenEnglishNumber(raw: string): number | null {
  const tokens = raw
    .toLowerCase()
    .replace(/-/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && t !== 'and');
  if (tokens.length === 0) return null;

  let total = 0;
  let current = 0;
  let matchedAny = false;

  for (const t of tokens) {
    if (SPOKEN_ONES[t] !== undefined) {
      current += SPOKEN_ONES[t];
      matchedAny = true;
    } else if (SPOKEN_TENS[t] !== undefined) {
      current += SPOKEN_TENS[t];
      matchedAny = true;
    } else if (t === 'hundred') {
      if (current === 0) current = 1;
      current *= 100;
      matchedAny = true;
    } else if (t === 'thousand') {
      if (current === 0) current = 1;
      total += current * 1000;
      current = 0;
      matchedAny = true;
    } else {
      return null;
    }
  }

  if (!matchedAny) return null;
  const val = total + current;
  return val > 0 ? val : null;
}

const SPOKEN_NUM_WORD_PART =
  '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)';

const SPOKEN_PRICE_RE = new RegExp(
  `\\b((?:${SPOKEN_NUM_WORD_PART}(?:[\\s-]+(?:and\\s+)?${SPOKEN_NUM_WORD_PART})*))\\s+(dollars?|euros?|pounds?)\\b`,
  'i'
);

const SPOKEN_HOUR_WORD_PART =
  '(?:twelve|eleven|ten|nine|eight|seven|six|five|four|three|two|one)';

interface ParsedPriceFact {
  sym: string;
  val: number;
}

function extractPriceFact(text: string): ParsedPriceFact | null {
  const symbolMatch = /([$£€])\s*(\d{1,4}(?:,\d{3})*(?:\.\d{1,2})?)/.exec(text);
  if (symbolMatch) {
    const val = Number(symbolMatch[2].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0 && val <= 10000) {
      return { sym: symbolMatch[1], val };
    }
  }
  const digitWordMatch = /\b(\d{1,4})\s*(dollars?|euros?|pounds?)\b/i.exec(text);
  if (digitWordMatch) {
    const val = Number(digitWordMatch[1]);
    const unit = digitWordMatch[2].toLowerCase();
    const sym = unit.startsWith('euro') ? '€' : unit.startsWith('pound') ? '£' : '$';
    if (Number.isFinite(val) && val > 0 && val <= 10000) {
      return { sym, val };
    }
  }
  const spokenMatch = SPOKEN_PRICE_RE.exec(text);
  if (spokenMatch) {
    const val = parseSpokenEnglishNumber(spokenMatch[1]);
    const unit = spokenMatch[2].toLowerCase();
    const sym = unit.startsWith('euro') ? '€' : unit.startsWith('pound') ? '£' : '$';
    if (val !== null && val > 0 && val <= 10000) {
      return { sym, val };
    }
  }
  return null;
}

interface ParsedClockTimeFact {
  hour: number;
  minute: number;
  meridiem: string;
}

function extractSpokenClockTime(text: string): ParsedClockTimeFact | null {
  const halfPastRe = new RegExp(`\\bhalf\\s+past\\s+(${SPOKEN_HOUR_WORD_PART})\\b`, 'i');
  const halfMatch = halfPastRe.exec(text);
  if (halfMatch) {
    const h = SPOKEN_ONES[halfMatch[1].toLowerCase()];
    if (h >= 1 && h <= 12) return { hour: h, minute: 30, meridiem: '' };
  }

  const quarterPastRe = new RegExp(`\\bquarter\\s+past\\s+(${SPOKEN_HOUR_WORD_PART})\\b`, 'i');
  const qPastMatch = quarterPastRe.exec(text);
  if (qPastMatch) {
    const h = SPOKEN_ONES[qPastMatch[1].toLowerCase()];
    if (h >= 1 && h <= 12) return { hour: h, minute: 15, meridiem: '' };
  }

  const quarterToRe = new RegExp(`\\bquarter\\s+to\\s+(${SPOKEN_HOUR_WORD_PART})\\b`, 'i');
  const qToMatch = quarterToRe.exec(text);
  if (qToMatch) {
    const h = SPOKEN_ONES[qToMatch[1].toLowerCase()];
    if (h >= 1 && h <= 12) return { hour: h === 1 ? 12 : h - 1, minute: 45, meridiem: '' };
  }

  const hyphenTimeRe = new RegExp(
    `\\b(${SPOKEN_HOUR_WORD_PART})-(fifteen|thirty|forty-five|forty|twenty|ten)(?:\\s*(a\\.?m\\.?|p\\.?m\\.?))?(?!\\w)`,
    'i'
  );
  const hyphenMatch = hyphenTimeRe.exec(text);
  if (hyphenMatch) {
    const h = SPOKEN_ONES[hyphenMatch[1].toLowerCase()];
    const m = parseSpokenEnglishNumber(hyphenMatch[2]);
    const rawM = hyphenMatch[3] || '';
    const meridiem = rawM ? ` ${rawM.replace(/\./g, '').toUpperCase()}` : '';
    if (h >= 1 && h <= 12 && m !== null && m >= 0 && m <= 59) {
      return { hour: h, minute: m, meridiem };
    }
  }

  const atSpokenHourRe = new RegExp(
    `\\b(?:at|by|until|around|before|after)\\s+(${SPOKEN_HOUR_WORD_PART})(?:\\s*(a\\.?m\\.?|p\\.?m\\.?)|\\s+in\\s+the\\s+(morning|afternoon|evening)|\\s+sharp|\\b(?=\\s*(?:[.,!?]|$|to\\b|so\\b|and\\b|but\\b|because\\b|every\\b|each\\b|today\\b|tonight\\b|tomorrow\\b|yesterday\\b|on\\b|with\\b|from\\b|for\\b|since\\b|when\\b|while\\b|if\\b|instead\\b|daily\\b|regularly\\b|promptly\\b|just\\b|then\\b|too\\b)))`,
    'i'
  );
  const atHourMatch = atSpokenHourRe.exec(text);
  if (atHourMatch) {
    const h = SPOKEN_ONES[atHourMatch[1].toLowerCase()];
    const rawM = atHourMatch[2] || '';
    const partOfDay = (atHourMatch[3] || '').toLowerCase();
    // Avoid false positives on "one by one" or "at one" unless followed by explicit time marker (a.m./p.m./in the .../sharp)
    const hasExplicitTimeMarker =
      Boolean(rawM) ||
      Boolean(partOfDay) ||
      /\bsharp\b/i.test(atHourMatch[0]);
    if (h === 1 && !hasExplicitTimeMarker) {
      // skip ambiguous "one by one." / "at one to..."
    } else if (h >= 1 && h <= 12) {
      const meridiem = rawM
        ? ` ${rawM.replace(/\./g, '').toUpperCase()}`
        : partOfDay === 'morning'
          ? ' AM'
          : partOfDay === 'afternoon' || partOfDay === 'evening'
            ? ' PM'
            : '';
      return { hour: h, minute: 0, meridiem };
    }
  }

  const atDigitHourRe =
    /\b(?:at|by|until|around)\s+(1[0-2]|[2-9])\b(?=\s*(?:[.,!?]|$|to\b|so\b|and\b|but\b|because\b|every\b|today\b|tonight\b|tomorrow\b|on\b|sharp\b))/i;
  const atDigitMatch = atDigitHourRe.exec(text);
  if (atDigitMatch) {
    const h = Number(atDigitMatch[1]);
    if (h >= 2 && h <= 12) {
      return { hour: h, minute: 0, meridiem: '' };
    }
  }

  return null;
}

interface EverydayItemDef {
  id: string;
  group: 'wearable' | 'carry';
  patterns: RegExp[];
  headline: string;
  labelEn: string;
  labelVi: string;
  subEn: string;
  subVi: string;
}

const EVERYDAY_VISUAL_ITEMS: EverydayItemDef[] = [
  { id: 'item_shoes', group: 'wearable', patterns: [/\b(?:running\s+)?shoes?\b/i, /\bsneakers?\b/i, /\bboots?\b/i], headline: 'Shoes', labelEn: 'Shoes & Sneakers', labelVi: 'Giày / Giày thể thao', subEn: 'Footwear', subVi: 'Giày dép' },
  { id: 'item_shirt', group: 'wearable', patterns: [/\b(?:t-?shirts?|shirts?|sweaters?|blouses?)\b/i], headline: 'Shirt', labelEn: 'Shirt & Top', labelVi: 'Áo sơ mi / Áo thun', subEn: 'Apparel', subVi: 'Quần áo' },
  { id: 'item_jacket', group: 'wearable', patterns: [/\b(?:winter\s+|light\s+)?(?:jackets?|coats?)\b/i], headline: 'Jacket', labelEn: 'Jacket & Coat', labelVi: 'Áo khoác', subEn: 'Outerwear', subVi: 'Áo khoác' },
  { id: 'item_dress', group: 'wearable', patterns: [/\b(?:dress(?:es)?|skirts?)\b/i], headline: 'Dress', labelEn: 'Dress & Skirt', labelVi: 'Váy / Đầm', subEn: 'Apparel', subVi: 'Trang phục' },
  { id: 'item_bag', group: 'carry', patterns: [/\b(?:backpacks?|handbags?|tote\s+bags?|bags?)\b/i], headline: 'Bag', labelEn: 'Bag & Backpack', labelVi: 'Túi xách / Ba lô', subEn: 'Accessory', subVi: 'Phụ kiện' },
  { id: 'item_wallet', group: 'carry', patterns: [/\b(?:leather\s+)?(?:wallets?|purses?)\b/i], headline: 'Wallet', labelEn: 'Wallet', labelVi: 'Ví tiền', subEn: 'Accessory', subVi: 'Phụ kiện' },
  { id: 'item_umbrella', group: 'carry', patterns: [/\bumbrellas?\b/i], headline: 'Umbrella', labelEn: 'Umbrella', labelVi: 'Ô / Dù', subEn: 'Rain gear', subVi: 'Đồ đi mưa' },
  { id: 'item_laptop', group: 'carry', patterns: [/\blaptops?\b/i], headline: 'Laptop', labelEn: 'Laptop', labelVi: 'Máy tính xách tay', subEn: 'Tech item', subVi: 'Thiết bị điện tử' },
  { id: 'item_headphones', group: 'carry', patterns: [/\b(?:headphones?|earbuds?)\b/i], headline: 'Headphones', labelEn: 'Headphones', labelVi: 'Tai nghe', subEn: 'Audio gear', subVi: 'Thiết bị âm thanh' },
  { id: 'item_sunglasses', group: 'carry', patterns: [/\bsunglasses\b/i], headline: 'Sunglasses', labelEn: 'Sunglasses', labelVi: 'Kính râm', subEn: 'Accessory', subVi: 'Phụ kiện' },
  { id: 'item_notebook', group: 'carry', patterns: [/\bnotebooks?\b/i], headline: 'Notebook', labelEn: 'Notebook', labelVi: 'Sổ tay / Vở ghi', subEn: 'Stationery', subVi: 'Đồ dùng học tập' },
];

function findSingleEverydayItem(text: string): EverydayItemDef | null {
  const matched = EVERYDAY_VISUAL_ITEMS.filter((item) =>
    item.patterns.some((re) => re.test(text))
  );
  // Only return a Visual Item Card when EXACTLY ONE concrete item is mentioned (zero ambiguity!)
  return matched.length === 1 ? matched[0] : null;
}

function detectFactVisualKind(text: string): VisualFactCard['kind'] | null {
  if (
    /\b(1[0-2]|0?[1-9]):([0-5]\d)\s*(a\.?m\.?|p\.?m\.?)?\b/i.test(text) ||
    /\b(1[0-2]|[1-9])\s*(a\.?m\.?|p\.?m\.?)(?!\w)/i.test(text) ||
    /\b(1[0-2]|[1-9])\s*o['’]?clock\b/i.test(text) ||
    /\bfrom\s+(1[0-2]|[1-9])\s+to\s+(1[0-2]|[1-9])\b/i.test(text) ||
    extractSpokenClockTime(text) !== null
  ) {
    return 'time';
  }
  if (extractPriceFact(text) !== null) {
    return 'price';
  }
  if (WEEKDAYS_LIST.some((d) => new RegExp(`\\b${d.en}\\b`, 'i').test(text))) {
    return 'calendar';
  }
  if (
    /\b(first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th|sixth|6th|seventh|7th|eighth|8th|ninth|9th|tenth|10th)\s+floor\b/i.test(text) ||
    /\b(\d{1,2}|twenty-?[a-z]+|thirty-?[a-z]+|forty-?[a-z]+|fifty-?[a-z]+|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\s+years?\s+old\b/i.test(text) ||
    /\b(\d{1,2}|twenty-(?:one|two|three|four|five|six|seven|eight|nine)|thirty-(?:one|two|three|four|five|six|seven|eight|nine)|forty-(?:one|two|three|four|five|six|seven|eight|nine)|fifty-(?:one|two|three|four|five|six|seven|eight|nine)|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty)[\s-]+(minutes?|hours?|days?|weeks?|plants?|paintings?|bedrooms?|rooms?|chairs?|cups?|tickets?|people|books?|blocks?)\b/i.test(text)
  ) {
    return 'quantity';
  }
  if (findMatchingWayfindingPlaces(text).length > 0) {
    return 'place';
  }
  if (findSingleEverydayItem(text) !== null) {
    return 'item';
  }
  return null;
}

function tryBuildFactVisualItem(
  text: string,
  speaker: 'A' | 'B',
  lessonId: string,
  idx: number,
  usedFactKinds: Set<string>
): PhotoListeningItem | null {
  // 1. Concrete clock time (e.g., "7:30", "5 p.m.", "9 o'clock", "from 8 to 5", "half past eight", "ten-thirty AM")
  if (!usedFactKinds.has('time:2')) {
    const colonMatch = /\b(1[0-2]|0?[1-9]):([0-5]\d)\s*(a\.?m\.?|p\.?m\.?)?(?!\w)/i.exec(text);
    const ampmMatch = !colonMatch
      ? /\b(1[0-2]|[1-9])\s*(a\.?m\.?|p\.?m\.?)(?!\w)/i.exec(text)
      : null;
    const oclockMatch = !colonMatch && !ampmMatch
      ? /\b(1[0-2]|[1-9])\s*o['’]?clock\b/i.exec(text)
      : null;
    const rangeMatch = !colonMatch && !ampmMatch && !oclockMatch
      ? /\bfrom\s+(1[0-2]|[1-9])\s+to\s+(1[0-2]|[1-9])\b/i.exec(text)
      : null;
    const spokenClock = !colonMatch && !ampmMatch && !oclockMatch && !rangeMatch
      ? extractSpokenClockTime(text)
      : null;

    if (rangeMatch && !usedFactKinds.has('time:range')) {
      const startH = Number(rangeMatch[1]);
      const endH = Number(rangeMatch[2]);
      const fmtRange = (s: number, e: number) => `${s}:00 – ${e}:00`;
      const alt1S = (startH % 11) + 1;
      const alt1E = (endH % 11) + 1;
      const alt2S = startH > 2 ? startH - 1 : startH + 2;
      const alt2E = endH > 2 ? endH - 1 : endH + 2;
      usedFactKinds.add('time:range');
      usedFactKinds.add(usedFactKinds.has('time:1') ? 'time:2' : 'time:1');
      const rawOptions: PhotoListeningOption[] = [
        {
          id: `opt-range-ok-${idx}`,
          src: '',
          labelEn: fmtRange(startH, endH),
          labelVi: `Từ ${startH} giờ đến ${endH} giờ`,
          isCorrect: true,
          visualCard: {
            kind: 'time',
            headline: fmtRange(startH, endH),
            subEn: 'Time span',
            subVi: 'Khung giờ',
            hour: startH,
            minute: 0,
            accent: 'teal',
          },
        },
        {
          id: `opt-range-d1-${idx}`,
          src: '',
          labelEn: fmtRange(alt1S, alt1E),
          labelVi: `Từ ${alt1S} giờ đến ${alt1E} giờ`,
          isCorrect: false,
          visualCard: {
            kind: 'time',
            headline: fmtRange(alt1S, alt1E),
            subEn: 'Time span',
            subVi: 'Khung giờ',
            hour: alt1S,
            minute: 0,
            accent: 'sky',
          },
        },
        {
          id: `opt-range-d2-${idx}`,
          src: '',
          labelEn: fmtRange(alt2S, alt2E),
          labelVi: `Từ ${alt2S} giờ đến ${alt2E} giờ`,
          isCorrect: false,
          visualCard: {
            kind: 'time',
            headline: fmtRange(alt2S, alt2E),
            subEn: 'Time span',
            subVi: 'Khung giờ',
            hour: alt2S,
            minute: 0,
            accent: 'amber',
          },
        },
      ];
      return {
        id: `${lessonId}-l1-${idx}`,
        index: idx + 1,
        audioText: text,
        speaker,
        questionEn: 'What exact time schedule is mentioned in the clip?',
        questionVi: 'Khung giờ chính xác nào được nhắc tới trong đoạn nghe?',
        options: deterministicShuffle(rawOptions, `${lessonId}-l1-range-${idx}`),
      };
    }

    if (colonMatch || ampmMatch || oclockMatch || spokenClock) {
      const hour = spokenClock
        ? spokenClock.hour
        : Number(colonMatch ? colonMatch[1] : ampmMatch ? ampmMatch[1] : oclockMatch![1]);
      const minute = spokenClock ? spokenClock.minute : colonMatch ? Number(colonMatch[2]) : 0;
      const rawMeridiem = spokenClock
        ? spokenClock.meridiem
        : colonMatch?.[3] || ampmMatch?.[2] || '';
      const meridiem = spokenClock
        ? spokenClock.meridiem
        : rawMeridiem
          ? ` ${rawMeridiem.replace(/\./g, '').toUpperCase()}`
          : '';
      const fmt = (h: number, m: number) =>
        `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}${meridiem}`;
      const timeValKey = `timeval:${fmt(hour, minute)}`;
      if (!usedFactKinds.has(timeValKey)) {
        const alt1H = (hour % 12) + 1;
        const alt1M = minute === 0 ? 30 : 0;
        const alt2H = hour === 1 ? 11 : hour - 1;
        const alt2M = minute === 30 ? 15 : 45;
        usedFactKinds.add(timeValKey);
        usedFactKinds.add(usedFactKinds.has('time:1') ? 'time:2' : 'time:1');
        const rawOptions: PhotoListeningOption[] = [
          {
            id: `opt-time-ok-${idx}`,
            src: '',
            labelEn: fmt(hour, minute),
            labelVi: `Lúc ${fmt(hour, minute)}`,
            isCorrect: true,
            visualCard: {
              kind: 'time',
              headline: fmt(hour, minute),
              subEn: 'Clock time',
              subVi: 'Khung giờ',
              hour,
              minute,
              accent: 'teal',
            },
          },
          {
            id: `opt-time-d1-${idx}`,
            src: '',
            labelEn: fmt(alt1H, alt1M),
            labelVi: `Lúc ${fmt(alt1H, alt1M)}`,
            isCorrect: false,
            visualCard: {
              kind: 'time',
              headline: fmt(alt1H, alt1M),
              subEn: 'Clock time',
              subVi: 'Khung giờ',
              hour: alt1H,
              minute: alt1M,
              accent: 'sky',
            },
          },
          {
            id: `opt-time-d2-${idx}`,
            src: '',
            labelEn: fmt(alt2H, alt2M),
            labelVi: `Lúc ${fmt(alt2H, alt2M)}`,
            isCorrect: false,
            visualCard: {
              kind: 'time',
              headline: fmt(alt2H, alt2M),
              subEn: 'Clock time',
              subVi: 'Khung giờ',
              hour: alt2H,
              minute: alt2M,
              accent: 'amber',
            },
          },
        ];
        return {
          id: `${lessonId}-l1-${idx}`,
          index: idx + 1,
          audioText: text,
          speaker,
          questionEn: 'What exact time is mentioned in the clip?',
          questionVi: 'Khung giờ nào được nhắc tới trong đoạn nghe?',
          options: deterministicShuffle(rawOptions, `${lessonId}-l1-time-${idx}`),
        };
      }
    }
  }

  // 2. Concrete price / money amount (digits OR spoken words: "$15", "20 dollars", "two hundred forty dollars", "nine hundred eighty dollars")
  if (!usedFactKinds.has('price:2')) {
    const priceFact = extractPriceFact(text);
    if (priceFact) {
      const { sym, val } = priceFact;
      const priceValKey = `priceval:${sym}${val}`;
      if (!usedFactKinds.has(priceValKey)) {
        const step = val >= 500 ? 40 : val >= 100 ? 25 : val >= 20 ? 5 : 3;
        const d1 = Math.max(1, val + step);
        const d2 = Math.max(1, val > step ? val - step : val + step * 2);
        const fmtP = (n: number) =>
          `${sym}${Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(2)}`;
        usedFactKinds.add(priceValKey);
        usedFactKinds.add(usedFactKinds.has('price:1') ? 'price:2' : 'price:1');
        const rawOptions: PhotoListeningOption[] = [
          {
            id: `opt-price-ok-${idx}`,
            src: '',
            labelEn: fmtP(val),
            labelVi: `Giá ${fmtP(val)}`,
            isCorrect: true,
            visualCard: {
              kind: 'price',
              headline: fmtP(val),
              subEn: 'Listed amount',
              subVi: 'Số tiền',
              accent: 'teal',
            },
          },
          {
            id: `opt-price-d1-${idx}`,
            src: '',
            labelEn: fmtP(d1),
            labelVi: `Giá ${fmtP(d1)}`,
            isCorrect: false,
            visualCard: {
              kind: 'price',
              headline: fmtP(d1),
              subEn: 'Listed amount',
              subVi: 'Số tiền',
              accent: 'amber',
            },
          },
          {
            id: `opt-price-d2-${idx}`,
            src: '',
            labelEn: fmtP(d2),
            labelVi: `Giá ${fmtP(d2)}`,
            isCorrect: false,
            visualCard: {
              kind: 'price',
              headline: fmtP(d2),
              subEn: 'Listed amount',
              subVi: 'Số tiền',
              accent: 'violet',
            },
          },
        ];
        return {
          id: `${lessonId}-l1-${idx}`,
          index: idx + 1,
          audioText: text,
          speaker,
          questionEn: 'Which price or amount does the speaker mention?',
          questionVi: 'Mức giá hoặc số tiền nào được nhắc tới?',
          options: deterministicShuffle(rawOptions, `${lessonId}-l1-price-${idx}`),
        };
      }
    }
  }

  // 3. Concrete day of the week (e.g., "Friday", "Saturday")
  if (!usedFactKinds.has('calendar')) {
    const dayIdx = WEEKDAYS_LIST.findIndex((d) =>
      new RegExp(`\\b${d.en}\\b`, 'i').test(text)
    );
    if (dayIdx !== -1) {
      const okDay = WEEKDAYS_LIST[dayIdx];
      const d1 = WEEKDAYS_LIST[(dayIdx + 2) % 7];
      const d2 = WEEKDAYS_LIST[(dayIdx + 4) % 7];
      usedFactKinds.add('calendar');
      const rawOptions: PhotoListeningOption[] = [
        {
          id: `opt-cal-ok-${idx}`,
          src: '',
          labelEn: okDay.en,
          labelVi: okDay.vi,
          isCorrect: true,
          visualCard: {
            kind: 'calendar',
            headline: okDay.short,
            subEn: okDay.en,
            subVi: okDay.vi,
            accent: 'teal',
          },
        },
        {
          id: `opt-cal-d1-${idx}`,
          src: '',
          labelEn: d1.en,
          labelVi: d1.vi,
          isCorrect: false,
          visualCard: {
            kind: 'calendar',
            headline: d1.short,
            subEn: d1.en,
            subVi: d1.vi,
            accent: 'sky',
          },
        },
        {
          id: `opt-cal-d2-${idx}`,
          src: '',
          labelEn: d2.en,
          labelVi: d2.vi,
          isCorrect: false,
          visualCard: {
            kind: 'calendar',
            headline: d2.short,
            subEn: d2.en,
            subVi: d2.vi,
            accent: 'rose',
          },
        },
      ];
      return {
        id: `${lessonId}-l1-${idx}`,
        index: idx + 1,
        audioText: text,
        speaker,
        questionEn: 'Which day of the week is mentioned?',
        questionVi: 'Kế hoạch hoặc lịch hẹn rơi vào thứ mấy?',
        options: deterministicShuffle(rawOptions, `${lessonId}-l1-cal-${idx}`),
      };
    }
  }

  // 4. Concrete floor, duration, or countable quantity (e.g., "fifth floor", "15 minutes", "five green plants")
  if (!usedFactKinds.has('quantity')) {
    const floorMatch =
      /\b(first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th|sixth|6th|seventh|7th|eighth|8th|ninth|9th|tenth|10th)\s+floor\b/i.exec(
        text
      );
    if (floorMatch) {
      const floorInfo = ORDINAL_FLOORS[floorMatch[1].toLowerCase()];
      if (floorInfo) {
        const d1Num = floorInfo.num >= 8 ? floorInfo.num - 3 : floorInfo.num + 3;
        const d2Num = floorInfo.num <= 2 ? floorInfo.num + 5 : floorInfo.num - 2;
        const ordSuffix = (n: number) =>
          n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;
        usedFactKinds.add('quantity');
        const rawOptions: PhotoListeningOption[] = [
          {
            id: `opt-qty-ok-${idx}`,
            src: '',
            labelEn: floorInfo.en,
            labelVi: floorInfo.vi,
            isCorrect: true,
            visualCard: {
              kind: 'quantity',
              headline: `${floorInfo.num}F`,
              subEn: 'Floor level',
              subVi: 'Số tầng',
              accent: 'teal',
            },
          },
          {
            id: `opt-qty-d1-${idx}`,
            src: '',
            labelEn: `${ordSuffix(d1Num)} floor`,
            labelVi: `Tầng ${d1Num}`,
            isCorrect: false,
            visualCard: {
              kind: 'quantity',
              headline: `${d1Num}F`,
              subEn: 'Floor level',
              subVi: 'Số tầng',
              accent: 'sky',
            },
          },
          {
            id: `opt-qty-d2-${idx}`,
            src: '',
            labelEn: `${ordSuffix(d2Num)} floor`,
            labelVi: `Tầng ${d2Num}`,
            isCorrect: false,
            visualCard: {
              kind: 'quantity',
              headline: `${d2Num}F`,
              subEn: 'Floor level',
              subVi: 'Số tầng',
              accent: 'amber',
            },
          },
        ];
        return {
          id: `${lessonId}-l1-${idx}`,
          index: idx + 1,
          audioText: text,
          speaker,
          questionEn: 'Which floor is mentioned in the clip?',
          questionVi: 'Người nói nhắc tới tầng mấy?',
          options: deterministicShuffle(rawOptions, `${lessonId}-l1-floor-${idx}`),
        };
      }
    }

    const ageMatch =
      /\b(\d{1,2}|twenty-?(?:one|two|three|four|five|six|seven|eight|nine)|thirty-?(?:one|two|three|four|five|six|seven|eight|nine)|forty-?(?:one|two|three|four|five|six|seven|eight|nine)|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\s+years?\s+old\b/i.exec(
        text
      );
    if (ageMatch) {
      const parseSpokenAge = (raw: string): number => {
        if (/^\d+$/.test(raw)) return Number(raw);
        const low = raw.toLowerCase().replace(/\s+/g, '-');
        const direct: Record<string, number> = {
          thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
          eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
          one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
        };
        if (direct[low]) return direct[low];
        const parts = low.split('-');
        if (parts.length === 2 && direct[parts[0]] && direct[parts[1]]) {
          return direct[parts[0]] + direct[parts[1]];
        }
        return 0;
      };
      const ageNum = parseSpokenAge(ageMatch[1]);
      if (ageNum >= 10 && ageNum <= 90) {
        const d1 = ageNum + 4;
        const d2 = ageNum > 6 ? ageNum - 5 : ageNum + 8;
        usedFactKinds.add('quantity');
        const rawOptions: PhotoListeningOption[] = [
          {
            id: `opt-age-ok-${idx}`,
            src: '',
            labelEn: `${ageNum} years old`,
            labelVi: `${ageNum} tuổi`,
            isCorrect: true,
            visualCard: {
              kind: 'quantity',
              headline: `${ageNum}`,
              subEn: 'years old',
              subVi: 'Số tuổi',
              accent: 'teal',
            },
          },
          {
            id: `opt-age-d1-${idx}`,
            src: '',
            labelEn: `${d1} years old`,
            labelVi: `${d1} tuổi`,
            isCorrect: false,
            visualCard: {
              kind: 'quantity',
              headline: `${d1}`,
              subEn: 'years old',
              subVi: 'Số tuổi',
              accent: 'sky',
            },
          },
          {
            id: `opt-age-d2-${idx}`,
            src: '',
            labelEn: `${d2} years old`,
            labelVi: `${d2} tuổi`,
            isCorrect: false,
            visualCard: {
              kind: 'quantity',
              headline: `${d2}`,
              subEn: 'years old',
              subVi: 'Số tuổi',
              accent: 'amber',
            },
          },
        ];
        return {
          id: `${lessonId}-l1-${idx}`,
          index: idx + 1,
          audioText: text,
          speaker,
          questionEn: 'How old is the person mentioned in the clip?',
          questionVi: 'Người trong đoạn nghe bao nhiêu tuổi?',
          options: deterministicShuffle(rawOptions, `${lessonId}-l1-age-${idx}`),
        };
      }
    }

    const qtyMatch =
      /\b(\d{1,2}|twenty-(?:one|two|three|four|five|six|seven|eight|nine)|thirty-(?:one|two|three|four|five|six|seven|eight|nine)|forty-(?:one|two|three|four|five|six|seven|eight|nine)|fifty-(?:one|two|three|four|five|six|seven|eight|nine)|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty)[\s-]+(?:[a-z]+\s+)?(minutes?|hours?|days?|weeks?|plants?|paintings?|bedrooms?|rooms?|chairs?|cups?|tickets?|people|books?|blocks?)\b/i.exec(
        text
      );
    if (qtyMatch) {
      const rawNum = qtyMatch[1].toLowerCase();
      const num = /^\d+$/.test(rawNum)
        ? Number(rawNum)
        : WORD_NUMBERS[rawNum] ?? parseSpokenEnglishNumber(rawNum);
      const unitRaw = qtyMatch[2].toLowerCase();
      if (num && num >= 2 && num <= 90) {
        const unitMap: Record<string, { en: string; vi: string; short: string }> = {
          minute: { en: 'minutes', vi: 'phút', short: 'min' },
          minutes: { en: 'minutes', vi: 'phút', short: 'min' },
          hour: { en: 'hours', vi: 'giờ', short: 'hrs' },
          hours: { en: 'hours', vi: 'giờ', short: 'hrs' },
          day: { en: 'days', vi: 'ngày', short: 'days' },
          days: { en: 'days', vi: 'ngày', short: 'days' },
          week: { en: 'weeks', vi: 'tuần', short: 'wks' },
          weeks: { en: 'weeks', vi: 'tuần', short: 'wks' },
          plant: { en: 'plants', vi: 'chậu cây', short: 'plants' },
          plants: { en: 'plants', vi: 'chậu cây', short: 'plants' },
          painting: { en: 'paintings', vi: 'bức tranh', short: 'art' },
          paintings: { en: 'paintings', vi: 'bức tranh', short: 'art' },
          bedroom: { en: 'bedrooms', vi: 'phòng ngủ', short: 'rooms' },
          bedrooms: { en: 'bedrooms', vi: 'phòng ngủ', short: 'rooms' },
          room: { en: 'rooms', vi: 'phòng', short: 'rooms' },
          rooms: { en: 'rooms', vi: 'phòng', short: 'rooms' },
          chair: { en: 'chairs', vi: 'chiếc ghế', short: 'chairs' },
          chairs: { en: 'chairs', vi: 'chiếc ghế', short: 'chairs' },
          cup: { en: 'cups', vi: 'ly / cốc', short: 'cups' },
          cups: { en: 'cups', vi: 'ly / cốc', short: 'cups' },
          ticket: { en: 'tickets', vi: 'vé', short: 'tickets' },
          tickets: { en: 'tickets', vi: 'vé', short: 'tickets' },
          people: { en: 'people', vi: 'người', short: 'people' },
          book: { en: 'books', vi: 'cuốn sách', short: 'books' },
          books: { en: 'books', vi: 'cuốn sách', short: 'books' },
          block: { en: 'blocks', vi: 'dãy phố', short: 'blocks' },
          blocks: { en: 'blocks', vi: 'dãy phố', short: 'blocks' },
        };
        const unit = unitMap[unitRaw];
        if (unit) {
          const delta = num >= 15 ? 10 : num >= 6 ? 3 : 2;
          const d1 = num + delta;
          const d2 = num > delta ? num - delta : num + delta * 2;
          usedFactKinds.add('quantity');
          const rawOptions: PhotoListeningOption[] = [
            {
              id: `opt-cnt-ok-${idx}`,
              src: '',
              labelEn: `${num} ${unit.en}`,
              labelVi: `${num} ${unit.vi}`,
              isCorrect: true,
              visualCard: {
                kind: 'quantity',
                headline: `${num} ${unit.short}`,
                subEn: 'Exact detail',
                subVi: 'Số lượng / thời lượng',
                accent: 'teal',
              },
            },
            {
              id: `opt-cnt-d1-${idx}`,
              src: '',
              labelEn: `${d1} ${unit.en}`,
              labelVi: `${d1} ${unit.vi}`,
              isCorrect: false,
              visualCard: {
                kind: 'quantity',
                headline: `${d1} ${unit.short}`,
                subEn: 'Exact detail',
                subVi: 'Số lượng / thời lượng',
                accent: 'sky',
              },
            },
            {
              id: `opt-cnt-d2-${idx}`,
              src: '',
              labelEn: `${d2} ${unit.en}`,
              labelVi: `${d2} ${unit.vi}`,
              isCorrect: false,
              visualCard: {
                kind: 'quantity',
                headline: `${d2} ${unit.short}`,
                subEn: 'Exact detail',
                subVi: 'Số lượng / thời lượng',
                accent: 'amber',
              },
            },
          ];
          return {
            id: `${lessonId}-l1-${idx}`,
            index: idx + 1,
            audioText: text,
            speaker,
            questionEn: 'What exact number or duration is mentioned?',
            questionVi: 'Số lượng hoặc thời lượng chính xác nào được nhắc tới?',
            options: deterministicShuffle(rawOptions, `${lessonId}-l1-cnt-${idx}`),
          };
        }
      }
    }
  }

  // 5. Concrete office room or neighborhood place (e.g., "where is the meeting room?", "next to the pharmacy")
  {
    const matchedPlaces = findMatchingWayfindingPlaces(text);
    const target = matchedPlaces.find((p) => !usedFactKinds.has(`place:${p.id}`));
    if (target) {
      const matchedIds = new Set(matchedPlaces.map((p) => p.id));
      const sameGroupPool = deterministicShuffle(
        WAYFINDING_PLACES.filter((p) => p.group === target.group && !matchedIds.has(p.id)),
        `${lessonId}-l1-place-pool-${idx}`
      );
      if (sameGroupPool.length >= 2) {
        usedFactKinds.add(`place:${target.id}`);
        const isAskingWhere = /\bwhere\s+(is|are|can)\b|\blooking\s+for\b|\bfind\s+the\b/i.test(text);
        const [d1, d2] = sameGroupPool;
        const rawOptions: PhotoListeningOption[] = [
          {
            id: `opt-place-ok-${idx}`,
            src: '',
            labelEn: target.labelEn,
            labelVi: target.labelVi,
            isCorrect: true,
            visualCard: {
              kind: 'place',
              iconKey: target.id,
              headline: target.headline,
              subEn: target.subEn,
              subVi: target.subVi,
              accent: 'teal',
            },
          },
          {
            id: `opt-place-d1-${idx}`,
            src: '',
            labelEn: d1.labelEn,
            labelVi: d1.labelVi,
            isCorrect: false,
            visualCard: {
              kind: 'place',
              iconKey: d1.id,
              headline: d1.headline,
              subEn: d1.subEn,
              subVi: d1.subVi,
              accent: 'sky',
            },
          },
          {
            id: `opt-place-d2-${idx}`,
            src: '',
            labelEn: d2.labelEn,
            labelVi: d2.labelVi,
            isCorrect: false,
            visualCard: {
              kind: 'place',
              iconKey: d2.id,
              headline: d2.headline,
              subEn: d2.subEn,
              subVi: d2.subVi,
              accent: 'amber',
            },
          },
        ];
        return {
          id: `${lessonId}-l1-${idx}`,
          index: idx + 1,
          audioText: text,
          speaker,
          questionEn: isAskingWhere
            ? 'Which room or place is the speaker asking about?'
            : 'Which room or place is mentioned in the clip?',
          questionVi: isAskingWhere
            ? 'Người nói đang hỏi đường tới phòng hoặc địa điểm nào?'
            : 'Phòng hoặc địa điểm nào được nhắc tới trong đoạn nghe?',
          options: deterministicShuffle(rawOptions, `${lessonId}-l1-place-${idx}`),
        };
      }
    }
  }

  // 6. Concrete single physical item (e.g., "These shoes are on sale today!", "I'm looking for a black bag")
  {
    const targetItem = findSingleEverydayItem(text);
    if (targetItem && !usedFactKinds.has(`item:${targetItem.id}`)) {
      const sameGroup = EVERYDAY_VISUAL_ITEMS.filter(
        (it) => it.id !== targetItem.id && it.group === targetItem.group
      );
      const otherGroup = EVERYDAY_VISUAL_ITEMS.filter(
        (it) => it.id !== targetItem.id && it.group !== targetItem.group
      );
      const pool = deterministicShuffle(
        sameGroup.length >= 2 ? sameGroup : [...sameGroup, ...otherGroup],
        `${lessonId}-l1-item-pool-${idx}`
      );
      if (pool.length >= 2) {
        usedFactKinds.add(`item:${targetItem.id}`);
        const [d1, d2] = pool;
        const rawOptions: PhotoListeningOption[] = [
          {
            id: `opt-item-ok-${idx}`,
            src: '',
            labelEn: targetItem.labelEn,
            labelVi: targetItem.labelVi,
            isCorrect: true,
            visualCard: {
              kind: 'item',
              iconKey: targetItem.id,
              headline: targetItem.headline,
              subEn: targetItem.subEn,
              subVi: targetItem.subVi,
              accent: 'teal',
            },
          },
          {
            id: `opt-item-d1-${idx}`,
            src: '',
            labelEn: d1.labelEn,
            labelVi: d1.labelVi,
            isCorrect: false,
            visualCard: {
              kind: 'item',
              iconKey: d1.id,
              headline: d1.headline,
              subEn: d1.subEn,
              subVi: d1.subVi,
              accent: 'sky',
            },
          },
          {
            id: `opt-item-d2-${idx}`,
            src: '',
            labelEn: d2.labelEn,
            labelVi: d2.labelVi,
            isCorrect: false,
            visualCard: {
              kind: 'item',
              iconKey: d2.id,
              headline: d2.headline,
              subEn: d2.subEn,
              subVi: d2.subVi,
              accent: 'amber',
            },
          },
        ];
        return {
          id: `${lessonId}-l1-${idx}`,
          index: idx + 1,
          audioText: text,
          speaker,
          questionEn: 'Which item is the speaker talking about?',
          questionVi: 'Người nói đang nhắc tới món đồ nào?',
          options: deterministicShuffle(rawOptions, `${lessonId}-l1-item-${idx}`),
        };
      }
    }
  }

  return null;
}

const L1_PHOTO_PROMPTS = [
  {
    en: 'Which picture matches what you just heard?',
    vi: 'Bức ảnh nào khớp đúng nhất với câu vừa nghe?',
  },
  {
    en: 'Which topic or scene matches this audio clip?',
    vi: 'Chủ đề hoặc tình huống nào khớp với đoạn nghe này?',
  },
  {
    en: 'Which everyday situation is the speaker talking about?',
    vi: 'Người nói đang nhắc tới tình huống nào?',
  },
];

// Curated 100% scene-locked clips used ONLY when a lesson has fewer than 3 strictly-matched visual/fact clips,
// guaranteeing that EVERY L1 photo question has unmistakable visual proof in the audio.
const CURATED_L1_SCENE_CLIPS: Record<SceneAsset['key'], { simple: string; natural: string }> = {
  hello: {
    simple: 'Hi, nice to meet you! My name is Anna, and this is my first day here.',
    natural: 'Hello, it is great to finally meet you in person. Let me introduce myself briefly.',
  },
  cafe: {
    simple: 'Could I have an iced coffee and a small pastry, please?',
    natural: 'Let us grab a latte at the coffee shop downstairs and catch up for twenty minutes.',
  },
  food: {
    simple: 'Excuse me, could we see the dinner menu and order some soup?',
    natural: 'We booked a table at the restaurant for dinner, and the chef recommended the grilled fish.',
  },
  routine: {
    simple: 'I wake up early every morning, brush my teeth, and follow my daily routine.',
    natural: 'Keeping a consistent morning routine helps me stay focused before my commute begins.',
  },
  shopping: {
    simple: 'Excuse me, do you have this jacket in a medium size?',
    natural: 'I want to try on this winter jacket and check the return policy at the clothing store.',
  },
  grocery: {
    simple: 'I am going to the supermarket to buy fresh vegetables and fruit.',
    natural: 'On Saturday morning, I usually do my weekly grocery shopping at the fresh local market.',
  },
  tech_store: {
    simple: 'I am looking for a new laptop and headphones at the electronics store.',
    natural: 'Before buying a new laptop at the tech store, I always compare the specs and warranty.',
  },
  finance: {
    simple: 'I check my monthly budget and save money in the bank every week.',
    natural: 'Before approving the invoice, let us review our monthly expenses and savings budget.',
  },
  airport: {
    simple: 'Please show your passport and boarding pass at the airport gate.',
    natural: 'Our international flight starts boarding in twenty minutes, so let us drop off our luggage.',
  },
  directions: {
    simple: 'Go straight down this street and turn left near the bus station.',
    natural: 'Take the subway two stops downtown, then follow the map right outside the station.',
  },
  health: {
    simple: 'I have a fever and a headache, so I am visiting the doctor at the clinic.',
    natural: 'The doctor checked my symptoms at the clinic and prescribed medicine to take twice a day.',
  },
  past: {
    simple: 'Look at these old photos from my childhood; they bring back warm memories.',
    natural: 'Looking back through our old photo album always reminds me of those unforgettable childhood stories.',
  },
  office: {
    simple: 'I am sitting at my desk with my laptop to finish the weekly report.',
    natural: 'I need an hour of quiet desk time on my laptop to finalize the client report before the deadline.',
  },
  phone: {
    simple: 'Can I call you on the phone later or send you a quick message?',
    natural: 'Sorry, your voice is breaking up on this video call — let me ring your phone directly.',
  },
  meeting: {
    simple: 'Our team is having a meeting to discuss the agenda and align on next steps.',
    natural: 'Let us walk through the meeting agenda together so all stakeholders reach consensus.',
  },
  interview: {
    simple: 'Thank you for coming to the job interview today; please tell me about your resume.',
    natural: 'The recruiter reviewed my resume carefully and asked about my career goals.',
  },
  fix: {
    simple: 'We have a small problem with the broken printer, so let us fix it quickly.',
    natural: 'An unexpected technical issue jammed the office printer, so we followed the troubleshooting guide.',
  },
  family: {
    simple: 'On Sunday, I visited my parents, sister, and brother for a warm family gathering.',
    natural: 'My whole family gathered for my grandmother’s birthday celebration and shared lots of laughs.',
  },
  home: {
    simple: 'My apartment has a bright living room, a comfortable sofa, and a sunny balcony.',
    natural: 'I stayed home all afternoon to tidy the living room and rearrange the furniture near the window.',
  },
  skills: {
    simple: 'I study English at the library and write new words in my notebook.',
    natural: 'I signed up for an online course and spend an hour studying research notes at the library.',
  },
  hobbies: {
    simple: 'On the weekend, I like to relax in the park and listen to music.',
    natural: 'On warm weekends, I spend my free time playing guitar or relaxing on a picnic blanket in the park.',
  },
  live: {
    simple: 'She is standing on stage to give a short presentation to the audience.',
    natural: 'He walked onto the stage with clear slides and delivered a confident keynote presentation.',
  },
  weather: {
    simple: 'It is raining heavily outside today, so please remember to take an umbrella.',
    natural: 'The weather forecast predicts a sudden storm this afternoon, so bring an umbrella outdoors.',
  },
  milestone: {
    simple: 'My main goal this year is to follow my study plan and track my progress.',
    natural: 'Setting clear yearly milestones helps us track our long-term progress and stay on strategy.',
  },
};

interface AnalyzedL1Candidate {
  text: string;
  speaker: 'A' | 'B';
  factKind: VisualFactCard['kind'] | null;
  topScene: SceneAsset | null;
  topScore: number;
  matchedSceneKeys: Set<SceneAsset['key']>;
}

export function buildPhotoListening(lesson: LessonDay): PhotoListeningItem[] {
  const lessonScene = getLessonScene(lesson);
  const isSimpleLevel = lesson.weekNumber <= 80;
  const rawSources: Array<{ text: string; speaker: 'A' | 'B' }> = [];

  for (const block of lesson.audioScript) {
    if (block.text.trim().split(/\s+/).length >= 4) {
      rawSources.push({ text: block.text.trim(), speaker: block.speaker });
    }
  }
  for (const v of lesson.vocab) {
    if (v.exampleEn && v.exampleEn.trim().split(/\s+/).length >= 4) {
      rawSources.push({ text: v.exampleEn.trim(), speaker: 'A' });
    }
  }
  for (const p of lesson.patterns) {
    // Skip bracket-stripped template skeletons (e.g. "from [station], transfer at [stop]" -> "from station, transfer at stop")
    const isStrippedSkeleton =
      p.template?.includes('[') &&
      p.template.replace(/\[([^\]]+)\]/g, '$1').replace(/\s*(?:…|\.\.\.)\s*$/, '.').trim().toLowerCase() ===
        (p.exampleEn || '').trim().toLowerCase();
    if (!isStrippedSkeleton && p.exampleEn && p.exampleEn.trim().split(/\s+/).length >= 4) {
      rawSources.push({ text: p.exampleEn.trim(), speaker: 'B' });
    }
  }

  // Deduplicate source clips and skip grammar-drill arrow / multi-example combined lines
  const uniqueSources: typeof rawSources = [];
  const seenClipTexts = new Set<string>();
  for (const s of rawSources) {
    if (s.text.includes('→') || s.text.includes('->') || s.text.includes(' · ')) continue;
    const norm = s.text.toLowerCase();
    if (!seenClipTexts.has(norm)) {
      seenClipTexts.add(norm);
      uniqueSources.push(s);
    }
  }

  // PASS 1: Strictly analyze every clip on its OWN words (zero title fallback, zero unrelated/tied scenes)
  const analyzed: AnalyzedL1Candidate[] = uniqueSources.map((s) => {
    const factKind = detectFactVisualKind(s.text);
    const ranked = rankScenesForText(s.text, '');
    const matched = ranked.filter((r) => r.score >= 2);
    const matchedKeys = new Set<SceneAsset['key']>(matched.map((m) => m.scene.key));
    // Never allow visually similar store/dining pairs to confuse each other as distractors
    if (matchedKeys.has('shopping') || matchedKeys.has('grocery') || matchedKeys.has('tech_store')) {
      matchedKeys.add('shopping');
      matchedKeys.add('grocery');
      matchedKeys.add('tech_store');
    }
    const isTied = matched.length > 1 && matched[0].score === matched[1].score;
    return {
      text: s.text,
      speaker: s.speaker,
      factKind,
      topScene: !isTied ? (matched[0]?.scene ?? null) : null,
      topScore: !isTied ? (matched[0]?.score ?? 0) : 0,
      matchedSceneKeys: matchedKeys,
    };
  });

  // PASS 2: Pick up to 3 balanced, strictly-matched items (concrete Fact Cards FIRST so exact prices/times/places/items never become mismatched photos!)
  type SelectedSlot =
    | { kind: 'fact'; candidate: AnalyzedL1Candidate; factKind: VisualFactCard['kind'] }
    | { kind: 'photo'; text: string; speaker: 'A' | 'B'; scene: SceneAsset; excludedKeys: Set<SceneAsset['key']> };

  const selected: SelectedSlot[] = [];
  const usedClipNorms = new Set<string>();
  const reservedCorrectScenes = new Set<SceneAsset['key']>();
  const usedFactKindsPreview = new Set<string>();

  const trySelectFactCandidate = (cand: AnalyzedL1Candidate): boolean => {
    if (usedClipNorms.has(cand.text.toLowerCase())) return false;
    if (!cand.factKind) return false;
    if (cand.factKind === 'place') {
      const targetPlace = findMatchingWayfindingPlaces(cand.text).find(
        (p) => !usedFactKindsPreview.has(`place:${p.id}`)
      );
      if (!targetPlace) return false;
      usedFactKindsPreview.add(`place:${targetPlace.id}`);
      usedClipNorms.add(cand.text.toLowerCase());
      selected.push({ kind: 'fact', candidate: cand, factKind: 'place' });
      return true;
    }
    if (cand.factKind === 'item') {
      const targetItem = findSingleEverydayItem(cand.text);
      if (!targetItem || usedFactKindsPreview.has(`item:${targetItem.id}`)) return false;
      usedFactKindsPreview.add(`item:${targetItem.id}`);
      usedClipNorms.add(cand.text.toLowerCase());
      selected.push({ kind: 'fact', candidate: cand, factKind: 'item' });
      return true;
    }
    if (cand.factKind === 'price' || cand.factKind === 'time') {
      const previewSlot1 = `${cand.factKind}:1`;
      const previewSlot2 = `${cand.factKind}:2`;
      if (usedFactKindsPreview.has(previewSlot2)) return false;
      if (cand.factKind === 'price') {
        const pf = extractPriceFact(cand.text);
        if (!pf) return false;
        const pKey = `priceval:${pf.sym}${pf.val}`;
        if (usedFactKindsPreview.has(pKey)) return false;
        usedFactKindsPreview.add(pKey);
      }
      usedFactKindsPreview.add(usedFactKindsPreview.has(previewSlot1) ? previewSlot2 : previewSlot1);
      usedClipNorms.add(cand.text.toLowerCase());
      selected.push({ kind: 'fact', candidate: cand, factKind: cand.factKind });
      return true;
    }
    if (!usedFactKindsPreview.has(cand.factKind)) {
      usedFactKindsPreview.add(cand.factKind);
      usedClipNorms.add(cand.text.toLowerCase());
      selected.push({ kind: 'fact', candidate: cand, factKind: cand.factKind });
      return true;
    }
    return false;
  };

  // 2a. First pick up to 2 concrete Visual Fact Cards (price / time / calendar / quantity / place / item)
  for (const cand of analyzed) {
    if (selected.length >= 2) break;
    trySelectFactCandidate(cand);
  }

  // 2b. Fill remaining slots (up to 3 total) with STRICT, unambiguous PURE photo matches (distinct unused scenes!)
  // NEVER degrade a concrete Fact Card clip (exact clock time, price, item, place, calendar day, or quantity) into a generic scene photo.
  const photoCandidates = [...analyzed]
    .filter((c) => c.topScene !== null && c.factKind === null)
    .sort((a, b) => b.topScore - a.topScore);

  for (const cand of photoCandidates) {
    if (selected.length >= 3) break;
    if (usedClipNorms.has(cand.text.toLowerCase())) continue;
    if (!cand.topScene || reservedCorrectScenes.has(cand.topScene.key)) continue;
    selected.push({
      kind: 'photo',
      text: cand.text,
      speaker: cand.speaker,
      scene: cand.topScene,
      excludedKeys: cand.matchedSceneKeys,
    });
    usedClipNorms.add(cand.text.toLowerCase());
    reservedCorrectScenes.add(cand.topScene.key);
  }

  // 2c. If fewer than 3 items, fill remaining slots with any unused crisp Visual Fact Cards (e.g. single-item cards like Shoes!)
  for (const cand of analyzed) {
    if (selected.length >= 3) break;
    trySelectFactCandidate(cand);
  }

  // 2c. NEVER pad with unrelated cafe/airport/weather scenes!
  // Only add at most ONE clip from THIS lesson's own primary scene if the lesson yielded zero strict items.
  if (selected.length === 0) {
    const clipSet = CURATED_L1_SCENE_CLIPS[lessonScene.key];
    if (clipSet) {
      const clipText = isSimpleLevel ? clipSet.simple : clipSet.natural;
      const matched = rankScenesForText(clipText, '').filter((r) => r.score >= 2);
      selected.push({
        kind: 'photo',
        text: clipText,
        speaker: 'A',
        scene: lessonScene,
        excludedKeys: new Set<SceneAsset['key']>([lessonScene.key, ...matched.map((m) => m.scene.key)]),
      });
      reservedCorrectScenes.add(lessonScene.key);
    }
  }

  // PASS 3: Build final 3 items with ZERO repeated photos and ZERO overlapping distractors!
  const usedFactKinds = new Set<string>();
  const usedAnywhereKeys = new Set<SceneAsset['key']>(reservedCorrectScenes);

  return selected.slice(0, 3).map((slot, idx) => {
    if (slot.kind === 'fact') {
      const factItem = tryBuildFactVisualItem(
        slot.candidate.text,
        slot.candidate.speaker,
        lesson.id,
        idx,
        usedFactKinds
      );
      if (factItem) return factItem;
    }

    const photoSlot =
      slot.kind === 'photo'
        ? slot
        : (() => {
            const fallbackScene =
              LOCAL_SCENES.find((s) => !usedAnywhereKeys.has(s.key)) || lessonScene;
            usedAnywhereKeys.add(fallbackScene.key);
            const clipSet = CURATED_L1_SCENE_CLIPS[fallbackScene.key];
            return {
              kind: 'photo' as const,
              text: isSimpleLevel ? clipSet.simple : clipSet.natural,
              speaker: 'A' as const,
              scene: fallbackScene,
              excludedKeys: new Set<SceneAsset['key']>([fallbackScene.key]),
            };
          })();

    // Pick 2 visually contrasting distractors that NEVER overlap this clip's keywords,
    // NEVER repeat on this page, and avoid look-alike visual families (e.g. 3 "woman at a desk" photos side by side)
    const SCENE_VISUAL_FAMILY: Record<SceneAsset['key'], string> = {
      office: 'desk',
      phone: 'desk',
      skills: 'desk',
      finance: 'desk',
      milestone: 'desk',
      meeting: 'talk',
      interview: 'talk',
      live: 'talk',
      hello: 'talk',
      family: 'talk',
      cafe: 'dining',
      food: 'dining',
      shopping: 'retail',
      tech_store: 'retail',
      grocery: 'retail',
      directions: 'outdoors',
      airport: 'outdoors',
      weather: 'outdoors',
      hobbies: 'outdoors',
      home: 'domestic',
      routine: 'domestic',
      past: 'domestic',
      health: 'care',
      fix: 'care',
    };
    const correctFamily = SCENE_VISUAL_FAMILY[photoSlot.scene.key];
    const baseDistractorPool = deterministicShuffle(
      LOCAL_SCENES.filter(
        (s) =>
          s.key !== photoSlot.scene.key &&
          !usedAnywhereKeys.has(s.key) &&
          !photoSlot.excludedKeys.has(s.key)
      ),
      `${lesson.id}-l1-d-${idx}-${lesson.dayNumber}`
    );
    const distractors: SceneAsset[] = [];
    const usedFamilies = new Set<string>([correctFamily]);
    for (const candidate of baseDistractorPool) {
      if (distractors.length >= 2) break;
      const fam = SCENE_VISUAL_FAMILY[candidate.key];
      if (!usedFamilies.has(fam)) {
        distractors.push(candidate);
        usedFamilies.add(fam);
      }
    }
    for (const candidate of baseDistractorPool) {
      if (distractors.length >= 2) break;
      if (!distractors.some((d) => d.key === candidate.key)) {
        distractors.push(candidate);
      }
    }
    for (const d of distractors) usedAnywhereKeys.add(d.key);

    const rawOptions: PhotoListeningOption[] = [
      {
        id: `opt-correct-${idx}`,
        src: photoSlot.scene.src,
        labelEn: photoSlot.scene.labelEn,
        labelVi: photoSlot.scene.labelVi,
        isCorrect: true,
      },
      ...distractors.map((d, di) => ({
        id: `opt-dist-${idx}-${di}`,
        src: d.src,
        labelEn: d.labelEn,
        labelVi: d.labelVi,
        isCorrect: false,
      })),
    ];

    const promptPair = L1_PHOTO_PROMPTS[idx % L1_PHOTO_PROMPTS.length];

    return {
      id: `${lesson.id}-l1-${idx}`,
      index: idx + 1,
      audioText: photoSlot.text,
      speaker: photoSlot.speaker,
      questionEn: promptPair.en,
      questionVi: promptPair.vi,
      options: deterministicShuffle(rawOptions, `${lesson.id}-l1-opt-${idx}`),
    };
  });
}

/**
 * Checks whether a lesson genuinely has concrete visual scenes or visual fact cards
 * (times, prices, days, ages, places, quantities) directly in its own text.
 */
export function hasLessonVisualContent(lesson: LessonDay): boolean {
  const texts = [
    ...lesson.audioScript.map((b) => b.text),
    ...lesson.vocab.map((v) => v.exampleEn),
    ...lesson.patterns.map((p) => p.exampleEn),
  ].filter((t) => t && t.trim().split(/\s+/).length >= 4);

  let strictMatches = 0;
  for (const t of texts) {
    if (detectFactVisualKind(t)) {
      strictMatches += 1;
      if (strictMatches >= 2) return true;
      continue;
    }
    const ranked = rankScenesForText(t, '');
    const matched = ranked.filter((r) => r.score >= 2);
    if (matched.length > 0 && !(matched.length > 1 && matched[0].score === matched[1].score)) {
      strictMatches += 1;
      if (strictMatches >= 2) return true;
    }
  }
  return false;
}

// ============================================================
// L2: SHORT AUDIO -> TEXT MULTIPLE CHOICE
// ============================================================
export interface ShortMcqItem {
  id: string;
  index: number;
  audioText: string;
  speaker: 'A' | 'B';
  questionEn: string;
  questionVi: string;
  options: Array<{ id: string; textEn: string; textVi: string; isCorrect: boolean }>;
  explanationEn: string;
  explanationVi: string;
}

const INTENT_POOL = [
  {
    key: 'question',
    match: /\?$/,
    en: 'Asking for clarification or specific information',
    vi: 'Hỏi làm rõ thông tin hoặc xin thêm chi tiết',
  },
  {
    key: 'contrast',
    match: /\b(but|however|although|though|instead|yet|whereas|while|on the other hand|trade-off|blind spot)\b/i,
    en: 'Pointing out a contrast, risk, or hidden downside',
    vi: 'Chỉ ra điểm đối lập, rủi ro hoặc góc khuất cần lưu ý',
  },
  {
    key: 'suggest',
    match: /\b(should|could|let's|why don't|how about|suggest|recommend|try|plan to|need to|can test)\b/i,
    en: 'Suggesting a practical action or next step',
    vi: 'Đề xuất một hành động hoặc bước tiếp theo cụ thể',
  },
  {
    key: 'reason',
    match: /\b(because|since|so that|therefore|that's why|creates|leads to|results in)\b/i,
    en: 'Explaining a cause, reason, or direct impact',
    vi: 'Giải thích nguyên nhân hoặc tác động trực tiếp',
  },
  {
    key: 'agree',
    match: /\b(agree|great idea|sounds good|makes sense|exactly|fair point|good point|glad|happy to)\b/i,
    en: 'Expressing agreement and building rapport',
    vi: 'Bày tỏ sự đồng thuận và giữ nhịp trao đổi tích cực',
  },
  {
    key: 'observe',
    match: /.*/,
    en: 'Sharing a real-world observation or personal habit',
    vi: 'Nêu một nhận định thực tế hoặc thói quen thường gặp',
  },
];

export function buildShortMcq(lesson: LessonDay): ShortMcqItem[] {
  const items: ShortMcqItem[] = [];
  const blocks = lesson.audioScript.filter((b) => b.text.trim().split(/\s+/).length >= 5);
  const usedTexts = new Set<string>();

  for (let i = 0; i < lesson.vocab.length && items.length < 2; i++) {
    const v = lesson.vocab[i];
    const isCleanAudio = (txt?: string) => Boolean(txt && !/[·→]|->/.test(txt));
    const clipText =
      blocks.find((b) => isCleanAudio(b.text) && !usedTexts.has(b.text) && buildVocabMatchRegex(v.word.split('/')[0]).test(b.text))?.text ||
      (isCleanAudio(v.exampleEn) ? v.exampleEn : '');
    if (!clipText || clipText.split(/\s+/).length < 4 || usedTexts.has(clipText)) continue;
    usedTexts.add(clipText);

    const correctMeaningVi = v.meaningVi.split(/[;(]/)[0].trim();
    const otherVocab = deterministicShuffle(
      lesson.vocab.filter((_, idx) => idx !== i),
      `${lesson.id}-l2-v-${i}`
    );

    const distractorMeanings: Array<{ en: string; vi: string }> = otherVocab.slice(0, 2).map((ov) => ({
      en: `Focuses mainly on “${ov.word}” (${ov.meaningVi.split(/[;(]/)[0].trim()})`,
      vi: `Nhấn mạnh ý về: ${ov.meaningVi.split(/[;(]/)[0].trim()}`,
    }));

    const fallbackDistractors = [
      {
        en: 'Cancels the appointment because of an unexpected trip',
        vi: 'Hủy lịch hẹn đột xuất vì có chuyến đi gấp',
      },
      {
        en: 'Asks to change the delivery address right away',
        vi: 'Đề nghị đổi địa chỉ giao hàng ngay lập tức',
      },
    ];
    while (distractorMeanings.length < 2) {
      distractorMeanings.push(fallbackDistractors[distractorMeanings.length]);
    }

    const options = deterministicShuffle(
      [
        {
          id: `l2-opt-c-${i}`,
          textEn: `Highlights “${v.word}” — ${correctMeaningVi}`,
          textVi: `Đang nói trực tiếp đến: ${correctMeaningVi}`,
          isCorrect: true,
        },
        ...distractorMeanings.map((d, di) => ({
          id: `l2-opt-d-${i}-${di}`,
          textEn: d.en,
          textVi: d.vi,
          isCorrect: false,
        })),
      ],
      `${lesson.id}-l2-o-${i}`
    );

    items.push({
      id: `${lesson.id}-l2-${items.length}`,
      index: items.length + 1,
      audioText: clipText,
      speaker: items.length % 2 === 0 ? 'A' : 'B',
      questionEn: 'What key point does the speaker emphasize in this clip?',
      questionVi: 'Người nói đang nhấn mạnh ý chính nào trong đoạn này?',
      options,
      explanationEn: `Key phrase heard: “${v.word}” (${v.meaningVi}).`,
      explanationVi: `Cụm từ khóa trong câu: “${v.word}” — ${v.meaningVi}.`,
    });
  }

  for (const b of blocks) {
    if (items.length >= 3) break;
    if (usedTexts.has(b.text) || /[·→]|->/.test(b.text)) continue;
    usedTexts.add(b.text);

    const matchedIntent = INTENT_POOL.find((p) => p.match.test(b.text)) || INTENT_POOL[INTENT_POOL.length - 1];
    const distIntents = deterministicShuffle(
      INTENT_POOL.filter((p) => p.key !== matchedIntent.key),
      `${lesson.id}-l2-int-${b.index}`
    ).slice(0, 2);

    const options = deterministicShuffle(
      [
        {
          id: `l2-int-c-${b.index}`,
          textEn: matchedIntent.en,
          textVi: matchedIntent.vi,
          isCorrect: true,
        },
        ...distIntents.map((d, di) => ({
          id: `l2-int-d-${b.index}-${di}`,
          textEn: d.en,
          textVi: d.vi,
          isCorrect: false,
        })),
      ],
      `${lesson.id}-l2-io-${b.index}`
    );

    items.push({
      id: `${lesson.id}-l2-${items.length}`,
      index: items.length + 1,
      audioText: b.text,
      speaker: b.speaker,
      questionEn: 'What is the speaker mainly doing in this remark?',
      questionVi: 'Mục đích chính của người nói trong lượt này là gì?',
      options,
      explanationEn: `Transcript: “${b.text}”`,
      explanationVi: `Câu đầy đủ: “${b.text}”`,
    });
  }

  return items;
}

// ============================================================
// L5: MULTI-SPEAKER / IDEA MATCHING
// ============================================================
export interface MatchingTurnItem {
  id: string;
  turnNumber: number;
  speaker: 'A' | 'B';
  speakerLabel: string;
  audioText: string;
  correctOptionId: string;
}

export interface MatchingOption {
  id: string;
  letter: string;
  labelEn: string;
  labelVi: string;
  isDistractor?: boolean;
}

function summarizeTurnForMatching(
  text: string,
  lesson: LessonDay,
  idx: number
): { labelEn: string; labelVi: string } {
  const clean = text.trim();
  const matchedVocab = lesson.vocab.find((v) => {
    const firstPart = v.word.split('/')[0].replace(/\[[^\]]+\]|\([^)]+\)|[?!.,]+$/g, '').trim();
    return firstPart.length >= 3 && buildVocabMatchRegex(firstPart).test(clean);
  });

  if (matchedVocab) {
    const cleanMeaning = matchedVocab.meaningVi.split(/[;(]/)[0].trim();
    const isQuestion = clean.endsWith('?');
    return {
      labelEn: isQuestion
        ? `Asks specifically about “${matchedVocab.word}”`
        : `Highlights the point around “${matchedVocab.word}”`,
      labelVi: isQuestion
        ? `Đặt câu hỏi liên quan đến: ${cleanMeaning}`
        : `Nêu ý chính về: ${cleanMeaning}`,
    };
  }

  const intent = INTENT_POOL.find((p) => p.match.test(clean)) || INTENT_POOL[INTENT_POOL.length - 1];
  const keywords = Array.from(clean.matchAll(/\b([A-Za-z]{5,})\b/g))
    .map((m) => m[1].toLowerCase())
    .filter((w) => !BASIC_STOPWORDS.has(w));
  const clue = keywords.slice(0, 2).join(' · ') || `point ${idx + 1}`;

  return {
    labelEn: `${intent.en} (${clue})`,
    labelVi: `${intent.vi} (${clue})`,
  };
}

export function buildMatchingTask(
  lesson: LessonDay,
  distractorCount: number
): { turns: MatchingTurnItem[]; options: MatchingOption[] } {
  const candidateBlocks = lesson.audioScript.filter((b) => b.text.trim().split(/\s+/).length >= 5);
  const targetCount = Math.min(candidateBlocks.length, distractorCount >= 1 ? 5 : 4);
  if (targetCount < 3) return { turns: [], options: [] };

  const picked = [];
  for (let i = 0; i < targetCount; i++) {
    const idx = Math.floor((i * candidateBlocks.length) / targetCount);
    picked.push(candidateBlocks[idx]);
  }

  const rawOptions: Omit<MatchingOption, 'letter'>[] = [];
  const turns: MatchingTurnItem[] = [];
  const usedLabels = new Set<string>();

  picked.forEach((block, i) => {
    const optId = `opt-${block.index}`;
    const summary = summarizeTurnForMatching(block.text, lesson, i);
    let labelEn = summary.labelEn;
    let labelVi = summary.labelVi;
    if (usedLabels.has(labelEn)) {
      labelEn = `${labelEn} (#${i + 1})`;
      labelVi = `${labelVi} (#${i + 1})`;
    }
    usedLabels.add(labelEn);

    rawOptions.push({ id: optId, labelEn, labelVi });
    turns.push({
      id: `turn-${block.index}`,
      turnNumber: i + 1,
      speaker: block.speaker,
      speakerLabel: block.speakerLabel || `Speaker ${block.speaker}`,
      audioText: block.text,
      correctOptionId: optId,
    });
  });

  const distractorPool: Array<{ labelEn: string; labelVi: string }> = [
    {
      labelEn: 'Cancels the entire plan due to lack of time',
      labelVi: 'Hủy toàn bộ kế hoạch vì không đủ thời gian',
    },
    {
      labelEn: 'Refuses to compromise and ends the conversation abruptly',
      labelVi: 'Từ chối nhượng bộ và dừng cuộc trao đổi đột ngột',
    },
    {
      labelEn: 'Postpones every decision until next year with no backup',
      labelVi: 'Hoãn mọi quyết định sang năm sau mà không có phương án dự phòng',
    },
  ];
  for (let d = 0; d < Math.min(distractorCount, distractorPool.length); d++) {
    rawOptions.push({
      id: `distractor-${d}`,
      labelEn: distractorPool[d].labelEn,
      labelVi: distractorPool[d].labelVi,
      isDistractor: true,
    });
  }

  const shuffled = deterministicShuffle(rawOptions, `${lesson.id}-match`).map((o, idx) => ({
    ...o,
    letter: String.fromCharCode(65 + idx),
  }));

  return { turns, options: shuffled };
}

// ============================================================
// HUMAN-WRITTEN REAL-WORLD SCENARIO BANK (NEVER QUOTES RAW TITLES!)
// ============================================================
interface DomainSpeakingPack {
  s1Questions: Array<{ en: string; vi: string; frameEn: string }>;
  s2SingleEn: string;
  s2SingleVi: string;
  s2CompareEn: string;
  s2CompareVi: string;
  s2GuideEn: string[];
  s2GuideVi: string[];
  s3Partner: string;
  s3ScenarioEn: string;
  s3ScenarioVi: string;
  s3Options: PairDiscussionOption[];
  s3Turns: Array<{
    partnerAudioEn: string;
    partnerVi: string;
    yourGoalEn: string;
    yourGoalVi: string;
    frameEn: string;
  }>;
  s4Prompts: Array<{
    tagEn: string;
    tagVi: string;
    questionEn: string;
    questionVi: string;
    anglesEn: string[];
  }>;
}

const DOMAIN_PACKS: Record<SceneAsset['key'], DomainSpeakingPack> = {
  hello: {
    s1Questions: [
      {
        en: 'When you meet someone new at work or a community event, what do you usually say first?',
        vi: 'Khi mới gặp một người ở chỗ làm hoặc buổi gặp gỡ, bạn thường mở lời bằng câu gì?',
        frameEn: 'Usually I smile and say “Hi, I’m … Nice to meet you.”',
      },
      {
        en: 'What is one easy topic you like to talk about when breaking the ice?',
        vi: 'Chủ đề nhẹ nhàng nào bạn hay hỏi để dễ bắt chuyện với người mới quen?',
        frameEn: 'I like asking about … because it feels relaxed and friendly.',
      },
      {
        en: 'Do you prefer meeting people one-on-one or in a bigger group? Why?',
        vi: 'Bạn thích trò chuyện 1–1 hay trong nhóm đông người hơn? Vì sao?',
        frameEn: 'I prefer … because I can …',
      },
    ],
    s2SingleEn: 'Describe what is happening in the photo: how are the people greeting each other, and what makes a good first impression in your experience?',
    s2SingleVi: 'Mô tả bức ảnh: mọi người đang chào hỏi nhau ra sao và theo bạn điều gì tạo nên ấn tượng đầu tiên tự nhiên, thiện cảm?',
    s2CompareEn: 'Compare meeting someone face-to-face versus connecting over a phone or video call for the first time. Where is it easier to build trust, and why?',
    s2CompareVi: 'So sánh lần đầu gặp gỡ trực tiếp với lần đầu nói chuyện qua điện thoại hoặc cuộc gọi video. Cách nào dễ tạo thiện cảm hơn và vì sao?',
    s2GuideEn: ['Compare the body language and warmth in both settings', 'Mention one advantage of quick calls vs. in-person chats', 'Share how you personally build rapport quickly'],
    s2GuideVi: ['So sánh sự tự nhiên và gần gũi ở hai bối cảnh', 'Nêu 1 điểm tiện của gọi điện và 1 điểm mạnh khi gặp trực tiếp', 'Chia sẻ cách bạn hay tạo không khí thoải mái khi mới quen'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'A new teammate is joining next Monday. You and Linh want to plan a simple welcome activity so everyone feels comfortable.',
    s3ScenarioVi: 'Thứ Hai tới có thành viên mới vào nhóm. Bạn và Linh cùng chọn một hoạt động chào đón nhẹ nhàng để mọi người dễ làm quen.',
    s3Options: [
      { id: 'a', titleEn: 'Morning coffee chat', titleVi: 'Uống cà phê sáng 20 phút', proEn: 'Relaxed, low pressure', conEn: 'Short if people have early calls', sceneSrc: '/assets/lessons/cafe.jpg' },
      { id: 'b', titleEn: 'Casual team lunch', titleVi: 'Ăn trưa thân mật cùng nhóm', proEn: 'Plenty of time to talk', conEn: 'Harder to match diets & schedules', sceneSrc: '/assets/lessons/food.jpg?v=2' },
      { id: 'c', titleEn: 'Quick 1-on-1 buddy intro', titleVi: 'Ghép 1 người hướng dẫn 1–1', proEn: 'Very practical on day one', conEn: 'Only meets one person at first', sceneSrc: '/assets/lessons/hello.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Hey, we have a new teammate starting Monday. Which of these three welcome ideas feels most natural to you?', partnerVi: 'Thứ Hai có bạn mới vào nhóm rồi. Trong 3 gợi ý chào đón này bạn thấy cách nào thoải mái nhất?', yourGoalEn: 'Pick one option and explain why it helps someone feel welcome.', yourGoalVi: 'Chọn 1 phương án và giải thích vì sao người mới sẽ thấy dễ hòa nhập.', frameEn: 'I like … best because it feels …' },
      { partnerAudioEn: 'Good point—though some people are shy in a big lunch on day one. What if we paired a quick coffee with a buddy check-in?', partnerVi: 'Cũng hợp lý, nhưng có người ngày đầu hơi ngại đi ăn nhóm đông. Hay mình kết hợp cà phê ngắn với 1 bạn hướng dẫn riêng?', yourGoalEn: 'Respond to Linh’s idea and suggest a realistic tweak.', yourGoalVi: 'Phản hồi ý của Linh và đề xuất chỉnh nhẹ cho hợp lý.', frameEn: 'That makes sense. Maybe we could …' },
      { partnerAudioEn: 'Love it. So let’s lock it in—what time should we invite everyone?', partnerVi: 'Ổn rồi đấy. Vậy mình chốt thời gian hẹn mọi người lúc mấy giờ nhé?', yourGoalEn: 'Confirm the final plan and time clearly.', yourGoalVi: 'Chốt gọn phương án cuối cùng và khung giờ.', frameEn: 'Let’s go with … around … so everyone can join.' },
    ],
    s4Prompts: [
      { tagEn: 'First Impressions', tagVi: 'Ấn tượng đầu tiên', questionEn: 'What makes someone immediately easy to talk to in a new workplace or city?', questionVi: 'Điều gì khiến một người ngay lập tức tạo cảm giác dễ gần khi ở môi trường mới?', anglesEn: ['Small habits like listening and remembering names', 'Tone of voice vs. perfect grammar', 'A real person who made you feel welcome'] },
      { tagEn: 'Online vs. In-Person', tagVi: 'Gặp trực tiếp & trực tuyến', questionEn: 'Do you think remote work makes it harder to form real friendships with coworkers?', questionVi: 'Theo bạn làm việc từ xa có khiến đồng nghiệp khó thân thiết với nhau hơn không?', anglesEn: ['Missing casual hallway chats', 'Ways remote teams still build genuine trust', 'Your personal preference'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says small talk is a waste of time and people should jump straight to business. How do you respond?', questionVi: 'Có người cho rằng trò chuyện xã giao rất tốn thời gian, cứ vào thẳng công việc là tốt nhất. Bạn phản hồi sao?', anglesEn: ['Acknowledge the value of efficiency', 'Explain how 2 minutes of rapport prevents friction later', 'Give a practical middle ground'] },
    ],
  },

  food: {
    s1Questions: [
      { en: 'What do you usually eat or drink when you want a quick, comfortable meal?', vi: 'Khi cần một bữa ăn nhanh gọn mà vẫn ngon miệng, bạn thường chọn món gì?', frameEn: 'When I’m busy, I usually grab … because …' },
      { en: 'Do you enjoy cooking at home or eating out with friends more?', vi: 'Bạn thích tự nấu ở nhà hay ra quán ăn cùng bạn bè hơn?', frameEn: 'I prefer … because it’s …' },
      { en: 'Tell me about a café or restaurant you like going back to.', vi: 'Kể ngắn về một quán ăn hoặc quán cà phê bạn rất hay quay lại.', frameEn: 'There’s a place near me that serves …' },
    ],
    s2SingleEn: 'Look at the café scene and talk about what makes a place enjoyable for catching up with friends or getting quiet work done.',
    s2SingleVi: 'Quan sát khung cảnh quán cà phê và chia sẻ: điều gì khiến một quán trở thành nơi lý tưởng để trò chuyện với bạn bè hoặc ngồi làm việc?',
    s2CompareEn: 'Compare grabbing a meal or coffee out versus shopping for fresh ingredients and cooking at home. How do cost, time, and quality balance out for you?',
    s2CompareVi: 'So sánh việc ra quán ăn uống với tự đi chợ mua nguyên liệu về nấu ở nhà. Bạn cân đối giữa chi phí, thời gian và chất lượng như thế nào?',
    s2GuideEn: ['Compare convenience and atmosphere in both scenes', 'Weigh budget and health over a busy week', 'Share your own weekday vs. weekend habit'],
    s2GuideVi: ['So sánh sự tiện lợi và không khí của hai lựa chọn', 'Cân nhắc chi phí và sức khỏe trong một tuần bận rộn', 'Chia sẻ thói quen ngày thường và cuối tuần của bạn'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh are choosing where to meet for dinner with two visiting friends tonight. Compare the 3 options and pick one.',
    s3ScenarioVi: 'Tối nay bạn và Linh hẹn ăn tối với hai người bạn ở xa mới tới. Cùng cân nhắc 3 lựa chọn dưới đây rồi chốt 1 chỗ nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Local street-food spot', titleVi: 'Quán đặc sản địa phương', proEn: 'Authentic flavors, affordable', conEn: 'Can be noisy and crowded', sceneSrc: '/assets/lessons/food.jpg?v=2' },
      { id: 'b', titleEn: 'Quiet neighborhood bistro', titleVi: 'Quán nhỏ yên tĩnh dễ trò chuyện', proEn: 'Easy to talk for hours', conEn: 'Higher bill per person', sceneSrc: '/assets/lessons/cafe.jpg' },
      { id: 'c', titleEn: 'Cook & host at home', titleVi: 'Mua đồ về nhà tự nấu', proEn: 'Warm, relaxed, no rush', conEn: 'Needs prep and cleanup', sceneSrc: '/assets/lessons/family.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Our friends get in at six. Out of these three dinner ideas, which one sounds best to you?', partnerVi: 'Sáu giờ hai bạn tới nơi rồi. Trong 3 chỗ ăn tối này bạn thấy chỗ nào hợp nhất?', yourGoalEn: 'Recommend one option and give a clear reason.', yourGoalVi: 'Chọn 1 phương án và nêu lý do rõ ràng.', frameEn: 'I’d go for … because …' },
      { partnerAudioEn: 'True, though they’ve been traveling all day and might want somewhere quiet to sit and catch up. What do you think?', partnerVi: 'Cũng đúng, nhưng hai bạn đi đường cả ngày sợ mệt và thích ngồi chỗ yên tĩnh nói chuyện hơn. Bạn thấy sao?', yourGoalEn: 'Weigh Linh’s point and adjust or defend your choice politely.', yourGoalVi: 'Phản hồi băn khoăn của Linh và điều chỉnh cho hợp tình hợp lý.', frameEn: 'Good point—in that case, maybe we should …' },
      { partnerAudioEn: 'Perfect. Should I book a table or pick up drinks on the way?', partnerVi: 'Ổn rồi đấy. Vậy mình đặt bàn trước hay ghé mua thêm đồ uống trên đường về?', yourGoalEn: 'Confirm the final plan and divide one simple task.', yourGoalVi: 'Chốt kế hoạch cuối cùng và chia nhanh 1 việc cần làm.', frameEn: 'Let’s book … for seven, and I’ll handle …' },
    ],
    s4Prompts: [
      { tagEn: 'Modern Eating Habits', tagVi: 'Thói quen ăn uống hiện đại', questionEn: 'With food delivery apps everywhere, is home cooking slowly disappearing among busy adults?', questionVi: 'Khi đặt đồ ăn qua app quá tiện, theo bạn thói quen tự nấu ăn ở người bận rộn có đang dần mất đi không?', anglesEn: ['Time savings vs. nutrition and cost', 'What keeps people cooking on weekends', 'Your own practical routine'] },
      { tagEn: 'Value vs. Experience', tagVi: 'Giá cả & trải nghiệm', questionEn: 'When is it genuinely worth paying more at a café or restaurant, and when is it just hype?', questionVi: 'Khi nào việc trả giá cao hơn cho một quán ăn/cà phê thật sự xứng đáng, và khi nào chỉ là do hiệu ứng mạng?', anglesEn: ['Service, ingredients, and quiet space', 'Social-media trends vs. real quality', 'A concrete example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A friend insists eating out every day saves more time than cooking. How would you push back calmly?', questionVi: 'Một người bạn khẳng định ăn ngoài mỗi ngày tiết kiệm thời gian hơn tự nấu rất nhiều. Bạn sẽ đáp lại sao cho thuyết phục?', anglesEn: ['Agree that weeknights can be tight', 'Point out hidden health and monthly budget costs', 'Suggest simple 15-minute batch prep'] },
    ],
  },

  routine: {
    s1Questions: [
      { en: 'What does a typical weekday morning look like for you?', vi: 'Một buổi sáng ngày thường của bạn thường diễn ra như thế nào?', frameEn: 'I usually wake up around … and the first thing I do is …' },
      { en: 'Which part of the day do you feel most focused and energetic?', vi: 'Khung giờ nào trong ngày bạn cảm thấy tỉnh táo và tập trung nhất?', frameEn: 'I’m most productive in the … because …' },
      { en: 'What is one small daily habit you’re trying to keep up this month?', vi: 'Tháng này bạn đang cố duy trì một thói quen nhỏ nào mỗi ngày?', frameEn: 'Lately I’ve been trying to … every day.' },
    ],
    s2SingleEn: 'Look at the daily-schedule scene and talk about how you organize a busy day without feeling rushed.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ cách bạn sắp xếp một ngày bận rộn để không bị cuốn theo công việc hay vội vàng.',
    s2CompareEn: 'Compare sticking to a structured daily routine versus keeping unstructured free time to recharge. Which helps you stay consistent over the long run?',
    s2CompareVi: 'So sánh giữa việc giữ lịch sinh hoạt kỷ luật mỗi ngày và dành khoảng trống tự do để thư giãn. Cách nào giúp bạn giữ phong độ bền lâu hơn?',
    s2GuideEn: ['Explain what a clear routine gives you', 'Explain why downtime matters just as much', 'Describe the balance that actually works in your week'],
    s2GuideVi: ['Nêu lợi ích của lịch trình rõ ràng', 'Giải thích vì sao thời gian nghỉ ngơi cũng quan trọng không kém', 'Chia sẻ cách cân bằng thực tế trong tuần của bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Both you and Minh have been feeling drained by mid-week. Compare 3 realistic routine tweaks and choose one to test together for two weeks.',
    s3ScenarioVi: 'Dạo này cả bạn và Minh đều thấy giữa tuần khá đuối sức. Cùng cân nhắc 3 điều chỉnh thói quen dưới đây để thử áp dụng trong 2 tuần tới.',
    s3Options: [
      { id: 'a', titleEn: '30-min morning walk', titleVi: 'Đi bộ 30 phút buổi sáng', proEn: 'Boosts energy before work starts', conEn: 'Means waking up earlier', sceneSrc: '/assets/lessons/routine.jpg' },
      { id: 'b', titleEn: 'Screen-free lunch break', titleVi: 'Nghỉ trưa 45 phút không nhìn màn hình', proEn: 'Easy to start right away', conEn: 'Hard during urgent deadlines', sceneSrc: '/assets/lessons/hobbies.jpg' },
      { id: 'c', titleEn: 'Prep tomorrow’s top 3 tasks', titleVi: 'Chốt sẵn 3 việc chính từ tối hôm trước', proEn: 'Saves mental energy in the morning', conEn: 'Takes discipline at the end of the day', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'I keep hitting a wall every Wednesday afternoon. Which of these three habits do you think would make the biggest difference?', partnerVi: 'Tuần nào đến chiều thứ Tư mình cũng bị hụt hơi. Trong 3 thói quen này bạn thấy cái nào hiệu quả nhất?', yourGoalEn: 'Pick one habit and explain why it fits a realistic schedule.', yourGoalVi: 'Chọn 1 thói quen và giải thích vì sao dễ duy trì ngoài đời thật.', frameEn: 'For me, … makes the biggest difference because …' },
      { partnerAudioEn: 'I like that, though sticking to it when work gets hectic is tough. How would we keep from dropping it on day four?', partnerVi: 'Mình cũng thích cách đó, nhưng lúc việc dồn sợ lại bỏ ngang sau mấy hôm. Làm sao để giữ được đều đặn nhỉ?', yourGoalEn: 'Suggest one simple safeguard to make the habit stick.', yourGoalVi: 'Đề xuất 1 mẹo nhỏ để không bị bỏ dở giữa chừng.', frameEn: 'To keep it realistic, we could …' },
      { partnerAudioEn: 'Deal. Let’s try it for two weeks—how should we check in next Friday?', partnerVi: 'Chốt nhé! Mình thử 2 tuần, thứ Sáu tuần sau kiểm tra lại tiến độ thế nào?', yourGoalEn: 'Agree on the final habit and a simple check-in.', yourGoalVi: 'Chốt thói quen và lịch rà lại đơn giản.', frameEn: 'Let’s commit to … and do a quick check-in …' },
    ],
    s4Prompts: [
      { tagEn: 'Consistency vs. Flexibility', tagVi: 'Kỷ luật & linh hoạt', questionEn: 'Why do so many well-planned routines fall apart after the first two weeks?', questionVi: 'Vì sao rất nhiều lịch trình sinh hoạt được lên rất đẹp nhưng lại vỡ kế hoạch chỉ sau 2 tuần?', anglesEn: ['Setting goals that are too strict', 'Unexpected work or family shifts', 'What actually makes a habit sustainable'] },
      { tagEn: 'Always-On Culture', tagVi: 'Nhịp sống luôn kết nối', questionEn: 'Should teams avoid sending non-urgent work messages after 7 p.m., or does flexibility matter more?', questionVi: 'Theo bạn các nhóm có nên hạn chế nhắn tin công việc không gấp sau 7 giờ tối, hay sự linh hoạt quan trọng hơn?', anglesEn: ['Mental recovery vs. global/flexible hours', 'Clear team expectations', 'Your own boundary'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone argues that strict routines kill creativity. How would you respond in 35 seconds?', questionVi: 'Có người cho rằng sinh hoạt quá khuôn khổ sẽ làm mất sự sáng tạo. Bạn phản hồi ra sao?', anglesEn: ['Agree that over-scheduling hurts', 'Show how predictable basics actually free up creative energy', 'Give a quick real example'] },
    ],
  },

  shopping: {
    s1Questions: [
      { en: 'Before buying something expensive, how do you usually decide if it’s worth it?', vi: 'Trước khi mua một món đồ giá cao, bạn thường cân nhắc thế nào để biết có đáng tiền không?', frameEn: 'Before buying, I usually compare … and check …' },
      { en: 'Do you prefer shopping online or checking things in person at a store?', vi: 'Bạn thích mua sắm online hay ra cửa hàng xem trực tiếp hơn?', frameEn: 'It depends—for … I prefer … because …' },
      { en: 'Have you ever returned an item or asked for a refund? How did it go?', vi: 'Bạn từng đổi trả hàng hoặc hoàn tiền chưa? Trải nghiệm đó diễn ra sao?', frameEn: 'Once I ordered … and when it arrived, …' },
    ],
    s2SingleEn: 'Look at the clothing store scene and talk about what you pay attention to when choosing quality items on a reasonable budget.',
    s2SingleVi: 'Quan sát khung cảnh cửa hàng quần áo và chia sẻ những yếu tố bạn ưu tiên khi chọn đồ vừa bền đẹp vừa hợp túi tiền.',
    s2CompareEn: 'Compare spending money on everyday items you buy versus experiences like dining out with friends. Which brings more long-term satisfaction for you?',
    s2CompareVi: 'So sánh việc chi tiền mua đồ dùng vật chất với chi cho trải nghiệm ăn uống, gặp gỡ. Khoản chi nào thường khiến bạn thấy đáng giá hơn?',
    s2GuideEn: ['Compare how both scenes reflect everyday spending choices', 'Weigh short-term excitement vs. lasting value', 'Share one smart spending rule you follow'],
    s2GuideVi: ['So sánh hai kiểu chi tiêu quen thuộc trong ảnh', 'Cân nhắc niềm vui nhất thời và giá trị lâu dài', 'Chia sẻ 1 nguyên tắc chi tiêu thông minh của riêng bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Your team needs new headphones and desk gear for daily calls on a fixed budget. Weigh the 3 buying options with Minh and decide.',
    s3ScenarioVi: 'Nhóm cần mua thêm tai nghe và thiết bị bàn làm việc phục vụ họp mỗi ngày với ngân sách giới hạn. Cùng Minh cân nhắc 3 phương án mua sắm.',
    s3Options: [
      { id: 'a', titleEn: 'Reliable mid-range gear', titleVi: 'Dòng tầm trung bền, dễ thay thế', proEn: 'Fits budget cleanly, solid warranty', conEn: 'Average noise cancellation', sceneSrc: '/assets/lessons/tech_store.jpg' },
      { id: 'b', titleEn: 'Flagship premium model', titleVi: 'Dòng cao cấp dùng lâu dài', proEn: 'Great audio & comfort all day', conEn: 'Uses up almost the whole budget', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: 'Certified refurbished batch', titleVi: 'Hàng tân trang có bảo hành hãng', proEn: 'Saves 30–40% for higher specs', conEn: 'Limited stock and shorter return window', sceneSrc: '/assets/lessons/fix.jpg?v=2' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We’ve got a tight budget for the new call gear this quarter. Which option makes the most sense to you?', partnerVi: 'Quý này ngân sách mua thiết bị họp hơi chặt. Trong 3 phương án này bạn thấy chọn kiểu nào hợp lý nhất?', yourGoalEn: 'Pick one option and justify it with cost vs. durability.', yourGoalVi: 'Chọn 1 phương án và giải thích theo độ bền và chi phí.', frameEn: 'I’d lean toward … because in the long run …' },
      { partnerAudioEn: 'Fair enough, though if the mic quality isn’t great, we’ll end up replacing them in six months anyway. What’s your take?', partnerVi: 'Cũng đúng, nhưng nếu mic không ổn thì nửa năm sau lại phải mua lại. Bạn nghĩ sao?', yourGoalEn: 'Address Minh’s concern and propose a smart test or balance.', yourGoalVi: 'Giải tỏa băn khoăn của Minh và đề xuất cách kiểm tra trước.', frameEn: 'Good catch—to avoid that, we could test one unit first …' },
      { partnerAudioEn: 'Smart move. So what are we ordering today and what’s our backup?', partnerVi: 'Hợp lý đấy. Vậy hôm nay mình đặt trước loại nào và phương án dự phòng là gì?', yourGoalEn: 'Summarize the final purchasing decision clearly.', yourGoalVi: 'Chốt rõ quyết định mua sắm cuối cùng.', frameEn: 'Let’s order … first, and if it works well …' },
    ],
    s4Prompts: [
      { tagEn: 'Impulse Buying', tagVi: 'Mua sắm theo cảm hứng', questionEn: 'Why do flash sales and online reviews make it so easy to buy things we rarely use?', questionVi: 'Vì sao các đợt săn sale và đánh giá online dễ khiến người mua sắm những món ít khi dùng tới?', anglesEn: ['Artificial urgency and social proof', 'One practical trick to pause before checkout', 'Real example'] },
      { tagEn: 'Cheap vs. Durable', tagVi: 'Giá rẻ & độ bền', questionEn: 'In what categories is buying cheap actually more expensive in the long run?', questionVi: 'Ở những nhóm đồ nào thì chọn loại rẻ lúc đầu thực chất lại tốn kém hơn về lâu dài?', anglesEn: ['Work tools, shoes, appliances', 'Hidden repair or replacement time', 'Where budget options are totally fine'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says tracking personal expenses is stressful and unnecessary. How do you answer politely?', questionVi: 'Có người nói ghi chép chi tiêu hằng tháng rất áp lực và không cần thiết. Bạn trả lời khéo thế nào?', anglesEn: ['Agree that tracking every coffee is tiring', 'Show how a simple monthly check brings peace of mind', 'Suggest a lightweight alternative'] },
    ],
  },

  grocery: {
    s1Questions: [
      { en: 'How often do you go grocery shopping, and what is always on your list?', vi: 'Bạn thường đi chợ hoặc đi siêu thị bao lâu một lần, và món gì lúc nào cũng có trong danh sách?', frameEn: 'I usually go grocery shopping … and I always pick up …' },
      { en: 'Do you prefer shopping at a local fresh market or a big supermarket? Why?', vi: 'Bạn thích đi chợ tươi gần nhà hay đi siêu thị lớn hơn? Vì sao?', frameEn: 'I prefer … because the … is …' },
      { en: 'How do you keep your weekly grocery budget under control?', vi: 'Bạn thường làm thế nào để giữ tiền đi chợ mỗi tuần không bị vượt ngân sách?', frameEn: 'To avoid overspending, I usually …' },
    ],
    s2SingleEn: 'Look at the fresh market scene and talk about how you choose healthy, fresh ingredients for the week.',
    s2SingleVi: 'Quan sát khung cảnh siêu thị thực phẩm và chia sẻ cách bạn chọn nguyên liệu tươi ngon cho cả tuần.',
    s2CompareEn: 'Compare shopping for fresh ingredients to cook at home versus dining out at a restaurant. How do you balance both during a busy week?',
    s2CompareVi: 'So sánh việc mua thực phẩm tươi về tự nấu và đi ăn ở nhà hàng. Bạn cân đối hai cách này ra sao trong một tuần bận rộn?',
    s2GuideEn: ['Compare freshness, cost, and time in both scenes', 'Mention what feels realistic on weekdays vs. weekends', 'Share one practical habit that saves you time'],
    s2GuideVi: ['So sánh độ tươi ngon, chi phí và thời gian ở hai bối cảnh', 'Nêu cách bạn linh hoạt giữa ngày thường và cuối tuần', 'Chia sẻ 1 thói quen nhỏ giúp bạn tiết kiệm thời gian'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh are hosting a relaxed Sunday dinner for four friends. Pick the smartest grocery plan for the afternoon.',
    s3ScenarioVi: 'Chủ Nhật này bạn và Linh nấu bữa tối thân mật cho 4 người bạn. Cùng chọn cách đi mua nguyên liệu hợp lý nhất cho buổi chiều nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Fresh local produce market', titleVi: 'Đi chợ nông sản tươi gần nhà', proEn: 'Fresh vegetables & reasonable prices', conEn: 'Need to carry bags and visit two stalls', sceneSrc: '/assets/lessons/shopping.jpg' },
      { id: 'b', titleEn: 'One-stop supermarket run', titleVi: 'Vào siêu thị mua trọn gói 1 lượt', proEn: 'Everything in one place, easy checkout', conEn: 'Slightly pricier on fresh herbs', sceneSrc: '/assets/lessons/food.jpg?v=2' },
      { id: 'c', titleEn: 'Order grocery delivery', titleVi: 'Đặt giao thực phẩm tận nhà', proEn: 'Saves travel time for prep', conEn: 'Cannot inspect fruit or veggies yourself', sceneSrc: '/assets/lessons/home.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Friends arrive at six, so we have two hours to shop and cook. Which grocery option works best?', partnerVi: 'Sáu giờ bạn tới nên mình còn 2 tiếng đi mua đồ và nấu. Bạn thấy phương án nào tiện nhất?', yourGoalEn: 'Choose one option and explain the trade-off clearly.', yourGoalVi: 'Chọn 1 phương án và giải thích rõ lợi - hại.', frameEn: 'I’d go with … because we’ll save …' },
      { partnerAudioEn: 'Good call—what if one key ingredient is out of stock when we get there?', partnerVi: 'Hợp lý đấy, nhưng lỡ tới nơi hết mất 1 nguyên liệu chính thì sao?', yourGoalEn: 'Suggest a quick, practical backup plan.', yourGoalVi: 'Đề xuất nhanh 1 cách xử lý dự phòng thực tế.', frameEn: 'If they’re out of that, we can easily swap it for …' },
      { partnerAudioEn: 'Awesome. Let’s split the list—what do you want to grab first?', partnerVi: 'Tuyệt! Mình chia danh sách nhé — bạn muốn mua nhóm đồ nào trước?', yourGoalEn: 'Confirm the final plan and divide one simple task.', yourGoalVi: 'Chốt gọn kế hoạch và chia nhanh 1 phần việc.', frameEn: 'I’ll grab the … while you pick up …' },
    ],
    s4Prompts: [
      { tagEn: 'Food Waste', tagVi: 'Giảm lãng phí thực phẩm', questionEn: 'What simple habits help households waste less fresh food each week?', questionVi: 'Những thói quen đơn giản nào giúp gia đình giảm lãng phí thực phẩm tươi mỗi tuần?', anglesEn: ['Writing a short meal plan before shopping', 'Buying smaller amounts more often', 'A real trick you use'] },
      { tagEn: 'Local vs. Online', tagVi: 'Đi chợ trực tiếp & đặt online', questionEn: 'Will online grocery delivery eventually replace traditional neighborhood markets?', questionVi: 'Theo bạn đặt thực phẩm online có dần thay thế chợ truyền thống gần nhà không?', anglesEn: ['Convenience for busy workers', 'Quality checking and community feel', 'Likely balance in the future'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A friend says buying organic groceries is always a waste of money. How do you respond calmly?', questionVi: 'Một người bạn nói mua thực phẩm hữu cơ lúc nào cũng phí tiền. Bạn phản hồi nhẹ nhàng ra sao?', anglesEn: ['Acknowledge the higher price tag', 'Explain where freshness/quality actually matters', 'Suggest a balanced approach'] },
    ],
  },

  tech_store: {
    s1Questions: [
      { en: 'Before buying a new laptop or phone, which features do you check first?', vi: 'Trước khi mua laptop hoặc điện thoại mới, bạn thường kiểm tra những yếu tố nào đầu tiên?', frameEn: 'Before buying new tech, I always check … and …' },
      { en: 'Do you prefer trying electronics in a store first or ordering straight online?', vi: 'Bạn thích ra cửa hàng trải nghiệm máy trực tiếp trước hay đặt thẳng online?', frameEn: 'For big electronics, I prefer … because …' },
      { en: 'How long do you usually keep a laptop or phone before upgrading?', vi: 'Bạn thường dùng một chiếc laptop hoặc điện thoại bao lâu rồi mới nâng cấp?', frameEn: 'I try to keep mine for about … unless …' },
    ],
    s2SingleEn: 'Look at the electronics store scene and talk about how you compare specs, price, and warranty before making a big purchase.',
    s2SingleVi: 'Quan sát khung cảnh cửa hàng điện tử và chia sẻ cách bạn so sánh cấu hình, giá cả và bảo hành trước khi quyết định mua.',
    s2CompareEn: 'Compare testing a new laptop in a retail store versus using your daily setup at an office desk. What matters most once the excitement wears off?',
    s2CompareVi: 'So sánh lúc trải nghiệm laptop mới ở cửa hàng với khi sử dụng hằng ngày trên bàn làm việc. Điều gì thật sự quan trọng nhất sau thời gian đầu?',
    s2GuideEn: ['Contrast first impressions in store vs. daily work comfort', 'Mention battery life, keyboard feel, and reliability', 'Share one buying lesson you learned from experience'],
    s2GuideVi: ['So sánh ấn tượng ban đầu ở cửa hàng và trải nghiệm dùng thực tế', 'Nhắc tới pin, bàn phím và độ bền lâu dài', 'Chia sẻ 1 kinh nghiệm chọn mua thiết bị của bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Your team needs new laptops and headphones on a fixed budget. Weigh the 3 buying options at the tech store with Minh and decide.',
    s3ScenarioVi: 'Nhóm cần mua laptop và tai nghe mới trong ngân sách cố định. Cùng Minh cân nhắc 3 phương án tại cửa hàng điện tử rồi chốt nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Reliable mid-range laptop', titleVi: 'Dòng tầm trung bền, bảo hành tốt', proEn: 'Fits budget cleanly, solid warranty', conEn: 'Heavier to carry every day', sceneSrc: '/assets/lessons/tech_store.jpg' },
      { id: 'b', titleEn: 'Ultralight premium model', titleVi: 'Dòng mỏng nhẹ cao cấp', proEn: 'Long battery life & fast performance', conEn: 'Uses up almost the whole budget', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: 'Certified refurbished unit', titleVi: 'Máy tân trang chính hãng có bảo hành', proEn: 'Saves 25–35% for strong specs', conEn: 'Shorter warranty window', sceneSrc: '/assets/lessons/fix.jpg?v=2' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We have a clear budget for new laptops this quarter. Which of these three store options makes the most sense?', partnerVi: 'Quý này ngân sách mua laptop mới khá rõ ràng. Trong 3 lựa chọn này bạn thấy cái nào hợp lý nhất?', yourGoalEn: 'Pick one option and justify it with daily reliability and price.', yourGoalVi: 'Chọn 1 phương án và giải thích theo độ bền và giá cả.', frameEn: 'I’d lean toward … because for daily work …' },
      { partnerAudioEn: 'Makes sense—though if the battery fades after a year, we’ll lose time later. How should we verify before buying?', partnerVi: 'Hợp lý đấy, nhưng lỡ sau 1 năm pin chai nhanh thì mất công lắm. Mình nên kiểm tra gì trước khi mua?', yourGoalEn: 'Address Minh’s concern with one practical check.', yourGoalVi: 'Giải tỏa băn khoăn của Minh bằng 1 bước kiểm tra cụ thể.', frameEn: 'Good point—before we pay, let’s check the warranty and …' },
      { partnerAudioEn: 'Sounds solid. Ready to place the order today?', partnerVi: 'Ổn rồi đấy. Hôm nay mình chốt đặt luôn nhé?', yourGoalEn: 'Confirm the final model and next step clearly.', yourGoalVi: 'Chốt rõ mẫu máy và bước tiếp theo.', frameEn: 'Yes, let’s go with … and confirm …' },
    ],
    s4Prompts: [
      { tagEn: 'Upgrade Culture', tagVi: 'Tâm lý nâng cấp thiết bị', questionEn: 'Do people upgrade phones and laptops too often, or are new features genuinely worth the cost?', questionVi: 'Theo bạn mọi người có đang đổi điện thoại và laptop quá thường xuyên không, hay tính năng mới thật sự đáng tiền?', anglesEn: ['Marketing hype vs. real productivity gains', 'Environmental and budget impact', 'Your personal upgrade rule'] },
      { tagEn: 'Reviews vs. Hands-On', tagVi: 'Đánh giá mạng & trải nghiệm thật', questionEn: 'How much do you trust online tech reviews compared to trying a device in person?', questionVi: 'Bạn tin đánh giá công nghệ trên mạng bao nhiêu phần trăm so với việc tự cầm thử ngoài cửa hàng?', anglesEn: ['Sponsored content vs. independent tests', 'Things only hands-on testing reveals', 'How you decide'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says you should always buy the most expensive laptop so it lasts forever. How do you respond?', questionVi: 'Có người nói cứ mua chiếc laptop đắt nhất để dùng cho bền mãi. Bạn phản hồi ra sao?', anglesEn: ['Agree durability matters', 'Point out diminishing returns and fast tech shifts', 'Recommend the sweet spot'] },
    ],
  },

  directions: {
    s1Questions: [
      { en: 'How do you usually get to work, school, or around your city?', vi: 'Bạn thường di chuyển đi làm, đi học hay đi lại trong thành phố bằng phương tiện gì?', frameEn: 'I usually take … because it’s …' },
      { en: 'When you visit a new city, do you rely on map apps or ask locals for tips?', vi: 'Khi tới một thành phố mới, bạn thường xem bản đồ hay hỏi người địa phương?', frameEn: 'I start with a map app, and if I’m unsure I ask …' },
      { en: 'Tell me briefly about a trip where your route or schedule changed unexpectedly.', vi: 'Kể ngắn về một chuyến đi mà lịch trình hoặc đường đi của bạn bị đổi ngoài dự kiến.', frameEn: 'Once when I was traveling to …, we had to …' },
    ],
    s2SingleEn: 'Look at the city travel scene and describe what makes getting around a busy city smooth—or frustrating—during peak hours.',
    s2SingleVi: 'Quan sát khung cảnh đường phố và chia sẻ điều gì giúp việc di chuyển trong thành phố đông đúc thuận tiện—hoặc dễ gây mệt mỏi—vào giờ cao điểm.',
    s2CompareEn: 'Compare being out on the move in a busy city versus staying settled in a calm home space. What trade-offs do you notice when balancing travel, commuting, and rest?',
    s2CompareVi: 'So sánh giữa việc di chuyển ngoài đường phố nhộn nhịp và nghỉ ngơi trong không gian yên tĩnh tại nhà. Bạn thấy đâu là điểm đánh đổi rõ nhất khi cân bằng giữa đi lại và nghỉ ngơi?',
    s2GuideEn: ['Contrast the energy and pace of both environments', 'Weigh convenience, commute time, and personal energy', 'Share how you handle busy travel or commute days'],
    s2GuideVi: ['Đối chiếu nhịp sống và cảm giác ở hai bối cảnh', 'Cân nhắc thời gian di chuyển, sự tiện lợi và năng lượng cá nhân', 'Chia sẻ cách bạn sắp xếp những ngày phải đi lại nhiều'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh are heading out on a weekend trip, and your flight just got delayed by four hours. Weigh the 3 backup plans and decide what to do.',
    s3ScenarioVi: 'Bạn và Linh đang chuẩn bị cho chuyến đi cuối tuần thì chuyến bay bất ngờ báo trễ 4 tiếng. Cùng cân nhắc 3 phương án dự phòng và chốt hướng xử lý.',
    s3Options: [
      { id: 'a', titleEn: 'Wait & keep the flight', titleVi: 'Chờ bay đúng chuyến đã đặt', proEn: 'No extra ticket cost, still fastest', conEn: 'Could delay further into late night', sceneSrc: '/assets/lessons/airport.jpg' },
      { id: 'b', titleEn: 'Switch to evening train', titleVi: 'Đổi sang đi tàu/xe ngay tối nay', proEn: 'Predictable departure, scenic ride', conEn: 'Longer travel time, refund hassle', sceneSrc: '/assets/lessons/directions.jpg' },
      { id: 'c', titleEn: 'Rest nearby & go early', titleVi: 'Nghỉ đêm nay, sáng mai đi chuyến sớm', proEn: 'Arrive fresh instead of exhausted', conEn: 'Loses half a day at destination', sceneSrc: '/assets/lessons/home.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Four hours is a long wait—and who knows if it slips again. Out of these three options, which one would you pick?', partnerVi: 'Trễ 4 tiếng hơi lâu đấy, sợ còn trễ thêm nữa. Trong 3 phương án này bạn nghiêng về cách nào?', yourGoalEn: 'Pick one plan and explain your main priority (time, cost, or rest).', yourGoalVi: 'Chọn 1 phương án và nêu rõ bạn ưu tiên thời gian, chi phí hay sức khỏe.', frameEn: 'Honestly, I’d rather … because …' },
      { partnerAudioEn: 'I hear you, though our hotel already confirmed late check-in if we want it. Would you still switch, or grab dinner here and wait?', partnerVi: 'Mình hiểu, nhưng khách sạn vừa báo họ vẫn giữ phòng nhận muộn cho mình. Bạn vẫn muốn đổi hay ăn tối ở đây rồi chờ?', yourGoalEn: 'Weigh the new detail and negotiate the best compromise.', yourGoalVi: 'Cân nhắc thêm thông tin mới từ Linh và chốt phương án tối ưu.', frameEn: 'Oh, if the hotel is flexible, then maybe …' },
      { partnerAudioEn: 'Sounds like a plan. What’s the very first thing we should message or book right now?', partnerVi: 'Chốt vậy cho nhẹ đầu! Việc đầu tiên mình cần nhắn hoặc đặt ngay lúc này là gì?', yourGoalEn: 'Confirm the agreed backup plan and immediate next step.', yourGoalVi: 'Xác nhận phương án cuối cùng và bước đầu tiên cần làm ngay.', frameEn: 'Let’s stick with … First, I’ll call … while you …' },
    ],
    s4Prompts: [
      { tagEn: 'City Transit', tagVi: 'Giao thông đô thị', questionEn: 'What single improvement would make daily commuting noticeably better where you live?', questionVi: 'Theo bạn một cải thiện thực tế nào sẽ giúp việc đi lại hằng ngày ở nơi bạn sống dễ chịu hơn rõ rệt?', anglesEn: ['Public transit reliability vs. personal vehicles', 'Commute time impact on daily mood', 'A practical example from another city'] },
      { tagEn: 'Travel Planning', tagVi: 'Lên kế hoạch du lịch', questionEn: 'Is it better to plan every hour of a trip in advance or leave room for spontaneous stops?', questionVi: 'Đi du lịch thì lên lịch chi tiết từng khung giờ hay để lịch mở linh hoạt sẽ thú vị hơn?', anglesEn: ['Avoiding sold-out tickets vs. avoiding travel fatigue', 'Traveling solo vs. in a group', 'Your preferred middle ground'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A coworker says business trips are outdated now that video calls exist. How do you respond?', questionVi: 'Đồng nghiệp cho rằng đi công tác trực tiếp giờ không cần thiết nữa vì đã có họp video. Bạn phản hồi sao?', anglesEn: ['Agree that routine check-ins should stay online', 'Explain when in-person trust or site visits truly matter', 'Give a concise takeaway'] },
    ],
  },

  office: {
    s1Questions: [
      { en: 'What kind of tasks take up most of your focus during a normal workday or study week?', vi: 'Trong một tuần làm việc hoặc học tập bình thường, đầu việc nào chiếm nhiều thời gian của bạn nhất?', frameEn: 'Most of my week goes into … especially …' },
      { en: 'Do you work better in complete quiet or with a bit of background buzz?', vi: 'Bạn tập trung tốt hơn ở nơi thật yên tĩnh hay có chút không khí xung quanh?', frameEn: 'I focus much better when … because …' },
      { en: 'How do you keep track of deadlines when several things happen at once?', vi: 'Khi nhiều đầu việc dồn cùng lúc, bạn theo dõi hạn chót bằng cách nào?', frameEn: 'Whenever things pile up, I write down … and tackle … first.' },
    ],
    s2SingleEn: 'Look at the workspace photo and describe what helps you stay focused, organized, and calm when handling a tight deadline.',
    s2SingleVi: 'Quan sát góc làm việc trong ảnh và chia sẻ điều gì giúp bạn giữ sự tập trung, gọn gàng và bình tĩnh khi gặp việc gấp.',
    s2CompareEn: 'Compare focused solo work at a desk versus a live team discussion. Which environment leads to better outcomes for complex tasks, and when should you switch between them?',
    s2CompareVi: 'So sánh làm việc độc lập tại bàn với họp thảo luận trực tiếp cùng nhóm. Mỗi cách phù hợp với loại việc nào và khi nào nên chuyển đổi linh hoạt giữa hai cách?',
    s2GuideEn: ['Compare deep individual focus vs. fast team alignment', 'Mention one common bottleneck in each setting', 'Explain how you structure your own workday or project flow'],
    s2GuideVi: ['So sánh sự tập trung sâu khi làm một mình và tốc độ chốt ý khi họp nhóm', 'Nêu 1 bất cập hay gặp ở mỗi bối cảnh', 'Chia sẻ cách bạn sắp xếp công việc thực tế của mình'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Your team has a tight Friday deadline and too many open edits. Compare 3 realistic ways to organize the rest of the week with Minh and agree on one.',
    s3ScenarioVi: 'Nhóm có hạn bàn giao vào thứ Sáu nhưng còn quá nhiều đầu việc dở dang. Cùng Minh cân nhắc 3 cách sắp xếp dưới đây và chốt 1 hướng làm.',
    s3Options: [
      { id: 'a', titleEn: '2-hour morning focus block', titleVi: 'Chặn 2 tiếng sáng làm tập trung', proEn: 'Protects deep work from chat pings', conEn: 'Slower replies to quick questions', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'b', titleEn: 'Short daily 10-min sync', titleVi: 'Check-in nhanh 10 phút đầu ngày', proEn: 'Catches blockers immediately', conEn: 'Needs strict timekeeping', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'c', titleEn: 'Trim non-essential scope', titleVi: 'Cắt bớt hạng mục phụ sang tuần sau', proEn: 'Protects core quality on time', conEn: 'Requires quick client/manager sign-off', sceneSrc: '/assets/lessons/milestone.jpg?v=2' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Friday is coming up fast and the task list is still packed. Which of these three moves would you prioritize first?', partnerVi: 'Thứ Sáu sát rồi mà danh sách việc vẫn dày quá. Trong 3 hướng này bạn ưu tiên làm cách nào trước?', yourGoalEn: 'Pick one option and explain why it protects quality and timing.', yourGoalVi: 'Chọn 1 hướng làm và giải thích vì sao giúp giữ đúng tiến độ lẫn chất lượng.', frameEn: 'I’d start with … because right now our biggest risk is …' },
      { partnerAudioEn: 'Makes sense—though if we trim scope or mute chats, stakeholders might get nervous unless we update them early. How should we communicate that?', partnerVi: 'Hợp lý đấy, nhưng nếu cắt bớt việc hay tắt chat sợ quản lý/khách hàng lo lắng nếu không báo sớm. Mình trao đổi sao cho khéo?', yourGoalEn: 'Explain how to keep everyone informed without creating extra meetings.', yourGoalVi: 'Nêu cách cập nhật minh bạch mà không tốn thêm thời gian họp.', frameEn: 'Good call—we can send a crisp three-line update saying …' },
      { partnerAudioEn: 'That works for me. So let’s agree on the plan—who owns the first step this morning?', partnerVi: 'Ổn rồi đấy. Chốt lại phương án cuối cùng nhé—sáng nay ai sẽ lo bước đầu tiên?', yourGoalEn: 'Summarize the joint plan and next action cleanly.', yourGoalVi: 'Chốt gọn kế hoạch chung và bước hành động ngay sáng nay.', frameEn: 'So we’re going with … I’ll draft … while you …' },
    ],
    s4Prompts: [
      { tagEn: 'Clear Communication', tagVi: 'Diễn đạt rõ ràng trong công việc', questionEn: 'Why do workplace emails, reports, and updates often end up longer and more confusing than they need to be?', questionVi: 'Vì sao email, báo cáo hay tin nhắn công việc thường dễ bị dài dòng và khó nắm ý chính?', anglesEn: ['Writing before clarifying the core point', 'Fear of sounding too blunt vs. needing clarity', 'One habit that makes writing sharper'] },
      { tagEn: 'Hybrid & Remote Work', tagVi: 'Làm việc linh hoạt', questionEn: 'What works well in remote or hybrid work, and what quietly breaks down if teams aren’t careful?', questionVi: 'Làm việc từ xa hoặc kết hợp có điểm mạnh gì, và điều gì dễ âm thầm xuống cấp nếu nhóm không để ý?', anglesEn: ['Focus time and zero commute', 'Mentoring juniors and spotting unspoken friction', 'Practical rule for hybrid teams'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A teammate argues that spending extra time polishing a report or summary is pointless because nobody reads it closely. How do you respond?', questionVi: 'Một đồng nghiệp cho rằng dành thời gian trau chuốt bản tóm tắt hay báo cáo là phí công vì ít ai đọc kỹ. Bạn sẽ phản hồi sao?', anglesEn: ['Agree that nobody wants bloated 20-page docs', 'Explain how a crisp 1-page summary saves hours of back-and-forth', 'Offer a practical standard'] },
    ],
  },

  meeting: {
    s1Questions: [
      { en: 'In a group discussion or meeting, do you usually speak up early or listen first?', vi: 'Trong một buổi thảo luận nhóm hay cuộc họp, bạn thường phát biểu sớm hay nghe trước rồi mới góp ý?', frameEn: 'I usually listen for a minute first so I can …' },
      { en: 'What makes a meeting feel productive instead of a waste of time?', vi: 'Điều gì khiến một cuộc họp mang lại kết quả thật thay vì chỉ mất thời gian?', frameEn: 'A meeting feels worthwhile when there’s a clear …' },
      { en: 'How do you politely disagree when you see a flaw in someone’s plan?', vi: 'Khi thấy điểm chưa ổn trong kế hoạch của người khác, bạn thường góp ý thế nào cho khéo?', frameEn: 'I usually start by agreeing with …, then ask …' },
    ],
    s2SingleEn: 'Look at the team meeting photo and describe what makes people feel heard and aligned during a real group conversation.',
    s2SingleVi: 'Quan sát buổi thảo luận trong ảnh và chia sẻ điều gì giúp mọi người cảm thấy được lắng nghe và dễ đồng thuận hơn.',
    s2CompareEn: 'Compare hammering out a decision in a live team discussion versus working through the details quietly at your own desk first. Which approach prevents costly mistakes better?',
    s2CompareVi: 'So sánh việc họp nhóm trực tiếp để chốt quyết định với việc mỗi người chuẩn bị kỹ tài liệu tại bàn trước. Cách nào giúp tránh sai sót tốn kém tốt hơn?',
    s2GuideEn: ['Compare speed of alignment vs. depth of individual thinking', 'Point out what gets missed if you only do one of them', 'Recommend a practical sequence for real teams'],
    s2GuideVi: ['So sánh tốc độ thống nhất ý kiến và chiều sâu khi tự suy nghĩ độc lập', 'Chỉ ra rủi ro nếu chỉ làm một trong hai cách', 'Đề xuất trình tự kết hợp hiệu quả trong thực tế'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Two parts of your team disagree on how to roll out a new process next month. Weigh 3 ways to move forward with Minh and pick the smartest path.',
    s3ScenarioVi: 'Hai bộ phận trong nhóm đang có ý kiến khác nhau về cách triển khai quy trình mới vào tháng tới. Cùng Minh cân nhắc 3 hướng xử lý để chốt phương án chung.',
    s3Options: [
      { id: 'a', titleEn: '15-min focused alignment call', titleVi: 'Họp nhanh 15 phút chốt điểm nghẽn', proEn: 'Clears misunderstanding face-to-face', conEn: 'Can drift if there’s no clear agenda', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'b', titleEn: '1-page pros/cons memo first', titleVi: 'Gửi bảng so sánh 1 trang trước', proEn: 'Gives quiet thinkers time to weigh in', conEn: 'Tone can feel cold in writing', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: 'Run a 1-week pilot test', titleVi: 'Chạy thử 1 tuần trên phạm vi nhỏ', proEn: 'Real data settles opinions quickly', conEn: 'Takes a bit of setup up front', sceneSrc: '/assets/lessons/fix.jpg?v=2' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Both teams have fair concerns, and we need a call by tomorrow. Which of these three options gives us the cleanest path forward?', partnerVi: 'Hai bên đều có lý lẽ riêng mà ngày mai phải chốt rồi. Trong 3 hướng này bạn thấy cách nào gỡ nút thắt gọn nhất?', yourGoalEn: 'Choose one approach and explain how it surfaces real trade-offs.', yourGoalVi: 'Chọn 1 hướng đi và giải thích vì sao giúp nhìn rõ vấn đề hơn.', frameEn: 'I’d lean toward … because it lets us …' },
      { partnerAudioEn: 'Fair point, though I’m worried a few quiet assumptions might still stay unspoken if we move too fast. How would we catch those?', partnerVi: 'Hợp lý đấy, nhưng mình sợ nếu chốt gấp quá thì vài giả định ngầm vẫn bị bỏ sót. Mình kiểm tra thế nào cho chắc?', yourGoalEn: 'Respond constructively and suggest one concrete safeguard.', yourGoalVi: 'Phản hồi khéo và đề xuất 1 bước rà soát thực tế.', frameEn: 'That’s a great point. Before finalizing, we could ask everyone …' },
      { partnerAudioEn: 'That feels solid. Let’s align on the final call and our first step right after this.', partnerVi: 'Nghe thuyết phục rồi. Vậy chốt lại quyết định cuối cùng và bước đầu tiên mình triển khai nhé.', yourGoalEn: 'Wrap up the joint decision cleanly.', yourGoalVi: 'Tóm gọn quyết định chung và bước đầu tiên.', frameEn: 'So we agree on … First, let’s … and review the results …' },
    ],
    s4Prompts: [
      { tagEn: 'Unspoken Assumptions', tagVi: 'Những điểm dễ bị bỏ sót', questionEn: 'Why do smart groups still miss obvious risks when everyone seems to agree quickly?', questionVi: 'Vì sao ngay cả nhóm rất giỏi đôi khi vẫn bỏ sót rủi ro rõ ràng khi mọi người đồng thuận quá nhanh?', anglesEn: ['Social pressure to stay polite', 'Rushing toward a deadline without testing assumptions', 'One question leaders can ask to surface blind spots'] },
      { tagEn: 'Constructive Pushback', tagVi: 'Phản biện mang tính xây dựng', questionEn: 'How can you challenge a colleague’s or manager’s idea honestly without making them feel attacked?', questionVi: 'Làm thế nào để phản biện thẳng thắn ý tưởng của đồng nghiệp hoặc cấp trên mà không khiến họ thấy bị công kích?', anglesEn: ['Separating the idea from the person', 'Asking curious questions instead of blunt statements', 'A real example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A colleague says debating trade-offs just slows teams down and a leader should simply decide. How do you answer in 35 seconds?', questionVi: 'Đồng nghiệp cho rằng bàn bạc đánh đổi chỉ làm chậm tiến độ, cứ để một người quyết luôn cho nhanh. Bạn phản hồi sao?', anglesEn: ['Agree that endless debate stalls execution', 'Show how 10 minutes of honest input saves weeks of rework', 'Land on a clear rule: debate briefly, then commit'] },
    ],
  },

  phone: {
    s1Questions: [
      { en: 'Do you prefer calling someone directly or sending a quick text message?', vi: 'Khi cần trao đổi nhanh, bạn thích gọi điện trực tiếp hay nhắn tin hơn?', frameEn: 'Usually I text first, unless … then I call.' },
      { en: 'What do you say when a phone signal drops or you miss a word on a call?', vi: 'Khi sóng yếu hoặc nghe không rõ trong cuộc gọi, bạn thường nói gì để hỏi lại tự nhiên?', frameEn: 'I usually say, “Sorry, you broke up for a second—could you repeat that?”' },
      { en: 'How do you keep a short work or customer call polite and to the point?', vi: 'Làm sao để một cuộc gọi công việc vừa lịch sự vừa đi thẳng vào trọng tâm?', frameEn: 'I like to start with … and finish by confirming …' },
    ],
    s2SingleEn: 'Look at the phone-call scene and talk about when a quick call beats back-and-forth messaging—and when texting is better.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ: khi nào một cuộc gọi ngắn hiệu quả hơn nhắn tin qua lại, và khi nào nhắn tin lại tiện hơn?',
    s2CompareEn: 'Compare resolving an important issue over a phone/video call versus sitting together in a meeting room. What cues do you gain or lose in each?',
    s2CompareVi: 'So sánh việc xử lý một vấn đề quan trọng qua cuộc gọi với ngồi trao đổi trực tiếp trong phòng họp. Mỗi cách có điểm mạnh và hạn chế gì?',
    s2GuideEn: ['Compare speed and convenience vs. clarity and body language', 'Mention how misunderstandings happen over audio-only calls', 'Explain your own rule for choosing call vs. in-person'],
    s2GuideVi: ['So sánh sự nhanh gọn và khả năng đọc thái độ, biểu cảm', 'Nêu lý do cuộc gọi dễ gây hiểu nhầm nếu không tóm tắt lại', 'Chia sẻ nguyên tắc chọn gọi điện hay gặp trực tiếp của bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'A key client sent a confused message about a delivery date. Decide with Minh the best way to clear it up right now.',
    s3ScenarioVi: 'Một khách hàng quan trọng vừa nhắn tin tỏ ý băn khoăn về lịch bàn giao. Cùng Minh chọn cách liên hệ và giải thích rõ ràng nhất ngay bây giờ.',
    s3Options: [
      { id: 'a', titleEn: '5-min phone call + recap email', titleVi: 'Gọi nhanh 5 phút + gửi email chốt lại', proEn: 'Warm, immediate, leaves a paper trail', conEn: 'Needs to catch them at a good time', sceneSrc: '/assets/lessons/phone.jpg' },
      { id: 'b', titleEn: 'Screen-share video walkthrough', titleVi: 'Gọi video ngắn chia sẻ màn hình', proEn: 'Shows exact timeline visually', conEn: 'Takes scheduling', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'c', titleEn: 'Short structured email reply', titleVi: 'Trả lời email gọn theo gạch đầu dòng', proEn: 'Client can read anytime', conEn: 'Can feel impersonal if they’re upset', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'The client sounds a bit frustrated about the timeline. Which of these three ways should we use to respond?', partnerVi: 'Khách có vẻ hơi lo lắng về lịch bàn giao rồi. Trong 3 cách này mình nên liên hệ kiểu nào?', yourGoalEn: 'Pick one method and explain why it builds calm and clarity.', yourGoalVi: 'Chọn 1 cách liên hệ và giải thích vì sao giúp khách yên tâm nhanh nhất.', frameEn: 'I think … works best here because …' },
      { partnerAudioEn: 'Good call. What if they don’t pick up right away—should we leave a voice note or send a short written update immediately?', partnerVi: 'Hợp lý đấy. Nếu gọi mà khách chưa nghe máy ngay thì mình để lại lời nhắn hay gửi luôn bản tóm tắt ngắn?', yourGoalEn: 'Propose a smooth fallback step.', yourGoalVi: 'Đề xuất bước xử lý dự phòng thật gọn.', frameEn: 'If they don’t answer, let’s immediately send …' },
      { partnerAudioEn: 'Perfect. What are the two key facts we must confirm so there’s zero confusion left?', partnerVi: 'Ok luôn. Hai thông tin quan trọng nhất mình cần chốt rõ để không còn hiểu nhầm nữa là gì?', yourGoalEn: 'Confirm the final communication plan clearly.', yourGoalVi: 'Chốt rõ kế hoạch liên hệ và nội dung xác nhận.', frameEn: 'We’ll confirm the exact date and … right away.' },
    ],
    s4Prompts: [
      { tagEn: 'Phone Anxiety', tagVi: 'Tâm lý ngại gọi điện', questionEn: 'Why do many younger professionals prefer texting even when a two-minute phone call would solve the issue faster?', questionVi: 'Vì sao nhiều người trẻ vẫn thích nhắn tin ngay cả khi một cuộc gọi 2 phút có thể giải quyết xong ngay?', anglesEn: ['Wanting time to phrase answers carefully', 'Having a written record', 'When calling is still the smartest move'] },
      { tagEn: 'Voice & Tone', tagVi: 'Giọng nói & sắc thái', questionEn: 'On a phone call with no facial expressions, what small speaking habits make you sound confident and trustworthy?', questionVi: 'Khi gọi điện không thấy mặt nhau, những thói quen nói nhỏ nào giúp giọng bạn nghe tự tin và đáng tin cậy?', anglesEn: ['Pacing and brief pauses', 'Summarizing agreed points before hanging up', 'Calm tone under pressure'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone claims voice notes are always better than written messages. How would you push back politely?', questionVi: 'Có người cho rằng gửi tin nhắn thoại lúc nào cũng tiện hơn gõ chữ. Bạn phản hồi khéo thế nào?', anglesEn: ['Acknowledge it’s fast for the sender', 'Point out it’s harder for the receiver to skim or search later', 'Suggest when each format fits'] },
    ],
  },

  fix: {
    s1Questions: [
      { en: 'When a device, Wi-Fi, or plan breaks down at the worst moment, what do you do first?', vi: 'Khi thiết bị, mạng hay kế hoạch gặp trục trặc đúng lúc gấp, việc đầu tiên bạn làm là gì?', frameEn: 'First I try to stay calm and check …' },
      { en: 'Tell me about a small everyday problem you managed to fix recently.', vi: 'Kể ngắn về một sự cố nhỏ gần đây bạn đã tự xoay xở xử lý được.', frameEn: 'Recently … stopped working, so I …' },
      { en: 'When do you try fixing something yourself, and when do you call for help?', vi: 'Khi nào bạn tự xử lý, và khi nào bạn nhờ hỗ trợ luôn cho nhanh?', frameEn: 'If it’s simple I try …, but if … I call for help.' },
    ],
    s2SingleEn: 'Look at the troubleshooting scene and talk about how to explain a technical or practical problem clearly so someone can help you fast.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ cách mô tả một sự cố kỹ thuật hoặc trục trặc thật rõ ràng để người khác có thể hỗ trợ bạn nhanh nhất.',
    s2CompareEn: 'Compare fixing an urgent breakdown on the spot versus stepping back to build long-term skills and systems so it doesn’t happen again. How do you balance both?',
    s2CompareVi: 'So sánh giữa việc xử lý nhanh sự cố ngay tại chỗ và đầu tư học hỏi, chỉnh quy trình để lỗi không lặp lại. Theo bạn nên cân bằng hai việc này ra sao?',
    s2GuideEn: ['Contrast immediate damage control vs. root-cause prevention', 'Explain the risk of only doing quick patches', 'Share a practical example from work or daily life'],
    s2GuideVi: ['Đối chiếu giữa chữa cháy trước mắt và xử lý tận gốc', 'Nêu rủi ro nếu chỉ vá lỗi tạm thời hết lần này tới lần khác', 'Chia sẻ 1 ví dụ thực tế từ công việc hoặc đời sống'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'An hour before an important demo, a key file won’t load and the audio setup is glitching. Decide with Minh on the smartest recovery plan.',
    s3ScenarioVi: 'Chỉ còn 1 tiếng nữa là tới buổi trình bày quan trọng nhưng file chính bị lỗi và âm thanh chập chờn. Cùng Minh chọn phương án ứng phó an toàn nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Switch to clean backup slides', titleVi: 'Chuyển sang bản dự phòng đơn giản', proEn: 'Guaranteed to run smoothly on time', conEn: 'Skips live interactive demo', sceneSrc: '/assets/lessons/live.jpg' },
      { id: 'b', titleEn: 'Call IT for a 20-min fix', titleVi: 'Nhờ kỹ thuật xử lý gấp trong 20 phút', proEn: 'Keeps full demo if fixed fast', conEn: 'Risky if the bug runs deeper', sceneSrc: '/assets/lessons/fix.jpg?v=2' },
      { id: 'c', titleEn: 'Push start time by 15 mins', titleVi: 'Xin lùi giờ bắt đầu 15 phút', proEn: 'Buys breathing room to test audio', conEn: 'Inconvenient for busy guests', sceneSrc: '/assets/lessons/phone.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We’ve got sixty minutes and the main file is still acting up. Which recovery option do you trust most?', partnerVi: 'Còn đúng một tiếng nữa mà file vẫn lỗi. Trong 3 phương án ứng phó này bạn tin tưởng cách nào nhất?', yourGoalEn: 'Pick the safest move and explain your reasoning calmly.', yourGoalVi: 'Chọn phương án an toàn nhất và giải thích bình tĩnh, rõ ràng.', frameEn: 'Under time pressure, I’d go with … because …' },
      { partnerAudioEn: 'Smart—though the client really wanted to see the live walkthrough. Could we give IT fifteen minutes while we prep the backup in parallel?', partnerVi: 'Hợp lý đấy, nhưng khách rất mong xem phần chạy thử trực tiếp. Hay mình cho kỹ thuật 15 phút xử lý song song với việc chuẩn bị bản dự phòng?', yourGoalEn: 'Evaluate the parallel plan and set a firm cutoff time.', yourGoalVi: 'Đánh giá phương án song song và chốt mốc giờ dừng rõ ràng.', frameEn: 'Yes, let’s set a hard cutoff at …—if it’s not stable by then, we switch.' },
      { partnerAudioEn: 'Agreed. Who’s updating the host and who’s testing the mic?', partnerVi: 'Chốt nhé! Ai báo trước cho người điều phối và ai kiểm tra lại mic đây?', yourGoalEn: 'Confirm roles and wrap up decisively.', yourGoalVi: 'Phân việc gọn và chốt dứt khoát.', frameEn: 'I’ll test … while you … so we’re ready five minutes early.' },
    ],
    s4Prompts: [
      { tagEn: 'Staying Calm Under Pressure', tagVi: 'Bình tĩnh khi có sự cố', questionEn: 'What separates someone who handles unexpected setbacks well from someone who panics?', questionVi: 'Điều gì tạo nên khác biệt giữa người xử lý sự cố rất vững vàng và người dễ hoảng khi có trục trặc?', anglesEn: ['Separating what you can control right now', 'Clear communication over blaming', 'Having a simple fallback ready'] },
      { tagEn: 'Learning from Mistakes', tagVi: 'Rút kinh nghiệm từ lỗi sai', questionEn: 'Why do teams sometimes hide small mistakes until they turn into major crises?', questionVi: 'Vì sao ở nhiều nơi, lỗi nhỏ hay bị giấu đi cho tới khi trở thành sự cố lớn?', anglesEn: ['Blame culture vs. psychological safety', 'Early transparency saves cost', 'How leaders set the tone'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says preparing backup plans wastes time because things rarely go wrong. How do you respond?', questionVi: 'Có người nói chuẩn bị phương án dự phòng là tốn công vì hiếm khi xảy ra lỗi. Bạn sẽ phản hồi sao?', anglesEn: ['Acknowledge you shouldn’t over-prepare for every tiny thing', 'Focus backups on high-stakes moments only', 'Share a brief example where a 5-minute backup saved the day'] },
    ],
  },

  home: {
    s1Questions: [
      { en: 'What is your favorite corner of your home or room, and why?', vi: 'Góc nào trong nhà hoặc phòng mà bạn thích nhất? Vì sao?', frameEn: 'My favorite spot is … because it’s …' },
      { en: 'What matters more to you in a place to live: quiet surroundings or being close to everything?', vi: 'Khi chọn chỗ ở, bạn ưu tiên sự yên tĩnh hay gần trung tâm tiện đi lại hơn?', frameEn: 'For me, … matters more because …' },
      { en: 'If you could change one small thing about your current living space, what would it be?', vi: 'Nếu được sửa hoặc thêm một chi tiết nhỏ cho không gian sống hiện tại, bạn sẽ chọn gì?', frameEn: 'I’d love to add / change … so that …' },
    ],
    s2SingleEn: 'Look at the home scene and describe what makes a living space feel genuinely comfortable and practical for daily life.',
    s2SingleVi: 'Quan sát không gian sống trong ảnh và chia sẻ điều gì khiến một ngôi nhà hay căn phòng thật sự dễ chịu và tiện nghi hằng ngày.',
    s2CompareEn: 'Compare a peaceful home environment versus the energy of city streets and transit right outside. How does location shape your daily routine and mood?',
    s2CompareVi: 'So sánh không gian yên bình tại nhà với nhịp sống năng động ngoài đường phố. Vị trí nơi ở ảnh hưởng thế nào tới nhịp sinh hoạt và tâm trạng của bạn?',
    s2GuideEn: ['Compare calm personal space vs. easy access to city life', 'Weigh commute time, noise, and rent/budget', 'Share what kind of neighborhood suits you best right now'],
    s2GuideVi: ['So sánh sự yên tĩnh riêng tư với tiện ích gần trung tâm', 'Cân nhắc thời gian đi lại, độ ồn và chi phí', 'Chia sẻ kiểu khu vực sống hợp với bạn nhất lúc này'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh are helping a friend pick a new apartment for the next year. Compare the 3 options and recommend the best fit.',
    s3ScenarioVi: 'Bạn và Linh đang góp ý giúp một người bạn chọn căn hộ thuê cho năm tới. Cùng cân nhắc 3 lựa chọn dưới đây nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Compact central studio', titleVi: 'Phòng nhỏ ngay trung tâm', proEn: '10-min commute, cafés everywhere', conEn: 'Small space, street noise', sceneSrc: '/assets/lessons/directions.jpg' },
      { id: 'b', titleEn: 'Bright quiet apartment farther out', titleVi: 'Căn hộ thoáng yên tĩnh xa hơn chút', proEn: 'More space, great natural light', conEn: '35-min commute each way', sceneSrc: '/assets/lessons/home.jpg' },
      { id: 'c', titleEn: 'Shared 2-bedroom with a friend', titleVi: 'Ở ghép căn 2 phòng ngủ với bạn thân', proEn: 'Splits rent & bills nicely', conEn: 'Less privacy on busy weeks', sceneSrc: '/assets/lessons/family.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Our friend works hybrid—three days in the office, two at home. Which apartment option would you recommend first?', partnerVi: 'Bạn mình làm việc kết hợp: 3 ngày lên văn phòng, 2 ngày ở nhà. Bạn sẽ khuyên chọn căn nào nhất?', yourGoalEn: 'Recommend one place based on work-from-home needs.', yourGoalVi: 'Gợi ý 1 căn hộ phù hợp nhất với lịch làm việc kết hợp.', frameEn: 'Since they work from home twice a week, I’d suggest …' },
      { partnerAudioEn: 'Good point, though spending an hour in traffic three days a week can get exhausting too. What’s the main trade-off you’d warn them about?', partnerVi: 'Cũng đúng, nhưng đi làm mất hơn tiếng cả đi lẫn về 3 ngày/tuần cũng hơi mệt. Bạn sẽ lưu ý họ điểm đánh đổi nào?', yourGoalEn: 'Weigh commute fatigue vs. home comfort honestly.', yourGoalVi: 'Phân tích thẳng điểm đánh đổi giữa quãng đường đi lại và độ thoải mái ở nhà.', frameEn: 'True—the trade-off is … so they should check …' },
      { partnerAudioEn: 'Makes total sense. Let’s send them one clear recommendation before they sign tomorrow.', partnerVi: 'Hợp lý rồi. Vậy mình chốt 1 lời khuyên rõ ràng để nhắn cho bạn trước khi ký hợp đồng ngày mai nhé.', yourGoalEn: 'Give a crisp final recommendation with one viewing tip.', yourGoalVi: 'Chốt lời khuyên cuối cùng kèm 1 lưu ý nhỏ khi đi xem phòng.', frameEn: 'Let’s recommend … and remind them to check …' },
    ],
    s4Prompts: [
      { tagEn: 'Living Space & Focus', tagVi: 'Không gian sống & tinh thần', questionEn: 'How much does the space you live in affect your mood, sleep, and daily productivity?', questionVi: 'Không gian sống ảnh hưởng nhiều tới mức nào đến tâm trạng, giấc ngủ và hiệu suất mỗi ngày của bạn?', anglesEn: ['Light, clutter, and quiet', 'Separating rest area from work desk', 'Small low-cost changes that help'] },
      { tagEn: 'Rent vs. Own', tagVi: 'Thuê nhà & mua nhà', questionEn: 'In big cities today, is renting for flexibility smarter than stretching your budget to buy early?', questionVi: 'Ở các thành phố lớn hiện nay, thuê nhà để giữ sự linh hoạt có hợp lý hơn việc cố mua nhà sớm không?', anglesEn: ['Mobility and lower financial stress', 'Long-term stability and rising prices', 'What depends on life stage'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says minimalism is overrated and a home should be filled with memories and things you love. How do you respond?', questionVi: 'Có người nói lối sống tối giản bị thổi phồng, nhà ở cứ có nhiều đồ kỷ niệm mới ấm cúng. Bạn đáp lại sao?', anglesEn: ['Agree that sterile empty rooms feel cold', 'Distinguish meaningful keepsakes from daily clutter', 'Find the cozy balance'] },
    ],
  },

  family: {
    s1Questions: [
      { en: 'How do you usually spend time with family or close friends on weekends?', vi: 'Cuối tuần bạn thường dành thời gian bên gia đình hoặc bạn thân bằng hoạt động gì?', frameEn: 'On weekends we usually … together.' },
      { en: 'Who is someone in your life you always call when you have good news?', vi: 'Khi có tin vui, người đầu tiên bạn thường muốn gọi điện chia sẻ là ai?', frameEn: 'Whenever I have good news, I call … because …' },
      { en: 'What is one small tradition or meal your family enjoys together?', vi: 'Gia đình bạn có thói quen nhỏ hay bữa ăn chung nào rất đáng nhớ không?', frameEn: 'In my family, we always …' },
    ],
    s2SingleEn: 'Look at the family and friends photo and talk about what keeps close relationships strong even when everyone gets busy.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ điều gì giúp tình cảm gia đình và bạn bè luôn gắn kết ngay cả khi ai cũng bận rộn.',
    s2CompareEn: 'Compare spending meaningful time with family and friends versus dedicating extra hours to work at your desk. How do you protect personal relationships during busy seasons?',
    s2CompareVi: 'So sánh việc dành thời gian trọn vẹn cho gia đình, bạn bè với việc dồn thêm giờ cho công việc. Bạn giữ cân bằng các mối quan hệ thân thiết ra sao vào những giai đoạn bận rộn?',
    s2GuideEn: ['Contrast connection and support vs. career focus', 'Describe what happens when one side crowds out the other', 'Share one practical habit that keeps you connected'],
    s2GuideVi: ['Đối chiếu giữa sự gắn kết tình cảm và nhịp độ công việc', 'Nêu hệ quả khi một bên lấn át hoàn toàn bên kia', 'Chia sẻ 1 thói quen nhỏ giúp bạn luôn giữ kết nối với người thân'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'It’s a close friend’s birthday this Sunday and everyone has different schedules. Compare 3 simple ways to celebrate with Linh and choose one.',
    s3ScenarioVi: 'Chủ nhật này là sinh nhật một người bạn thân nhưng lịch mọi người khá lệch nhau. Cùng Linh cân nhắc 3 cách tổ chức gọn ấm áp nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Cozy dinner at home', titleVi: 'Bữa tối ấm cúng tại nhà', proEn: 'Personal, relaxed, easy to chat', conEn: 'Needs cooking & tidying up', sceneSrc: '/assets/lessons/family.jpg' },
      { id: 'b', titleEn: 'Sunday morning brunch', titleVi: 'Ăn sáng muộn & cà phê Chủ nhật', proEn: 'Fits busy evening schedules', conEn: 'Early for night owls', sceneSrc: '/assets/lessons/food.jpg?v=2' },
      { id: 'c', titleEn: 'Afternoon park picnic', titleVi: 'Picnic nhẹ buổi chiều ngoài trời', proEn: 'Casual, people can drop in anytime', conEn: 'Depends on the weather', sceneSrc: '/assets/lessons/hobbies.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Sunday is coming up and half the group is busy in the evening. Which celebration idea fits everyone best?', partnerVi: 'Chủ nhật tới rồi mà nửa nhóm lại bận buổi tối. Trong 3 gợi ý này bạn thấy cách nào hợp với mọi người nhất?', yourGoalEn: 'Suggest one option and explain why it fits the group.', yourGoalVi: 'Chọn 1 phương án và nêu lý do phù hợp với cả nhóm.', frameEn: 'I’d pick … because everyone can …' },
      { partnerAudioEn: 'Nice idea—what if it rains or someone runs late? Should we have a simple backup ready?', partnerVi: 'Ý hay đấy—nhỡ trời mưa hoặc có bạn tới trễ thì mình có phương án dự phòng gọn nào không?', yourGoalEn: 'Offer a relaxed, practical backup plan.', yourGoalVi: 'Đề xuất phương án dự phòng thật nhẹ nhàng.', frameEn: 'If that happens, we can easily move to …' },
      { partnerAudioEn: 'Sounds warm and stress-free. I’ll message the group—anything else we should bring?', partnerVi: 'Nghe ấm cúng mà không bị áp lực. Mình nhắn vào nhóm nhé—mình cần chuẩn bị thêm gì không?', yourGoalEn: 'Wrap up the final plan warmly.', yourGoalVi: 'Chốt gọn kế hoạch và 1 món đồ cần chuẩn bị.', frameEn: 'Let’s lock in … and I’ll pick up a cake on the way.' },
    ],
    s4Prompts: [
      { tagEn: 'Staying Close as Adults', tagVi: 'Giữ kết nối khi trưởng thành', questionEn: 'Why does keeping friendships alive take more intentional effort once people start working full-time?', questionVi: 'Vì sao khi đi làm rồi, việc giữ liên lạc với bạn bè thân lại cần chủ động nhiều hơn trước?', anglesEn: ['Different schedules and energy levels', 'Quality of catch-ups over frequency', 'One simple habit that works'] },
      { tagEn: 'Generational Gaps', tagVi: 'Khác biệt thế hệ', questionEn: 'What helps different generations in a family understand each other better when they disagree on life choices?', questionVi: 'Điều gì giúp các thế hệ trong gia đình hiểu nhau hơn khi khác quan điểm về công việc hay lối sống?', anglesEn: ['Listening for the care behind the advice', 'Sharing clear reasons calmly', 'Respecting boundaries'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says staying in touch through social media updates is just as good as calling or meeting. How do you respond?', questionVi: 'Có người cho rằng theo dõi nhau qua mạng xã hội cũng đủ thân rồi, không cần gọi điện hay gặp mặt nhiều. Bạn trả lời sao?', anglesEn: ['Agree social media helps keep light contact', 'Explain why real two-way conversation builds genuine trust', 'Suggest a simple 10-minute call habit'] },
    ],
  },

  skills: {
    s1Questions: [
      { en: 'What new skill have you been practicing lately—at work, school, or in daily life?', vi: 'Gần đây bạn đang rèn thêm kỹ năng mới nào trong công việc, học tập hay đời sống?', frameEn: 'Lately I’ve been working on … because …' },
      { en: 'How do you usually learn best: watching examples, reading, or jumping straight into practice?', vi: 'Bạn thường tiếp thu nhanh nhất theo cách nào: xem ví dụ, đọc tài liệu hay thực hành luôn?', frameEn: 'I learn fastest when I … instead of just …' },
      { en: 'What helps you stay motivated when learning something challenging?', vi: 'Điều gì giúp bạn giữ động lực khi học một thứ hơi khó hoặc dễ nản?', frameEn: 'What keeps me going is …' },
    ],
    s2SingleEn: 'Look at the study and skill-building scene and talk about one practical habit that helps you actually apply what you learn.',
    s2SingleVi: 'Quan sát khung cảnh học tập trong ảnh và chia sẻ một thói quen thực tế giúp bạn dùng được ngay kiến thức vừa học thay vì chỉ ghi chép.',
    s2CompareEn: 'Compare spending your free hours building new career or study skills versus unwinding with a creative hobby. How do you keep self-improvement sustainable without burning out?',
    s2CompareVi: 'So sánh hai cách dùng thời gian cá nhân trong ảnh: học nâng cao kỹ năng mới và thư giãn với sở thích cá nhân. Bạn cân bằng hai việc này thế nào để tiến bộ bền vững mà không bị kiệt sức?',
    s2GuideEn: ['Compare focused learning energy vs. mental recovery', 'Explain why rest often improves retention and performance', 'Share your realistic weekly rhythm'],
    s2GuideVi: ['So sánh năng lượng tập trung khi học và khoảng nghỉ để tái tạo sức', 'Giải thích vì sao nghỉ ngơi hợp lý lại giúp tiếp thu tốt hơn', 'Chia sẻ nhịp phân bổ thực tế trong tuần của bạn'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'You and Minh want to level up a core professional skill over the next three months while working full-time. Compare 3 realistic learning formats and pick one.',
    s3ScenarioVi: 'Bạn và Minh muốn nâng cấp một kỹ năng chuyên môn trong 3 tháng tới song song với lịch làm việc. Cùng cân nhắc 3 cách học thực tế dưới đây để chọn 1 hướng.',
    s3Options: [
      { id: 'a', titleEn: 'Small weekly peer practice', titleVi: 'Luyện cùng nhóm nhỏ mỗi tuần', proEn: 'Real feedback and accountability', conEn: 'Needs fixed weekly time', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'b', titleEn: 'Learn on a real work project', titleVi: 'Áp dụng thẳng vào dự án thực tế', proEn: 'Immediate practical results', conEn: 'Less structured fundamentals', sceneSrc: '/assets/lessons/skills.jpg?v=2' },
      { id: 'c', titleEn: 'Short weekend intensive', titleVi: 'Khóa chuyên sâu ngắn cuối tuần', proEn: 'Clear roadmap and mentor', conEn: 'Easy to forget without daily use', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We’ve got three months and busy weekdays. Which of these three learning setups feels most realistic to stick with?', partnerVi: 'Mình có 3 tháng mà ngày thường khá bận. Trong 3 cách học này bạn thấy kiểu nào thực tế và dễ theo đến cùng nhất?', yourGoalEn: 'Choose one format and explain why it turns knowledge into real skill.', yourGoalVi: 'Chọn 1 cách học và giải thích vì sao giúp biến kiến thức thành kỹ năng thật.', frameEn: 'I’d go with … because practicing regularly beats …' },
      { partnerAudioEn: 'Good point—though without feedback from someone experienced, it’s easy to repeat the same blind spots. How should we fix that?', partnerVi: 'Chuẩn đấy, nhưng nếu tự làm mà không có người góp ý thì dễ lặp lại lỗi cũ. Mình khắc phục chỗ đó thế nào?', yourGoalEn: 'Suggest a practical feedback loop.', yourGoalVi: 'Đề xuất một cách nhận góp ý ngắn gọn, thực tế.', frameEn: 'To catch blind spots, we could share one short review every …' },
      { partnerAudioEn: 'Deal. Let’s commit to one clear milestone for the first month—what should it be?', partnerVi: 'Chốt nhé! Vậy cột mốc cụ thể sau tháng đầu tiên mình đặt ra là gì?', yourGoalEn: 'Define one concrete, measurable 30-day goal.', yourGoalVi: 'Chốt 1 mục tiêu cụ thể, đo được sau 30 ngày.', frameEn: 'By the end of month one, let’s aim to …' },
    ],
    s4Prompts: [
      { tagEn: 'Theory vs. Practice', tagVi: 'Lý thuyết & thực hành', questionEn: 'Why do people often understand a concept in theory—or in a textbook—yet freeze when using it in real life?', questionVi: 'Vì sao nhiều người hiểu rất rõ lý thuyết trên sách vở nhưng khi vào tình huống thật lại bị khựng?', anglesEn: ['Passive recognition vs. active recall under time pressure', 'Fear of making small mistakes aloud', 'One practical way to bridge the gap'] },
      { tagEn: 'Evaluating Information', tagVi: 'Đánh giá thông tin & nguồn tin', questionEn: 'With AI tools and endless online articles, what habits help you separate trustworthy evidence from polished guesswork?', questionVi: 'Khi công cụ AI và bài viết mạng tràn ngập, thói quen nào giúp bạn phân biệt dữ liệu đáng tin với thông tin chỉ nghe có vẻ hợp lý?', anglesEn: ['Checking primary sources and sample size', 'Noticing bias or missing counter-evidence', 'A real situation from work or study'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone argues that AI tools will soon make learning strong communication or language skills unnecessary. How do you respond?', questionVi: 'Có người cho rằng công cụ dịch và AI rồi sẽ khiến việc tự học ngôn ngữ và kỹ năng diễn đạt không còn cần thiết nữa. Bạn phản hồi sao?', anglesEn: ['Acknowledge AI is a helpful drafting aid', 'Explain why live human trust, tone, and instant nuance can’t be outsourced', 'Give a crisp closing point'] },
    ],
  },

  hobbies: {
    s1Questions: [
      { en: 'What do you like doing to unwind after a tiring week?', vi: 'Sau một tuần làm việc hoặc học tập mệt mỏi, bạn thích làm gì để nạp lại năng lượng?', frameEn: 'To recharge, I usually … because it helps me …' },
      { en: 'Have you picked up any fun hobby or interest over the past year?', vi: 'Trong năm qua bạn có thử thêm sở thích hay hoạt động giải trí mới nào không?', frameEn: 'Recently I got into … and I love how …' },
      { en: 'Do you prefer active hobbies outdoors or relaxing indoor ones?', vi: 'Bạn thích các hoạt động vận động ngoài trời hay thư giãn nhẹ nhàng trong nhà hơn?', frameEn: 'I usually lean toward … especially when …' },
    ],
    s2SingleEn: 'Look at the leisure photo and talk about why making time for a hobby matters even during busy months.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ vì sao việc dành thời gian cho sở thích cá nhân vẫn rất cần thiết ngay cả vào những tháng bận rộn.',
    s2CompareEn: 'Compare relaxing with a personal hobby versus keeping a tightly structured daily schedule. How do you protect free time without falling behind on responsibilities?',
    s2CompareVi: 'So sánh khoảng thời gian thư giãn với sở thích cá nhân và nhịp lịch trình bận rộn hằng ngày. Bạn giữ thời gian riêng cho bản thân thế nào để không bị chậm việc?',
    s2GuideEn: ['Compare mental recharge vs. daily productivity', 'Explain how hobbies reduce burnout', 'Share one weekend habit you look forward to'],
    s2GuideVi: ['So sánh cảm giác thư giãn và nhịp làm việc hiệu quả', 'Giải thích vì sao sở thích giúp tránh quá tải', 'Chia sẻ 1 hoạt động cuối tuần bạn luôn mong chờ'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh both have a free Saturday afternoon and want to get away from screens. Compare 3 relaxed ideas and pick one.',
    s3ScenarioVi: 'Chiều thứ Bảy này cả bạn và Linh đều rảnh và muốn tạm rời xa màn hình. Cùng chọn 1 trong 3 hoạt động nhẹ nhàng dưới đây nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Walk & coffee in the park', titleVi: 'Đi dạo công viên & uống cà phê', proEn: 'Fresh air, zero prep, budget-friendly', conEn: 'Tough if it’s too hot or rainy', sceneSrc: '/assets/lessons/hobbies.jpg' },
      { id: 'b', titleEn: 'Hands-on craft or cooking class', titleVi: 'Tham gia workshop làm đồ thủ công / nấu ăn', proEn: 'Learn something fun and tangible', conEn: 'Needs booking ahead', sceneSrc: '/assets/lessons/skills.jpg?v=2' },
      { id: 'c', titleEn: 'Local museum or film screening', titleVi: 'Xem triển lãm hoặc phim cuối tuần', proEn: 'Great conversation starter, indoors', conEn: 'Less time to chat during the show', sceneSrc: '/assets/lessons/past.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'I really need a screen-free Saturday afternoon. Which of these three sounds most refreshing to you?', partnerVi: 'Chiều thứ Bảy này mình muốn tạm rời màn hình hẳn một buổi. Trong 3 gợi ý này bạn thấy cái nào thư giãn nhất?', yourGoalEn: 'Pick your favorite idea and explain why.', yourGoalVi: 'Chọn hoạt động bạn thích nhất và nêu lý do.', frameEn: 'I’d love to try … because …' },
      { partnerAudioEn: 'Sounds fun—though the forecast says there’s a chance of rain around three. Should we pick an indoor backup just in case?', partnerVi: 'Nghe hay đấy, nhưng dự báo thời tiết báo tầm 3 giờ có thể mưa. Mình chọn sẵn phương án trong nhà phòng hờ nhé?', yourGoalEn: 'Agree on a smooth weather backup.', yourGoalVi: 'Chốt thêm phương án trong nhà nếu trời mưa.', frameEn: 'Smart thinking—if it rains, let’s head to … instead.' },
      { partnerAudioEn: 'Awesome! What time works best for you to meet up?', partnerVi: 'Quá ổn! Mấy giờ gặp nhau thì đẹp nhất nhỉ?', yourGoalEn: 'Confirm the plan and meeting time.', yourGoalVi: 'Chốt hoạt động và giờ hẹn.', frameEn: 'Let’s meet at … and keep the afternoon easy.' },
    ],
    s4Prompts: [
      { tagEn: 'Screen-Free Rest', tagVi: 'Nghỉ ngơi thật sự', questionEn: 'Why does scrolling on a phone often leave people feeling more tired than actually resting?', questionVi: 'Vì sao lướt điện thoại lúc rảnh thường lại khiến nhiều người thấy mệt hơn thay vì được nghỉ ngơi thật sự?', anglesEn: ['Constant noise and comparison', 'Active rest (walks, music, crafts) vs. passive scrolling', 'Your own reset habit'] },
      { tagEn: 'Turning Hobbies into Work', tagVi: 'Biến sở thích thành công việc', questionEn: 'Does turning a hobby into a side business make life more fulfilling, or does it take the joy out of it?', questionVi: 'Biến sở thích thành công việc kiếm thêm tiền có làm cuộc sống thú vị hơn không, hay dễ làm mất niềm vui ban đầu?', anglesEn: ['Doing what you enjoy vs. dealing with deadlines and clients', 'Keeping at least one hobby purely for fun', 'A real example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says every free hour should go toward self-improvement rather than “unproductive” hobbies. How do you respond?', questionVi: 'Có người nói mọi giờ rảnh nên dùng để học hỏi phát triển bản thân thay vì chơi mấy sở thích không sinh lợi. Bạn trả lời sao?', anglesEn: ['Agree that learning is valuable', 'Explain how genuine play prevents burnout and sparks fresh ideas', 'Conclude warmly'] },
    ],
  },

  live: {
    s1Questions: [
      { en: 'How do you usually feel right before speaking in front of a group or presenting an idea?', vi: 'Trước khi phát biểu trước nhóm hoặc trình bày một ý tưởng, bạn thường cảm thấy thế nào?', frameEn: 'Right before starting I feel …, so I usually …' },
      { en: 'What makes a speaker or presenter interesting to listen to?', vi: 'Điều gì khiến bạn muốn lắng nghe một người trình bày từ đầu đến cuối?', frameEn: 'I love speakers who … instead of just reading slides.' },
      { en: 'Tell me one quick tip you use to keep an explanation clear and simple.', vi: 'Bạn có mẹo nhỏ nào giúp giải thích một vấn đề phức tạp trở nên dễ hiểu hơn không?', frameEn: 'I try to give one concrete example first …' },
    ],
    s2SingleEn: 'Look at the presentation scene and talk about how to hook an audience in the first 30 seconds without sounding stiff.',
    s2SingleVi: 'Quan sát khung cảnh thuyết trình trong ảnh và chia sẻ cách mở đầu 30 giây đầu tiên sao cho tự nhiên, thu hút mà không bị cứng.',
    s2CompareEn: 'Compare presenting live to an audience in a room versus pitching your idea over a remote call. How do you adapt your pacing, visuals, and tone?',
    s2CompareVi: 'So sánh việc trình bày trực tiếp trước khán giả trong phòng với thuyết trình qua cuộc gọi trực tuyến. Bạn điều chỉnh tốc độ nói, hình ảnh và cách tương tác ra sao?',
    s2GuideEn: ['Compare reading room energy vs. keeping remote listeners engaged', 'Mention one common mistake speakers make in each format', 'Share how you handle tough Q&A smoothly'],
    s2GuideVi: ['So sánh việc đọc phản ứng trực tiếp trong phòng và giữ sự tập trung qua màn hình', 'Nêu 1 lỗi hay gặp ở mỗi hình thức', 'Chia sẻ cách bạn xử lý phần hỏi–đáp tự tin'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'You and Minh have 10 minutes next week to pitch a new idea to leadership. Compare 3 opening styles and choose the strongest one.',
    s3ScenarioVi: 'Tuần sau bạn và Minh có 10 phút trình bày đề xuất mới trước ban quản lý. Cùng chọn 1 trong 3 cách mở đầu thuyết phục nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Real customer story first', titleVi: 'Mở bằng câu chuyện thật của người dùng', proEn: 'Memorable, builds instant empathy', conEn: 'Needs tight pacing so it doesn’t run long', sceneSrc: '/assets/lessons/live.jpg' },
      { id: 'b', titleEn: 'Lead with 3 key numbers', titleVi: 'Đi thẳng vào 3 con số cốt lõi', proEn: 'Sharp, respects executive time', conEn: 'Can feel dry without context', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: '2-minute live walkthrough', titleVi: 'Demo trực tiếp 2 phút rồi giải thích', proEn: 'Shows real value immediately', conEn: 'Needs solid tech check beforehand', sceneSrc: '/assets/lessons/meeting.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We only have ten minutes before Q&A starts. Which opening grabs attention fastest without wasting time?', partnerVi: 'Mình chỉ có 10 phút trước phần hỏi–đáp thôi. Cách mở đầu nào hút sự chú ý nhanh nhất mà không dài dòng?', yourGoalEn: 'Pick one opening style and explain why it fits senior listeners.', yourGoalVi: 'Chọn 1 cách mở đầu và giải thích vì sao hiệu quả với người nghe bận rộn.', frameEn: 'I’d open with … because in the first minute they want to know …' },
      { partnerAudioEn: 'I like that—though what if someone interrupts with a tough budget question halfway through? How should we handle it?', partnerVi: 'Ý hay đấy—nhưng nhỡ đang nói giữa chừng có người hỏi thẳng về ngân sách thì mình xử lý sao cho mượt?', yourGoalEn: 'Suggest a calm, poised way to handle mid-talk interruptions.', yourGoalVi: 'Đề xuất cách đáp khéo khi bị ngắt lời hỏi khó.', frameEn: 'If they ask early, we can give a one-line headline and say …' },
      { partnerAudioEn: 'Smooth! Let’s lock in our structure and do one quick dry run tomorrow.', partnerVi: 'Mượt rồi đấy! Vậy chốt bố cục cuối cùng và ngày mai chạy thử 1 lượt nhé.', yourGoalEn: 'Confirm the presentation flow and split the roles.', yourGoalVi: 'Chốt bố cục bài nói và phân vai hai người.', frameEn: 'Great—I’ll cover the opening and …, then hand over to you for …' },
    ],
    s4Prompts: [
      { tagEn: 'Story vs. Data', tagVi: 'Câu chuyện & dữ liệu', questionEn: 'When persuading a skeptical audience, what carries more weight: hard data or a vivid real-world story?', questionVi: 'Khi thuyết phục người nghe còn đang hoài nghi, dữ liệu cứng hay câu chuyện thực tế có sức nặng hơn?', anglesEn: ['Data builds credibility, stories make it stick', 'Combining both in one short arc', 'A memorable presentation you saw'] },
      { tagEn: 'Handling Tough Questions', tagVi: 'Xử lý câu hỏi khó', questionEn: 'When a speaker doesn’t know the exact answer to a live question, what is the smartest way to respond?', questionVi: 'Khi đang trình bày mà gặp câu hỏi chưa có ngay số liệu chính xác, cách trả lời khôn ngoan nhất là gì?', anglesEn: ['Why bluffing ruins trust immediately', 'Owning the gap and promising a clear follow-up', 'Buying a calm 2-second pause'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'A colleague says great work speaks for itself and presentation skills are just polish. How do you respond?', questionVi: 'Đồng nghiệp cho rằng làm việc tốt tự khắc sẽ được công nhận, kỹ năng trình bày chỉ là bề nổi. Bạn đáp lại sao?', anglesEn: ['Agree that substance must come first', 'Explain how unclear framing buries good work', 'Give a concise real-world takeaway'] },
    ],
  },

  weather: {
    s1Questions: [
      { en: 'What kind of weather puts you in the best mood for getting out?', vi: 'Kiểu thời tiết nào khiến bạn thấy dễ chịu và muốn ra ngoài nhất?', frameEn: 'I love it when the weather is … because …' },
      { en: 'How do you usually adjust your weekend plans when it suddenly rains?', vi: 'Khi cuối tuần bất ngờ đổ mưa, bạn thường đổi sang kế hoạch gì?', frameEn: 'If it starts raining, I usually … instead.' },
      { en: 'Which season of the year do you enjoy most where you live?', vi: 'Ở nơi bạn sống, mùa nào trong năm bạn thích nhất?', frameEn: 'My favorite time of year is … because …' },
    ],
    s2SingleEn: 'Look at the outdoor weather photo and talk about how weather shapes daily routines, outfits, and weekend plans where you live.',
    s2SingleVi: 'Quan sát khung cảnh thời tiết trong ảnh và chia sẻ thời tiết ở nơi bạn sống ảnh hưởng thế nào đến lịch sinh hoạt và kế hoạch cuối tuần.',
    s2CompareEn: 'Compare making outdoor plans in changing weather versus relaxing indoors at home. Which setting do you enjoy more, and how do you prepare for sudden shifts?',
    s2CompareVi: 'So sánh hoạt động ngoài trời khi thời tiết thay đổi với thư giãn trong nhà. Bạn thích không gian nào hơn và thường chuẩn bị phương án dự phòng ra sao?',
    s2GuideEn: ['Compare outdoor energy vs. indoor comfort', 'Mention practical effects of heat or heavy rain', 'Share your go-to rainy-day plan'],
    s2GuideVi: ['So sánh sự thoáng đãng ngoài trời và sự thoải mái trong nhà', 'Nêu ảnh hưởng thực tế của nắng nóng hay mưa lớn', 'Chia sẻ kế hoạch yêu thích của bạn vào ngày mưa'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh planned an outdoor picnic tomorrow, but heavy rain is now in the forecast. Compare 3 backup plans and decide.',
    s3ScenarioVi: 'Bạn và Linh hẹn đi chơi ngoài trời ngày mai nhưng dự báo lại có mưa lớn. Cùng chọn 1 trong 3 phương án đổi lịch cho hợp lý nhé.',
    s3Options: [
      { id: 'a', titleEn: 'Move to a cozy café', titleVi: 'Đổi sang ngồi quán cà phê ấm cúng', proEn: 'Zero stress, easy to reach', conEn: 'Less active than outdoors', sceneSrc: '/assets/lessons/cafe.jpg' },
      { id: 'b', titleEn: 'Cook together at home', titleVi: 'Tụ tập nấu ăn nhẹ tại nhà', proEn: 'Comfortable and budget-friendly', conEn: 'Needs quick grocery stop', sceneSrc: '/assets/lessons/home.jpg' },
      { id: 'c', titleEn: 'Reschedule to next Sunday', titleVi: 'Dời sang Chủ nhật tuần sau', proEn: 'Keeps the outdoor picnic intact', conEn: 'Some friends might be busy then', sceneSrc: '/assets/lessons/hobbies.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Looks like heavy rain all afternoon tomorrow. Which backup plan do you prefer?', partnerVi: 'Chiều mai dự báo mưa to rồi. Trong 3 phương án dự phòng này bạn nghiêng về cái nào?', yourGoalEn: 'Choose one backup and explain why it keeps the day fun.', yourGoalVi: 'Chọn 1 phương án dự phòng và nêu lý do.', frameEn: 'Let’s switch to … because …' },
      { partnerAudioEn: 'Good idea—should we let everyone know tonight so nobody gets stuck in the rain?', partnerVi: 'Hợp lý đấy—tối nay mình báo mọi người luôn cho chủ động nhé?', yourGoalEn: 'Agree and suggest one practical detail to share.', yourGoalVi: 'Đồng ý và thêm 1 chi tiết cần nhắn rõ (địa điểm / giờ).', frameEn: 'Definitely—let’s message the group with the new address and time.' },
      { partnerAudioEn: 'Awesome, see you tomorrow then!', partnerVi: 'Ok luôn, hẹn gặp bạn ngày mai nhé!', yourGoalEn: 'Confirm the final plan warmly.', yourGoalVi: 'Chốt gọn kế hoạch ngày mai.', frameEn: 'Sounds great—see you at …!' },
    ],
    s4Prompts: [
      { tagEn: 'Climate & Daily Life', tagVi: 'Thời tiết & đời sống đô thị', questionEn: 'Have you noticed hotter summers or more unpredictable rain affecting everyday routines in your city?', questionVi: 'Bạn có thấy nắng nóng hay mưa bất chợt gần đây ảnh hưởng rõ hơn tới sinh hoạt hằng ngày trong thành phố không?', anglesEn: ['Commuting, outdoor sports, energy bills', 'Practical city adaptations (trees, shade, drainage)', 'Personal adjustments'] },
      { tagEn: 'Individual vs. Policy', tagVi: 'Cá nhân & chính sách', questionEn: 'When it comes to protecting the environment, how much difference do everyday personal habits make compared to company and city policies?', questionVi: 'Trong việc bảo vệ môi trường, thói quen hằng ngày của mỗi cá nhân tác động đến đâu so với chính sách của doanh nghiệp và thành phố?', anglesEn: ['Scale of systemic infrastructure vs. consumer demand', 'Where both reinforce each other', 'One realistic green habit'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says green choices are too expensive for ordinary families. How do you respond constructively?', questionVi: 'Có người cho rằng sống xanh tốn kém quá so với thu nhập của nhiều gia đình. Bạn phản hồi sao cho thấu đáo?', anglesEn: ['Validate the real cost of eco-labeled products', 'Highlight green habits that actually save money (less waste, transit, energy)', 'Keep it practical, not preachy'] },
    ],
  },

  past: {
    s1Questions: [
      { en: 'What is a small highlight from last week that made you smile?', vi: 'Tuần vừa rồi có chuyện nhỏ nào khiến bạn thấy vui hoặc hài lòng không?', frameEn: 'Last week I … and it felt really good because …' },
      { en: 'Tell me about a trip or event from the past that taught you something useful.', vi: 'Kể ngắn về một chuyến đi hoặc sự kiện trước đây giúp bạn rút ra bài học hay.', frameEn: 'A while ago I …, and I learned that …' },
      { en: 'What is one thing you do differently now compared to two years ago?', vi: 'So với hai năm trước, có thói quen hay suy nghĩ nào của bạn đã thay đổi rõ không?', frameEn: 'Two years ago I used to …, whereas now I …' },
    ],
    s2SingleEn: 'Look at the photo and share a real experience or memory it reminds you of—what happened and what stayed with you?',
    s2SingleVi: 'Quan sát bức ảnh và kể một trải nghiệm hoặc kỷ niệm thật mà nó gợi nhớ—chuyện gì đã xảy ra và điều gì đọng lại trong bạn?',
    s2CompareEn: 'Compare looking back at past experiences to extract lessons versus focusing ahead on your next milestone. How do you reflect without getting stuck in old mistakes?',
    s2CompareVi: 'So sánh việc nhìn lại trải nghiệm cũ để rút kinh nghiệm với việc tập trung cho mục tiêu sắp tới. Bạn nhìn lại quá khứ thế nào để tiến lên nhanh hơn thay vì bị mắc kẹt vào lỗi cũ?',
    s2GuideEn: ['Contrast reflection with forward momentum', 'Give one example of a setback that turned useful later', 'Share how you review progress periodically'],
    s2GuideVi: ['Đối chiếu giữa việc rút kinh nghiệm và bước tiếp về phía trước', 'Nêu 1 lần vấp váp nhưng lại giúp bạn làm tốt hơn sau đó', 'Chia sẻ cách bạn tự nhìn lại sau mỗi chặng'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'Your team just wrapped up a big project that had both wins and bumps. Decide with Minh how to run a helpful 30-minute wrap-up review.',
    s3ScenarioVi: 'Nhóm vừa hoàn thành một dự án lớn với cả điểm làm tốt lẫn vài trục trặc. Cùng Minh chọn cách tổng kết 30 phút sao cho nhẹ nhàng và hữu ích nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Keep / Fix / Try board', titleVi: 'Bảng 3 cột: Giữ lại · Sửa · Thử mới', proEn: 'Clear, structured, forward-looking', conEn: 'Needs honest participation', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'b', titleEn: 'Anonymous 5-min form first', titleVi: 'Thu góp ý ẩn danh 5 phút trước họp', proEn: 'Surfaces honest feedback safely', conEn: 'Less live nuance at first', sceneSrc: '/assets/lessons/office.jpg' },
      { id: 'c', titleEn: 'Casual coffee debrief', titleVi: 'Ngồi cà phê trao đổi cởi mở', proEn: 'Relaxed, celebrates the team win', conEn: 'Easy to forget writing down actions', sceneSrc: '/assets/lessons/cafe.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We wrapped the project—now I want a quick review that feels useful, not like finger-pointing. Which format do you like best?', partnerVi: 'Xong dự án rồi, mình muốn họp tổng kết gọn để rút kinh nghiệm thật chứ không đổ lỗi. Bạn thích kiểu nào nhất?', yourGoalEn: 'Choose one review format and explain why it encourages honesty.', yourGoalVi: 'Chọn 1 hình thức tổng kết và nêu lý do giúp mọi người góp ý thoải mái.', frameEn: 'I’d pick … because it keeps the focus on …' },
      { partnerAudioEn: 'Good point. Should we limit it to just three concrete improvements so we actually follow through next time?', partnerVi: 'Hợp lý đấy. Mình chỉ chốt tối đa 3 điểm cải thiện cụ thể để lần sau áp dụng được thật nhé?', yourGoalEn: 'Agree and suggest how to assign ownership cleanly.', yourGoalVi: 'Đồng ý và gợi ý cách theo dõi để không bỏ quên.', frameEn: 'Yes, three clear actions with one owner each is way more realistic.' },
      { partnerAudioEn: 'Perfect. Let’s send the invite for Thursday morning!', partnerVi: 'Chuẩn rồi! Vậy mình gửi lịch sáng thứ Năm nhé.', yourGoalEn: 'Confirm the wrap-up plan clearly.', yourGoalVi: 'Chốt gọn kế hoạch buổi tổng kết.', frameEn: 'Sounds good—let’s keep it to 30 minutes and end by celebrating the win.' },
    ],
    s4Prompts: [
      { tagEn: 'Hindsight & Growth', tagVi: 'Nhìn lại để trưởng thành', questionEn: 'Why do people often learn more from a messy setback than from an easy success?', questionVi: 'Vì sao người ta thường học được nhiều từ một lần gặp trục trặc hơn là từ một chiến thắng dễ dàng?', anglesEn: ['Easy wins hide lucky timing or weak habits', 'Setbacks force real reflection', 'One personal lesson that stuck'] },
      { tagEn: 'Memory & Perspective', tagVi: 'Góc nhìn theo thời gian', questionEn: 'How does stepping back for a few weeks change the way you judge a stressful decision?', questionVi: 'Khoảng lùi vài tuần giúp bạn nhìn lại một quyết định căng thẳng khác đi như thế nào?', anglesEn: ['Emotions cool down', 'Seeing patterns rather than single incidents', 'How to simulate that perspective earlier'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says looking back is pointless and you should only focus on what’s next. How do you answer?', questionVi: 'Có người cho rằng nhìn lại quá khứ là vô ích, chỉ cần tập trung vào việc sắp tới. Bạn phản hồi sao?', anglesEn: ['Agree dwelling on regret wastes energy', 'Show how a brief review stops you repeating the exact same error', 'Keep the balance short and forward-looking'] },
    ],
  },

  milestone: {
    s1Questions: [
      { en: 'What is one realistic goal you want to reach over the next three months?', vi: 'Trong 3 tháng tới, bạn đang đặt một mục tiêu thực tế nào cho bản thân?', frameEn: 'Over the next three months, I’d like to …' },
      { en: 'How do you usually break a big goal into small weekly steps?', vi: 'Bạn thường chia nhỏ một mục tiêu lớn thành các bước hằng tuần như thế nào?', frameEn: 'I break it down into … so it doesn’t feel overwhelming.' },
      { en: 'What small win are you proud of achieving recently?', vi: 'Gần đây có một thành quả nhỏ nào khiến bạn thấy tự hào về mình không?', frameEn: 'Recently I managed to … and I’m proud of that because …' },
    ],
    s2SingleEn: 'Look at the milestone scene and talk about a goal you’re working toward and the next concrete step you’ll take this week.',
    s2SingleVi: 'Quan sát bức ảnh và chia sẻ một mục tiêu bạn đang theo đuổi cùng bước đi cụ thể nhất bạn sẽ làm ngay trong tuần này.',
    s2CompareEn: 'Compare setting ambitious future milestones versus reviewing past progress to see how far you’ve come. Why do both matter for staying motivated?',
    s2CompareVi: 'So sánh việc đặt cột mốc mục tiêu cho tương lai với việc nhìn lại chặng đường đã qua. Vì sao cả hai đều quan trọng để giữ động lực bền bỉ?',
    s2GuideEn: ['Compare forward ambition with acknowledging real progress', 'Mention how unrealistic targets cause burnout', 'Share your own practical planning style'],
    s2GuideVi: ['So sánh khát vọng tiến lên và việc ghi nhận bước tiến thật của bản thân', 'Nêu lý do mục tiêu quá xa vời dễ gây nản', 'Chia sẻ cách đặt kế hoạch hợp với bạn nhất'],
    s3Partner: 'Minh',
    s3ScenarioEn: 'You and Minh are setting priorities for the next quarter, but there’s only time to do one major initiative really well. Weigh the 3 options and decide.',
    s3ScenarioVi: 'Bạn và Minh đang chốt ưu tiên cho quý tới, nhưng nguồn lực chỉ đủ làm thật tốt một trọng tâm lớn. Cùng cân nhắc 3 hướng dưới đây để chọn.',
    s3Options: [
      { id: 'a', titleEn: 'Polish core experience first', titleVi: 'Làm thật tốt sản phẩm/dịch vụ cốt lõi', proEn: 'Boosts retention and word of mouth', conEn: 'Less flashy short-term headline', sceneSrc: '/assets/lessons/milestone.jpg?v=2' },
      { id: 'b', titleEn: 'Launch one bold new offer', titleVi: 'Ra mắt một hướng mới táo bạo', proEn: 'Opens fresh growth quickly', conEn: 'Higher risk and learning curve', sceneSrc: '/assets/lessons/live.jpg' },
      { id: 'c', titleEn: 'Streamline internal workflow', titleVi: 'Tối ưu lại quy trình làm việc nội bộ', proEn: 'Saves hours every single week', conEn: 'Clients don’t see it immediately', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'We can only back one big priority well next quarter. Which of these three moves gives us the strongest long-term payoff?', partnerVi: 'Quý tới mình chỉ đủ sức dồn lực cho 1 ưu tiên lớn thôi. Trong 3 hướng này bạn thấy cách nào tạo giá trị bền nhất?', yourGoalEn: 'Pick one strategic focus and defend the trade-off clearly.', yourGoalVi: 'Chọn 1 ưu tiên và phân tích rõ điểm đánh đổi.', frameEn: 'If we can only pick one, I’d back … because …' },
      { partnerAudioEn: 'Makes sense—though leadership might ask what happens to the other two areas. How should we frame that honestly?', partnerVi: 'Hợp lý đấy, nhưng nếu cấp trên hỏi hai mảng còn lại thì sao, mình trình bày thế nào cho thuyết phục?', yourGoalEn: 'Explain clearly what stays maintained while the top goal leads.', yourGoalVi: 'Giải thích rõ mảng nào vẫn duy trì ổn định trong khi dồn lực cho ưu tiên chính.', frameEn: 'We can be upfront: we’ll maintain … at baseline while focusing full energy on …' },
      { partnerAudioEn: 'Crystal clear. What’s the single metric that will tell us in 60 days whether we made the right call?', partnerVi: 'Rất rõ ràng. Chỉ số nào sau 60 ngày sẽ cho thấy mình đã chọn đúng hướng?', yourGoalEn: 'Name one concrete success signal to wrap up.', yourGoalVi: 'Chốt 1 dấu hiệu đo lường cụ thể sau 60 ngày.', frameEn: 'We’ll know it’s working if … improves by …' },
    ],
    s4Prompts: [
      { tagEn: 'Long-Term Focus', tagVi: 'Tầm nhìn dài hạn', questionEn: 'Why is saying “no” to good ideas often harder—and more important—than saying “yes”?', questionVi: 'Vì sao việc nói “không” với những ý tưởng khá hay thường khó hơn—nhưng lại quan trọng hơn—việc nhận làm thêm?', anglesEn: ['Spreading effort too thin lowers quality everywhere', 'Polite ways to defer good ideas', 'A real example from work or study'] },
      { tagEn: 'Measuring Real Progress', tagVi: 'Đo lường tiến bộ thật', questionEn: 'How can you tell the difference between being genuinely productive and just staying busy all day?', questionVi: 'Làm sao phân biệt giữa việc thật sự tạo ra kết quả và chỉ bận rộn suốt cả ngày?', anglesEn: ['Outcomes vs. hours spent', 'Weekly priority check', 'Practical example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says five-year plans are useless because the world changes too fast. How do you respond in 40 seconds?', questionVi: 'Có người cho rằng lập kế hoạch dài hạn là vô ích vì mọi thứ thay đổi quá nhanh. Bạn phản hồi sao?', anglesEn: ['Agree rigid 5-year scripts break quickly', 'Explain how a clear direction plus 90-day check-ins gives both agility and purpose', 'Close cleanly'] },
    ],
  },

  airport: {
    s1Questions: [
      { en: 'How early do you usually arrive at the airport before a flight?', vi: 'Bạn thường ra sân bay sớm trước giờ bay bao lâu?', frameEn: 'I usually get to the airport about … before boarding because …' },
      { en: 'What is the first thing you check when you reach the departure gate?', vi: 'Khi ra tới cổng lên máy bay, điều đầu tiên bạn hay kiểm tra là gì?', frameEn: 'The first thing I check is … so I don’t miss anything.' },
      { en: 'Have you ever had a flight delayed or a gate changed at the last minute?', vi: 'Bạn đã bao giờ gặp cảnh trễ chuyến bay hay đổi cổng sát giờ chưa?', frameEn: 'Once my flight was delayed, so I …' },
    ],
    s2SingleEn: 'Look at the airport terminal scene and describe what the traveler is doing, how she feels, and one smart habit you follow when flying.',
    s2SingleVi: 'Quan sát bức ảnh ở sân bay và mô tả hành khách đang làm gì, tâm trạng ra sao cùng một thói quen hữu ích bạn hay áp dụng khi đi máy bay.',
    s2CompareEn: 'Compare preparing for an international flight at the airport versus navigating busy local city streets on foot. Which one takes more planning for you?',
    s2CompareVi: 'So sánh việc chuẩn bị lên chuyến bay ở sân bay với việc tự đi lại, dò đường trên phố. Tình huống nào đòi hỏi bạn chuẩn bị kỹ hơn?',
    s2GuideEn: ['Compare airport schedules/documents with flexible street navigation', 'Mention what causes stress in each setting', 'Share one practical travel tip you rely on'],
    s2GuideVi: ['So sánh sự chặt chẽ về giờ giấc, giấy tờ ở sân bay với sự linh hoạt khi đi phố', 'Nêu điều dễ gây căng thẳng ở mỗi nơi', 'Chia sẻ 1 mẹo du lịch thực tế của bạn'],
    s3Partner: 'An',
    s3ScenarioEn: 'Your connecting flight with An was just delayed by 4 hours at the terminal. Weigh the 3 options below and agree on the smartest move.',
    s3ScenarioVi: 'Chuyến bay nối chuyến của bạn và An vừa báo trễ 4 tiếng ngay tại sân bay. Cùng cân nhắc 3 phương án dưới đây để chốt cách xử lý hợp lý nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Ask staff for an earlier standby seat', titleVi: 'Hỏi quầy vé đổi sang chuyến sớm hơn', proEn: 'Could save hours if a seat opens', conEn: 'Long queue and not guaranteed', sceneSrc: '/assets/lessons/airport.jpg' },
      { id: 'b', titleEn: 'Wait calmly at a quiet café near the gate', titleVi: 'Ngồi quán cà phê gần cổng chờ ổn định', proEn: 'Zero rush, time to eat and recharge', conEn: 'Still arrives 4 hours later', sceneSrc: '/assets/lessons/cafe.jpg' },
      { id: 'c', titleEn: 'Claim meal voucher & call the hotel ahead', titleVi: 'Nhận phiếu ăn & báo trước cho khách sạn', proEn: 'Protects your room booking smoothly', conEn: 'Takes 15 minutes of phone calls', sceneSrc: '/assets/lessons/phone.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'Our flight just got pushed back four hours! Between trying standby, relaxing at a café, or calling the hotel first, what should we do right now?', partnerVi: 'Chuyến bay vừa bị lùi 4 tiếng rồi! Giữa việc xin đổi chuyến sớm, ngồi cà phê chờ hay gọi báo khách sạn trước, mình làm gì ngay bây giờ?', yourGoalEn: 'Pick the first step and explain why it matters most.', yourGoalVi: 'Chọn bước ưu tiên đầu tiên và giải thích vì sao.', frameEn: 'First, I think we should … because …' },
      { partnerAudioEn: 'Fair point. What if the line at the airline desk is huge—do we have a quick Plan B?', partnerVi: 'Hợp lý đấy. Nếu quầy hãng bay xếp hàng quá dài thì phương án dự phòng là gì?', yourGoalEn: 'Suggest splitting tasks or setting a 15-minute cutoff.', yourGoalVi: 'Đề xuất chia việc hoặc đặt mốc chờ tối đa 15 phút.', frameEn: 'If the queue takes more than 15 minutes, let’s … instead.' },
      { partnerAudioEn: 'Sounds like a calm, solid plan. Let’s grab our boarding passes and go!', partnerVi: 'Kế hoạch quá gọn và bình tĩnh. Cầm vé lên máy bay đi thôi!', yourGoalEn: 'Confirm both steps clearly.', yourGoalVi: 'Chốt gọn hai việc cần làm ngay.', frameEn: 'Deal—I’ll check the desk while you message the hotel.' },
    ],
    s4Prompts: [
      { tagEn: 'Travel & Stress', tagVi: 'Đi lại & giữ bình tĩnh', questionEn: 'Why do airports make some travelers anxious while others actually enjoy the experience?', questionVi: 'Vì sao sân bay khiến nhiều người thấy căng thẳng trong khi một số khác lại rất thích không khí đó?', anglesEn: ['Tight schedules & security checks vs. excitement of a trip', 'Preparation habits that remove stress', 'Personal example'] },
      { tagEn: 'Direct vs. Budget Flights', tagVi: 'Bay thẳng hay bay tiết kiệm', questionEn: 'When is paying extra for a direct flight genuinely worth it compared to a cheaper layover?', questionVi: 'Khi nào việc trả thêm tiền để bay thẳng thật sự đáng giá so với chọn chuyến nối chuyến rẻ hơn?', anglesEn: ['Time, energy, and missed-connection risk', 'Business trips vs. flexible vacations', 'Your personal rule'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone argues that international travel is overrated and local trips are always better. How do you respond?', questionVi: 'Có người cho rằng đi du lịch nước ngoài bị thổi phồng, đi gần trong nước luôn tốt hơn. Bạn phản hồi sao?', anglesEn: ['Acknowledge local travel is easier and cheaper', 'Explain the perspective shift of hearing new languages and cultures', 'Offer a balanced view'] },
    ],
  },

  cafe: {
    s1Questions: [
      { en: 'What do you usually order when you visit a coffee shop?', vi: 'Khi vào quán cà phê, bạn thường gọi đồ uống gì nhất?', frameEn: 'I usually order … because I love …' },
      { en: 'Do you prefer catching up with a friend at a quiet café or a lively one?', vi: 'Bạn thích hẹn bạn trò chuyện ở quán cà phê yên tĩnh hay quán đông vui nhộn nhịp?', frameEn: 'I prefer a … café so we can …' },
      { en: 'How often do you work, read, or study at a café?', vi: 'Bạn có hay ra quán cà phê để làm việc, đọc sách hay tự học không?', frameEn: 'I go to a café to work/study about … because …' },
    ],
    s2SingleEn: 'Look at the coffee shop scene and talk about who might be meeting here, what makes a great café, and how you like spending time with close friends.',
    s2SingleVi: 'Quan sát khung cảnh quán cà phê và chia sẻ điều làm nên một quán “ruột” với bạn cùng cách bạn thích gặp gỡ, trò chuyện với bạn bè.',
    s2CompareEn: 'Compare catching up face-to-face over coffee versus working solo at a quiet desk. How do you balance social energy and deep focus each week?',
    s2CompareVi: 'So sánh việc ngồi cà phê trò chuyện trực tiếp với việc tập trung làm việc một mình tại bàn. Bạn cân bằng hai nhịp này trong tuần như thế nào?',
    s2GuideEn: ['Compare warm social connection with quiet individual focus', 'Mention how your mood changes after each', 'Share your ideal weekly rhythm'],
    s2GuideVi: ['So sánh năng lượng kết nối xã hội và sự tập trung sâu một mình', 'Nêu cảm giác của bạn sau mỗi hoạt động', 'Chia sẻ nhịp cân bằng lý tưởng trong tuần'],
    s3Partner: 'Linh',
    s3ScenarioEn: 'You and Linh haven’t caught up in months and have 2 free hours on Saturday morning. Compare the 3 spots below and pick where to meet.',
    s3ScenarioVi: 'Bạn và Linh đã lâu chưa gặp nhau và có 2 tiếng rảnh sáng thứ Bảy. Cùng cân nhắc 3 địa điểm dưới đây để chốt chỗ hẹn.',
    s3Options: [
      { id: 'a', titleEn: 'Sunlit neighborhood coffee shop', titleVi: 'Quán cà phê nắng nhẹ gần nhà', proEn: 'Warm, quiet enough to talk for hours', conEn: 'Window seats fill up fast', sceneSrc: '/assets/lessons/cafe.jpg' },
      { id: 'b', titleEn: 'Walk & picnic in the city park', titleVi: 'Đi dạo & ngồi công viên thoáng mát', proEn: 'Fresh air, active, completely free', conEn: 'Depends on sunny weather', sceneSrc: '/assets/lessons/hobbies.jpg' },
      { id: 'c', titleEn: 'Sit-down brunch restaurant', titleVi: 'Nhà hàng ăn trưa sớm ngồi thoải mái', proEn: 'Full meal and great menu variety', conEn: 'Pricier and can get noisy', sceneSrc: '/assets/lessons/food.jpg?v=2' },
    ],
    s3Turns: [
      { partnerAudioEn: 'It’s been way too long! For Saturday morning, should we grab coffee at that sunlit café, take a park walk, or do a full brunch?', partnerVi: 'Lâu quá mới gặp lại! Sáng thứ Bảy mình ngồi quán cà phê nắng đẹp, ra công viên đi dạo hay đi ăn brunch luôn nhỉ?', yourGoalEn: 'Pick your top spot and give 1–2 natural reasons.', yourGoalVi: 'Chọn 1 địa điểm thích nhất và nêu 1–2 lý do tự nhiên.', frameEn: 'I’d love to go to … because …' },
      { partnerAudioEn: 'Good call—just in case it’s crowded at 9:30, should we meet a little earlier or book a table?', partnerVi: 'Hợp lý quá—nhỡ 9 rưỡi đông khách thì mình đi sớm hơn chút hay đặt bàn trước nhỉ?', yourGoalEn: 'Suggest a practical timing solution.', yourGoalVi: 'Gợi ý khung giờ hoặc cách giữ chỗ gọn nhẹ.', frameEn: 'Let’s meet at 8:45 so we can grab a window seat easily.' },
      { partnerAudioEn: 'Perfect! I’ll see you Saturday morning at 8:45!', partnerVi: 'Chốt luôn! Hẹn bạn 8h45 sáng thứ Bảy nhé!', yourGoalEn: 'Wrap up warmly.', yourGoalVi: 'Chốt hẹn thân thiện, tự nhiên.', frameEn: 'Can’t wait—see you Saturday morning!' },
    ],
    s4Prompts: [
      { tagEn: 'Third Places', tagVi: 'Không gian thứ ba', questionEn: 'Why have coffee shops become such popular places to work, study, and build friendships in modern cities?', questionVi: 'Vì sao quán cà phê trở thành điểm hẹn quen thuộc để vừa làm việc, học tập vừa kết nối bạn bè ở các đô thị hiện đại?', anglesEn: ['Light background buzz helps some people focus', 'Affordable way to socialize outside home/office', 'Balance between working and truly relaxing'] },
      { tagEn: 'Quality Conversations', tagVi: 'Cuộc trò chuyện chất lượng', questionEn: 'What makes a 1-hour face-to-face coffee chat feel much closer than weeks of texting?', questionVi: 'Điều gì khiến 1 tiếng ngồi cà phê nói chuyện trực tiếp gắn kết hơn nhiều tuần nhắn tin qua mạng?', anglesEn: ['Tone, laughter, and undivided attention', 'Less misunderstanding than short text replies', 'Personal example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says spending money at cafés every week is a waste when you can make coffee at home. How do you reply?', questionVi: 'Có người cho rằng tuần nào cũng ra quán cà phê là lãng phí trong khi tự pha ở nhà rẻ hơn nhiều. Bạn đáp sao?', anglesEn: ['Agree home coffee saves money daily', 'Explain people pay for atmosphere, focus, and connection—not just the drink', 'Suggest a balanced budget habit'] },
    ],
  },

  health: {
    s1Questions: [
      { en: 'What simple daily habit helps you stay healthy and energetic?', vi: 'Thói quen nhỏ nào mỗi ngày giúp bạn giữ sức khỏe và năng lượng tốt nhất?', frameEn: 'One simple habit that keeps me healthy is …' },
      { en: 'When you feel run-down or catch a cold, what do you usually do first?', vi: 'Khi thấy mệt hoặc chớm cảm cúm, việc đầu tiên bạn thường làm là gì?', frameEn: 'When I feel run-down, I usually … first.' },
      { en: 'What makes a doctor or clinic visit feel reassuring for you?', vi: 'Điều gì khiến một buổi khám bệnh với bác sĩ làm bạn cảm thấy yên tâm hơn?', frameEn: 'I feel much more reassured when the doctor …' },
    ],
    s2SingleEn: 'Look at the clinic consultation scene and talk about how to describe symptoms clearly to a doctor and why preventive checkups matter.',
    s2SingleVi: 'Quan sát khung cảnh buổi khám bệnh và chia sẻ cách mô tả triệu chứng rõ ràng với bác sĩ cũng như vì sao khám sức khỏe định kỳ rất quan trọng.',
    s2CompareEn: 'Compare seeing a doctor proactively for checkups versus maintaining healthy everyday routines at home. How do both protect your long-term energy?',
    s2CompareVi: 'So sánh việc chủ động đi khám định kỳ với việc giữ nếp sinh hoạt lành mạnh mỗi ngày ở nhà. Cả hai bổ trợ cho nhau như thế nào?',
    s2GuideEn: ['Compare professional medical checkups with daily sleep, food, and movement', 'Explain why waiting until burnout is costly', 'Share one health habit you want to improve'],
    s2GuideVi: ['So sánh kiểm tra y tế chuyên môn với ngủ nghỉ, ăn uống và vận động hằng ngày', 'Nêu lý do đợi đến lúc kiệt sức mới xử lý sẽ rất tốn kém', 'Chia sẻ 1 thói quen sức khỏe bạn muốn cải thiện'],
    s3Partner: 'Huy',
    s3ScenarioEn: 'Huy has been getting frequent headaches and poor sleep from late-night screen work. Weigh the 3 options below and help him pick a realistic first step.',
    s3ScenarioVi: 'Huy dạo này hay đau đầu và khó ngủ vì làm việc với màn hình quá khuya. Cùng cân nhắc 3 hướng dưới đây để giúp Huy chọn bước đầu thực tế nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Book a quick clinic checkup', titleVi: 'Đặt lịch khám tổng quát sớm', proEn: 'Rules out hidden issues professionally', conEn: 'Takes half a morning off work', sceneSrc: '/assets/lessons/health.jpg' },
      { id: 'b', titleEn: 'Set a strict 10:30 PM screen curfew', titleVi: 'Tắt toàn bộ màn hình từ 22h30', proEn: 'Fixes sleep quality within days', conEn: 'Hard to stick to during busy weeks', sceneSrc: '/assets/lessons/routine.jpg' },
      { id: 'c', titleEn: 'Add a 30-min outdoor walk after work', titleVi: 'Đi bộ ngoài trời 30 phút sau giờ làm', proEn: 'Clears stress and resets energy', conEn: 'Needs weather backup plan', sceneSrc: '/assets/lessons/hobbies.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'I’ve been waking up tired with headaches all week. Should I see a doctor right away, cut late-night screens, or start walking after work?', partnerVi: 'Cả tuần nay mình ngủ dậy cứ mệt và hay đau đầu. Mình nên đi khám bác sĩ luôn, tắt màn hình sớm hay tập đi bộ sau giờ làm trước?', yourGoalEn: 'Recommend the smartest starting step and explain why.', yourGoalVi: 'Gợi ý bước bắt đầu hợp lý nhất và nêu lý do.', frameEn: 'If it’s lasted all week, I’d start by … because …' },
      { partnerAudioEn: 'That makes sense. What small daily change should I pair with it so the headaches don’t come right back?', partnerVi: 'Nghe hợp lý đấy. Mình nên kết hợp thêm 1 thói quen nhỏ nào hằng ngày để không bị tái lại?', yourGoalEn: 'Suggest one concrete, easy-to-keep habit.', yourGoalVi: 'Đề xuất 1 thói quen nhỏ dễ duy trì mỗi ngày.', frameEn: 'Pair it with …—even just 20 minutes a day makes a huge difference.' },
      { partnerAudioEn: 'Thanks for the nudge—I’ll book an appointment for Friday morning and shut my laptop by 10:30 tonight!', partnerVi: 'Cảm ơn bạn nhắc nhé—mình đặt lịch khám sáng thứ Sáu và tối nay 10 rưỡi sẽ tắt máy luôn!', yourGoalEn: 'Encourage Huy warmly.', yourGoalVi: 'Động viên Huy ngắn gọn, chân thành.', frameEn: 'Glad to hear it—keep me posted on how you feel next week!' },
    ],
    s4Prompts: [
      { tagEn: 'Prevention vs. Cure', tagVi: 'Phòng bệnh hơn chữa bệnh', questionEn: 'Why do so many busy adults ignore early warning signs of stress or fatigue until they get sick?', questionVi: 'Vì sao nhiều người đi làm bận rộn thường bỏ qua dấu hiệu mệt mỏi sớm cho đến khi đổ bệnh hẳn?', anglesEn: ['Short-term deadlines feel urgent while health feels silent', 'Cultural pressure to look busy', 'One small safeguard that works'] },
      { tagEn: 'Health & Information', tagVi: 'Tra cứu sức khỏe online', questionEn: 'What are the benefits and risks of searching medical symptoms online before seeing a doctor?', questionVi: 'Việc tự tra cứu triệu chứng trên mạng trước khi gặp bác sĩ có lợi và hại gì?', anglesEn: ['Helps prepare smart questions vs. triggers unnecessary panic', 'Verifying reliable sources', 'When professional care is non-negotiable'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says staying healthy is too expensive and time-consuming for working people. How do you respond?', questionVi: 'Có người cho rằng sống lành mạnh vừa tốn tiền vừa tốn thời gian cho người đi làm. Bạn phản hồi sao?', anglesEn: ['Acknowledge real time and cost pressures', 'Point out free high-impact basics like sleep, walking, and water', 'Show how burnout costs far more later'] },
    ],
  },

  interview: {
    s1Questions: [
      { en: 'How do you usually introduce your background in 30 seconds at a job interview?', vi: 'Trong buổi phỏng vấn, bạn thường giới thiệu ngắn về bản thân trong 30 giây như thế nào?', frameEn: 'Currently I work/study in …, and my main strength is …' },
      { en: 'What achievement from work or study are you most comfortable talking about?', vi: 'Thành quả nào trong công việc hoặc học tập mà bạn tự tin kể lại nhất?', frameEn: 'One achievement I’m proud of is when I …' },
      { en: 'What question do you like asking the interviewer at the end?', vi: 'Cuối buổi phỏng vấn, bạn thích hỏi ngược lại nhà tuyển dụng câu nào nhất?', frameEn: 'At the end, I usually ask … because it shows …' },
    ],
    s2SingleEn: 'Look at the interview scene and talk about what creates a strong, genuine first impression—beyond just memorizing answers.',
    s2SingleVi: 'Quan sát buổi phỏng vấn và chia sẻ điều tạo nên ấn tượng chân thật, chuyên nghiệp—ngoài việc chỉ học thuộc câu trả lời mẫu.',
    s2CompareEn: 'Compare a structured 1-on-1 job interview with an open team brainstorming session. How does the way you communicate change between the two?',
    s2CompareVi: 'So sánh một buổi phỏng vấn 1-1 bài bản với một buổi họp thảo luận mở cùng nhóm. Cách bạn diễn đạt thay đổi ra sao ở hai bối cảnh này?',
    s2GuideEn: ['Compare concise evidence-based stories with collaborative back-and-forth', 'Mention tone, eye contact, and pacing', 'Share which setting feels more natural to you'],
    s2GuideVi: ['So sánh cách kể dẫn chứng súc tích với cách tương tác cởi mở theo nhóm', 'Nhắc tới giọng điệu, ánh mắt và nhịp nói', 'Chia sẻ bối cảnh nào bạn thấy tự nhiên hơn'],
    s3Partner: 'Trang',
    s3ScenarioEn: 'Trang has an important English interview in 3 days and feels nervous about speaking too fast or going blank. Weigh the 3 prep methods and help her pick a focused plan.',
    s3ScenarioVi: 'Trang sắp phỏng vấn tiếng Anh sau 3 ngày nữa và đang lo nói quá nhanh hoặc bị đứng hình. Cùng cân nhắc 3 cách ôn dưới đây để chốt kế hoạch hiệu quả nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Practice 3 real STAR stories aloud', titleVi: 'Luyện nói to 3 câu chuyện thành tựu thật', proEn: 'Covers 80% of behavioral questions naturally', conEn: 'Needs honest self-recording to polish', sceneSrc: '/assets/lessons/interview.jpg' },
      { id: 'b', titleEn: 'Do two 20-min mock interviews with a partner', titleVi: 'Thi thử 2 buổi phỏng vấn 20 phút với bạn', proEn: 'Trains real-time follow-up composure', conEn: 'Requires coordinating schedules', sceneSrc: '/assets/lessons/meeting.jpg' },
      { id: 'c', titleEn: 'Research the company & prepare 3 smart questions', titleVi: 'Tìm hiểu kỹ công ty & soạn 3 câu hỏi hay', proEn: 'Shows genuine curiosity and maturity', conEn: 'Doesn’t train fluency on its own', sceneSrc: '/assets/lessons/skills.jpg?v=2' },
    ],
    s3Turns: [
      { partnerAudioEn: 'My interview is in three days! Should I focus on practicing three real work stories aloud, doing mock interviews, or researching the company deeply?', partnerVi: '3 ngày nữa mình phỏng vấn rồi! Mình nên tập trung luyện nói 3 câu chuyện thật, tập phỏng vấn thử hay tìm hiểu sâu về công ty trước?', yourGoalEn: 'Pick the top priority and explain why it builds real confidence.', yourGoalVi: 'Chọn ưu tiên số 1 và nêu lý do giúp tự tin thật sự.', frameEn: 'With only three days left, I’d prioritize … because …' },
      { partnerAudioEn: 'Smart! And what should I do if they ask a tough question I didn’t expect and my mind freezes for a second?', partnerVi: 'Chuẩn luôn! Thế nhỡ họ hỏi một câu khó bất ngờ mà mình bị khựng lại vài giây thì xử lý sao cho tự nhiên?', yourGoalEn: 'Give Trang a calm, natural bridge phrase to buy 3 seconds.', yourGoalVi: 'Gợi ý 1 câu đệm tự nhiên giúp bình tĩnh suy nghĩ vài giây.', frameEn: 'Take a breath and say “That’s a great question—let me think of the clearest example.”' },
      { partnerAudioEn: 'That takes so much pressure off. Let’s do a quick 15-minute mock round tonight!', partnerVi: 'Nghe xong nhẹ cả người. Tối nay tập thử nhanh 15 phút luôn nhé!', yourGoalEn: 'Confirm and encourage her.', yourGoalVi: 'Nhận lời và chúc tự tin.', frameEn: 'I’m in—let’s run through your top three stories tonight.' },
    ],
    s4Prompts: [
      { tagEn: 'Hiring & Authenticity', tagVi: 'Tuyển dụng & sự chân thật', questionEn: 'Why do interviewers often prefer an honest, structured answer over a polished but memorized speech?', questionVi: 'Vì sao nhà tuyển dụng thường đánh giá cao câu trả lời thật, rõ ý hơn là một bài nói trơn tru nhưng học thuộc lòng?', anglesEn: ['Follow-up questions reveal true ownership immediately', 'Real teamwork needs honest reflection on mistakes', 'How to sound prepared without sounding robotic'] },
      { tagEn: 'Career Growth', tagVi: 'Phát triển nghề nghiệp', questionEn: 'When deciding between a higher salary and a stronger learning environment, how should someone weigh the trade-off?', questionVi: 'Khi phải chọn giữa mức lương cao hơn và môi trường học hỏi tốt hơn, nên cân nhắc điểm đánh đổi ra sao?', anglesEn: ['Life stage and financial floor', 'Compounding value of great mentors early on', 'Negotiating both over time'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone argues that interviews only reward smooth talkers, not the best performers. How do you respond?', questionVi: 'Có người cho rằng phỏng vấn chỉ có lợi cho người khéo ăn nói chứ không chọn đúng người làm được việc. Bạn phản hồi sao?', anglesEn: ['Acknowledge communication bias is real', 'Explain why clear communication is part of doing great team work', 'Suggest pairing interviews with practical work samples'] },
    ],
  },

  finance: {
    s1Questions: [
      { en: 'How do you usually keep track of your monthly spending?', vi: 'Bạn thường theo dõi chi tiêu hằng tháng bằng cách nào?', frameEn: 'I usually track my spending by … so I know where it goes.' },
      { en: 'What is one purchase you never regret spending a little extra on?', vi: 'Có khoản chi nào mà bạn sẵn sàng trả nhỉnh hơn một chút và không bao giờ thấy tiếc không?', frameEn: 'I never regret spending a bit more on … because …' },
      { en: 'Have you set a savings goal for this year?', vi: 'Năm nay bạn có đặt một mục tiêu tiết kiệm cụ thể nào không?', frameEn: 'This year I’m trying to set aside money for …' },
    ],
    s2SingleEn: 'Look at the personal finance scene and talk about how reviewing your budget calmly once a month changes your daily spending habits.',
    s2SingleVi: 'Quan sát khung cảnh quản lý tài chính cá nhân và chia sẻ việc ngồi xem lại ngân sách mỗi tháng giúp thay đổi thói quen chi tiêu ra sao.',
    s2CompareEn: 'Compare planning your budget carefully at home versus making quick everyday buying decisions at the store. Where do most people overspend?',
    s2CompareVi: 'So sánh việc lập kế hoạch ngân sách kỹ lưỡng ở nhà với việc quyết định mua sắm nhanh ngoài cửa hàng. Mọi người thường dễ chi quá tay ở đâu nhất?',
    s2GuideEn: ['Compare calm monthly planning with impulse in-store buying', 'Mention small recurring costs that add up quietly', 'Share one smart money rule that works for you'],
    s2GuideVi: ['So sánh sự tỉnh táo khi lập ngân sách với cảm hứng mua nhanh tại quầy', 'Nhắc tới các khoản chi nhỏ lặp lại dễ cộng dồn', 'Chia sẻ 1 nguyên tắc quản lý tiền hiệu quả của bạn'],
    s3Partner: 'Nam',
    s3ScenarioEn: 'You and Nam want to save 20% more over the next 6 months without feeling miserable. Compare the 3 money habits below and agree on the most sustainable one.',
    s3ScenarioVi: 'Bạn và Nam muốn tiết kiệm thêm 20% trong 6 tháng tới mà không thấy quá gò bó. Cùng cân nhắc 3 thói quen dưới đây để chọn cách bền vững nhất.',
    s3Options: [
      { id: 'a', titleEn: 'Auto-transfer savings on payday', titleVi: 'Tự động trích tiền tiết kiệm ngay ngày nhận lương', proEn: 'Effortless, removes daily willpower', conEn: 'Needs realistic monthly cap', sceneSrc: '/assets/lessons/finance.jpg' },
      { id: 'b', titleEn: 'Cook more meals & limit impulse delivery', titleVi: 'Nấu ăn tại nhà nhiều hơn & giảm đặt đồ ăn', proEn: 'Healthier and cuts biggest flexible cost', conEn: 'Takes extra grocery & prep time', sceneSrc: '/assets/lessons/shopping.jpg' },
      { id: 'c', titleEn: 'Audit & cancel unused subscriptions', titleVi: 'Rà soát và hủy các gói thuê bao ít dùng', proEn: 'Instant painless savings every month', conEn: 'Smaller total impact on its own', sceneSrc: '/assets/lessons/office.jpg' },
    ],
    s3Turns: [
      { partnerAudioEn: 'I want to save more over the next six months without hating every weekend. Which of these three habits actually sticks?', partnerVi: 'Mình muốn tiết kiệm thêm trong 6 tháng tới mà vẫn sống thoải mái. Trong 3 cách này bạn thấy cách nào dễ duy trì lâu nhất?', yourGoalEn: 'Choose the most sustainable habit and explain why.', yourGoalVi: 'Chọn thói quen bền nhất và nêu lý do.', frameEn: 'For me, … sticks best because …' },
      { partnerAudioEn: 'Nice—what about unexpected costs like gifts, repairs, or travel so they don’t blow up the budget?', partnerVi: 'Hay đấy—thế còn những khoản phát sinh như quà cáp, sửa đồ hay đi lại thì sao để không vỡ kế hoạch?', yourGoalEn: 'Suggest a small separate buffer fund.', yourGoalVi: 'Gợi ý tách riêng một quỹ dự phòng nhỏ.', frameEn: 'Set aside a small monthly buffer just for surprises so your core savings stay untouched.' },
      { partnerAudioEn: 'That feels totally doable. Let’s check back in 30 days to see how much we saved!', partnerVi: 'Nghe khả thi thật đấy. 30 ngày nữa mình cùng kiểm tra lại xem tiết kiệm được bao nhiêu nhé!', yourGoalEn: 'Wrap up enthusiastically.', yourGoalVi: 'Chốt gọn đầy động lực.', frameEn: 'Deal—let’s review our numbers after one month and adjust if needed.' },
    ],
    s4Prompts: [
      { tagEn: 'Money & Peace of Mind', tagVi: 'Tài chính & sự an tâm', questionEn: 'Why do many smart adults avoid looking closely at their monthly bank statements?', questionVi: 'Vì sao nhiều người trưởng thành lại ngại ngồi xem kỹ sao kê chi tiêu hằng tháng của mình?', anglesEn: ['Fear of feeling guilty about small treats', 'Lack of a simple visual system', 'How clarity actually lowers stress'] },
      { tagEn: 'Value vs. Price', tagVi: 'Giá trị so với giá tiền', questionEn: 'What is the difference between being smart with money and simply buying the cheapest option?', questionVi: 'Sự khác nhau giữa chi tiêu thông minh và chỉ chọn món rẻ nhất là gì?', anglesEn: ['Durability, health, and time saved', 'Cost per use over years', 'A concrete example'] },
      { tagEn: 'Pushback Reply', tagVi: 'Phản hồi góc nhìn ngược', questionEn: 'Someone says young people shouldn’t stress about budgeting and should just focus on earning more. How do you answer?', questionVi: 'Có người bảo người trẻ đừng quá bận tâm tiết kiệm mà chỉ cần tập trung kiếm nhiều tiền hơn. Bạn phản hồi sao?', anglesEn: ['Agree growing income has huge upside', 'Warn that lifestyle inflation eats raises if habits stay sloppy', 'Recommend growing income while keeping simple guardrails'] },
    ],
  },
};

// ============================================================
// S1: PERSONAL Q&A (A0 -> Early B1)
// ============================================================
export interface PersonalQaItem {
  id: string;
  questionEn: string;
  questionVi: string;
  starterFrameEn: string;
  sampleAnswerEn: string;
}

function inferQuestionVi(questionEn: string, fallbackVi: string): string {
  const q = questionEn.toLowerCase();
  if (/how old are you/.test(q)) return 'Bạn bao nhiêu tuổi?';
  if (/what('s| is) your name/.test(q)) return 'Bạn tên là gì?';
  if (/where are you from/.test(q)) return 'Bạn đến từ đâu?';
  if (/where do you live/.test(q)) return 'Bạn đang sống ở đâu?';
  if (/what do you do|your job|work/.test(q)) return 'Công việc hiện tại của bạn là gì?';
  if (/how are you/.test(q)) return 'Hôm nay bạn thế nào?';
  if (/what time/.test(q)) return 'Bạn thường làm việc này lúc mấy giờ?';
  if (/how much/.test(q)) return 'Cái này giá bao nhiêu?';
  if (/where is/.test(q)) return 'Địa điểm này ở đâu?';
  if (/would you like|can i get|what.*order/.test(q)) return 'Bạn muốn gọi món hay chọn gì?';
  if (/how about you|and you/.test(q)) return 'Còn bạn thì sao?';
  return fallbackVi;
}

function buildStarterFromAnswer(answerEn: string, patternTemplate?: string): string {
  if (patternTemplate && patternTemplate.trim().length >= 4 && !patternTemplate.includes('?')) {
    return patternTemplate.trim();
  }
  const clean = answerEn.trim();
  // Replace specific numbers/names inside short A0 answers with helpful bracketed slots
  if (/^i['’]?m\s+(?:twenty|thirty|forty|fifty|\d{2})/i.test(clean)) {
    return /years old/i.test(clean) ? "I'm [your age] years old." : "I'm [your age].";
  }
  const words = clean.split(/\s+/);
  if (words.length <= 3) return clean;
  return `${words.slice(0, 3).join(' ')} …`;
}

function deriveQuestionForPattern(
  template: string,
  exampleEn: string,
  exampleVi: string,
  lessonTitleEn: string,
  lessonTitleVi: string
): { qEn: string; qVi: string; frameEn: string; sampleEn: string } {
  const cleanEx = exampleEn.trim();
  const cleanTpl = template.trim();
  const normLower = `${cleanTpl} ${cleanEx}`.toLowerCase().replace(/[\u2018\u2019]/g, "'");

  // Multi-sentence full self-introduction or assembly paragraph
  const sentenceCount = cleanEx.split(/[.!?]+/).filter((s) => s.trim().length >= 3).length;
  if (sentenceCount >= 3) {
    return {
      qEn: `Introduce yourself or summarize in 3–4 short sentences (${lessonTitleEn}).`,
      qVi: `Nói liền 3–4 câu ngắn hoàn chỉnh theo chủ đề "${lessonTitleVi}".`,
      frameEn: cleanTpl.includes('[')
        ? cleanTpl
        : "Hi! My name is [Name]. I'm from [Country], and I live in [City]…",
      sampleEn: cleanEx,
    };
  }

  // If the pattern or example itself is a Q&A pair separated by — or ?
  if (cleanEx.includes('?') && /[—–-]\s*/.test(cleanEx)) {
    const [qPart, aPart] = cleanEx.split(/\?\s*[—–-]?\s*/);
    if (qPart && aPart && aPart.trim().length >= 3) {
      const qEn = `${qPart.trim()}?`;
      return {
        qEn,
        qVi: inferQuestionVi(qEn, `Trả lời tự nhiên bằng mẫu câu: "${cleanTpl}"`),
        frameEn: buildStarterFromAnswer(aPart.trim()),
        sampleEn: aPart.trim(),
      };
    }
  }

  // If the example is a two-speaker greeting/reply separated by " — " (e.g. "Nice to meet you, Linh! — Nice to meet you too.")
  if (/\s+[—–]\s+/.test(cleanEx)) {
    const [promptPart, replyPart] = cleanEx.split(/\s+[—–]\s+/);
    if (promptPart && replyPart && replyPart.trim().length >= 3) {
      return {
        qEn: `${promptPart.trim()} (Give a natural reply)`,
        qVi: `Đáp lại tự nhiên câu: "${promptPart.trim()}"`,
        frameEn: buildStarterFromAnswer(replyPart.trim()),
        sampleEn: replyPart.trim(),
      };
    }
  }

  // Clean multi-example '·' strings (e.g. "How much is this shirt? · How much are these shoes?")
  const primaryEx = cleanEx.includes('·') ? cleanEx.split(/\s*·\s*/)[0].trim() : cleanEx;
  const primaryTpl = cleanTpl.includes('·') ? cleanTpl.split(/\s*·\s*/)[0].trim() : cleanTpl;
  const normPrimaryLower = primaryEx.toLowerCase();

  // If the pattern or example itself is a standalone question (not a Q&A pair), keep it as a question-practice prompt
  if ((primaryTpl.endsWith('?') || primaryEx.endsWith('?')) && !/\?\s*[—–-]\s*\S/.test(primaryEx)) {
    return {
      qEn: `Practice asking this question aloud and giving your own short reply: "${primaryEx}"`,
      qVi: `Nói to câu hỏi hôm nay rồi tự trả lời theo ý bạn: "${exampleVi ? exampleVi.split(/\s*·\s*/)[0].trim() : primaryEx}"`,
      frameEn: primaryTpl,
      sampleEn: primaryEx,
    };
  }

  if (/years old|how old|\bi'm\s+(?:twenty|thirty|forty|fifty|\d{2})\b/.test(normPrimaryLower)) {
    return {
      qEn: 'How old are you?',
      qVi: 'Bạn bao nhiêu tuổi? (Trả lời thành câu đầy đủ bằng mẫu hôm nay)',
      frameEn: primaryTpl.includes('[') ? primaryTpl : "I'm [your age] years old.",
      sampleEn: primaryEx,
    };
  }
  if (/my name is|\bi'm\s+[a-z]+\b.*nice to meet|^(?:hi|hello),?\s+i'm\b/.test(normPrimaryLower)) {
    return {
      qEn: "Hi! What's your name?",
      qVi: 'Chào bạn! Bạn tên là gì?',
      frameEn: primaryTpl.includes('[') ? primaryTpl : "Hi, I'm [your name].",
      sampleEn: primaryEx,
    };
  }
  if (/from vietnam|i'm from|i live in/.test(normPrimaryLower)) {
    const isLive = /live in/.test(normPrimaryLower);
    return {
      qEn: isLive ? 'Where do you live right now?' : 'Where are you from?',
      qVi: isLive ? 'Hiện tại bạn đang sống ở đâu?' : 'Bạn đến từ đâu?',
      frameEn: primaryTpl,
      sampleEn: primaryEx,
    };
  }
  if (/\b(?:i'm a (?:designer|teacher|student|engineer|developer|doctor|nurse|manager|coordinator|worker|marketer|freelancer|writer|accountant|chef|barista|salesperson|analyst|consultant|director|founder)|i'm an (?:office|engineer|accountant|artist|architect|analyst)|i work at |i work as |office worker|designer)\b/.test(normPrimaryLower)) {
    return {
      qEn: 'What do you do for work or study?',
      qVi: 'Công việc hoặc việc học hiện tại của bạn là gì?',
      frameEn: primaryTpl.includes('[') ? primaryTpl : "I'm a / an [your job].",
      sampleEn: primaryEx,
    };
  }
  if (/brother|sister|father|mother|parents|family/.test(normPrimaryLower) && /\b(twenty|thirty|forty|fifty|\d{2})\b/.test(normPrimaryLower)) {
    return {
      qEn: 'How old is someone in your family or a close friend?',
      qVi: 'Một người thân trong gia đình hoặc bạn thân của bạn bao nhiêu tuổi?',
      frameEn: 'My [brother / sister / friend] is [age] years old.',
      sampleEn: primaryEx,
    };
  }
  if (/wake up|get up|breakfast|morning|every day|finish work|sleep|at \d/.test(normPrimaryLower)) {
    return {
      qEn: `Tell me about your daily schedule (${lessonTitleEn}).`,
      qVi: `Chia sẻ ngắn về lịch sinh hoạt của bạn (${lessonTitleVi}).`,
      frameEn: primaryTpl,
      sampleEn: primaryEx,
    };
  }

  return {
    qEn: `Say a true sentence about yourself for "${lessonTitleEn}" using today’s pattern.`,
    qVi: `Nói một câu thật về bản thân theo chủ đề "${lessonTitleVi}" bằng mẫu câu hôm nay.`,
    frameEn: cleanTpl.includes('[') ? cleanTpl : buildStarterFromAnswer(cleanEx),
    sampleEn: cleanEx,
  };
}

const VI_BRACKET_TO_EN: Array<[RegExp, string]> = [
  [/\[tên của bạn\]/gi, '[your name]'],
  [/\[đất nước\s*\/\s*quê quán\]/gi, '[your country / hometown]'],
  [/\[thành phố\]/gi, '[your city]'],
  [/\[nghề nghiệp\]/gi, '[your job]'],
  [/\[công ty\s*\/\s*nơi làm việc\]/gi, '[your company / workplace]'],
  [/\[tuổi\]/gi, '[your age]'],
  [/\[số tuổi\]/gi, '[your age]'],
  [/\[giờ\]/gi, '[time]'],
  [/\[địa điểm\]/gi, '[place]'],
  [/\[món ăn\]/gi, '[food / drink]'],
  [/\[sở thích\]/gi, '[hobby]'],
];

const VI_DIACRITIC_QA_RE = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

function sanitizeEnglishStarterFrame(rawFrame: string, sampleEn: string): string {
  let clean = rawFrame.trim();
  for (const [re, en] of VI_BRACKET_TO_EN) {
    clean = clean.replace(re, en);
  }
  // If the frame still contains Vietnamese prose (e.g. a VI coaching note), rebuild a clean EN starter from sampleEn
  if (!clean || VI_DIACRITIC_QA_RE.test(clean)) {
    return buildStarterFromAnswer(sampleEn);
  }
  return clean;
}

export function buildPersonalQa(lesson: LessonDay, _profile: LessonDifficultyProfile): PersonalQaItem[] {
  const items: PersonalQaItem[] = [];
  const seenQuestions = new Set<string>();
  const seenAnswers = new Set<string>();

  const pushItem = (qEn: string, qVi: string, frameEn: string, sampleEn: string) => {
    const normQ = qEn.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normA = sampleEn.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!qEn.trim() || !sampleEn.trim()) return;
    if (seenQuestions.has(normQ)) return;
    if (items.length > 0 && seenAnswers.has(normA)) return;
    seenQuestions.add(normQ);
    seenAnswers.add(normA);
    const safeSample = sampleEn.trim();
    const safeFrame = sanitizeEnglishStarterFrame(frameEn, safeSample);
    items.push({
      id: `${lesson.id}-s1-${items.length + 1}`,
      questionEn: qEn.trim(),
      questionVi: qVi.trim(),
      starterFrameEn: safeFrame,
      sampleAnswerEn: safeSample,
    });
  };

  // 1. Authored Speed Drill Q&A from THIS exact lesson (100% matched Q + A!)
  if (lesson.speedDrill && lesson.speedDrill.length > 0) {
    for (const sd of lesson.speedDrill) {
      if (items.length >= 3) break;
      pushItem(
        sd.questionEn,
        sd.questionVi,
        buildStarterFromAnswer(sd.modelAnswerEn),
        sd.modelAnswerEn
      );
    }
  }

  // 2. Direct Q -> A pairs inside THIS lesson's audioScript
  for (let i = 0; i < lesson.audioScript.length - 1 && items.length < 3; i++) {
    const cur = lesson.audioScript[i]?.text?.trim() || '';
    const next = lesson.audioScript[i + 1]?.text?.trim() || '';
    if (cur.endsWith('?') && !next.endsWith('?') && next.split(/\s+/).length >= 2) {
      const matchingPattern = lesson.patterns.find((p) => {
        const key = p.exampleEn.toLowerCase().split(/\s+/).slice(0, 2).join(' ');
        return key.length >= 4 && next.toLowerCase().includes(key);
      });
      pushItem(
        cur,
        inferQuestionVi(cur, `Trả lời câu hỏi thực tế trong bài "${lesson.title.vi}"`),
        buildStarterFromAnswer(next, matchingPattern?.template),
        next
      );
    }
  }

  // 3. Direct Q&A pairs embedded in vocab examples (e.g. "How old are you? — I'm twenty-six.")
  for (const v of lesson.vocab) {
    if (items.length >= 3) break;
    const ex = v.exampleEn?.trim() || '';
    if (ex.includes('?') && /[—–-]/.test(ex)) {
      const derived = deriveQuestionForPattern(
        lesson.patterns[0]?.template || v.word,
        ex,
        v.exampleVi || v.meaningVi,
        lesson.title.en,
        lesson.title.vi
      );
      pushItem(derived.qEn, derived.qVi, derived.frameEn, derived.sampleEn);
    }
  }

  // 4. Directly derive matching personal prompts from THIS lesson's own sentence patterns
  for (const p of lesson.patterns) {
    if (items.length >= 3) break;
    const derived = deriveQuestionForPattern(
      p.template,
      p.exampleEn,
      p.exampleVi,
      lesson.title.en,
      lesson.title.vi
    );
    pushItem(derived.qEn, derived.qVi, derived.frameEn, derived.sampleEn);
  }

  // 5. Derive from natural first-person / personal vocab examples (skip isolated drill fragments like "Fifteen minutes, fifty people.")
  for (const v of lesson.vocab) {
    if (items.length >= 3) break;
    const ex = v.exampleEn?.trim() || '';
    if (ex.split(/\s+/).length < 3 || v.word.includes('/')) continue;
    if (!/\b(i|i'm|i’m|my|we|you)\b/i.test(ex)) continue;
    const derived = deriveQuestionForPattern(
      v.word,
      ex,
      v.exampleVi || v.meaningVi,
      lesson.title.en,
      lesson.title.vi
    );
    pushItem(derived.qEn, derived.qVi, derived.frameEn, derived.sampleEn);
  }

  // 6. Final slot: Today's own Daily Voice Mission (100% matched to THIS day!)
  if (items.length < 3 && lesson.dailyMission?.voicePromptEn) {
    const vp = lesson.dailyMission.voicePromptEn.trim();
    const rawFallbackSample = lesson.patterns[0]?.exampleEn || vp;
    const cleanFallbackSample = rawFallbackSample.includes('·')
      ? rawFallbackSample.split(/\s*·\s*/)[0].trim()
      : rawFallbackSample;
    pushItem(
      `Put today’s lesson together: ${lesson.title.en}`,
      lesson.dailyMission.voicePromptVi || `Ghép hoàn chỉnh mẫu nói của bài "${lesson.title.vi}"`,
      vp,
      cleanFallbackSample
    );
  }

  return items.slice(0, 3);
}

// ============================================================
// S2: SOLO SPEAKING BY 1 OR 2 REAL PHOTOS (A2 -> C2)
// ============================================================
export interface PhotoSpeakingTask {
  photos: Array<{ src: string; fallbackSrc: string; captionEn: string; captionVi: string }>;
  promptEn: string;
  promptVi: string;
  guidePointsEn: string[];
  guidePointsVi: string[];
}

export function buildPhotoSpeaking(lesson: LessonDay, profile: LessonDifficultyProfile): PhotoSpeakingTask {
  const primaryScene = getLessonScene(lesson);
  const pack = DOMAIN_PACKS[primaryScene.key] || DOMAIN_PACKS.meeting;

  const photos = [
    {
      src: primaryScene.src,
      fallbackSrc: primaryScene.src,
      captionEn: `Scene A · ${primaryScene.labelEn}`,
      captionVi: `Ảnh A · ${primaryScene.labelVi}`,
    },
  ];

  if (profile.photoCountForS2 === 2) {
    const contrastScene = SCENE_BY_KEY[primaryScene.contrastKey] || LOCAL_SCENES[8];
    photos.push({
      src: contrastScene.src,
      fallbackSrc: contrastScene.src,
      captionEn: `Scene B · ${contrastScene.labelEn}`,
      captionVi: `Ảnh B · ${contrastScene.labelVi}`,
    });

    return {
      photos,
      promptEn: `${pack.s2CompareEn} (${profile.soloSpeakingSec}s — use today’s key phrases naturally.)`,
      promptVi: `${pack.s2CompareVi} (Nói trong ${profile.soloSpeakingSec} giây, lồng ghép tự nhiên các cụm từ của bài.)`,
      guidePointsEn: pack.s2GuideEn,
      guidePointsVi: pack.s2GuideVi,
    };
  }

  return {
    photos,
    promptEn: `${pack.s2SingleEn} (${profile.soloSpeakingSec}s)`,
    promptVi: `${pack.s2SingleVi} (Nói trong ${profile.soloSpeakingSec} giây)`,
    guidePointsEn: [
      'Describe what is happening in the scene in 1–2 sentences',
      'Share how it connects to your own routine, work, or study',
      'Use at least 2–3 key phrases from today’s lesson',
    ],
    guidePointsVi: [
      'Mô tả nhanh điều đang diễn ra trong ảnh bằng 1–2 câu',
      'Liên hệ với trải nghiệm đời sống, công việc hoặc học tập của bạn',
      'Lồng ghép tự nhiên ít nhất 2–3 cụm từ trong bài hôm nay',
    ],
  };
}

// ============================================================
// S3: PAIR DISCUSSION TASK BY OPTIONS / PHOTOS (A1+ -> Mid C1)
// ============================================================
export interface PairDiscussionOption {
  id: string;
  titleEn: string;
  titleVi: string;
  proEn: string;
  conEn: string;
  sceneSrc: string;
}

export interface JumpInDialogueLine {
  speaker: 'A' | 'B';
  name: string;
  textEn: string;
  textVi: string;
}

export interface PairDiscussionTask {
  scenarioEn: string;
  scenarioVi: string;
  partnerName: string;
  jumpInTitleEn: string;
  jumpInTitleVi: string;
  jumpInLines: JumpInDialogueLine[];
  resolvedOutcomeEn: string;
  resolvedOutcomeVi: string;
  options: PairDiscussionOption[];
  turns: Array<{
    step: number;
    partnerAudioEn: string;
    partnerVi: string;
    yourGoalEn: string;
    yourGoalVi: string;
    frameEn: string;
  }>;
}

const JUMP_IN_OPENERS: Partial<
  Record<
    SceneAsset['key'],
    {
      titleEn: string;
      titleVi: string;
      colleague: string;
      line1En: string;
      line1Vi: string;
      line2En: string;
      line2Vi: string;
      outcomeEn: string;
      outcomeVi: string;
    }
  >
> = {
  meeting: {
    titleEn: 'Live snag: Room B is double-booked 10 mins before the meeting',
    titleVi: 'Tình huống nóng: Phòng họp B bị đặt trùng lịch trước giờ họp 10 phút',
    colleague: 'Leo',
    line1En: 'Hey, quick problem — our regular meeting room just got double-booked and the client arrives in ten minutes.',
    line1Vi: 'Này, có trục trặc gấp — phòng họp quen vừa bị đặt trùng lịch mà khách 10 phút nữa tới rồi.',
    line2En: 'Good thing you just walked in! We narrowed it down to three backup options — can you step in and help us lock one down?',
    line2Vi: 'May quá bạn vừa tới kịp! Tụi mình lọc ra 3 phương án dự phòng rồi — bạn vào cuộc chốt giúp 1 hướng nhé?',
    outcomeEn: 'Crisis handled! You stepped in mid-conversation, weighed the trade-offs, and locked in a clear backup plan on time.',
    outcomeVi: 'Chốt việc ngon lành! Bạn đã vào cuộc giữa chừng, cân nhắc ưu nhược và chốt kịp phương án thay thế.',
  },
  office: {
    titleEn: 'Live snag: Deadline moved up and the team needs a fast plan',
    titleVi: 'Tình huống nóng: Deadline bị đẩy sớm, team cần chốt phương án gấp',
    colleague: 'Maya',
    line1En: 'Wait — the manager just moved our delivery check to tomorrow morning, and two tasks are still half done.',
    line1Vi: 'Khoan đã — quản lý vừa dời lịch duyệt sang sáng mai mà còn 2 đầu việc đang làm dở.',
    line2En: 'Oh, you’re right here! We’re stuck deciding between three ways to handle this — jump in and tell us what you’d pick.',
    line2Vi: 'Ồ bạn ở ngay đây rồi! Tụi mình đang phân vân 3 cách xử lý — bạn vào chốt cùng tụi mình đi.',
    outcomeEn: 'Sorted! You stepped into an urgent workplace clash and landed on a realistic plan everyone can follow.',
    outcomeVi: 'Xong việc! Bạn đã xử lý pha đổi deadline bất ngờ và chốt được hướng làm rõ ràng cho cả nhóm.',
  },
  cafe: {
    titleEn: 'Live snag: Your usual café is packed and noisy right before a catch-up',
    titleVi: 'Tình huống nóng: Quán quen đông kín chỗ ngay lúc chuẩn bị hẹn gặp',
    colleague: 'Chloe',
    line1En: 'Uh-oh, look inside — every single table is taken and the espresso machine is super loud today.',
    line1Vi: 'Ôi thôi nhìn vào trong kìa — kín hết bàn mà hôm nay máy pha cà phê ồn quá trời.',
    line2En: 'Hey, glad you made it! We have three quick backup spots nearby — help us pick one so we can sit down soon.',
    line2Vi: 'A bạn tới rồi! Có 3 chỗ gần đây tụi mình đang cân nhắc — bạn chọn giúp 1 chỗ để tụi mình ngồi sớm nhé.',
    outcomeEn: 'Nice save! Everyone agreed on your pick and you’re all set to relax and catch up.',
    outcomeVi: 'Chốt kèo mượt mà! Mọi người đều ưng lựa chọn của bạn và có ngay chỗ ngồi thoải mái.',
  },
  food: {
    titleEn: 'Live snag: The restaurant lost your group reservation',
    titleVi: 'Tình huống nóng: Nhà hàng bị sót đặt bàn của nhóm ngay giờ ăn tối',
    colleague: 'Alex',
    line1En: 'Wait a second — the host says our reservation isn’t on tonight’s list and the wait is forty minutes.',
    line1Vi: 'Khoan đã — lễ tân bảo tối nay không có tên đặt bàn của mình và phải chờ 40 phút.',
    line2En: 'Hey, everyone’s starving! You’re great at deciding fast — jump in and help us choose between these three options.',
    line2Vi: 'Này cả nhóm đang đói meo rồi! Bạn quyết nhanh lắm — vào chọn giúp tụi mình 1 trong 3 phương án này nhé.',
    outcomeEn: 'Dinner saved! You steered the group away from a 40-minute wait and locked in a great meal plan.',
    outcomeVi: 'Cứu nguyên bữa tối! Bạn đã giúp cả nhóm né cảnh chờ 40 phút và chốt bàn ăn ngon lành.',
  },
  airport: {
    titleEn: 'Live snag: Connecting flight delayed two hours',
    titleVi: 'Tình huống nóng: Chuyến bay nối chuyến vừa báo trễ 2 tiếng',
    colleague: 'Minh',
    line1En: 'Did you hear the gate announcement? Our connecting flight just got delayed by two full hours.',
    line1Vi: 'Bạn có nghe loa ở cổng báo không? Chuyến nối chuyến của tụi mình vừa bị trễ hẳn 2 tiếng.',
    line2En: 'We need to decide what to do right now before the lines get long — step in and tell me which option makes the most sense.',
    line2Vi: 'Tụi mình cần chốt ngay trước khi quầy xếp hàng dài — bạn vào cuộc chọn giúp phương án hợp lý nhất đi.',
    outcomeEn: 'Smooth travel recovery! You calmly handled the flight delay and locked in your next move.',
    outcomeVi: 'Xử lý sự cố sân bay cực mượt! Bạn đã bình tĩnh chọn hướng đi tối ưu cho cả chuyến.',
  },
  directions: {
    titleEn: 'Live snag: Main road closed due to rain & heavy traffic',
    titleVi: 'Tình huống nóng: Đường chính kẹt cứng vì mưa ngay lúc cần đi gấp',
    colleague: 'David',
    line1En: 'Look at the map — the main bridge is completely backed up and we’ll be twenty minutes late if we stay in this lane.',
    line1Vi: 'Nhìn bản đồ kìa — cầu chính kẹt cứng luôn, đi tiếp hướng này chắc trễ 20 phút mất.',
    line2En: 'You know this area better — jump in and help us decide which route to switch to right now.',
    line2Vi: 'Bạn rành khu này hơn — vào chốt giúp tụi mình đổi sang hướng nào ngay bây giờ nhé.',
    outcomeEn: 'Right on time! Your quick route change got everyone there without the traffic headache.',
    outcomeVi: 'Kịp giờ chuẩn chỉnh! Pha đổi lộ trình nhanh của bạn đã giúp cả nhóm thoát kẹt xe.',
  },
  fix: {
    titleEn: 'Live snag: Equipment broke down right before a customer handover',
    titleVi: 'Tình huống nóng: Sự cố phát sinh ngay sát giờ bàn giao',
    colleague: 'Hannah',
    line1En: 'We just hit a snag — the main unit stopped working and the customer is checking in within the hour.',
    line1Vi: 'Tụi mình vừa gặp sự cố — thiết bị chính ngừng chạy mà khách chưa đầy 1 tiếng nữa tới nhận.',
    line2En: 'Thank goodness you’re here! Look at these three quick fixes and help us commit to the safest one.',
    line2Vi: 'May quá có bạn ở đây! Xem nhanh 3 phương án chữa cháy này rồi chốt giúp cách an toàn nhất nhé.',
    outcomeEn: 'Problem solved! You stepped into a tense moment and agreed on a practical fix.',
    outcomeVi: 'Gỡ rối thành công! Bạn đã vào cuộc rất kịp lúc và chốt phương án xử lý thuyết phục.',
  },
};

export function buildPairDiscussion(lesson: LessonDay, _profile: LessonDifficultyProfile): PairDiscussionTask {
  const scene = getLessonScene(lesson);
  const pack = DOMAIN_PACKS[scene.key] || DOMAIN_PACKS.meeting;
  const opener = JUMP_IN_OPENERS[scene.key] || {
    titleEn: `Live situation: Stepping in mid-conversation with ${pack.s3Partner}`,
    titleVi: `Tình huống đang diễn ra: Vào cuộc giữa chừng cùng ${pack.s3Partner}`,
    colleague: pack.s3Partner === 'Alex' ? 'Maya' : 'Leo',
    line1En: `Hey, we’re right in the middle of deciding on this — ${pack.s3ScenarioEn}`,
    line1Vi: `Này, tụi mình đang dở dang bàn chuyện này — ${pack.s3ScenarioVi}`,
    line2En: `Good timing! Can you jump in, pick the option you prefer, and help us wrap this up in a couple of minutes?`,
    line2Vi: `Bạn tới đúng lúc quá! Bạn vào cuộc chọn 1 phương án rồi cùng chốt nhanh trong 2–3 lượt nói nhé?`,
    outcomeEn: `Wrapped up cleanly! You stepped into the conversation with ${pack.s3Partner} and closed a practical plan.`,
    outcomeVi: `Chốt việc xong xuôi! Bạn đã vào cuộc giữa chừng cùng ${pack.s3Partner} và thống nhất được phương án rõ ràng.`,
  };

  return {
    scenarioEn: pack.s3ScenarioEn,
    scenarioVi: pack.s3ScenarioVi,
    partnerName: pack.s3Partner,
    jumpInTitleEn: opener.titleEn,
    jumpInTitleVi: opener.titleVi,
    jumpInLines: [
      {
        speaker: 'A',
        name: opener.colleague,
        textEn: opener.line1En,
        textVi: opener.line1Vi,
      },
      {
        speaker: 'B',
        name: pack.s3Partner,
        textEn: opener.line2En,
        textVi: opener.line2Vi,
      },
    ],
    resolvedOutcomeEn: opener.outcomeEn,
    resolvedOutcomeVi: opener.outcomeVi,
    options: pack.s3Options,
    turns: pack.s3Turns.map((t, idx) => ({
      step: idx + 1,
      ...t,
    })),
  };
}

// ============================================================
// S4: EXTENDED OPINION, REASONS & PUSHBACK (B1+ -> C2)
// ============================================================
export interface ExtendedDiscussionPrompt {
  id: string;
  tagEn: string;
  tagVi: string;
  questionEn: string;
  questionVi: string;
  angleHintsEn: string[];
  targetSec: number;
}

export function buildExtendedDiscussion(
  lesson: LessonDay,
  profile: LessonDifficultyProfile
): ExtendedDiscussionPrompt[] {
  const sec = profile.followUpSec || 35;
  const scene = getLessonScene(lesson);
  const pack = DOMAIN_PACKS[scene.key] || DOMAIN_PACKS.meeting;
  const keyTerms = lesson.vocab
    .slice(0, 3)
    .map((v) => v.word.split('/')[0].trim())
    .filter(Boolean);

  // Anchor Prompt 1 directly to THIS specific lesson's topic, goal & vocabulary
  const lessonSpecificPrompt: ExtendedDiscussionPrompt = {
    id: `${lesson.id}-s4-1`,
    tagEn: 'Today’s Topic',
    tagVi: 'Trọng tâm bài hôm nay',
    questionEn: `In your real work or daily life, what matters most when dealing with ${lesson.title.en.toLowerCase()}? Give a concrete example.`,
    questionVi: `Trong công việc hoặc đời sống thực tế của bạn, điều gì quan trọng nhất khi xử lý chủ đề "${lesson.title.vi}"? Nêu 1 ví dụ cụ thể.`,
    angleHintsEn: [
      `Goal focus: ${lesson.goal.en}`,
      keyTerms.length > 0 ? `Weave in naturally: ${keyTerms.join(' · ')}` : 'Share one real example from experience',
      'Weigh one clear upside and one realistic trade-off',
    ],
    targetSec: sec,
  };

  const domainFollowUps = pack.s4Prompts.slice(0, 2).map((p, idx) => ({
    id: `${lesson.id}-s4-${idx + 2}`,
    tagEn: p.tagEn,
    tagVi: p.tagVi,
    questionEn: p.questionEn,
    questionVi: p.questionVi,
    angleHintsEn: p.anglesEn,
    targetSec: sec,
  }));

  return [lessonSpecificPrompt, ...domainFollowUps];
}
