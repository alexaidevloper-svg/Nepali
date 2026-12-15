import React from 'react';
import {ChevronRight, Sparkles} from 'lucide-react';
import type {FestivalEvent, Language, NumeralSystem} from '../types/calendar';
import {
  BS_MONTHS,
  formatNum,
  getNepalDateTimeParts,
  getUpcomingFestivals,
} from '../utils/nepaliCalendar';

interface UpcomingFestivalsCardProps {
  language: Language;
  numerals: NumeralSystem;
  onJumpToDate: (bsYear: number, bsMonth: number, bsDay: number) => void;
}

export const UpcomingFestivalsCard: React.FC<UpcomingFestivalsCardProps> = ({
  language,
  numerals,
  onJumpToDate,
}) => {
  const upcoming: FestivalEvent[] = getUpcomingFestivals(6);
  const todayParts = getNepalDateTimeParts();
  const todayMs = new Date(
    todayParts.adYear,
    todayParts.adMonth - 1,
    todayParts.adDay,
  ).getTime();

  const getDaysAwayLabel = (adIso?: string): string => {
    if (!adIso) return '';
    const [y, m, d] = adIso.split('-').map(Number);
    const targetMs = new Date(y, m - 1, d).getTime();
    const diff = Math.round((targetMs - todayMs) / (24 * 3600 * 1000));
    if (diff === 0) return language === 'ne' ? 'आज' : 'Today';
    if (diff === 1) return language === 'ne' ? 'भोलि' : 'Tomorrow';
    return language === 'ne'
      ? `${formatNum(diff, numerals)} दिनपछि`
      : `In ${formatNum(diff, numerals)} days`;
  };

  return (
    <section
      aria-label="Upcoming Festivals"
      className="no-print rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
          {language === 'ne' ? 'आगामी चाडपर्व तथा बिदा' : 'Upcoming Festivals'}
        </h3>
      </div>

      <ul className="mt-3 divide-y divide-stone-100 dark:divide-stone-800">
        {upcoming.map((ev) => {
          const mMeta = BS_MONTHS[ev.bsMonth - 1];
          const y = ev.bsYear ?? todayParts.bsYear;
          return (
            <li key={ev.id}>
              <button
                type="button"
                onClick={() => onJumpToDate(y, ev.bsMonth, ev.bsDay)}
                className="group flex min-h-[48px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-red-800 dark:hover:text-amber-400"
              >
                <div className="min-w-0">
                  <div
                    className={`truncate text-xs font-semibold ${
                      ev.isPublicHoliday
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    {language === 'ne' ? ev.nameNe : ev.nameEn}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                    {language === 'ne'
                      ? `${mMeta.ne} ${formatNum(ev.bsDay, numerals)}, ${formatNum(y, numerals)}`
                      : `${mMeta.en} ${formatNum(ev.bsDay, numerals)}, ${formatNum(y, numerals)}`}
                    {' · '}
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      {getDaysAwayLabel(ev.adDate)}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
