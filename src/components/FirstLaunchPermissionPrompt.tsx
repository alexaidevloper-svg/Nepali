import React, {useState} from 'react';
import {Bell, CalendarDays, X} from 'lucide-react';
import type {Language, NumeralSystem} from '../types/calendar';
import {
  enableLockScreenNotification,
  getTodayLockScreenPayload,
  markLockScreenPromptSeen,
} from '../utils/lockScreenNotification';

interface FirstLaunchPermissionPromptProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  numerals: NumeralSystem;
  onEnabled: () => void;
}

export const FirstLaunchPermissionPrompt: React.FC<
  FirstLaunchPermissionPromptProps
> = ({isOpen, onClose, language, numerals, onEnabled}) => {
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const today = getTodayLockScreenPayload(numerals);

  const handleAllow = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    markLockScreenPromptSeen();
    try {
      const res = await enableLockScreenNotification(language);
      if (res.ok) {
        onEnabled();
        onClose();
      } else if (res.reason === 'permission_denied') {
        setErrorMsg(
          language === 'ne'
            ? 'सूचना अनुमति अस्वीकृत गरियो। पछि "लक स्क्रिन" बटनबाट अन गर्न सकिन्छ।'
            : 'Notification permission was denied. You can enable it later from the Lock Screen button.',
        );
      } else {
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDismiss = () => {
    markLockScreenPromptSeen();
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-launch-lockscreen-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-800 text-amber-300">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h3
                id="first-launch-lockscreen-title"
                className="text-base font-bold text-stone-900 dark:text-stone-100"
              >
                {language === 'ne'
                  ? 'लक स्क्रिनमा आजको मिति देखाउनुहोस्'
                  : 'Show Today’s Date on Lock Screen'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {language === 'ne'
                  ? 'दैनिक मौन नेपाली पात्रो सूचना'
                  : 'Silent daily Nepali Patro notification'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Preview Card */}
        <div className="mt-4 rounded-xl bg-gradient-to-br from-stone-900 via-red-950 to-stone-900 p-4 text-white">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{language === 'ne' ? 'आजको लक स्क्रिन मिति' : 'Today’s Lock Screen Date'}</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="text-lg font-bold">
              {language === 'ne' ? today.bsDateNe : today.bsDateEn}
            </span>
            <span className="text-xs font-semibold text-amber-300">
              {language === 'ne' ? today.weekdayNe : today.weekdayEn}
            </span>
          </div>
          <div className="mt-1 text-xs text-stone-200">
            {today.adDateEn} · {language === 'ne' ? today.tithiNe : today.tithiEn}
          </div>
          {(today.festivalNe || today.festivalEn) && (
            <div className="mt-1 text-xs font-semibold text-red-300">
              {language === 'ne' ? today.festivalNe : today.festivalEn}
            </div>
          )}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
          {language === 'ne'
            ? 'अनुमति (Allow) दिएपछि तपाईंको मोबाइलको लक स्क्रिन र नोटिफिकेसन बारमा कम्पन वा आवाज बिना हरेक दिन आजको नेपाली मिति, तिथि र चाडपर्व स्वतः अद्यावधिक हुनेछ।'
            : 'Allow notifications to display today’s Nepali date, English date, weekday, Tithi, and festivals silently on your lock screen—updated automatically every day without vibration.'}
        </p>

        {errorMsg && (
          <p className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {errorMsg}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleDismiss}
            disabled={busy}
            className="min-h-[44px] rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            {language === 'ne' ? 'अहिले होइन' : 'Not Now'}
          </button>

          <button
            type="button"
            onClick={handleAllow}
            disabled={busy}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-red-800 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-900 disabled:opacity-60 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
          >
            <Bell className="h-3.5 w-3.5" />
            <span>
              {busy
                ? language === 'ne'
                  ? 'अनुमति मागिँदै...'
                  : 'Requesting...'
                : language === 'ne'
                ? 'अनुमति दिनुहोस् (Allow)'
                : 'Allow'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
