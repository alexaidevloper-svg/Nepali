import React, {useState} from 'react';
import {
  Bell,
  BellOff,
  CalendarDays,
  CheckCircle2,
  RefreshCw,
  Smartphone,
  X,
} from 'lucide-react';
import type {Language, NumeralSystem} from '../types/calendar';
import {
  disableLockScreenNotification,
  dispatchLockScreenNotification,
  enableLockScreenNotification,
  getTodayLockScreenPayload,
  getWebNotificationSupport,
  isNativeAndroidApp,
} from '../utils/lockScreenNotification';

interface LockScreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  numerals: NumeralSystem;
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
}

export const LockScreenModal: React.FC<LockScreenModalProps> = ({
  isOpen,
  onClose,
  language,
  numerals,
  enabled,
  onEnabledChange,
}) => {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const payload = getTodayLockScreenPayload(numerals);
  const webSupport = getWebNotificationSupport();
  const isNative = isNativeAndroidApp();

  const handleToggle = async () => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      if (enabled) {
        await disableLockScreenNotification();
        onEnabledChange(false);
        setFeedback(
          language === 'ne'
            ? 'लक स्क्रिन मिति सूचना बन्द गरियो।'
            : 'Lock screen date notification disabled.',
        );
      } else {
        const res = await enableLockScreenNotification(language);
        if (res.ok) {
          onEnabledChange(true);
          setFeedback(
            language === 'ne'
              ? 'लक स्क्रिन मिति सूचना सक्रिय भयो (मौन मोड)।'
              : 'Silent lock screen date notification enabled.',
          );
        } else if (res.reason === 'permission_denied') {
          onEnabledChange(false);
          setFeedback(
            language === 'ne'
              ? 'सूचना अनुमति अस्वीकृत गरियो। कृपया ब्राउजर वा Android सेटिङबाट अनुमति दिनुहोस्।'
              : 'Notification permission was denied. Enable notifications in browser or Android settings.',
          );
        } else {
          onEnabledChange(false);
          setFeedback(
            language === 'ne'
              ? 'यो ब्राउजरमा सूचना समर्थित छैन। Android एप (APK) मा पूर्ण रूपमा चल्दछ।'
              : 'Web notifications are unavailable here. Full native support works in the Android APK.',
          );
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshNow = async () => {
    if (!enabled || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await dispatchLockScreenNotification(language);
      if (res.ok) {
        setFeedback(
          language === 'ne'
            ? 'आजको मिति सूचना अद्यावधिक गरियो।'
            : 'Today’s lock screen notification refreshed.',
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lockscreen-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-amber-400">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <h3
                id="lockscreen-modal-title"
                className="text-base font-bold text-stone-900 dark:text-stone-100"
              >
                {language === 'ne'
                  ? 'लक स्क्रिन मिति र सूचना'
                  : 'Lock Screen Date & Notification'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {language === 'ne'
                  ? 'Android ८+ र PWA अनुकूलित दैनिक मिति'
                  : 'Android 8+ & PWA compatible daily display'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Simulated Android Lock Screen Notification Preview */}
        <div className="mt-5 rounded-xl border border-stone-200 bg-gradient-to-br from-stone-900 via-red-950 to-stone-900 p-4 text-white">
          <div className="flex items-center justify-between text-[11px] text-amber-300/90">
            <span className="flex items-center gap-1.5 font-semibold">
              <CalendarDays className="h-3.5 w-3.5" />
              <span>{language === 'ne' ? 'नेपाली पात्रो' : 'Nepali Patro'}</span>
            </span>
            <span>{language === 'ne' ? 'मौन सूचना' : 'Silent'}</span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between gap-2">
            <div className="text-xl font-bold tracking-tight">
              {language === 'ne' ? payload.bsDateNe : payload.bsDateEn}
            </div>
            <div className="text-xs font-semibold text-amber-300">
              {language === 'ne' ? payload.weekdayNe : payload.weekdayEn}
            </div>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-200">
            <span>{payload.adDateEn}</span>
            <span aria-hidden="true">·</span>
            <span>
              {language === 'ne'
                ? `${payload.bsMonthNe} महिना`
                : `${payload.bsMonthEn} Month`}
            </span>
          </div>

          <div className="mt-2.5 border-t border-white/15 pt-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-stone-300">
                {language === 'ne' ? 'तिथि' : 'Tithi'}
              </span>
              <span className="font-medium text-amber-200">
                {language === 'ne' ? payload.tithiNe : payload.tithiEn}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-stone-300">
                {language === 'ne' ? 'पर्व / बिदा' : 'Festival / Holiday'}
              </span>
              <span
                className={`text-right font-semibold ${
                  payload.isPublicHoliday ? 'text-red-300' : 'text-stone-100'
                }`}
              >
                {payload.festivalNe || payload.festivalEn
                  ? language === 'ne'
                    ? payload.festivalNe
                    : payload.festivalEn
                  : language === 'ne'
                  ? 'सामान्य दिन'
                  : 'Regular Day'}
              </span>
            </div>
          </div>
        </div>

        {/* Enable / Disable Notification Control */}
        <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-800/60">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              {language === 'ne'
                ? 'दैनिक लक स्क्रिन सूचना'
                : 'Daily Lock Screen Notification'}
            </div>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              {language === 'ne'
                ? 'हरेक दिन स्वतः अद्यावधिक · कम्पन वा आवाज बिना · ट्याप गर्दा पात्रो खुल्छ।'
                : 'Auto-updates daily · Silent without vibration · Tap to open Nepali Patro.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            disabled={busy}
            onClick={handleToggle}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 disabled:opacity-60 ${
              enabled
                ? 'bg-red-800 dark:bg-amber-500'
                : 'bg-stone-300 dark:bg-stone-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Status / Feedback */}
        {feedback && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Permission & Android Compatibility Note */}
        <div className="mt-4 space-y-2 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
          <p>
            {isNative
              ? language === 'ne'
                ? 'Android एप मोड सक्रिय छ: Android ८+ मौन लक स्क्रिन सूचना र लक स्क्रिन/होम विजेट अफलाइनमा पनि स्वतः चल्दछन्।'
                : 'Android APK mode detected: silent Android 8+ lock screen notifications and AppWidget updates run offline automatically.'
              : webSupport.supported
              ? language === 'ne'
                ? 'ब्राउजर/PWA मा सूचना अन गर्दा मात्र अनुमति मागिन्छ। Android APK बनाउँदा मूल Android Notification र Lock Screen Widget पनि उपलब्ध हुन्छ।'
                : 'Permission is requested only when you enable this switch. Packaged Android APK builds also include native Android 8+ lock screen notifications & widget support.'
              : language === 'ne'
              ? 'यो ब्राउजरले Web Notifications समर्थन गर्दैन; Android APK बाट पूर्ण रूपमा प्रयोग गर्न सकिन्छ।'
              : 'Web Notifications are unsupported in this browser; full support is available in the packaged Android APK.'}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 flex items-center justify-end gap-2">
          {enabled && (
            <button
              type="button"
              disabled={busy}
              onClick={handleRefreshNow}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{language === 'ne' ? 'अहिले रिफ्रेस' : 'Refresh Now'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggle}
            disabled={busy}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
              enabled
                ? 'bg-stone-700 hover:bg-stone-800 dark:bg-stone-700 dark:hover:bg-stone-600'
                : 'bg-red-800 hover:bg-red-900 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400'
            }`}
          >
            {enabled ? (
              <>
                <BellOff className="h-3.5 w-3.5" />
                <span>{language === 'ne' ? 'बन्द गर्नुहोस्' : 'Disable'}</span>
              </>
            ) : (
              <>
                <Bell className="h-3.5 w-3.5" />
                <span>{language === 'ne' ? 'सूचना अन गर्नुहोस्' : 'Enable Notification'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
