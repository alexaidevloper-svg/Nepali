/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useState} from 'react';
import {CalendarGrid} from './components/CalendarGrid';
import {DateConverter} from './components/DateConverter';
import {FestivalExplorer} from './components/FestivalExplorer';
import {FirstLaunchPermissionPrompt} from './components/FirstLaunchPermissionPrompt';
import {Header} from './components/Header';
import {HolidayList} from './components/HolidayList';
import {LiveBanner} from './components/LiveBanner';
import {LockScreenModal} from './components/LockScreenModal';
import {OfflineBanner} from './components/OfflineBanner';
import {PanchangDetailCard} from './components/PanchangDetailCard';
import {PWAInstallModal} from './components/PWAInstallModal';
import {UpcomingFestivalsCard} from './components/UpcomingFestivalsCard';
import {usePWAInstall} from './hooks/usePWAInstall';
import {
  LOCKSCREEN_LAST_DATE_KEY,
  dispatchLockScreenNotification,
  hasSeenLockScreenPrompt,
  isLockScreenNotificationEnabled,
  syncNativeCalendarIfEnabled,
} from './utils/lockScreenNotification';
import type {
  ActiveTab,
  CalendarDay,
  Language,
  NumeralSystem,
  ThemeMode,
} from './types/calendar';
import {
  MAX_BS_YEAR,
  MIN_BS_YEAR,
  buildCalendarDay,
  getMonthGrid,
  getNepalDateTimeParts,
  toIso,
} from './utils/nepaliCalendar';

const PREFS_STORAGE_KEY = 'nepali_patro_prefs_v1';

interface SavedPrefs {
  language: Language;
  numerals: NumeralSystem;
  theme: ThemeMode;
}

function loadPreferences(): SavedPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
      return {
        language: parsed.language === 'en' ? 'en' : 'ne',
        numerals: parsed.numerals === 'en' ? 'en' : 'ne',
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      };
    }
  } catch {
    // ignore storage failures
  }
  return {language: 'ne', numerals: 'ne', theme: 'light'};
}

