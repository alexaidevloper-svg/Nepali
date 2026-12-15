import NepaliDate, {dateConfigMap} from 'nepali-date-converter';
import festivalsJson from '../data/festivals.json';
import type {
  CalendarDay,
  FestivalEvent,
  Language,
  NumeralSystem,
} from '../types/calendar';
import {calculatePanchang} from './panchang';

export const MIN_BS_YEAR = 2000;
export const MAX_BS_YEAR = 2090;
export const FEATURED_FESTIVAL_YEARS = [2081, 2082, 2083, 2084, 2085];

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export const BS_MONTHS = [
  {index: 0, number: 1, key: 'Baisakh', ne: 'बैशाख', en: 'Baisakh'},
  {index: 1, number: 2, key: 'Jestha', ne: 'जेठ', en: 'Jestha'},
  {index: 2, number: 3, key: 'Asar', ne: 'असार', en: 'Ashadh'},
  {index: 3, number: 4, key: 'Shrawan', ne: 'साउन', en: 'Shrawan'},
  {index: 4, number: 5, key: 'Bhadra', ne: 'भदौ', en: 'Bhadra'},
  {index: 5, number: 6, key: 'Aswin', ne: 'असोज', en: 'Ashwin'},
  {index: 6, number: 7, key: 'Kartik', ne: 'कार्तिक', en: 'Kartik'},
  {index: 7, number: 8, key: 'Mangsir', ne: 'मंसिर', en: 'Mangsir'},
  {index: 8, number: 9, key: 'Poush', ne: 'पुष', en: 'Poush'},
  {index: 9, number: 10, key: 'Magh', ne: 'माघ', en: 'Magh'},
  {index: 10, number: 11, key: 'Falgun', ne: 'फागुन', en: 'Falgun'},
  {index: 11, number: 12, key: 'Chaitra', ne: 'चैत', en: 'Chaitra'},
];

export const AD_MONTHS = [
  {ne: 'जनवरी', en: 'January', shortEn: 'Jan', shortNe: 'जन'},
  {ne: 'फेब्रुअरी', en: 'February', shortEn: 'Feb', shortNe: 'फेब्रु'},
  {ne: 'मार्च', en: 'March', shortEn: 'Mar', shortNe: 'मार्च'},
  {ne: 'अप्रिल', en: 'April', shortEn: 'Apr', shortNe: 'अप्रि'},
  {ne: 'मे', en: 'May', shortEn: 'May', shortNe: 'मे'},
  {ne: 'जुन', en: 'June', shortEn: 'Jun', shortNe: 'जुन'},
  {ne: 'जुलाई', en: 'July', shortEn: 'Jul', shortNe: 'जुला'},
  {ne: 'अगस्ट', en: 'August', shortEn: 'Aug', shortNe: 'अग'},
  {ne: 'सेप्टेम्बर', en: 'September', shortEn: 'Sep', shortNe: 'सेप्टे'},
  {ne: 'अक्टोबर', en: 'October', shortEn: 'Oct', shortNe: 'अक्टो'},
  {ne: 'नोभेम्बर', en: 'November', shortEn: 'Nov', shortNe: 'नोभे'},
  {ne: 'डिसेम्बर', en: 'December', shortEn: 'Dec', shortNe: 'डिसे'},
];

export const WEEKDAYS = [
  {index: 0, ne: 'आइतबार', shortNe: 'आइत', en: 'Sunday', shortEn: 'Sun'},
  {index: 1, ne: 'सोमबार', shortNe: 'सोम', en: 'Monday', shortEn: 'Mon'},
  {index: 2, ne: 'मंगलबार', shortNe: 'मंगल', en: 'Tuesday', shortEn: 'Tue'},
  {index: 3, ne: 'बुधबार', shortNe: 'बुध', en: 'Wednesday', shortEn: 'Wed'},
  {index: 4, ne: 'बिहिबार', shortNe: 'बिहि', en: 'Thursday', shortEn: 'Thu'},
  {index: 5, ne: 'शुक्रबार', shortNe: 'शुक्र', en: 'Friday', shortEn: 'Fri'},
  {index: 6, ne: 'शनिबार', shortNe: 'शनि', en: 'Saturday', shortEn: 'Sat'},
];

