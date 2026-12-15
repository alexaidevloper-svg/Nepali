import React from 'react';
import {CalendarDays, ArrowLeftRight, Sparkles, Flag, Download} from 'lucide-react';
import type {ActiveTab, Language} from '../types/calendar';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  language: Language;
  onGoToday: () => void;
  canInstall: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  onInstallClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  language,
  onGoToday,
  canInstall,
  isIOS,
  isInstalled,
  onInstallClick,
}) => {
  const navItems: {id: ActiveTab; labelNe: string; labelEn: string; icon: React.ReactNode}[] = [
    {
      id: 'calendar',
      labelNe: 'पात्रो',
      labelEn: 'Calendar',
      icon: <CalendarDays className="h-5 w-5" />,
    },
    {
      id: 'converter',
      labelNe: 'रूपान्तरण',
      labelEn: 'Converter',
      icon: <ArrowLeftRight className="h-5 w-5" />,
    },
    {
      id: 'festivals',
      labelNe: 'चाडपर्व',
      labelEn: 'Festivals',
      icon: <Sparkles className="h-5 w-5" />,
    },
    {
      id: 'holidays',
      labelNe: 'बिदाहरू',
      labelEn: 'Holidays',
      icon: <Flag className="h-5 w-5" />,
    },
  ];

  const showInstallCta = !isInstalled && (canInstall || isIOS);

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('calendar')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
          >
            <img
              src="/icon.svg"
              alt="Nepali Patro"
              className="h-7 w-7 rounded-md"
              referrerPolicy="no-referrer"
            />
            <span className="text-lg font-bold tracking-tight text-red-800 dark:text-amber-400">
              {language === 'ne' ? 'नेपाली पात्रो' : 'Nepali Patro'}
            </span>
          </button>

          {/* Zone 2: 4 single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${
                    isActive
                      ? 'text-red-800 dark:text-amber-400'
                      : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                  }`}
                >
                  {language === 'ne' ? item.labelNe : item.labelEn}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-red-700 dark:bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex shrink-0 items-center">
            {showInstallCta ? (
              <button
                type="button"
                onClick={onInstallClick}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-amber-600 dark:text-stone-950 dark:hover:bg-amber-500"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{language === 'ne' ? 'एप इन्स्टल' : 'Install App'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToday}
                className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-amber-600 dark:text-stone-950 dark:hover:bg-amber-500"
              >
                {language === 'ne' ? 'आजको मिति' : 'Today'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Navigation (keeps sticky aggregate <= 15% viewport height) */}
      <nav
        aria-label="Mobile Navigation"
        className="no-print fixed right-0 bottom-0 left-0 z-40 grid h-14 grid-cols-4 border-t border-stone-200 bg-white/95 backdrop-blur-md md:hidden dark:border-stone-800 dark:bg-stone-950/95"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-red-800 dark:text-amber-400'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {item.icon}
              <span className="truncate whitespace-nowrap">
                {language === 'ne' ? item.labelNe : item.labelEn}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
