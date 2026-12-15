import React, {useState} from 'react';
import {
  Share2,
  Sunrise,
  Sunset,
  Moon,
  Check,
  Calendar,
  Compass,
} from 'lucide-react';
import type {CalendarDay, Language, NumeralSystem} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  WEEKDAYS,
  formatNum,
} from '../utils/nepaliCalendar';

interface PanchangDetailCardProps {
  day: CalendarDay;
  language: Language;
  numerals: NumeralSystem;
}

export const PanchangDetailCard: React.FC<PanchangDetailCardProps> = ({
  day,
  language,
  numerals,
}) => {
  const [copied, setCopied] = useState(false);

  const bsMonthMeta = BS_MONTHS[day.bsMonth - 1];
  const adMonthMeta = AD_MONTHS[day.adMonth - 1];
  const weekdayMeta = WEEKDAYS[day.dayOfWeek];
  const p = day.panchang;

  const isRedDay = day.isSaturday || day.isPublicHoliday;

  const handleShare = async () => {
    const bsFormatted =
      language === 'ne'
        ? `${formatNum(day.bsYear, numerals)} ${bsMonthMeta.ne} ${formatNum(day.bsDay, numerals)} (${weekdayMeta.ne})`
        : `${bsMonthMeta.en} ${formatNum(day.bsDay, numerals)}, ${formatNum(day.bsYear, numerals)} BS (${weekdayMeta.en})`;
    const adFormatted = `${adMonthMeta.en} ${day.adDay}, ${day.adYear} AD`;
    const tithiText =
      language === 'ne'
        ? `${p.pakshaNe} ${p.tithiNameNe}`
        : `${p.pakshaEn} ${p.tithiNameEn}`;
    const eventsText =
      day.events.length > 0
        ? day.events
            .map((e) => (language === 'ne' ? e.nameNe : e.nameEn))
            .join(', ')
        : '';

    const shareBody = [
      `Nepali Patro — ${bsFormatted}`,
      adFormatted,
      `${language === 'ne' ? 'तिथि' : 'Tithi'}: ${tithiText}`,
      `${language === 'ne' ? 'नक्षत्र' : 'Nakshatra'}: ${language === 'ne' ? p.nakshatraNameNe : p.nakshatraNameEn}`,
      eventsText ? `${language === 'ne' ? 'पर्व/बिदा' : 'Observance'}: ${eventsText}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: bsFormatted,
          text: shareBody,
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled or share unsupported in context; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const panchangRows: {labelNe: string; labelEn: string; value: string}[] = [
    {
      labelNe: 'तिथि',
      labelEn: 'Tithi',
      value:
        language === 'ne'
          ? `${p.tithiNameNe} (${formatNum(p.tithiEndTimeNpt, numerals)} बजेसम्म)`
          : `${p.tithiNameEn} (until ${formatNum(p.tithiEndTimeNpt, numerals)} NPT)`,
    },
    {
      labelNe: 'पक्ष',
      labelEn: 'Paksha',
      value: language === 'ne' ? p.pakshaNe : p.pakshaEn,
    },
    {
      labelNe: 'नक्षत्र',
      labelEn: 'Nakshatra',
      value:
        language === 'ne'
          ? `${p.nakshatraNameNe} (${formatNum(p.nakshatraEndTimeNpt, numerals)} बजेसम्म)`
          : `${p.nakshatraNameEn} (until ${formatNum(p.nakshatraEndTimeNpt, numerals)} NPT)`,
    },
    {
      labelNe: 'योग',
      labelEn: 'Yoga',
      value: language === 'ne' ? p.yogaNameNe : p.yogaNameEn,
    },
    {
      labelNe: 'करण',
      labelEn: 'Karan',
      value: language === 'ne' ? p.karanNameNe : p.karanNameEn,
    },
    {
      labelNe: 'सूर्य राशि',
      labelEn: 'Sun Rashi',
      value: language === 'ne' ? p.sunRashiNe : p.sunRashiEn,
    },
    {
      labelNe: 'ऋतु / अयन',
      labelEn: 'Ritu & Ayan',
      value:
        language === 'ne'
          ? `${p.rituNe} · ${p.ayanNe}`
          : `${p.rituEn} · ${p.ayanEn}`,
    },
    {
      labelNe: 'नेपाल संवत्',
      labelEn: 'Nepal Sambat',
      value: formatNum(p.nepalSambat, numerals),
    },
  ];

  return (
    <aside
      aria-label="Selected Date Panchang Details"
      className="no-print overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
    >
      {/* Masthead of Selected Date */}
      <div
        className={`px-5 py-5 text-white ${
          isRedDay
            ? 'bg-gradient-to-br from-red-800 to-red-950'
            : 'bg-gradient-to-br from-stone-900 via-red-950 to-stone-900'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
              <span>{language === 'ne' ? weekdayMeta.ne : weekdayMeta.en}</span>
              <span aria-hidden="true">·</span>
              <span>
                {language === 'ne'
                  ? `${adMonthMeta.ne} ${formatNum(day.adDay, numerals)}, ${formatNum(day.adYear, numerals)}`
                  : `${adMonthMeta.en} ${formatNum(day.adDay, numerals)}, ${formatNum(day.adYear, numerals)} AD`}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline gap-2.5">
              <span className="text-4xl font-bold tracking-tight font-tabular">
                {formatNum(day.bsDay, numerals)}
              </span>
              <span className="text-lg font-semibold text-stone-100">
                {language === 'ne'
                  ? `${bsMonthMeta.ne} ${formatNum(day.bsYear, numerals)}`
                  : `${bsMonthMeta.en} ${formatNum(day.bsYear, numerals)}`}
              </span>
            </div>

            <div className="mt-1 text-xs text-stone-300">
              {day.isToday && (
                <span className="font-semibold text-amber-300">
                  {language === 'ne' ? 'आज' : 'Today'} ·{' '}
                </span>
              )}
              {day.isPublicHoliday && (
                <span className="font-semibold text-red-200">
                  {language === 'ne' ? 'सार्वजनिक बिदा' : 'Public Holiday'} ·{' '}
                </span>
              )}
              <span>
                {language === 'ne'
                  ? `${p.pakshaNe} ${p.tithiNameNe}`
                  : `${p.pakshaEn} ${p.tithiNameEn}`}
              </span>
            </div>
          </div>

          {/* Share Date Button */}
          <button
            type="button"
            onClick={handleShare}
            aria-label={language === 'ne' ? 'मिति सेयर गर्नुहोस्' : 'Share calendar date'}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-amber-300" />
                <span>{language === 'ne' ? 'कपी भयो' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>{language === 'ne' ? 'सेयर' : 'Share'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Festivals & Holidays for Selected Day */}
      {day.events.length > 0 && (
        <div className="border-b border-stone-200 bg-amber-50/50 px-5 py-4 dark:border-stone-800 dark:bg-amber-950/20">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-red-800 dark:text-amber-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {language === 'ne' ? 'चाडपर्व तथा बिदा' : 'Festivals & Observances'}
            </span>
          </div>
          <ul className="mt-2.5 space-y-2.5">
            {day.events.map((ev) => (
              <li key={ev.id} className="text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`font-semibold ${
                      ev.isPublicHoliday
                        ? 'text-red-800 dark:text-red-400'
                        : 'text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    {language === 'ne' ? ev.nameNe : ev.nameEn}
                  </span>
                  <span className="shrink-0 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                    {ev.isPublicHoliday
                      ? ev.holidayScope === 'women'
                        ? language === 'ne'
                          ? 'महिला बिदा'
                          : 'Women Holiday'
                        : ev.holidayScope === 'regional'
                        ? language === 'ne'
                          ? 'क्षेत्रीय बिदा'
                          : 'Regional'
                        : language === 'ne'
                        ? 'सार्वजनिक बिदा'
                        : 'Public Holiday'
                      : language === 'ne'
                      ? 'सांस्कृतिक पर्व'
                      : 'Festival'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                  {language === 'ne' ? ev.descNe : ev.descEn}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sun & Moon Rise / Set Grid */}
      <div className="grid grid-cols-2 divide-x divide-y divide-stone-100 border-b border-stone-200 text-xs dark:divide-stone-800 dark:border-stone-800">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <Sunrise className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <div className="text-stone-500 dark:text-stone-400">
              {language === 'ne' ? 'सूर्योदय' : 'Sunrise'}
            </div>
            <div className="font-mono font-semibold text-stone-900 font-tabular dark:text-stone-100">
              {formatNum(p.sunriseNpt, numerals)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-4 py-3">
          <Sunset className="h-4 w-4 shrink-0 text-red-700 dark:text-red-400" />
          <div>
            <div className="text-stone-500 dark:text-stone-400">
              {language === 'ne' ? 'सूर्यास्त' : 'Sunset'}
            </div>
            <div className="font-mono font-semibold text-stone-900 font-tabular dark:text-stone-100">
              {formatNum(p.sunsetNpt, numerals)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-4 py-3">
          <Moon className="h-4 w-4 shrink-0 text-stone-600 dark:text-stone-300" />
          <div>
            <div className="text-stone-500 dark:text-stone-400">
              {language === 'ne' ? 'चन्द्रोदय' : 'Moonrise'}
            </div>
            <div className="font-mono font-semibold text-stone-900 font-tabular dark:text-stone-100">
              {formatNum(p.moonriseNpt, numerals)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-4 py-3">
          <Moon className="h-4 w-4 shrink-0 text-stone-400 dark:text-stone-500" />
          <div>
            <div className="text-stone-500 dark:text-stone-400">
              {language === 'ne' ? 'चन्द्रास्त' : 'Moonset'}
            </div>
            <div className="font-mono font-semibold text-stone-900 font-tabular dark:text-stone-100">
              {formatNum(p.moonsetNpt, numerals)}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Panchang Table */}
      <div className="px-5 py-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-stone-100">
            <Compass className="h-3.5 w-3.5 text-red-800 dark:text-amber-400" />
            <span>
              {language === 'ne' ? 'दैनिक पञ्चाङ्ग विवरण' : 'Daily Panchang'}
            </span>
          </div>
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {language === 'ne'
              ? `चन्द्र कला ${formatNum(p.moonIllumination, numerals)}%`
              : `${formatNum(p.moonIllumination, numerals)}% illuminated`}
          </span>
        </div>

        <dl className="divide-y divide-stone-100 text-sm dark:divide-stone-800">
          {panchangRows.map((row) => (
            <div
              key={row.labelEn}
              className="flex items-baseline justify-between gap-4 py-2"
            >
              <dt className="shrink-0 text-xs text-stone-500 dark:text-stone-400">
                {language === 'ne' ? row.labelNe : row.labelEn}
              </dt>
              <dd className="text-right text-xs font-medium text-stone-900 dark:text-stone-100">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
};
