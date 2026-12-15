import React, {useMemo, useState} from 'react';
import {ChevronRight} from 'lucide-react';
import type {Language, NumeralSystem} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  FEATURED_FESTIVAL_YEARS,
  WEEKDAYS,
  bsToAd,
  formatNum,
  getAllFestivalsForYear,
  getNepalDateTimeParts,
} from '../utils/nepaliCalendar';

interface HolidayListProps {
  language: Language;
  numerals: NumeralSystem;
  onJumpToDate: (bsYear: number, bsMonth: number, bsDay: number) => void;
}

export const HolidayList: React.FC<HolidayListProps> = ({
  language,
  numerals,
  onJumpToDate,
}) => {
  const today = useMemo(() => getNepalDateTimeParts(), []);
  const defaultYear = FEATURED_FESTIVAL_YEARS.includes(today.bsYear)
    ? today.bsYear
    : 2083;

  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'national' | 'special'>('all');

  const holidays = useMemo(() => {
    return getAllFestivalsForYear(selectedYear)
      .filter((ev) => ev.isPublicHoliday)
      .filter((ev) => {
        if (scopeFilter === 'national') return ev.holidayScope === 'national';
        if (scopeFilter === 'special')
          return ev.holidayScope === 'women' || ev.holidayScope === 'regional';
        return true;
      });
  }, [selectedYear, scopeFilter]);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center dark:border-stone-800">
        <div>
          <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
            {language === 'ne'
              ? `नेपाल सरकारका सार्वजनिक बिदाहरू (${formatNum(selectedYear, numerals)} वि.सं.)`
              : `Nepal Public Holidays (${formatNum(selectedYear, numerals)} BS)`}
          </h2>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            {language === 'ne'
              ? `कुल ${formatNum(holidays.length, numerals)} सूचीकृत सार्वजनिक बिदाहरू। पात्रोमा हेर्न मितिमा क्लिक गर्नुहोस्।`
              : `${formatNum(holidays.length, numerals)} listed public holidays. Select any row to inspect in calendar.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1 dark:bg-stone-800">
            {[
              {id: 'all' as const, ne: 'सबै', en: 'All'},
              {id: 'national' as const, ne: 'राष्ट्रिय', en: 'National'},
              {id: 'special' as const, ne: 'महिला/क्षेत्रीय', en: 'Women/Regional'},
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setScopeFilter(t.id)}
                className={`min-h-[34px] whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  scopeFilter === t.id
                    ? 'bg-white text-red-800 shadow-xs dark:bg-stone-900 dark:text-amber-400'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                {language === 'ne' ? t.ne : t.en}
              </button>
            ))}
          </div>

          <select
            aria-label={language === 'ne' ? 'वर्ष छान्नुहोस्' : 'Select BS Year'}
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="min-h-[40px] rounded-lg border border-stone-200 bg-stone-50 px-3 text-xs font-semibold text-stone-900 focus:border-red-700 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            {FEATURED_FESTIVAL_YEARS.map((y) => (
              <option key={y} value={y}>
                {formatNum(y, numerals)} {language === 'ne' ? 'वि.सं.' : 'BS'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-xs font-semibold text-stone-500 dark:border-stone-800 dark:text-stone-400">
              <th className="py-3 pr-4">
                {language === 'ne' ? 'वि.सं. मिति' : 'BS Date'}
              </th>
              <th className="py-3 pr-4">
                {language === 'ne' ? 'ई.सं. मिति' : 'AD Date'}
              </th>
              <th className="py-3 pr-4">
                {language === 'ne' ? 'बार' : 'Day'}
              </th>
              <th className="py-3 pr-4">
                {language === 'ne' ? 'बिदाको नाम' : 'Holiday'}
              </th>
              <th className="py-3 pr-4">
                {language === 'ne' ? 'प्रकार' : 'Scope'}
              </th>
              <th className="py-3 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
            {holidays.map((ev) => {
              const bMeta = BS_MONTHS[ev.bsMonth - 1];
              const adDate = bsToAd(selectedYear, ev.bsMonth, ev.bsDay);
              const wMeta = WEEKDAYS[adDate.getDay()];
              const adMon = AD_MONTHS[adDate.getMonth()];

              const scopeLabel =
                ev.holidayScope === 'women'
                  ? language === 'ne'
                    ? 'महिला बिदा'
                    : 'Women Only'
                  : ev.holidayScope === 'regional'
                  ? language === 'ne'
                    ? 'क्षेत्रीय बिदा'
                    : 'Regional'
                  : language === 'ne'
                  ? 'देशभर'
                  : 'Nationwide';

              return (
                <tr
                  key={ev.id}
                  onClick={() => onJumpToDate(selectedYear, ev.bsMonth, ev.bsDay)}
                  className="cursor-pointer transition-colors hover:bg-stone-50 dark:hover:bg-stone-800/50"
                >
                  <td className="py-3 pr-4 font-semibold whitespace-nowrap text-red-700 font-tabular dark:text-red-400">
                    {language === 'ne'
                      ? `${bMeta.ne} ${formatNum(ev.bsDay, numerals)}`
                      : `${bMeta.en} ${formatNum(ev.bsDay, numerals)}`}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs whitespace-nowrap text-stone-600 font-tabular dark:text-stone-300">
                    {adMon.shortEn} {formatNum(adDate.getDate(), numerals)},{' '}
                    {formatNum(adDate.getFullYear(), numerals)}
                  </td>
                  <td className="py-3 pr-4 text-xs whitespace-nowrap text-stone-600 dark:text-stone-300">
                    {language === 'ne' ? wMeta.ne : wMeta.en}
                  </td>
                  <td className="py-3 pr-4 font-medium text-stone-900 dark:text-stone-100">
                    {language === 'ne' ? ev.nameNe : ev.nameEn}
                  </td>
                  <td className="py-3 pr-4 text-xs whitespace-nowrap text-stone-500 dark:text-stone-400">
                    {scopeLabel}
                  </td>
                  <td className="py-3 text-right">
                    <ChevronRight className="inline-block h-4 w-4 text-stone-400" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
