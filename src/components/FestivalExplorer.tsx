import React, {useMemo, useState} from 'react';
import {Search, Calendar, ChevronRight, X} from 'lucide-react';
import type {FestivalCategory, Language, NumeralSystem} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  FEATURED_FESTIVAL_YEARS,
  formatNum,
  getAllFestivalsForYear,
  getNepalDateTimeParts,
} from '../utils/nepaliCalendar';

interface FestivalExplorerProps {
  language: Language;
  numerals: NumeralSystem;
  onJumpToDate: (bsYear: number, bsMonth: number, bsDay: number) => void;
}

export const FestivalExplorer: React.FC<FestivalExplorerProps> = ({
  language,
  numerals,
  onJumpToDate,
}) => {
  const today = useMemo(() => getNepalDateTimeParts(), []);
  const defaultYear = FEATURED_FESTIVAL_YEARS.includes(today.bsYear)
    ? today.bsYear
    : 2083;

  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FestivalCategory>('all');

  const allFestivals = useMemo(
    () => getAllFestivalsForYear(selectedYear),
    [selectedYear],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allFestivals.filter((ev) => {
      if (category !== 'all') {
        if (category === 'public_holiday' && !ev.isPublicHoliday) return false;
        if (category === 'major_festival' && ev.category !== 'major_festival' && !ev.isPublicHoliday)
          return false;
        if (category === 'cultural' && ev.category !== 'cultural') return false;
      }
      if (!q) return true;
      return (
        ev.nameEn.toLowerCase().includes(q) ||
        ev.nameNe.toLowerCase().includes(q) ||
        ev.descEn.toLowerCase().includes(q) ||
        ev.descNe.toLowerCase().includes(q)
      );
    });
  }, [allFestivals, query, category]);

  const filterTabs: {id: 'all' | FestivalCategory; labelNe: string; labelEn: string}[] = [
    {id: 'all', labelNe: 'सबै', labelEn: 'All'},
    {id: 'public_holiday', labelNe: 'सार्वजनिक बिदा', labelEn: 'Public Holidays'},
    {id: 'major_festival', labelNe: 'प्रमुख चाडपर्व', labelEn: 'Major Festivals'},
    {id: 'cultural', labelNe: 'सांस्कृतिक दिवस', labelEn: 'Cultural'},
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 lg:flex-row lg:items-center dark:border-stone-800">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {language === 'ne'
                ? 'नेपाली चाडपर्व तथा सांस्कृतिक खोजी'
                : 'Nepali Festivals & Cultural Search'}
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              {language === 'ne'
                ? 'दशैं, तिहार, छठ, तीज, होली, ल्होसार लगायत प्रमुख पर्वहरू खोज्नुहोस्।'
                : 'Search Dashain, Tihar, Chhath, Teej, Holi, Lhosar, and national observances.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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

        {/* Search & Filter Row */}
        <div className="mt-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === 'ne'
                  ? 'चाडपर्व वा बिदा खोज्नुहोस् (उदा: दशैं, Tihar, Holi)...'
                  : 'Search festival or holiday (e.g. Dashain, Tihar, Teej, दशैं)...'
              }
              className="min-h-[44px] w-full rounded-xl border border-stone-200 bg-stone-50 pr-10 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-700 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:focus:border-amber-500 dark:focus:bg-stone-900"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-100 p-1 dark:bg-stone-800">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === tab.id
                    ? 'bg-white text-red-800 shadow-xs dark:bg-stone-900 dark:text-amber-400'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                {language === 'ne' ? tab.labelNe : tab.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-stone-200 py-12 text-center dark:border-stone-700">
            <Calendar className="mx-auto h-8 w-8 text-stone-400" />
            <p className="mt-2 text-sm font-medium text-stone-700 dark:text-stone-300">
              {language === 'ne'
                ? 'खोजिएको चाडपर्व फेला परेन।'
                : 'No festivals matched your search.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-3 text-xs font-semibold text-red-800 hover:underline dark:text-amber-400"
            >
              {language === 'ne' ? 'फिल्टर रिसेट गर्नुहोस्' : 'Reset filters'}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            {filtered.map((ev) => {
              const bMeta = BS_MONTHS[ev.bsMonth - 1];
              const adParts = ev.adDate ? ev.adDate.split('-').map(Number) : null;
              const adLabel = adParts
                ? `${AD_MONTHS[adParts[1] - 1].shortEn} ${adParts[2]}, ${adParts[0]}`
                : '';
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() =>
                    onJumpToDate(ev.bsYear ?? selectedYear, ev.bsMonth, ev.bsDay)
                  }
                  className="group flex items-start justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 text-left transition-colors hover:border-red-300 hover:bg-stone-50/70 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-amber-500/40 dark:hover:bg-stone-800/50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-500 dark:text-stone-400">
                      <span className="font-semibold text-red-800 dark:text-amber-400">
                        {language === 'ne'
                          ? `${bMeta.ne} ${formatNum(ev.bsDay, numerals)}`
                          : `${bMeta.en} ${formatNum(ev.bsDay, numerals)}`}
                      </span>
                      {adLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-tabular">{adLabel}</span>
                        </>
                      )}
                      {ev.isPublicHoliday && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-red-700 dark:text-red-400">
                            {language === 'ne' ? 'सार्वजनिक बिदा' : 'Public Holiday'}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-1 text-sm font-bold text-stone-900 dark:text-stone-100">
                      {language === 'ne' ? ev.nameNe : ev.nameEn}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                      {language === 'ne' ? ev.descNe : ev.descEn}
                    </p>
                  </div>

                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
