import * as Astronomy from 'astronomy-engine';
import type {PanchangInfo} from '../types/calendar';

// Kathmandu, Nepal Astronomical Observer Coordinates
const KATHMANDU_LAT = 27.7172;
const KATHMANDU_LON = 85.324;
const KATHMANDU_ELEV_M = 1400;
const NPT_OFFSET_MS = 5.75 * 3600 * 1000; // UTC+5:45

const observer = new Astronomy.Observer(
  KATHMANDU_LAT,
  KATHMANDU_LON,
  KATHMANDU_ELEV_M,
);

const TITHI_NAMES = [
  {ne: 'प्रतिपदा', en: 'Pratipada'},
  {ne: 'द्वितीया', en: 'Dwitiya'},
  {ne: 'तृतीया', en: 'Tritiya'},
  {ne: 'चतुर्थी', en: 'Chaturthi'},
  {ne: 'पञ्चमी', en: 'Panchami'},
  {ne: 'षष्ठी', en: 'Shashthi'},
  {ne: 'सप्तमी', en: 'Saptami'},
  {ne: 'अष्टमी', en: 'Ashtami'},
  {ne: 'नवमी', en: 'Navami'},
  {ne: 'दशमी', en: 'Dashami'},
  {ne: 'एकादशी', en: 'Ekadashi'},
  {ne: 'द्वादशी', en: 'Dwadashi'},
  {ne: 'त्रयोदशी', en: 'Trayodashi'},
  {ne: 'चतुर्दशी', en: 'Chaturdashi'},
  {ne: 'पूर्णिमा', en: 'Purnima'},
  {ne: 'औंशी', en: 'Amavasya'},
];

const NAKSHATRA_NAMES = [
  {ne: 'अश्विनी', en: 'Ashwini'},
  {ne: 'भरणी', en: 'Bharani'},
  {ne: 'कृत्तिका', en: 'Krittika'},
  {ne: 'रोहिणी', en: 'Rohini'},
  {ne: 'मृगशिरा', en: 'Mrigashira'},
  {ne: 'आर्द्रा', en: 'Ardra'},
  {ne: 'पुनर्वसु', en: 'Punarvasu'},
  {ne: 'पुष्य', en: 'Pushya'},
  {ne: 'अश्लेषा', en: 'Ashlesha'},
  {ne: 'मघा', en: 'Magha'},
  {ne: 'पूर्वफाल्गुनी', en: 'Purva Phalguni'},
  {ne: 'उत्तरफाल्गुनी', en: 'Uttara Phalguni'},
  {ne: 'हस्त', en: 'Hasta'},
  {ne: 'चित्रा', en: 'Chitra'},
  {ne: 'स्वाती', en: 'Swati'},
  {ne: 'विशाखा', en: 'Vishakha'},
  {ne: 'अनुराधा', en: 'Anuradha'},
  {ne: 'ज्येष्ठा', en: 'Jyeshtha'},
  {ne: 'मूल', en: 'Mula'},
  {ne: 'पूर्वाषाढा', en: 'Purva Ashadha'},
  {ne: 'उत्तराषाढा', en: 'Uttara Ashadha'},
  {ne: 'श्रवण', en: 'Shravana'},
  {ne: 'धनिष्ठा', en: 'Dhanishta'},
  {ne: 'शतभिषा', en: 'Shatabhisha'},
  {ne: 'पूर्वभाद्रपद', en: 'Purva Bhadrapada'},
  {ne: 'उत्तरभाद्रपद', en: 'Uttara Bhadrapada'},
  {ne: 'रेवती', en: 'Revati'},
];

const YOGA_NAMES = [
  {ne: 'विष्कम्भ', en: 'Vishkambha'},
  {ne: 'प्रीति', en: 'Priti'},
  {ne: 'आयुष्मान्', en: 'Ayushman'},
  {ne: 'सौभाग्य', en: 'Saubhagya'},
  {ne: 'शोभन', en: 'Shobhana'},
  {ne: 'अतिगण्ड', en: 'Atiganda'},
  {ne: 'सुकर्मा', en: 'Sukarma'},
  {ne: 'धृति', en: 'Dhriti'},
  {ne: 'शूल', en: 'Shoola'},
  {ne: 'गण्ड', en: 'Ganda'},
  {ne: 'वृद्धि', en: 'Vriddhi'},
  {ne: 'ध्रुव', en: 'Dhruva'},
  {ne: 'व्याघात', en: 'Vyaghata'},
  {ne: 'हर्षण', en: 'Harshana'},
  {ne: 'वज्र', en: 'Vajra'},
  {ne: 'सिद्धि', en: 'Siddhi'},
  {ne: 'व्यतीपात', en: 'Vyatipata'},
  {ne: 'वरीयान्', en: 'Variyana'},
  {ne: 'परिघ', en: 'Parigha'},
  {ne: 'शिव', en: 'Shiva'},
  {ne: 'सिद्ध', en: 'Siddha'},
  {ne: 'साध्य', en: 'Sadhya'},
  {ne: 'शुभ', en: 'Shubha'},
  {ne: 'शुक्ल', en: 'Shukla'},
  {ne: 'ब्रह्म', en: 'Brahma'},
  {ne: 'ऐन्द्र', en: 'Indra'},
  {ne: 'वैधृति', en: 'Vaidhriti'},
];

