import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Flame,
  Pin,
  Shuffle,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import {
  MOTIVATION_VISIONS,
  MotivationVisionId,
  VisionPreference,
  getTodayQuoteForVision,
  resolveTodayVision,
} from '../data/motivationVisions';

interface MotivationSpotlightModalProps {
  open: boolean;
  onClose: () => void;
  languageMode: LanguageMode;
  streak: number;
  studiedToday: boolean;
  visionPref: VisionPreference;
  onChangeVisionPref: (pref: VisionPreference) => void;
  onApplyVisionGoal: (goalText: string) => void;
  popupEnabled: boolean;
  onTogglePopupEnabled: (enabled: boolean) => void;
  onStartNow: () => void;
}

export const MotivationSpotlightModal: React.FC<MotivationSpotlightModalProps> = ({
  open,
  onClose,
  languageMode,
  streak,
  studiedToday,
  visionPref,
  onChangeVisionPref,
  onApplyVisionGoal,
  popupEnabled,
  onTogglePopupEnabled,
  onStartNow,
}) => {
  const defaultVision = resolveTodayVision(visionPref);
  const [activeId, setActiveId] = useState<MotivationVisionId>(defaultVision.id);
  const [pinnedFeedback, setPinnedFeedback] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;
    setActiveId(resolveTodayVision(visionPref).id);
    setPinnedFeedback(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, visionPref, onClose]);

  if (!open) return null;

  const isEn = languageMode === 'en';
  const activeVision =
    MOTIVATION_VISIONS.find((v) => v.id === activeId) || MOTIVATION_VISIONS[0];
  const quote = getTodayQuoteForVision(activeVision);
  const isPinned = visionPref === activeVision.id;

  const handlePinVision = () => {
    onChangeVisionPref(activeVision.id);
    onApplyVisionGoal(isEn ? activeVision.defaultGoalEn : activeVision.defaultGoalVi);
    setPinnedFeedback(true);
    window.setTimeout(() => setPinnedFeedback(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Daily motivation' : 'Động lực học hôm nay'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Full-Bleed Editorial Vision Photo */}
        <div className="relative aspect-[16/9] w-full bg-slate-900 shrink-0 overflow-hidden">
          <img
            src={activeVision.image}
            alt={isEn ? activeVision.labelEn : activeVision.labelVi}
            className="w-full h-full object-cover object-center transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-slate-950/25" />

          {/* Top Bar on Photo */}
          <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/55 backdrop-blur-xs text-[11px] font-semibold text-white">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>{isEn ? 'TODAY’S SPARK' : 'BẬT MOOD CHINH PHỤC NÀO'}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close' : 'Đóng'}
              className="w-8 h-8 rounded-lg bg-slate-950/55 hover:bg-slate-950/80 backdrop-blur-xs text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Overlaid Dream Title */}
          <div className="absolute bottom-3.5 left-4 right-4 text-white space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              {isEn ? activeVision.labelEn : activeVision.labelVi}
            </div>
            <h3 className="text-lg sm:text-xl font-bold leading-snug tracking-tight drop-shadow-xs">
              {isEn ? activeVision.headlineEn : activeVision.headlineVi}
            </h3>
          </div>
        </div>

        {/* Clean Editorial Content Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {/* Daily Inspiration Note */}
          <div className="space-y-1.5">
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
              {isEn ? quote.en : quote.vi}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isEn ? activeVision.sublineEn : activeVision.sublineVi}
            </p>
          </div>

          {/* 6 Dream Vision Switcher (Students + Working Adults) */}
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {isEn ? 'Pick what motivates you today:' : 'Hôm nay muốn nạp động lực kiểu nào?'}
              </span>
              {visionPref !== 'rotate' && (
                <button
                  type="button"
                  onClick={() => onChangeVisionPref('rotate')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#00897B] dark:hover:text-emerald-400"
                >
                  <Shuffle className="w-3 h-3" />
                  <span>{isEn ? 'Rotate daily' : 'Đổi gió mỗi ngày'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MOTIVATION_VISIONS.map((vision) => {
                const selected = vision.id === activeVision.id;
                return (
                  <button
                    key={vision.id}
                    type="button"
                    onClick={() => setActiveId(vision.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                        : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#00897B]'
                    }`}
                  >
                    {isEn ? vision.labelEn : vision.labelVi}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action + Pin Dream */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartNow();
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              {studiedToday ? (
                <>
                  <Flame className="w-4 h-4 shrink-0" />
                  <span>
                    {isEn
                      ? `On fire (${streak}-day streak) — keep going!`
                      : `Đang hừng hực (chuỗi ${streak} ngày) — chiến tiếp!`}
                  </span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Start my 60-second sprint!' : 'Chốt kèo 60 giây liền luôn!'}</span>
                </>
              )}
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={handlePinVision}
              className={`py-3 px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                isPinned || pinnedFeedback
                  ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#99F6E4] dark:border-emerald-800 text-[#0D8A6B] dark:text-emerald-400'
                  : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#00897B]'
              }`}
            >
              {isPinned || pinnedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEn ? 'Pinned as goal!' : 'Đã ghim làm mục tiêu!'}</span>
                </>
              ) : (
                <>
                  <Pin className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEn ? 'Pin this goal' : 'Ghim ước mơ này'}</span>
                </>
              )}
            </button>
          </div>

          {/* Respectful Daily Pop-up Preference */}
          <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 cursor-pointer select-none">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Show daily motivation card once per day on launch'
                : 'Bật ảnh khích mood 1 lần/ngày lúc mở app'}
            </span>
            <input
              type="checkbox"
              checked={popupEnabled}
              onChange={(e) => onTogglePopupEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#00897B] rounded cursor-pointer shrink-0"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
