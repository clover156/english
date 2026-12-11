import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageSquareHeart, Pencil, Send, Star } from 'lucide-react';
import { LanguageMode, LessonDay } from '../types/curriculum';
import {
  LessonReviewDifficulty,
  LessonReviewTag,
  auth,
  fetchMyLessonReview,
  submitLessonReviewCloud,
  submitLessonReviewDirect,
} from '../lib/firebase';

interface LessonFeedbackCardProps {
  lesson: LessonDay;
  languageMode: LanguageMode;
  learnerName?: string;
  learnerEmail?: string | null;
}

interface LocalCachedReview {
  rating: number;
  difficulty: LessonReviewDifficulty;
  tags: LessonReviewTag[];
  comment: string;
  updatedAtMs: number;
}

const LOCAL_REVIEW_KEY = 'escapeless-lesson-reviews-v1';

const RATING_LABELS: Record<number, { vi: string; en: string }> = {
  1: { vi: 'Chưa ổn, cần chỉnh nhiều', en: 'Needs major work' },
  2: { vi: 'Hơi khó theo dõi', en: 'A bit hard to follow' },
  3: { vi: 'Tạm ổn, có thể rõ hơn', en: 'Okay, could be clearer' },
  4: { vi: 'Dễ hiểu và hữu ích', en: 'Clear and helpful' },
  5: { vi: 'Rất thích và dễ áp dụng', en: 'Loved it, very practical' },
};

const DIFFICULTY_OPTIONS: Array<{ id: LessonReviewDifficulty; vi: string; en: string }> = [
  { id: 'too_easy', vi: 'Hơi dễ', en: 'Too easy' },
  { id: 'just_right', vi: 'Vừa sức', en: 'Just right' },
  { id: 'too_hard', vi: 'Hơi khó', en: 'Too hard' },
];

const TAG_OPTIONS: Array<{ id: LessonReviewTag; vi: string; en: string }> = [
  { id: 'audio', vi: 'Giọng đọc / Audio', en: 'Audio & Voice' },
  { id: 'vocab', vi: 'Từ vựng & ví dụ', en: 'Vocab & Examples' },
  { id: 'pronunciation', vi: 'Chỉnh phát âm', en: 'Pronunciation' },
  { id: 'exercises', vi: 'Bài tập thực hành', en: 'Practice Drills' },
  { id: 'pace', vi: 'Thời lượng bài', en: 'Lesson Length' },
  { id: 'typo_bug', vi: 'Lỗi chữ / Giao diện', en: 'Typo / UI Issue' },
];