const MOVABLE_KARANS = [
  {ne: 'बव', en: 'Bava'},
  {ne: 'बालव', en: 'Balava'},
  {ne: 'कौलव', en: 'Kaulava'},
  {ne: 'तैतिल', en: 'Taitila'},
  {ne: 'गर', en: 'Gara'},
  {ne: 'वणिज', en: 'Vanija'},
  {ne: 'विष्टि (भद्रा)', en: 'Vishti (Bhadra)'},
];

const RASHI_NAMES = [
  {ne: 'मेष', en: 'Mesha (Aries)'},
  {ne: 'वृष', en: 'Vrishabha (Taurus)'},
  {ne: 'मिथुन', en: 'Mithuna (Gemini)'},
  {ne: 'कर्कट', en: 'Karkata (Cancer)'},
  {ne: 'सिंह', en: 'Simha (Leo)'},
  {ne: 'कन्या', en: 'Kanya (Virgo)'},
  {ne: 'तुला', en: 'Tula (Libra)'},
  {ne: 'वृश्चिक', en: 'Vrishchika (Scorpio)'},
  {ne: 'धनु', en: 'Dhanu (Sagittarius)'},
  {ne: 'मकर', en: 'Makara (Capricorn)'},
  {ne: 'कुम्भ', en: 'Kumbha (Aquarius)'},
  {ne: 'मीन', en: 'Meena (Pisces)'},
];

const RITU_NAMES = [
  {ne: 'वसन्त ऋतु', en: 'Basanta (Spring)'},
  {ne: 'ग्रीष्म ऋतु', en: 'Grishma (Summer)'},
  {ne: 'वर्षा ऋतु', en: 'Varsha (Monsoon)'},
  {ne: 'शरद् ऋतु', en: 'Sharad (Autumn)'},
  {ne: 'हेमन्त ऋतु', en: 'Hemanta (Pre-Winter)'},
  {ne: 'शिशिर ऋतु', en: 'Shishira (Winter)'},
];

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function getLahiriAyanamsa(date: Date): number {
  const t = Astronomy.MakeTime(date);
  const yearsSinceJ2000 = t.ut / 365.25;
  return 23.8570922 + (yearsSinceJ2000 * 50.28796195) / 3600;
}

