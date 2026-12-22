import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Send,
  Smartphone,
  X,
} from 'lucide-react';
import { LanguageMode } from '../types/curriculum';
import {
  ReminderPreferences,
  SerializedPushSubscription,
  downloadDailyReminderIcs,
  formatReminderHour,
  getPushSupportStatus,
  getVapidPublicKey,
  showTestReminderNotification,
  subscribeWebPush,
  unsubscribeWebPush,
} from '../utils/reminders';

interface DailyReminderModalProps {
  open: boolean;
  onClose: () => void;
  languageMode: LanguageMode;
  streak: number;
  personalGoal: string;
  prefs: ReminderPreferences;
  isSignedIn: boolean;
  onSavePrefs: (
    next: ReminderPreferences,
    subscription?: SerializedPushSubscription | null
  ) => Promise<void> | void;
}

const PRESET_HOURS = [7, 12, 19, 20, 21, 22];

export const DailyReminderModal: React.FC<DailyReminderModalProps> = ({
  open,
  onClose,
  languageMode,
  streak,
  personalGoal,
  prefs,
  isSignedIn,
  onSavePrefs,
}) => {
  const [selectedHour, setSelectedHour] = useState<number>(prefs.hour);
  const [busy, setBusy] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'success' | 'warn' | 'info'>('info');
  const [icsDownloaded, setIcsDownloaded] = useState<boolean>(false);

  const isEn = languageMode === 'en';
  const pushSupport = useMemo(() => getPushSupportStatus(), [open]);
  const hasVapidConfigured = useMemo(() => Boolean(getVapidPublicKey()), []);

  if (!open) return null;

  const handleTogglePush = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      if (prefs.pushEnabled) {
        await unsubscribeWebPush();
        const next: ReminderPreferences = {
          ...prefs,
          enabled: false,
          hour: selectedHour,
          pushEnabled: false,
          pushEndpoint: null,
          updatedAt: Date.now(),
        };
        await onSavePrefs(next, null);
        setStatusTone('info');
        setStatusMessage(
          isEn
            ? 'Daily notifications turned off.'
            : 'Đã tắt thông báo nhắc học hằng ngày.'
        );
        return;
      }

      const result = await subscribeWebPush();
      if (!result.ok) {
        setStatusTone('warn');
        if (result.mode === 'ios_install_required') {
          setStatusMessage(
            isEn
              ? 'On iPhone/iPad: tap Share → Add to Home Screen first, then open the installed app to turn on notifications.'
              : 'Trên iPhone/iPad: bấm nút Chia sẻ → Thêm vào Màn hình chính trước, sau đó mở app từ màn hình chính để bật thông báo nhé.'
          );
        } else if (result.mode === 'denied') {
          setStatusMessage(
            isEn
              ? 'Notifications are blocked in your browser/phone settings. Enable them in Site Settings, or use the 1-tap Calendar reminder below.'
              : 'Điện thoại/trình duyệt đang chặn quyền thông báo. Bạn mở lại trong Cài đặt ứng dụng, hoặc dùng nút Thêm vào Lịch bên dưới (chạy 100% không cần quyền web).'
          );
        } else {
          setStatusMessage(
            isEn
              ? 'This browser does not support Web Push. Use the 1-tap Calendar (.ics) reminder below — it pops up natively every day.'
              : 'Trình duyệt này chưa hỗ trợ Web Push. Bạn bấm nút Thêm vào Lịch (.ics) bên dưới để điện thoại báo chuông hằng ngày nhé.'
          );
        }
        return;
      }

      const next: ReminderPreferences = {
        enabled: true,
        hour: selectedHour,
        pushEnabled: true,
        pushEndpoint: result.subscription?.endpoint || null,
        updatedAt: Date.now(),
      };
      await onSavePrefs(next, result.subscription);
      setStatusTone('success');

      if (result.mode === 'web_push') {
        setStatusMessage(
          isEn
            ? isSignedIn
              ? `Daily phone push scheduled for ${formatReminderHour(selectedHour)} (Vietnam time).`
              : `Notifications allowed for ${formatReminderHour(selectedHour)}. Sign in with Google so background reminders sync to your account.`
            : isSignedIn
              ? `Đã bật thông báo hằng ngày lúc ${formatReminderHour(selectedHour)}! Nếu tới giờ bạn chưa học, máy sẽ gửi nhắc nhẹ.`
              : `Đã cấp quyền thông báo lúc ${formatReminderHour(selectedHour)}. Hãy đăng nhập Google để hệ thống gửi thông báo ngầm khi đóng app nhé.`
        );
      } else {
        setStatusMessage(
          isEn
            ? `Notification permission granted for ${formatReminderHour(selectedHour)}. For reliable offline alarm pop-ups even when the app is closed, also tap “Add to Phone Calendar (.ics)” below.`
            : `Đã cấp quyền thông báo lúc ${formatReminderHour(selectedHour)}! Để chắc chắn điện thoại báo đúng giờ ngay cả khi tắt mạng/đóng app, bạn bấm thêm nút “Thêm vào Lịch điện thoại (.ics)” bên dưới nhé.`
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleHourChange = async (hour: number) => {
    setSelectedHour(hour);
    if (prefs.enabled) {
      await onSavePrefs({
        ...prefs,
        hour,
        updatedAt: Date.now(),
      });
    }
  };

  const handleTestNotification = async () => {
    setBusy(true);
    try {
      const ok = await showTestReminderNotification(languageMode, streak);
      if (ok) {
        setStatusTone('success');
        setStatusMessage(
          isEn
            ? 'Test notification sent! Check your notification bar.'
            : 'Đã gửi thử thông báo! Bạn kiểm tra thanh thông báo của máy nhé.'
        );
      } else {
        setStatusTone('warn');
        setStatusMessage(
          isEn
            ? 'Could not show a browser notification on this device. Try the Calendar (.ics) button below.'
            : 'Chưa hiển thị được thông báo trên trình duyệt này. Bạn dùng nút Thêm vào Lịch (.ics) bên dưới nhé.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadIcs = async () => {
    downloadDailyReminderIcs(selectedHour, languageMode, personalGoal);
    setIcsDownloaded(true);
    if (!prefs.enabled) {
      await onSavePrefs({
        ...prefs,
        enabled: true,
        hour: selectedHour,
        updatedAt: Date.now(),
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Daily Study Reminder' : 'Nhắc học hằng ngày'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0D8A6B] dark:text-emerald-400">
              <Bell className="w-3.5 h-3.5" />
              <span>{isEn ? 'DAILY HABIT REMINDER' : 'NHẮC HỌC MỖI NGÀY'}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white">
              {isEn
                ? 'Let the app nudge you before laziness wins'
                : 'Đặt giờ để app réo nhẹ kẻo mai quên giữ chuỗi'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Đóng'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hour Selector */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="reminder-hour-select"
              className="font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-[#00897B]" />
              <span>{isEn ? 'Choose your daily study time' : 'Chọn khung giờ học quen thuộc'}</span>
            </label>
            <span className="font-mono font-bold text-[#0D8A6B] dark:text-emerald-400">
              {formatReminderHour(selectedHour)}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESET_HOURS.map((h) => {
              const active = selectedHour === h;
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => void handleHourChange(h)}
                  className={`py-2 px-2 rounded-xl text-xs font-mono font-semibold border transition-colors ${
                    active
                      ? 'bg-[#00897B] text-white border-[#00897B]'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#00897B]'
                  }`}
                >
                  {formatReminderHour(h)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isEn ? 'Or pick any hour (Vietnam UTC+7):' : 'Hoặc chọn giờ khác (giờ Việt Nam):'}
            </span>
            <select
              id="reminder-hour-select"
              value={selectedHour}
              onChange={(e) => void handleHourChange(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#18181B] dark:text-white"
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {formatReminderHour(h)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Option 1: Mobile App Push Notification */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#18181B] dark:text-white">
                <Smartphone className="w-4 h-4 text-[#00897B] shrink-0" />
                <span>
                  {isEn
                    ? '1. Phone App Pop-Up Notification'
                    : '1. Pop-up thông báo từ App điện thoại'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isEn
                  ? 'Smart push alerts pop up on Android & installed iPhone Home Screen apps (iOS 16.4+) if you haven’t studied yet.'
                  : 'Bật thông báo trực tiếp trên Android và iPhone (iOS 16.4+ sau khi thêm app ra Màn hình chính). Chỉ nhắc nếu tới giờ bạn chưa học.'}
              </p>
            </div>
          </div>

          {pushSupport === 'ios_install_required' && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                {isEn
                  ? 'iPhone tip: Tap Safari’s Share button → “Add to Home Screen”, then open Escapeless from your Home Screen to enable iOS pop-up notifications.'
                  : 'Mẹo iPhone: Bấm nút Chia sẻ (Share) ở Safari → chọn “Thêm vào Màn hình chính”, rồi mở app Escapeless ngoài màn hình chính để bật thông báo iOS nhé.'}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleTogglePush()}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors disabled:opacity-60 ${
                prefs.pushEnabled
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                  : 'bg-[#00897B] hover:bg-[#00796B] text-white'
              }`}
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : prefs.pushEnabled ? (
                <BellOff className="w-3.5 h-3.5" />
              ) : (
                <Bell className="w-3.5 h-3.5" />
              )}
              <span>
                {prefs.pushEnabled
                  ? isEn
                    ? 'Turn off notifications'
                    : 'Tắt thông báo app'
                  : isEn
                    ? `Enable pop-up at ${formatReminderHour(selectedHour)}`
                    : `Bật thông báo lúc ${formatReminderHour(selectedHour)}`}
              </span>
            </button>

            {pushSupport === 'supported' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleTestNotification()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-[#00897B] transition-colors disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5 text-[#00897B]" />
                <span>{isEn ? 'Send test pop-up' : 'Thử bắn thông báo ngay'}</span>
              </button>
            )}
          </div>

          {!hasVapidConfigured && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Note: Background push when the app is completely closed requires VAPID keys configured on the server; use Option 2 below for instant 100% reliable daily alarms right now.'
                : 'Lưu ý: Thông báo ngầm khi đóng hẳn app cần cấu hình VAPID key trên server; để máy báo chuông đều mỗi ngày ngay lập tức kể cả khi không có mạng, hãy dùng Cách 2 bên dưới.'}
            </p>
          )}
        </div>

        {/* Option 2: 1-Tap Repeating Calendar (.ics) */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#18181B] dark:text-white">
              <CalendarPlus className="w-4 h-4 text-[#00897B] shrink-0" />
              <span>
                {isEn
                  ? '2. Native Phone Calendar Alarm (.ics · 100% Offline)'
                  : '2. Lịch nhắc lặp hằng ngày trên điện thoại (.ics · 100% ổn định)'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isEn
                ? 'Adds a repeating daily 15-minute event to Apple Calendar or Google Calendar with a native pop-up alert and 1-tap link straight back to your lesson.'
                : 'Tải 1 chạm vào Lịch iPhone hoặc Google Calendar — điện thoại tự hiện pop-up + chuông nhắc đúng giờ mỗi ngày kèm link bấm vào học liền, không bao giờ sót.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleDownloadIcs()}
            className="w-full py-2.5 px-4 rounded-xl border border-[#00897B] text-[#0D8A6B] dark:text-emerald-400 hover:bg-[#ECFDF5] dark:hover:bg-emerald-950/40 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {icsDownloaded ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? `Calendar file saved (${formatReminderHour(selectedHour)}) — tap it to add!`
                    : `Đã tải file lịch lúc ${formatReminderHour(selectedHour)} — mở file để bấm Thêm nhé!`}
                </span>
              </>
            ) : (
              <>
                <CalendarPlus className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? `Add daily ${formatReminderHour(selectedHour)} alarm to Phone Calendar (.ics)`
                    : `Thêm lịch nhắc ${formatReminderHour(selectedHour)} mỗi ngày vào máy (.ics)`}
                </span>
              </>
            )}
          </button>
        </div>

        {/* Status Feedback */}
        {statusMessage && (
          <div
            className={`p-3 rounded-xl text-xs leading-relaxed border ${
              statusTone === 'success'
                ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#065F46] dark:text-emerald-200'
                : statusTone === 'warn'
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {statusMessage}
          </div>
        )}
      </div>
    </div>
  );
};