export function toNepaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)]);
}

export function formatNum(value: string | number, numerals: NumeralSystem): string {
  return numerals === 'ne' ? toNepaliDigits(value) : String(value);
}

export function getNepalDateTimeParts(now: Date = new Date()) {
  // Exact Asia/Kathmandu wall clock (UTC+5:45) regardless of browser timezone
  const nptMs = now.getTime() + 5.75 * 3600 * 1000;
  const npt = new Date(nptMs);
  const year = npt.getUTCFullYear();
  const month = npt.getUTCMonth(); // 0-11
  const day = npt.getUTCDate();
  const hours24 = npt.getUTCHours();
  const minutes = npt.getUTCMinutes();
  const seconds = npt.getUTCSeconds();

  const hours12 = hours24 % 12 || 12;
  const ampmEn = hours24 >= 12 ? 'PM' : 'AM';
  const ampmNe =
    hours24 < 5
      ? 'राति'
      : hours24 < 12
      ? 'बिहान'
      : hours24 < 17
      ? 'दिउँसो'
      : hours24 < 20
      ? 'साँझ'
      : 'राति';

  // Build local Date for noon on that AD calendar day for safe BS conversion
  const adLocalDate = new Date(year, month, day, 12, 0, 0);
  const bsDate = new NepaliDate(adLocalDate);

  return {
    adYear: year,
    adMonth: month + 1,
    adDay: day,
    adDate: adLocalDate,
    bsYear: bsDate.getYear(),
    bsMonth: bsDate.getMonth() + 1,
    bsDay: bsDate.getDate(),
    dayOfWeek: adLocalDate.getDay(),
    hours24,
    hours12,
    minutes,
    seconds,
    ampmEn,
    ampmNe,
  };
}

export function getDaysInBsMonth(bsYear: number, bsMonth: number): number {
  const yearConfig = dateConfigMap[String(bsYear)];
  if (!yearConfig) return 30;
  const monthMeta = BS_MONTHS[bsMonth - 1];
  if (!monthMeta) return 30;
  return yearConfig[monthMeta.key] ?? 30;
}

export function bsToAd(bsYear: number, bsMonth: number, bsDay: number): Date {
  const nd = new NepaliDate(bsYear, bsMonth - 1, bsDay);
  const jsDate = nd.toJsDate();
  return new Date(jsDate.getFullYear(), jsDate.getMonth(), jsDate.getDate(), 12, 0, 0);
}

export function adToBs(adDate: Date): {
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  dayOfWeek: number;
} {
  const safeDate = new Date(
    adDate.getFullYear(),
    adDate.getMonth(),
    adDate.getDate(),
    12,
    0,
    0,
  );
  const nd = new NepaliDate(safeDate);
  return {
    bsYear: nd.getYear(),
    bsMonth: nd.getMonth() + 1,
    bsDay: nd.getDate(),
    dayOfWeek: safeDate.getDay(),
  };
}

