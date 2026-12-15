declare module 'nepali-date-converter' {
  export interface IYearMonthDate {
    year: number;
    month: number; // 0-11
    date: number; // 1-32
    day: number; // 0-6
  }

  export interface IAdBs {
    BS: IYearMonthDate;
    AD: IYearMonthDate;
  }

  export const dateConfigMap: Record<string, Record<string, number>>;

  export default class NepaliDate {
    static language: 'np' | 'en';
    constructor(value?: string | number | Date);
    constructor(year: number, monthIndex: number, date: number);
    getYear(): number;
    getMonth(): number;
    getDate(): number;
    getDay(): number;
    toJsDate(): Date;
    getBS(): IYearMonthDate;
    getAD(): IYearMonthDate;
    getDateObject(): IAdBs;
    format(formatString: string, language?: 'np' | 'en'): string;
    setYear(year: number): void;
    setMonth(month: number): void;
    setDate(date: number): void;
    static parse(dateString: string): NepaliDate;
    static now(): NepaliDate;
    static fromAD(date: Date): NepaliDate;
  }
}