function formatTimeNpt(astroTime: Astronomy.AstroTime | null): string {
  if (!astroTime) return '--:--';
  const npt = new Date(astroTime.date.getTime() + NPT_OFFSET_MS);
  const hh = String(npt.getUTCHours()).padStart(2, '0');
  const mm = String(npt.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getKaranInfo(karanIndex0to59: number): {ne: string; en: string} {
  if (karanIndex0to59 === 0) return {ne: 'किंस्तुघ्न', en: 'Kimstughna'};
  if (karanIndex0to59 === 57) return {ne: 'शकुनि', en: 'Shakuni'};
  if (karanIndex0to59 === 58) return {ne: 'चतुष्पद', en: 'Chatushpada'};
  if (karanIndex0to59 === 59) return {ne: 'नाग', en: 'Naga'};
  return MOVABLE_KARANS[(karanIndex0to59 - 1) % 7];
}

function findTithiEndTimeNpt(startDate: Date, tithiIdx0to29: number): string {
  const targetAngle = norm360((tithiIdx0to29 + 1) * 12);
  try {
    const endAstro = Astronomy.SearchMoonPhase(targetAngle, startDate, 2.5);
    return formatTimeNpt(endAstro);
  } catch {
    return '--:--';
  }
}

function findNakshatraEndTimeNpt(startDate: Date, nakIdx0to26: number): string {
  const sector = 360 / 27;
  const targetSid = norm360((nakIdx0to26 + 1) * sector);
  // Binary search within next 32 hours where sidereal moon crosses targetSid
  let lo = startDate.getTime();
  let hi = lo + 32 * 3600 * 1000;
  const getSid = (ms: number) => {
    const d = new Date(ms);
    return norm360(Astronomy.EclipticGeoMoon(d).lon - getLahiriAyanamsa(d));
  };
  const startSid = getSid(lo);
  const deltaToTarget = norm360(targetSid - startSid);
  if (deltaToTarget > 20) return '--:--';
  // Narrow down hi until crossed
  for (let h = 1; h <= 34; h++) {
    const probe = lo + h * 3600 * 1000;
    const d = norm360(getSid(probe) - startSid);
    if (d >= deltaToTarget) {
      hi = probe;
      lo = lo + (h - 1) * 3600 * 1000;
      break;
    }
  }
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    const d = norm360(getSid(mid) - startSid);
    if (d >= deltaToTarget) hi = mid;
    else lo = mid;
  }
  const npt = new Date(hi + NPT_OFFSET_MS);
  const hh = String(npt.getUTCHours()).padStart(2, '0');
  const mm = String(npt.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

// Cache calculated Panchang per YYYY-MM-DD (AD) for instant navigation on Android browsers
const panchangCache = new Map<string, PanchangInfo>();

export function calculatePanchang(adDate: Date, bsYear: number, bsMonth: number): PanchangInfo {
  const y = adDate.getFullYear();
  const m = adDate.getMonth();
  const d = adDate.getDate();
  const cacheKey = `${y}-${m + 1}-${d}-${bsYear}-${bsMonth}`;
  const cached = panchangCache.get(cacheKey);
  if (cached) return cached;

  // Start of NPT day in UTC = (y, m, d, 00:00 NPT) = previous day 18:15 UTC
  const dayStartUtc = new Date(Date.UTC(y, m, d, 0, 0, 0) - NPT_OFFSET_MS);

  const sr = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, dayStartUtc, 1);
  const ss = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, dayStartUtc, 1);
  const mr = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, +1, dayStartUtc, 1);
  const ms = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, dayStartUtc, 1);

  // Use Udaya (sunrise) reference time for daily Panchang
  const refDate = sr ? sr.date : new Date(dayStartUtc.getTime() + 6.25 * 3600 * 1000);

  const ayanamsa = getLahiriAyanamsa(refDate);
  const sunTrop = Astronomy.SunPosition(refDate).elon;
  const moonTrop = Astronomy.EclipticGeoMoon(refDate).lon;

  const sunSid = norm360(sunTrop - ayanamsa);
  const moonSid = norm360(moonTrop - ayanamsa);
  const phaseAngle = Astronomy.MoonPhase(refDate); // 0 - 360

  const tithiIdx = Math.floor(phaseAngle / 12) % 30;
  const isShukla = tithiIdx < 15;
  const tithiInPaksha = tithiIdx % 15;
  const tithiName =
    tithiIdx === 14
      ? TITHI_NAMES[14]
      : tithiIdx === 29
      ? TITHI_NAMES[15]
      : TITHI_NAMES[tithiInPaksha];

  const nakIdx = Math.floor(moonSid / (360 / 27)) % 27;
  const yogaIdx = Math.floor(norm360(sunSid + moonSid) / (360 / 27)) % 27;
  const karanIdx = Math.floor(phaseAngle / 6) % 60;

  const rashiIdx = Math.floor(sunSid / 30) % 12;
  const rituIdx = Math.floor(((bsMonth - 1) % 12) / 2);

  // Uttarayana when Sun is in Makara (9) through Mithuna (2); Dakshinayana otherwise
  const isUttarayana = rashiIdx >= 9 || rashiIdx <= 2;

  // Nepal Sambat: starts in Kartik (month 7); before Kartik = bsYear - 936, after Kartik = bsYear - 935?
  // Wait: 2081 Kartik 17 (Nov 2024) started NS 1145 -> 2081 - 936 = 1145!
  // 2083 Kartik 24 (Nov 2026) started NS 1147 -> 2083 - 936 = 1147!
  // Before Kartik Shukla Pratipada (approx month <= 6), it's bsYear - 937; from Kartik onwards, bsYear - 936.
  const nepalSambat = bsMonth >= 7 ? bsYear - 936 : bsYear - 937;

  const illumination = Math.round(((1 - Math.cos((phaseAngle * Math.PI) / 180)) / 2) * 100);

  const info: PanchangInfo = {
    tithiNum: tithiIdx + 1,
    tithiNameNe: tithiName.ne,
    tithiNameEn: tithiName.en,
    tithiEndTimeNpt: findTithiEndTimeNpt(refDate, tithiIdx),
    pakshaNe: isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष',
    pakshaEn: isShukla ? 'Shukla Paksha' : 'Krishna Paksha',
    isShukla,
    nakshatraNum: nakIdx + 1,
    nakshatraNameNe: NAKSHATRA_NAMES[nakIdx].ne,
    nakshatraNameEn: NAKSHATRA_NAMES[nakIdx].en,
    nakshatraEndTimeNpt: findNakshatraEndTimeNpt(refDate, nakIdx),
    yogaNum: yogaIdx + 1,
    yogaNameNe: YOGA_NAMES[yogaIdx].ne,
    yogaNameEn: YOGA_NAMES[yogaIdx].en,
    karanNameNe: getKaranInfo(karanIdx).ne,
    karanNameEn: getKaranInfo(karanIdx).en,
    sunriseNpt: formatTimeNpt(sr),
    sunsetNpt: formatTimeNpt(ss),
    moonriseNpt: formatTimeNpt(mr),
    moonsetNpt: formatTimeNpt(ms),
    moonPhaseAngle: phaseAngle,
    moonIllumination: illumination,
    sunRashiNe: RASHI_NAMES[rashiIdx].ne,
    sunRashiEn: RASHI_NAMES[rashiIdx].en,
    rituNe: RITU_NAMES[rituIdx].ne,
    rituEn: RITU_NAMES[rituIdx].en,
    ayanNe: isUttarayana ? 'उत्तरायण' : 'दक्षिणायन',
    ayanEn: isUttarayana ? 'Uttarayana' : 'Dakshinayana',
    nepalSambat,
  };

  panchangCache.set(cacheKey, info);
  return info;
}