export default function App() {
  const initialPrefs = useMemo(() => loadPreferences(), []);
  const initialToday = useMemo(() => getNepalDateTimeParts(), []);

  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [numerals, setNumerals] = useState<NumeralSystem>(initialPrefs.numerals);
  const [theme, setTheme] = useState<ThemeMode>(initialPrefs.theme);
  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');

  const [viewYear, setViewYear] = useState<number>(initialToday.bsYear);
  const [viewMonth, setViewMonth] = useState<number>(initialToday.bsMonth);
  const [selectedBsIso, setSelectedBsIso] = useState<string>(() =>
    toIso(initialToday.bsYear, initialToday.bsMonth, initialToday.bsDay),
  );

  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showLockScreenModal, setShowLockScreenModal] = useState(false);
  const [lockScreenEnabled, setLockScreenEnabled] = useState<boolean>(() =>
    isLockScreenNotificationEnabled(),
  );
  const [showFirstLaunchPrompt, setShowFirstLaunchPrompt] = useState<boolean>(
    () => !hasSeenLockScreenPrompt() && !isLockScreenNotificationEnabled(),
  );
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();

  // Sync dark class & persist preferences in localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = language === 'ne' ? 'ne' : 'en';
    try {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({language, numerals, theme}),
      );
    } catch {
      // ignore
    }
  }, [language, numerals, theme]);

  // Automatic daily Lock Screen Date refresh when enabled
  useEffect(() => {
    if (!lockScreenEnabled) return;

    const refreshIfNewDayOrStartup = () => {
      const todayParts = getNepalDateTimeParts();
      const todayAdIso = toIso(
        todayParts.adYear,
        todayParts.adMonth,
        todayParts.adDay,
      );
      let lastShown = '';
      try {
        lastShown = localStorage.getItem(LOCKSCREEN_LAST_DATE_KEY) ?? '';
      } catch {
        // ignore
      }
      if (lastShown !== todayAdIso) {
        void dispatchLockScreenNotification(language);
      }
      void syncNativeCalendarIfEnabled();
    };

    refreshIfNewDayOrStartup();

    // Schedule exact next Nepal Time (UTC+5:45) midnight refresh while open
    const now = new Date();
    const nptMs = now.getTime() + 5.75 * 3600 * 1000;
    const npt = new Date(nptMs);
    const nextMidnightUtcMs =
      Date.UTC(npt.getUTCFullYear(), npt.getUTCMonth(), npt.getUTCDate() + 1) -
      5.75 * 3600 * 1000;
    const msUntilMidnight = Math.max(5000, nextMidnightUtcMs - now.getTime() + 1500);

    const midnightTimer = window.setTimeout(() => {
      void dispatchLockScreenNotification(language);
    }, Math.min(msUntilMidnight, 2147483647));

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshIfNewDayOrStartup();
      }
    };
    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'REFRESH_LOCKSCREEN_DATE') {
        void dispatchLockScreenNotification(language);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    navigator.serviceWorker?.addEventListener('message', handleSwMessage);

    return () => {
      window.clearTimeout(midnightTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      navigator.serviceWorker?.removeEventListener('message', handleSwMessage);
    };
  }, [lockScreenEnabled, language]);

  const monthGrid = useMemo(
    () => getMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const selectedDay: CalendarDay = useMemo(() => {
    const inGrid = monthGrid.find((d) => d.bsIso === selectedBsIso);
    if (inGrid) return inGrid;
    const [sy, sm, sd] = selectedBsIso.split('-').map(Number);
    if (sy && sm && sd) {
      try {
        return buildCalendarDay(sy, sm, sd, true, getNepalDateTimeParts());
      } catch {
        // fallback below
      }
    }
    return monthGrid.find((d) => d.isToday) ?? monthGrid.find((d) => d.isCurrentMonth) ?? monthGrid[0];
  }, [monthGrid, selectedBsIso]);

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      if (viewYear > MIN_BS_YEAR) {
        setViewYear((y) => y - 1);
        setViewMonth(12);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      if (viewYear < MAX_BS_YEAR) {
        setViewYear((y) => y + 1);
        setViewMonth(1);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const t = getNepalDateTimeParts();
    setViewYear(t.bsYear);
    setViewMonth(t.bsMonth);
    setSelectedBsIso(toIso(t.bsYear, t.bsMonth, t.bsDay));
    setActiveTab('calendar');
  };

  const handleSelectDay = (day: CalendarDay) => {
    setSelectedBsIso(day.bsIso);
    if (!day.isCurrentMonth) {
      setViewYear(day.bsYear);
      setViewMonth(day.bsMonth);
    }
  };

  const handleJumpToDate = (bsYear: number, bsMonth: number, bsDay: number) => {
    setViewYear(bsYear);
    setViewMonth(bsMonth);
    setSelectedBsIso(toIso(bsYear, bsMonth, bsDay));
    setActiveTab('calendar');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleToggleLanguage = () => {
    setLanguage((prev) => {
      const next = prev === 'ne' ? 'en' : 'ne';
      setNumerals(next);
      return next;
    });
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-16 text-stone-900 transition-colors md:pb-0 dark:bg-stone-950 dark:text-stone-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        onGoToday={handleGoToday}
        canInstall={isInstallable}
        isIOS={isIOS}
        isInstalled={isInstalled}
        onInstallClick={handleInstallClick}
      />

      <LiveBanner
        language={language}
        numerals={numerals}
        theme={theme}
        onToggleLanguage={handleToggleLanguage}
        onToggleNumerals={() =>
          setNumerals((prev) => (prev === 'ne' ? 'en' : 'ne'))
        }
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onSelectToday={handleGoToday}
        lockScreenEnabled={lockScreenEnabled}
        onOpenLockScreen={() => setShowLockScreenModal(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'calendar' && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <CalendarGrid
                bsYear={viewYear}
                bsMonth={viewMonth}
                grid={monthGrid}
                selectedBsIso={selectedDay.bsIso}
                language={language}
                numerals={numerals}
                onSelectDay={handleSelectDay}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onChangeYear={(y) => setViewYear(y)}
                onChangeMonth={(m) => setViewMonth(m)}
                onGoToday={handleGoToday}
              />
            </div>

            <div className="space-y-6 lg:col-span-4">
              <PanchangDetailCard
                day={selectedDay}
                language={language}
                numerals={numerals}
              />
              <UpcomingFestivalsCard
                language={language}
                numerals={numerals}
                onJumpToDate={handleJumpToDate}
              />
            </div>
          </div>
        )}

        {activeTab === 'converter' && (
          <DateConverter
            language={language}
            numerals={numerals}
            onViewInCalendar={handleJumpToDate}
          />
        )}

        {activeTab === 'festivals' && (
          <FestivalExplorer
            language={language}
            numerals={numerals}
            onJumpToDate={handleJumpToDate}
          />
        )}

        {activeTab === 'holidays' && (
          <HolidayList
            language={language}
            numerals={numerals}
            onJumpToDate={handleJumpToDate}
          />
        )}
      </main>

      <footer className="no-print mt-10 border-t border-stone-200 bg-white py-6 dark:border-stone-800 dark:bg-stone-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-stone-500 sm:flex-row sm:px-6 lg:px-8 dark:text-stone-400">
          <p>
            {language === 'ne'
              ? 'नेपाली पात्रो · बिक्रम संवत् २०००–२०९० · काठमाडौं पञ्चाङ्ग (UTC+५:४५)'
              : 'Nepali Patro · Bikram Sambat 2000–2090 · Kathmandu Panchang (UTC+5:45)'}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('converter')}
              className="hover:text-red-800 dark:hover:text-amber-400"
            >
              {language === 'ne' ? 'मिति रूपान्तरण' : 'Date Converter'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('holidays')}
              className="hover:text-red-800 dark:hover:text-amber-400"
            >
              {language === 'ne' ? 'सार्वजनिक बिदा' : 'Public Holidays'}
            </button>
          </div>
        </div>
      </footer>

      <PWAInstallModal
        isOpen={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        language={language}
      />

      <LockScreenModal
        isOpen={showLockScreenModal}
        onClose={() => setShowLockScreenModal(false)}
        language={language}
        numerals={numerals}
        enabled={lockScreenEnabled}
        onEnabledChange={setLockScreenEnabled}
      />

      <FirstLaunchPermissionPrompt
        isOpen={showFirstLaunchPrompt && !showLockScreenModal}
        onClose={() => setShowFirstLaunchPrompt(false)}
        language={language}
        numerals={numerals}
        onEnabled={() => setLockScreenEnabled(true)}
      />

      <OfflineBanner language={language} />
    </div>
  );
}