function readLocalReview(lessonId: string): LocalCachedReview | null {
  try {
    const raw = localStorage.getItem(LOCAL_REVIEW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, LocalCachedReview>;
    return parsed?.[lessonId] || null;
  } catch {
    return null;
  }
}

function writeLocalReview(lessonId: string, review: LocalCachedReview): void {
  try {
    const raw = localStorage.getItem(LOCAL_REVIEW_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, LocalCachedReview>) : {};
    parsed[lessonId] = review;
    localStorage.setItem(LOCAL_REVIEW_KEY, JSON.stringify(parsed));
  } catch {
    // ignore quota errors
  }
}

export const LessonFeedbackCard: React.FC<LessonFeedbackCardProps> = ({
  lesson,
  languageMode,
  learnerName,
  learnerEmail,
}) => {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [difficulty, setDifficulty] = useState<LessonReviewDifficulty>('just_right');
  const [tags, setTags] = useState<LessonReviewTag[]>([]);
  const [comment, setComment] = useState<string>('');
  const [guestName, setGuestName] = useState<string>('');
  const [expanded, setExpanded] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<LocalCachedReview | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isSignedIn = Boolean(auth.currentUser);
  const isEn = languageMode === 'en';

  useEffect(() => {
    let active = true;
    setErrorMsg(null);
    setHoverRating(0);

    const cached = readLocalReview(lesson.id);
    if (cached) {
      setSubmitted(cached);
      setRating(cached.rating);
      setDifficulty(cached.difficulty);
      setTags(cached.tags);
      setComment(cached.comment);
      setExpanded(false);
    } else {
      setSubmitted(null);
      setRating(0);
      setDifficulty('just_right');
      setTags([]);
      setComment('');
      setExpanded(false);
    }

    const uid = auth.currentUser?.uid;
    if (uid) {
      void fetchMyLessonReview(uid, lesson.id).then((remote) => {
        if (!active || !remote) return;
        const normalized: LocalCachedReview = {
          rating: remote.rating,
          difficulty: remote.difficulty,
          tags: remote.tags,
          comment: remote.comment,
          updatedAtMs: remote.updatedAt?.getTime() || Date.now(),
        };
        writeLocalReview(lesson.id, normalized);
        setSubmitted(normalized);
        setRating(normalized.rating);
        setDifficulty(normalized.difficulty);
        setTags(normalized.tags);
        setComment(normalized.comment);
      });
    }

    return () => {
      active = false;
    };
  }, [lesson.id]);

  const toggleTag = (tagId: LessonReviewTag) => {
    setTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId].slice(0, 6)
    );
  };

  const handleSelectStar = (star: number) => {
    setRating(star);
    setExpanded(true);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setErrorMsg(
        isEn
          ? 'Please pick a star rating from 1 to 5 first.'
          : 'Bạn chọn số sao từ 1 đến 5 trước khi gửi nhé.'
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const currentUser = auth.currentUser;
    const effectiveName =
      (learnerName && learnerName.trim()) ||
      currentUser?.displayName ||
      guestName.trim() ||
      (isEn ? 'Learner' : 'Học viên');
    const effectiveEmail = learnerEmail || currentUser?.email || '';
    const lessonTitle = `${lesson.title.vi} (${lesson.title.en})`.slice(0, 160);

    const payload = {
      learnerName: effectiveName,
      learnerEmail: effectiveEmail,
      lessonId: lesson.id,
      weekNumber: lesson.weekNumber,
      dayNumber: lesson.dayNumber,
      lessonTitle,
      rating,
      difficulty,
      tags,
      comment: comment.trim(),
      languageMode,
    };

    try {
      let saved = false;
      if (currentUser) {
        try {
          await submitLessonReviewCloud({
            uid: currentUser.uid,
            ...payload,
          });
          saved = true;
        } catch {
          // Fallback cleanly to server endpoint if Firestore rules aren't re-published yet
        }
      }

      if (!saved) {
        await submitLessonReviewDirect({
          uid: currentUser?.uid || 'guest',
          ...payload,
        });
      }

      const cachedRecord: LocalCachedReview = {
        rating,
        difficulty,
        tags,
        comment: comment.trim(),
        updatedAtMs: Date.now(),
      };
      writeLocalReview(lesson.id, cachedRecord);
      setSubmitted(cachedRecord);
      setExpanded(false);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : isEn
            ? 'Could not send your feedback right now. Please try again.'
            : 'Chưa gửi được đánh giá lúc này, bạn thử lại giúp mình nhé.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating || rating;
  const activeRatingLabel = activeStar ? RATING_LABELS[activeStar] : null;
  const submittedDiff = submitted
    ? DIFFICULTY_OPTIONS.find((d) => d.id === submitted.difficulty)
    : null;

  return (
    <section
      aria-label={isEn ? 'Lesson material review' : 'Đánh giá tài liệu buổi học'}
      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#F0FDFA] dark:bg-emerald-950/60 text-[#00897B] dark:text-emerald-400 inline-flex items-center justify-center shrink-0 mt-0.5">
            <MessageSquareHeart className="w-4 h-4" />
          </span>
          <div className="space-y-0.5 min-w-0">
            <h3 className="text-base font-bold text-[#18181B] dark:text-white leading-snug">
              {isEn ? 'How was today’s lesson material?' : 'Tài liệu buổi học hôm nay thế nào?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Quick rating & feedback go straight to Admin so we can keep improving each lesson.'
                : 'Đánh giá nhanh để Admin nhận góp ý và điều chỉnh bài học dễ hiểu, sát thực tế hơn.'}
            </p>
          </div>
        </div>

        {/* Interactive 5-Star Selector */}
        {(!submitted || expanded) && (
          <div className="flex flex-col sm:items-end gap-1 shrink-0">
            <div
              role="radiogroup"
              aria-label={isEn ? 'Star rating' : 'Chấm điểm sao'}
              className="inline-flex items-center gap-1"
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= activeStar;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} / 5`}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => handleSelectStar(star)}
                    className={`w-10 h-10 inline-flex items-center justify-center rounded-xl transition-colors ${
                      filled
                        ? 'text-amber-500 bg-amber-50/80 dark:bg-amber-950/40'
                        : 'text-slate-300 dark:text-slate-600 hover:text-amber-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className={`w-5 h-5 ${filled ? 'fill-current' : ''}`} />
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-h-[16px]">
              {activeRatingLabel
                ? `${activeStar}/5 · ${isEn ? activeRatingLabel.en : activeRatingLabel.vi}`
                : isEn
                  ? 'Tap a star to rate'
                  : 'Chạm vào sao để đánh giá'}
            </span>
          </div>
        )}
      </div>

      {/* Compact Submitted State */}
      {submitted && !expanded && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1 font-semibold text-[#00897B] dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? 'Thanks! Sent to Admin' : 'Cảm ơn bạn! Đã gửi tới Admin'}</span>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600 dark:text-amber-400">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{submitted.rating}/5</span>
              </span>
              {submittedDiff && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <span>{isEn ? submittedDiff.en : submittedDiff.vi}</span>
                </>
              )}
            </div>
            {submitted.comment && (
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                “{submitted.comment}”
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#00897B] dark:hover:text-emerald-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Pencil className="w-3 h-3" />
            <span>{isEn ? 'Edit review' : 'Sửa đánh giá'}</span>
          </button>
        </div>
      )}

      {/* Expanded Review Form */}
      {expanded && (
        <form
          onSubmit={handleSubmit}
          className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4"
        >
          {/* Difficulty & Focus Tags */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isEn ? 'Lesson level felt:' : 'Độ khó của bài này:'}
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/90 dark:bg-slate-800 rounded-xl">
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDifficulty(opt.id)}
                    className={`py-2 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      difficulty === opt.id
                        ? 'bg-white dark:bg-slate-900 text-[#00796B] dark:text-emerald-400 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? opt.en : opt.vi}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-7 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isEn
                  ? 'Which parts stand out or need tuning? (optional)'
                  : 'Mục nào bạn ấn tượng hoặc muốn chỉnh thêm? (tùy chọn)'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TAG_OPTIONS.map((tag) => {
                  const selected = tags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#F0FDFA] dark:bg-emerald-950/60 border-[#00897B] text-[#00796B] dark:text-emerald-300'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      {isEn ? tag.en : tag.vi}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Open Feedback Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor={`lesson-feedback-note-${lesson.id}`}
                className="font-semibold text-slate-700 dark:text-slate-200"
              >
                {isEn ? 'Your note for Admin (optional)' : 'Góp ý chi tiết gửi Admin (tùy chọn)'}
              </label>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {comment.length}/800
              </span>
            </div>
            <textarea
              id={`lesson-feedback-note-${lesson.id}`}
              rows={3}
              maxLength={800}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                isEn
                  ? 'Tell us what worked well, what felt unclear, or anything you want Admin to improve in this lesson...'
                  : 'Ví dụ: Phần mẫu câu rất dễ nhớ, nhưng mình muốn thêm 1 ví dụ ngắn ở mục 03 hoặc audio chậm hơn một chút...'
              }
              className="w-full px-3.5 py-2.5 text-sm text-[#18181B] dark:text-white bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus:border-[#00897B] focus:bg-white dark:focus:bg-slate-900 focus:outline-none rounded-xl resize-y transition-colors placeholder:text-slate-400"
            />
          </div>

          {/* Optional guest name input when not signed in */}
          {!isSignedIn && (
            <div className="max-w-xs space-y-1">
              <label
                htmlFor={`lesson-feedback-name-${lesson.id}`}
                className="text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                {isEn ? 'Your name (optional)' : 'Tên của bạn (không bắt buộc)'}
              </label>
              <input
                id={`lesson-feedback-name-${lesson.id}`}
                type="text"
                maxLength={100}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isEn ? 'e.g. Minh' : 'Ví dụ: Minh'}
                className="w-full h-9 px-3 text-sm text-[#18181B] dark:text-white bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus:border-[#00897B] focus:outline-none rounded-xl"
              />
            </div>
          )}

          {errorMsg && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errorMsg}</p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors"
            >
              {isEn ? 'Cancel' : 'Đóng'}
            </button>
            <button
              type="submit"
              disabled={submitting || rating < 1}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] disabled:bg-slate-300 dark:disabled:bg-slate-700 rounded-xl transition-colors shadow-2xs"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>
                {submitted
                  ? isEn
                    ? 'Update Feedback'
                    : 'Cập nhật đánh giá'
                  : isEn
                    ? 'Send Feedback to Admin'
                    : 'Gửi đánh giá cho Admin'}
              </span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
