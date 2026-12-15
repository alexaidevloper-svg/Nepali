import React, {useMemo, useState} from 'react';
import {ArrowLeftRight, CalendarCheck, Copy, Check} from 'lucide-react';
import type {Language, NumeralSystem} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  MAX_BS_YEAR,
  MIN_BS_YEAR,
  WEEKDAYS,
  adToBs,
  bsToAd,
  formatNum,
  getDaysInBsMonth,
  getEventsForDate,
  getNepalDateTimeParts,
} from '../utils/nepaliCalendar';
import {calculatePanchang} from '../utils/panchang';

interface DateConverterProps {
  language: Language;
  numerals: NumeralSystem;
  onViewInCalendar: (bsYear: number, bsMonth: number, bsDay: number) => void;
}

export const DateConverter: React.FC<DateConverterProps> = ({
  language,
  numerals,
  onViewInCalendar,
}) => {
  const today = useMemo(() => getNepalDateTimeParts(), []);

  const [mode, setMode] = useState<'bs_to_ad' | 'ad_to_bs'>('bs_to_ad');

  // BS input state
  const [bsYear, setBsYear] = useState<number>(today.bsYear);
  const [bsMonth, setBsMonth] = useState<number>(today.bsMonth);
  const [bsDay, setBsDay] = useState<number>(today.bsDay);

  // AD input state
  const [adYear, setAdYear] = useState<number>(today.adYear);
  const [adMonth, setAdMonth] = useState<number>(today.adMonth);
  const [adDay, setAdDay] = useState<number>(today.adDay);

  const [copied, setCopied] = useState(false);

  const bsYears = useMemo(() => {
    const arr: number[] = [];
    for (let y = MIN_BS_YEAR; y <= MAX_BS_YEAR; y++) arr.push(y);
    return arr;
  }, []);

  const adYears = useMemo(() => {
    const arr: number[] = [];
    for (let y = 1944; y <= 2033; y++) arr.push(y);
    return arr;
  }, []);

  const maxBsDays = getDaysInBsMonth(bsYear, bsMonth);
  const safeBsDay = Math.min(bsDay, maxBsDays);

  const maxAdDays = new Date(adYear, adMonth, 0).getDate();
  const safeAdDay = Math.min(adDay, maxAdDays);

  const conversionResult = useMemo(() => {
    try {
      if (mode === 'bs_to_ad') {
        const ad = bsToAd(bsYear, bsMonth, safeBsDay);
        const panchang = calculatePanchang(ad, bsYear, bsMonth);
        const events = getEventsForDate(bsYear, bsMonth, safeBsDay, ad);
        return {
          ok: true as const,
          bsYear,
          bsMonth,
          bsDay: safeBsDay,
          adYear: ad.getFullYear(),
          adMonth: ad.getMonth() + 1,
          adDay: ad.getDate(),
          dayOfWeek: ad.getDay(),
          panchang,
          events,
        };
      } else {
        const ad = new Date(adYear, adMonth - 1, safeAdDay, 12, 0, 0);
        const bs = adToBs(ad);
        const panchang = calculatePanchang(ad, bs.bsYear, bs.bsMonth);
        const events = getEventsForDate(bs.bsYear, bs.bsMonth, bs.bsDay, ad);
        return {
          ok: true as const,
          bsYear: bs.bsYear,
          bsMonth: bs.bsMonth,
          bsDay: bs.bsDay,
          adYear,
          adMonth,
          adDay: safeAdDay,
          dayOfWeek: bs.dayOfWeek,
          panchang,
          events,
        };
      }
    } catch {
      return {ok: false as const};
    }
  }, [mode, bsYear, bsMonth, safeBsDay, adYear, adMonth, safeAdDay]);

  const handleSwapMode = () => {
    if (conversionResult.ok) {
      setBsYear(conversionResult.bsYear);
      setBsMonth(conversionResult.bsMonth);
      setBsDay(conversionResult.bsDay);
      setAdYear(conversionResult.adYear);
      setAdMonth(conversionResult.adMonth);
      setAdDay(conversionResult.adDay);
    }
    setMode((prev) => (prev === 'bs_to_ad' ? 'ad_to_bs' : 'bs_to_ad'));
  };

  const handleCopy = async () => {
    if (!conversionResult.ok) return;
    const bMeta = BS_MONTHS[conversionResult.bsMonth - 1];
    const aMeta = AD_MONTHS[conversionResult.adMonth - 1];
    const wMeta = WEEKDAYS[conversionResult.dayOfWeek];
    const text =
      language === 'ne'
        ? `${formatNum(conversionResult.bsYear, numerals)} ${bMeta.ne} ${formatNum(conversionResult.bsDay, numerals)} (${wMeta.ne}) = ${formatNum(conversionResult.adYear, numerals)} ${aMeta.ne} ${formatNum(conversionResult.adDay, numerals)}`
        : `${bMeta.en} ${conversionResult.bsDay}, ${conversionResult.bsYear} BS (${wMeta.en}) = ${aMeta.en} ${conversionResult.adDay}, ${conversionResult.adYear} AD`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center dark:border-stone-800">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {language === 'ne'
                ? 'बिक्रम संवत् ↔ ईस्वी संवत् मिति रूपान्तरण'
                : 'Bikram Sambat ↔ Gregorian Date Converter'}
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              {language === 'ne'
                ? 'वि.सं. २००० देखि २०९० (सन् १९४४ – २०३३) सम्मको सटीक मिति परिवर्तन।'
                : 'Verified day-by-day conversion supporting 2000–2090 BS (1944–2033 AD).'}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1 dark:bg-stone-800">
            <button
              type="button"
              onClick={() => setMode('bs_to_ad')}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'bs_to_ad'
                  ? 'bg-white text-red-800 shadow-xs dark:bg-stone-900 dark:text-amber-400'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
              }`}
            >
              {language === 'ne' ? 'वि.सं. → ई.सं.' : 'BS → AD'}
            </button>
            <button
              type="button"
              onClick={() => setMode('ad_to_bs')}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'ad_to_bs'
                  ? 'bg-white text-red-800 shadow-xs dark:bg-stone-900 dark:text-amber-400'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
              }`}
            >
              {language === 'ne' ? 'ई.सं. → वि.सं.' : 'AD → BS'}
            </button>
          </div>
        </div>

        {/* Inputs */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {mode === 'bs_to_ad' ? (
            <>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  {language === 'ne' ? 'वर्ष (वि.सं.)' : 'Year (BS)'}
                </label>
                <select
                  value={bsYear}
                  onChange={(e) => setBsYear(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-900 focus:border-red-700 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {bsYears.map((y) => (
                    <option key={y} value={y}>
                      {formatNum(y, numerals)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  {language === 'ne' ? 'महिना (वि.सं.)' : 'Month (BS)'}
                </label>
                <select
                  value={bsMonth}
                  onChange={(e) => setBsMonth(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-900 focus:border-red-700 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {BS_MONTHS.map((m) => (
                    <option key={m.number} value={m.number}>
                      {formatNum(m.number, numerals)} — {language === 'ne' ? m.ne : m.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  {language === 'ne' ? 'गते' : 'Day'}
                </label>
                <select
                  value={safeBsDay}
                  onChange={(e) => setBsDay(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-900 focus:border-red-700 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {Array.from({length: maxBsDays}, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {formatNum(d, numerals)}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  {language === 'ne' ? 'वर्ष (ई.सं.)' : 'Year (AD)'}
                </label>
                <select
                  value={adYear}
                  onChange={(e) => setAdYear(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-900 focus:border-red-700 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {adYears.map((y) => (
                    <option key={y} value={y}>
                      {formatNum(y, numerals)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  {language === 'ne' ? 'महिना (ई.सं.)' : 'Month (AD)'}
                </label>
                <select
                  value={adMonth}
                  onChange={(e) => setAdMonth(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-900 focus:border-red-700 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {AD_MONTHS.map((m, i) => (
                    <option key={m.en} value={i + 1}>
                      {formatNum(i + 1, numerals)} — {language === 'ne' ? m.ne : m.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                  {language === 'ne' ? 'तारीख' : 'Day'}
                </label>
                <select
                  value={safeAdDay}
                  onChange={(e) => setAdDay(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-900 focus:border-red-700 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {Array.from({length: maxAdDays}, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {formatNum(d, numerals)}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>

        {/* Swap Button */}
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleSwapMode}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:text-red-800 dark:border-stone-700 dark:text-stone-200 dark:hover:border-amber-500 dark:hover:text-amber-400"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{language === 'ne' ? 'दिशा बदल्नुहोस्' : 'Swap Direction'}</span>
          </button>
        </div>

        {/* Result Panel */}
        {conversionResult.ok ? (
          <div className="mt-6 rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-red-50/50 p-6 dark:border-amber-500/30 dark:from-stone-800 dark:to-red-950/30">
            <div className="text-xs font-semibold text-red-800 dark:text-amber-400">
              {language === 'ne' ? 'रूपान्तरित नतिजा' : 'Converted Result'}
            </div>

            <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-stone-50">
                  {mode === 'bs_to_ad'
                    ? language === 'ne'
                      ? `${formatNum(conversionResult.adYear, numerals)} ${AD_MONTHS[conversionResult.adMonth - 1].ne} ${formatNum(conversionResult.adDay, numerals)}`
                      : `${AD_MONTHS[conversionResult.adMonth - 1].en} ${formatNum(conversionResult.adDay, numerals)}, ${formatNum(conversionResult.adYear, numerals)} AD`
                    : language === 'ne'
                    ? `${formatNum(conversionResult.bsYear, numerals)} ${BS_MONTHS[conversionResult.bsMonth - 1].ne} ${formatNum(conversionResult.bsDay, numerals)} वि.सं.`
                    : `${BS_MONTHS[conversionResult.bsMonth - 1].en} ${formatNum(conversionResult.bsDay, numerals)}, ${formatNum(conversionResult.bsYear, numerals)} BS`}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-stone-600 dark:text-stone-300">
                  <span className="font-semibold">
                    {language === 'ne'
                      ? WEEKDAYS[conversionResult.dayOfWeek].ne
                      : WEEKDAYS[conversionResult.dayOfWeek].en}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {language === 'ne'
                      ? `${conversionResult.panchang.pakshaNe} ${conversionResult.panchang.tithiNameNe}`
                      : `${conversionResult.panchang.pakshaEn} ${conversionResult.panchang.tithiNameEn}`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {language === 'ne'
                      ? `${conversionResult.panchang.nakshatraNameNe} नक्षत्र`
                      : `${conversionResult.panchang.nakshatraNameEn} Nakshatra`}
                  </span>
                </div>

                {conversionResult.events.length > 0 && (
                  <div className="mt-2 text-xs font-semibold text-red-700 dark:text-amber-300">
                    {conversionResult.events
                      .map((e) => (language === 'ne' ? e.nameNe : e.nameEn))
                      .join(' · ')}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{language === 'ne' ? 'कपी भयो' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{language === 'ne' ? 'कपी' : 'Copy'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onViewInCalendar(
                      conversionResult.bsYear,
                      conversionResult.bsMonth,
                      conversionResult.bsDay,
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-900 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />
                  <span>
                    {language === 'ne' ? 'पात्रोमा हेर्नुहोस्' : 'View in Calendar'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {language === 'ne'
              ? 'यो मिति रूपान्तरण दायरा (२०५७–२०९० वि.सं.) बाहिर छ।'
              : 'Date is outside the verified conversion range (2000–2090 BS).'}
          </div>
        )}
      </div>
    </div>
  );
};
