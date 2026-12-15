import React, {useEffect, useState} from 'react';
import {Clock, Sun, Moon, Languages, Hash, Bell, BellRing} from 'lucide-react';
import type {Language, NumeralSystem, ThemeMode} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  WEEKDAYS,
  formatNum,
  getNepalDateTimeParts,
} from '../utils/nepaliCalendar';
import {calculatePanchang} from '../utils/panchang';

interface LiveBannerProps {
  language: Language;
  numerals: NumeralSystem;
  theme: ThemeMode;
  onToggleLanguage: () => void;
  onToggleNumerals: () => void;
  onToggleTheme: () => void;
  onSelectToday: () => void;
  lockScreenEnabled: boolean;
  onOpenLockScreen: () => void;
}

export const LiveBanner: React.FC<LiveBannerProps> = ({
  language,
  numerals,
  theme,
  onToggleLanguage,
  onToggleNumerals,
  onToggleTheme,
  onSelectToday,
  lockScreenEnabled,
  onOpenLockScreen,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const parts = getNepalDateTimeParts(now);
  const panchang = calculatePanchang(parts.adDate, parts.bsYear, parts.bsMonth);
  const bsMonthMeta = BS_MONTHS[parts.bsMonth - 1];
  const adMonthMeta = AD_MONTHS[parts.adMonth - 1];
  const weekdayMeta = WEEKDAYS[parts.dayOfWeek];

  const hh = formatNum(String(parts.hours12).padStart(2, '0'), numerals);
  const mm = formatNum(String(parts.minutes).padStart(2, '0'), numerals);
  const ss = formatNum(String(parts.seconds).padStart(2, '0'), numerals);

  const bsDateStr =
    language === 'ne'
      ? `${formatNum(parts.bsYear, numerals)} ${bsMonthMeta.ne} ${formatNum(parts.bsDay, numerals)}, ${weekdayMeta.ne}`
      : `${bsMonthMeta.en} ${formatNum(parts.bsDay, numerals)}, ${formatNum(parts.bsYear, numerals)} BS (${weekdayMeta.en})`;

  const adDateStr =
    language === 'ne'
      ? `${formatNum(parts.adYear, numerals)} ${adMonthMeta.ne} ${formatNum(parts.adDay, numerals)}`
      : `${adMonthMeta.en} ${formatNum(parts.adDay, numerals)}, ${formatNum(parts.adYear, numerals)} AD`;

  return (
    <section
      aria-label="Live Nepal Date and Preferences"
      className="no-print border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        {/* Today in Nepal Masthead Info */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={onSelectToday}
            className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-red-800 dark:text-amber-400">
              <span>{language === 'ne' ? 'आजको मिति' : 'Today in Nepal'}</span>
              <span aria-hidden="true">·</span>
              <span className="text-stone-500 dark:text-stone-400">
                {language === 'ne'
                  ? `${panchang.pakshaNe} ${panchang.tithiNameNe}`
                  : `${panchang.pakshaEn} ${panchang.tithiNameEn}`}
              </span>
            </div>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-stone-900 group-hover:text-red-800 sm:text-2xl dark:text-stone-50 dark:group-hover:text-amber-400">
              {bsDateStr}
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
              <span>{adDateStr}</span>
              <span aria-hidden="true">·</span>
              <span>
                {language === 'ne' ? 'सूर्योदय' : 'Sunrise'}{' '}
                <span className="font-mono font-medium text-stone-700 font-tabular dark:text-stone-200">
                  {formatNum(panchang.sunriseNpt, numerals)}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {language === 'ne' ? 'सूर्यास्त' : 'Sunset'}{' '}
                <span className="font-mono font-medium text-stone-700 font-tabular dark:text-stone-200">
                  {formatNum(panchang.sunsetNpt, numerals)}
                </span>
              </span>
            </div>
          </button>
        </div>

        {/* Live Nepal Time + Workspace Preference Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Live Nepal Time UTC+5:45 */}
          <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 dark:border-stone-700 dark:bg-stone-800/70">
            <Clock className="h-4 w-4 shrink-0 text-red-800 dark:text-amber-400" />
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-sm font-semibold text-stone-900 font-tabular dark:text-stone-100">
                {hh}:{mm}:{ss}
              </span>
              <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                {language === 'ne' ? parts.ampmNe : parts.ampmEn}
              </span>
              <span className="hidden text-[11px] text-stone-400 sm:inline">
                NPT
              </span>
            </div>
          </div>

          {/* Language Switch */}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={
              language === 'ne' ? 'Switch to English' : 'नेपाली भाषामा बदल्नुहोस्'
            }
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-amber-500 dark:hover:text-amber-400"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{language === 'ne' ? 'EN' : 'नेपाली'}</span>
          </button>

          {/* Numeral Toggle (Devanagari <-> English) */}
          <button
            type="button"
            onClick={onToggleNumerals}
            aria-label={
              numerals === 'ne'
                ? 'Switch to English numerals'
                : 'Switch to Nepali numerals'
            }
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-amber-500 dark:hover:text-amber-400"
          >
            <Hash className="h-3.5 w-3.5" />
            <span>{numerals === 'ne' ? '123' : '१२३'}</span>
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-amber-500 dark:hover:text-amber-400"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-red-800" />
            )}
            <span className="hidden sm:inline">
              {theme === 'dark'
                ? language === 'ne'
                  ? 'उज्यालो'
                  : 'Light'
                : language === 'ne'
                ? 'अँध्यारो'
                : 'Dark'}
            </span>
          </button>

          {/* Lock Screen Date Notification Button */}
          <button
            type="button"
            onClick={onOpenLockScreen}
            aria-label={
              language === 'ne'
                ? 'लक स्क्रिन मिति सूचना'
                : 'Lock screen date notification'
            }
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${
              lockScreenEnabled
                ? 'border-red-300 bg-red-50 text-red-800 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-400'
                : 'border-stone-200 bg-white text-stone-700 hover:border-red-300 hover:text-red-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-amber-500 dark:hover:text-amber-400'
            }`}
          >
            {lockScreenEnabled ? (
              <BellRing className="h-3.5 w-3.5" />
            ) : (
              <Bell className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {language === 'ne' ? 'लक स्क्रिन' : 'Lock Screen'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
