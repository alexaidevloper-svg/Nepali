export type Language = 'ne' | 'en';
export type NumeralSystem = 'ne' | 'en';
export type ThemeMode = 'light' | 'dark';
export type ActiveTab = 'calendar' | 'converter' | 'festivals' | 'holidays';

export type FestivalCategory =
  | 'public_holiday'
  | 'major_festival'
  | 'cultural'
  | 'vrat';

export type HolidayScope = 'national' | 'women' | 'regional' | 'cultural';

export interface FestivalEvent {
  id: string;
  bsYear?: number;
  bsMonth: number; // 1-12
  bsDay: number; // 1-32
  adDate?: string; // YYYY-MM-DD
  nameNe: string;
  nameEn: string;
  category: FestivalCategory;
  isPublicHoliday: boolean;
  holidayScope: HolidayScope;
  descNe: string;
  descEn: string;
}

export interface PanchangInfo {
  tithiNum: number; // 1-30
  tithiNameNe: string;
  tithiNameEn: string;
  tithiEndTimeNpt: string;
  pakshaNe: string;
  pakshaEn: string;
  isShukla: boolean;
  nakshatraNum: number; // 1-27
  nakshatraNameNe: string;
  nakshatraNameEn: string;
  nakshatraEndTimeNpt: string;
  yogaNum: number; // 1-27
  yogaNameNe: string;
  yogaNameEn: string;
  karanNameNe: string;
  karanNameEn: string;
  sunriseNpt: string;
  sunsetNpt: string;
  moonriseNpt: string;
  moonsetNpt: string;
  moonPhaseAngle: number;
  moonIllumination: number;
  sunRashiNe: string;
  sunRashiEn: string;
  rituNe: string;
  rituEn: string;
  ayanNe: string;
  ayanEn: string;
  nepalSambat: number;
}

export interface CalendarDay {
  bsYear: number;
  bsMonth: number; // 1-12
  bsDay: number; // 1-32
  adDate: Date;
  adYear: number;
  adMonth: number; // 1-12
  adDay: number; // 1-31
  adIso: string; // YYYY-MM-DD
  bsIso: string; // YYYY-MM-DD
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
  isSaturday: boolean;
  isToday: boolean;
  isCurrentMonth: boolean;
  isPublicHoliday: boolean;
  events: FestivalEvent[];
  panchang: PanchangInfo;
}