export function toIso(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

interface RawFixedBs {
  id: string;
  bsMonth: number;
  bsDay: number;
  nameNe: string;
  nameEn: string;
  category: FestivalEvent['category'];
  isPublicHoliday: boolean;
  holidayScope: FestivalEvent['holidayScope'];
  descNe: string;
  descEn: string;
}

interface RawFixedAd {
  id: string;
  adMonth: number;
  adDay: number;
  nameNe: string;
  nameEn: string;
  category: FestivalEvent['category'];
  isPublicHoliday: boolean;
  holidayScope: FestivalEvent['holidayScope'];
  descNe: string;
  descEn: string;
}

interface RawLunarEntry {
  id: string;
  bsMonth: number;
  bsDay: number;
  nameNe: string;
  nameEn: string;
  category: FestivalEvent['category'];
  isPublicHoliday: boolean;
  holidayScope: FestivalEvent['holidayScope'];
  descNe: string;
  descEn: string;
}

const typedFestivals = festivalsJson as {
  fixedBs: RawFixedBs[];
  fixedAd: RawFixedAd[];
  lunarByYear: Record<string, RawLunarEntry[]>;
};

export function getEventsForDate(
  bsYear: number,
  bsMonth: number,
  bsDay: number,
  adDate: Date,
): FestivalEvent[] {
  const events: FestivalEvent[] = [];
  const adMonth = adDate.getMonth() + 1;
  const adDay = adDate.getDate();
  const adIso = toIso(adDate.getFullYear(), adMonth, adDay);

  for (const item of typedFestivals.fixedBs) {
    if (item.bsMonth === bsMonth && item.bsDay === bsDay) {
      events.push({
        ...item,
        id: `${item.id}-${bsYear}`,
        bsYear,
        adDate: adIso,
      });
    }
  }

  for (const item of typedFestivals.fixedAd) {
    if (item.adMonth === adMonth && item.adDay === adDay) {
      events.push({
        id: `${item.id}-${bsYear}`,
        bsYear,
        bsMonth,
        bsDay,
        adDate: adIso,
        nameNe: item.nameNe,
        nameEn: item.nameEn,
        category: item.category,
        isPublicHoliday: item.isPublicHoliday,
        holidayScope: item.holidayScope,
        descNe: item.descNe,
        descEn: item.descEn,
      });
    }
  }

  const lunarForYear = typedFestivals.lunarByYear[String(bsYear)] ?? [];
  for (const item of lunarForYear) {
    if (item.bsMonth === bsMonth && item.bsDay === bsDay) {
      events.push({
        ...item,
        bsYear,
        adDate: adIso,
      });
    }
  }

  return events;
}

export function getAllFestivalsForYear(bsYear: number): FestivalEvent[] {
  const list: FestivalEvent[] = [];

  for (const item of typedFestivals.fixedBs) {
    try {
      const ad = bsToAd(bsYear, item.bsMonth, item.bsDay);
      list.push({
        ...item,
        id: `${item.id}-${bsYear}`,
        bsYear,
        adDate: toIso(ad.getFullYear(), ad.getMonth() + 1, ad.getDate()),
      });
    } catch {
      // Skip invalid BS day if outside range
    }
  }

  for (const item of typedFestivals.fixedAd) {
    try {
      // Find which AD year(s) overlap with bsYear (Baisakh 1 to Chaitra end)
      const startAd = bsToAd(bsYear, 1, 1);
      const endAd = bsToAd(bsYear, 12, getDaysInBsMonth(bsYear, 12));
      for (const candidateYear of [startAd.getFullYear(), endAd.getFullYear()]) {
        const candidate = new Date(candidateYear, item.adMonth - 1, item.adDay, 12, 0, 0);
        if (candidate >= startAd && candidate <= endAd) {
          const bs = adToBs(candidate);
          if (bs.bsYear === bsYear) {
            list.push({
              id: `${item.id}-${bsYear}`,
              bsYear,
              bsMonth: bs.bsMonth,
              bsDay: bs.bsDay,
              adDate: toIso(
                candidate.getFullYear(),
                candidate.getMonth() + 1,
                candidate.getDate(),
              ),
              nameNe: item.nameNe,
              nameEn: item.nameEn,
              category: item.category,
              isPublicHoliday: item.isPublicHoliday,
              holidayScope: item.holidayScope,
              descNe: item.descNe,
              descEn: item.descEn,
            });
          }
        }
      }
    } catch {
      // ignore
    }
  }

  const lunarForYear = typedFestivals.lunarByYear[String(bsYear)] ?? [];
  for (const item of lunarForYear) {
    try {
      const ad = bsToAd(bsYear, item.bsMonth, item.bsDay);
      list.push({
        ...item,
        bsYear,
        adDate: toIso(ad.getFullYear(), ad.getMonth() + 1, ad.getDate()),
      });
    } catch {
      // ignore
    }
  }

  return list.sort((a, b) => {
    if (a.bsMonth !== b.bsMonth) return a.bsMonth - b.bsMonth;
    return a.bsDay - b.bsDay;
  });
}

export function getUpcomingFestivals(limit = 8): FestivalEvent[] {
  const today = getNepalDateTimeParts();
  const todayBsNum = today.bsYear * 10000 + today.bsMonth * 100 + today.bsDay;
  const combined = [
    ...getAllFestivalsForYear(today.bsYear),
    ...getAllFestivalsForYear(today.bsYear + 1),
  ];

  return combined
    .filter((ev) => {
      const y = ev.bsYear ?? today.bsYear;
      const num = y * 10000 + ev.bsMonth * 100 + ev.bsDay;
      return num >= todayBsNum;
    })
    .slice(0, limit);
}

export function buildCalendarDay(
  bsYear: number,
  bsMonth: number,
  bsDay: number,
  isCurrentMonth: boolean,
  todayParts: ReturnType<typeof getNepalDateTimeParts>,
): CalendarDay {
  const adDate = bsToAd(bsYear, bsMonth, bsDay);
  const adYear = adDate.getFullYear();
  const adMonth = adDate.getMonth() + 1;
  const adDay = adDate.getDate();
  const dayOfWeek = adDate.getDay();
  const isSaturday = dayOfWeek === 6;
  const isToday =
    bsYear === todayParts.bsYear &&
    bsMonth === todayParts.bsMonth &&
    bsDay === todayParts.bsDay;

  const events = getEventsForDate(bsYear, bsMonth, bsDay, adDate);
  const isPublicHoliday = events.some((e) => e.isPublicHoliday);
  const panchang = calculatePanchang(adDate, bsYear, bsMonth);

  return {
    bsYear,
    bsMonth,
    bsDay,
    adDate,
    adYear,
    adMonth,
    adDay,
    adIso: toIso(adYear, adMonth, adDay),
    bsIso: toIso(bsYear, bsMonth, bsDay),
    dayOfWeek,
    isSaturday,
    isToday,
    isCurrentMonth,
    isPublicHoliday,
    events,
    panchang,
  };
}

export function getMonthGrid(bsYear: number, bsMonth: number): CalendarDay[] {
  const todayParts = getNepalDateTimeParts();
  const totalDays = getDaysInBsMonth(bsYear, bsMonth);
  const firstDayAd = bsToAd(bsYear, bsMonth, 1);
  const startDow = firstDayAd.getDay(); // 0 = Sun

  const grid: CalendarDay[] = [];

  // Leading days from previous BS month
  if (startDow > 0) {
    let prevYear = bsYear;
    let prevMonth = bsMonth - 1;
    if (prevMonth < 1) {
      prevMonth = 12;
      prevYear -= 1;
    }
    if (prevYear >= MIN_BS_YEAR) {
      const prevDays = getDaysInBsMonth(prevYear, prevMonth);
      for (let i = startDow - 1; i >= 0; i--) {
        grid.push(
          buildCalendarDay(prevYear, prevMonth, prevDays - i, false, todayParts),
        );
      }
    }
  }

  // Current month days
  for (let d = 1; d <= totalDays; d++) {
    grid.push(buildCalendarDay(bsYear, bsMonth, d, true, todayParts));
  }

  // Trailing days from next BS month to complete full weeks (35 or 42 cells)
  const remainder = grid.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    let nextYear = bsYear;
    let nextMonth = bsMonth + 1;
    if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    if (nextYear <= MAX_BS_YEAR) {
      for (let d = 1; d <= needed; d++) {
        grid.push(buildCalendarDay(nextYear, nextMonth, d, false, todayParts));
      }
    }
  }

  return grid;
}

export function getAdSpanLabel(
  grid: CalendarDay[],
  language: Language,
  numerals: NumeralSystem,
): string {
  const monthDays = grid.filter((d) => d.isCurrentMonth);
  if (monthDays.length === 0) return '';
  const first = monthDays[0];
  const last = monthDays[monthDays.length - 1];

  const m1 = AD_MONTHS[first.adMonth - 1];
  const m2 = AD_MONTHS[last.adMonth - 1];
  const y1 = formatNum(first.adYear, numerals);
  const y2 = formatNum(last.adYear, numerals);

  if (language === 'ne') {
    if (first.adYear === last.adYear) {
      return `${m1.shortNe} / ${m2.shortNe} ${y1}`;
    }
    return `${m1.shortNe} ${y1} / ${m2.shortNe} ${y2}`;
  }
  if (first.adYear === last.adYear) {
    return `${m1.shortEn} / ${m2.shortEn} ${y1}`;
  }
  return `${m1.shortEn} ${y1} / ${m2.shortEn} ${y2}`;
}
