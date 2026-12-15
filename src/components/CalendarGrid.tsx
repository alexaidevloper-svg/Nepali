import React, {useState} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Printer,
  FileDown,
  RotateCcw,
} from 'lucide-react';
import type {CalendarDay, Language, NumeralSystem} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  MAX_BS_YEAR,
  MIN_BS_YEAR,
  WEEKDAYS,
  formatNum,
  getAdSpanLabel,
} from '../utils/nepaliCalendar';
import {downloadMonthCalendarPdf} from '../utils/pdfExport';

interface CalendarGridProps {
  bsYear: number;
  bsMonth: number;
  grid: CalendarDay[];
  selectedBsIso: string;
  language: Language;
  numerals: NumeralSystem;
  onSelectDay: (day: CalendarDay) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onChangeYear: (year: number) => void;
  onChangeMonth: (month: number) => void;
  onGoToday: () => void;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  bsYear,
  bsMonth,
  grid,
  selectedBsIso,
  language,
  numerals,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  onChangeYear,
  onChangeMonth,
  onGoToday,
}) => {
  const [exportingPdf, setExportingPdf] = useState(false);

  const monthMeta = BS_MONTHS[bsMonth - 1];
  const adSpan = getAdSpanLabel(grid, language, numerals);

  const years: number[] = [];
  for (let y = MIN_BS_YEAR; y <= MAX_BS_YEAR; y++) {
    years.push(y);
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      await downloadMonthCalendarPdf({
        bsYear,
        bsMonth,
        grid,
        language,
        numerals,
      });
    } finally {
      setExportingPdf(false);
    }
  };

  const monthEvents = grid
    .filter((d) => d.isCurrentMonth && d.events.length > 0)
    .flatMap((d) => d.events.map((ev) => ({day: d, ev})));

  return (
    <div className="space-y-6">
      {/* Calendar Surface */}
      <div className="print-calendar-grid overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        {/* Month Header & Controls */}
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 bg-stone-50/70 px-4 py-4 sm:flex-row sm:items-center sm:px-6 dark:border-stone-800 dark:bg-stone-900">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl dark:text-stone-50">
              {language === 'ne'
                ? `${monthMeta.ne} ${formatNum(bsYear, numerals)}`
                : `${monthMeta.en} ${formatNum(bsYear, numerals)} BS`}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-stone-500 dark:text-stone-400">
              {adSpan}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {/* Prev / Month / Year / Next */}
            <div className="flex items-center rounded-lg border border-stone-200 bg-white p-0.5 dark:border-stone-700 dark:bg-stone-800">
              <button
                type="button"
                onClick={onPrevMonth}
                disabled={bsYear === MIN_BS_YEAR && bsMonth === 1}
                aria-label={language === 'ne' ? 'अघिल्लो महिना' : 'Previous month'}
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-35 dark:text-stone-200 dark:hover:bg-stone-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <select
                aria-label={language === 'ne' ? 'महिना छान्नुहोस्' : 'Select month'}
                value={bsMonth}
                onChange={(e) => onChangeMonth(Number(e.target.value))}
                className="min-h-[38px] bg-transparent px-2 text-xs font-semibold text-stone-900 focus:outline-none dark:text-stone-100"
              >
                {BS_MONTHS.map((m) => (
                  <option
                    key={m.number}
                    value={m.number}
                    className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {language === 'ne' ? m.ne : m.en}
                  </option>
                ))}
              </select>

              <select
                aria-label={language === 'ne' ? 'वर्ष छान्नुहोस्' : 'Select year'}
                value={bsYear}
                onChange={(e) => onChangeYear(Number(e.target.value))}
                className="min-h-[38px] bg-transparent px-2 font-mono text-xs font-semibold text-stone-900 font-tabular focus:outline-none dark:text-stone-100"
              >
                {years.map((y) => (
                  <option
                    key={y}
                    value={y}
                    className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {formatNum(y, numerals)}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onNextMonth}
                disabled={bsYear === MAX_BS_YEAR && bsMonth === 12}
                aria-label={language === 'ne' ? 'अर्को महिना' : 'Next month'}
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-35 dark:text-stone-200 dark:hover:bg-stone-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Today Reset */}
            <button
              type="button"
              onClick={onGoToday}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:text-red-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-amber-500 dark:hover:text-amber-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{language === 'ne' ? 'आज' : 'Today'}</span>
            </button>

            {/* Print */}
            <button
              type="button"
              onClick={handlePrint}
              aria-label={language === 'ne' ? 'प्रिन्ट गर्नुहोस्' : 'Print calendar'}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:text-red-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-amber-500 dark:hover:text-amber-400"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {language === 'ne' ? 'प्रिन्ट' : 'Print'}
              </span>
            </button>

            {/* Download PDF */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exportingPdf}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-60 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>
                {exportingPdf
                  ? language === 'ne'
                    ? 'तयार हुँदै...'
                    : 'Saving...'
                  : language === 'ne'
                  ? 'PDF'
                  : 'PDF'}
              </span>
            </button>
          </div>
        </div>

        {/* 7-Column Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950/60">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd.index}
              className={`py-2.5 text-center text-xs font-semibold ${
                wd.index === 6
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              <span className="hidden sm:inline">
                {language === 'ne' ? wd.ne : wd.en}
              </span>
              <span className="sm:hidden">
                {language === 'ne' ? wd.shortNe : wd.shortEn}
              </span>
            </div>
          ))}
        </div>

        {/* Calendar Cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-stone-200 dark:divide-stone-800">
          {grid.map((cell) => {
            const isSelected = cell.bsIso === selectedBsIso;
            const isRed = cell.isSaturday || cell.isPublicHoliday;
            const adMon = AD_MONTHS[cell.adMonth - 1];
            const adLabel =
              cell.adDay === 1
                ? `${language === 'ne' ? adMon.shortNe : adMon.shortEn} ${formatNum(cell.adDay, numerals)}`
                : formatNum(cell.adDay, numerals);

            return (
              <button
                key={cell.bsIso}
                type="button"
                onClick={() => onSelectDay(cell)}
                className={`group relative flex min-h-[72px] flex-col justify-between p-1.5 text-left transition-colors focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 sm:min-h-[104px] sm:p-2.5 ${
                  !cell.isCurrentMonth
                    ? 'bg-stone-50/70 opacity-45 dark:bg-stone-950/50'
                    : isSelected
                    ? 'bg-amber-50/90 ring-2 ring-inset ring-red-800 dark:bg-amber-950/35 dark:ring-amber-400'
                    : cell.isToday
                    ? 'bg-red-50/80 dark:bg-red-950/30'
                    : isRed
                    ? 'bg-red-50/35 hover:bg-red-50/70 dark:bg-red-950/15 dark:hover:bg-red-950/25'
                    : 'bg-white hover:bg-stone-50 dark:bg-stone-900 dark:hover:bg-stone-800/70'
                }`}
              >
                {/* Top row: BS Day + AD Day */}
                <div className="flex w-full items-start justify-between gap-1">
                  <span
                    className={`text-lg leading-none font-bold font-tabular sm:text-2xl ${
                      cell.isToday
                        ? 'inline-flex h-7 w-7 items-center justify-center rounded-md bg-red-800 text-sm text-white sm:h-8 sm:w-8 sm:text-lg dark:bg-amber-500 dark:text-stone-950'
                        : isRed
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    {formatNum(cell.bsDay, numerals)}
                  </span>

                  <span className="font-mono text-[10px] font-medium text-stone-400 font-tabular sm:text-[11px] dark:text-stone-500">
                    {adLabel}
                  </span>
                </div>

                {/* Middle/Bottom: Festival name & Tithi */}
                <div className="mt-1 w-full space-y-0.5">
                  {cell.events.length > 0 && (
                    <div
                      className={`truncate text-[10px] leading-tight font-semibold sm:text-[11px] ${
                        cell.events[0].isPublicHoliday
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                      title={
                        language === 'ne'
                          ? cell.events.map((e) => e.nameNe).join(' · ')
                          : cell.events.map((e) => e.nameEn).join(' · ')
                      }
                    >
                      {language === 'ne'
                        ? cell.events[0].nameNe
                        : cell.events[0].nameEn}
                    </div>
                  )}

                  <div className="hidden truncate text-[10px] text-stone-500 sm:block dark:text-stone-400">
                    {language === 'ne'
                      ? cell.panchang.tithiNameNe
                      : cell.panchang.tithiNameEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Month's Festivals & Holidays Legend */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
          {language === 'ne'
            ? `${monthMeta.ne} ${formatNum(bsYear, numerals)} का चाडपर्व तथा बिदाहरू`
            : `Festivals & Holidays in ${monthMeta.en} ${formatNum(bsYear, numerals)} BS`}
        </h3>

        {monthEvents.length === 0 ? (
          <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
            {language === 'ne'
              ? 'यस महिनामा सूचीकृत प्रमुख चाडपर्व वा सार्वजनिक बिदा छैनन्।'
              : 'No listed festivals or public holidays in this month.'}
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {monthEvents.map(({day, ev}) => {
              const adMon = AD_MONTHS[day.adMonth - 1];
              return (
                <button
                  key={`${ev.id}-${day.bsIso}`}
                  type="button"
                  onClick={() => onSelectDay(day)}
                  className="flex items-start justify-between gap-3 rounded-lg border border-stone-100 px-3 py-2.5 text-left transition-colors hover:border-red-200 hover:bg-stone-50 dark:border-stone-800 dark:hover:border-amber-500/40 dark:hover:bg-stone-800/50"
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
                      {ev.isPublicHoliday
                        ? language === 'ne'
                          ? 'सार्वजनिक बिदा'
                          : 'Public Holiday'
                        : language === 'ne'
                        ? 'पर्व'
                        : 'Festival'}{' '}
                      ·{' '}
                      {language === 'ne'
                        ? `${adMon.shortNe} ${formatNum(day.adDay, numerals)}`
                        : `${adMon.shortEn} ${formatNum(day.adDay, numerals)}`}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-sm font-bold font-tabular ${
                      ev.isPublicHoliday
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {formatNum(day.bsDay, numerals)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
