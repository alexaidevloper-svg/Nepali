import type {Language, NumeralSystem} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  WEEKDAYS,
  adToBs,
  formatNum,
  getEventsForDate,
  getNepalDateTimeParts,
  toIso,
} from './nepaliCalendar';
import {calculatePanchang} from './panchang';

export const LOCKSCREEN_PREF_KEY = 'nepali_patro_lockscreen_enabled_v1';
export const LOCKSCREEN_LAST_DATE_KEY = 'nepali_patro_lockscreen_last_date_v1';
export const LOCKSCREEN_PROMPTED_KEY = 'nepali_patro_lockscreen_prompted_v1';

export interface LockScreenDatePayload {
  adIso: string;
  bsDateNe: string;
  bsDateEn: string;
  bsMonthNe: string;
  bsMonthEn: string;
  adDateEn: string;
  adDateNe: string;
  weekdayNe: string;
  weekdayEn: string;
  tithiNe: string;
  tithiEn: string;
  festivalNe: string;
  festivalEn: string;
  isPublicHoliday: boolean;
  isSaturday: boolean;
}

interface CapacitorPluginBridge {
  enableDailyNotification: (options: {
    today: LockScreenDatePayload;
    upcomingDaysJson: string;
  }) => Promise<{enabled: boolean; permissionGranted: boolean}>;
  disableDailyNotification: () => Promise<{enabled: boolean}>;
  syncCalendarPayload: (options: {
    upcomingDaysJson: string;
  }) => Promise<{synced: boolean}>;
  getStatus: () => Promise<{enabled: boolean; permissionGranted: boolean}>;
}

function getNativeLockScreenPlugin(): CapacitorPluginBridge | null {
  const cap = (
    window as unknown as {
      Capacitor?: {
        isNativePlatform?: () => boolean;
        Plugins?: {NepaliPatroLockScreen?: CapacitorPluginBridge};
      };
    }
  ).Capacitor;
  if (cap?.isNativePlatform?.() && cap.Plugins?.NepaliPatroLockScreen) {
    return cap.Plugins.NepaliPatroLockScreen;
  }
  return null;
}

export function isNativeAndroidApp(): boolean {
  return getNativeLockScreenPlugin() !== null;
}

export function buildLockScreenPayloadForDate(
  adDate: Date,
  numerals: NumeralSystem = 'ne',
): LockScreenDatePayload {
  const safeAd = new Date(
    adDate.getFullYear(),
    adDate.getMonth(),
    adDate.getDate(),
    12,
    0,
    0,
  );
  const bs = adToBs(safeAd);
  const bsMonthMeta = BS_MONTHS[bs.bsMonth - 1];
  const adMonthMeta = AD_MONTHS[safeAd.getMonth()];
  const weekdayMeta = WEEKDAYS[bs.dayOfWeek];
  const events = getEventsForDate(bs.bsYear, bs.bsMonth, bs.bsDay, safeAd);
  const panchang = calculatePanchang(safeAd, bs.bsYear, bs.bsMonth);
  const isPublicHoliday = events.some((e) => e.isPublicHoliday);

  const festivalNe =
    events.length > 0 ? events.map((e) => e.nameNe).join(' · ') : '';
  const festivalEn =
    events.length > 0 ? events.map((e) => e.nameEn).join(' · ') : '';

  return {
    adIso: toIso(safeAd.getFullYear(), safeAd.getMonth() + 1, safeAd.getDate()),
    bsDateNe: `${formatNum(bs.bsYear, 'ne')} ${bsMonthMeta.ne} ${formatNum(bs.bsDay, 'ne')}`,
    bsDateEn: `${bsMonthMeta.en} ${formatNum(bs.bsDay, numerals === 'ne' ? 'en' : numerals)}, ${bs.bsYear} BS`,
    bsMonthNe: bsMonthMeta.ne,
    bsMonthEn: bsMonthMeta.en,
    adDateEn: `${adMonthMeta.shortEn} ${safeAd.getDate()}, ${safeAd.getFullYear()} AD`,
    adDateNe: `${formatNum(safeAd.getFullYear(), 'ne')} ${adMonthMeta.ne} ${formatNum(safeAd.getDate(), 'ne')}`,
    weekdayNe: weekdayMeta.ne,
    weekdayEn: weekdayMeta.en,
    tithiNe: `${panchang.pakshaNe} ${panchang.tithiNameNe}`,
    tithiEn: `${panchang.pakshaEn} ${panchang.tithiNameEn}`,
    festivalNe,
    festivalEn,
    isPublicHoliday,
    isSaturday: bs.dayOfWeek === 6,
  };
}

export function getTodayLockScreenPayload(
  numerals: NumeralSystem = 'ne',
): LockScreenDatePayload {
  const today = getNepalDateTimeParts();
  return buildLockScreenPayloadForDate(today.adDate, numerals);
}

/**
 * Generates a 35-day offline lookup map starting from today in Nepal Time
 * so the Android native receiver can update the lock screen notification
 * and widget daily even if the user hasn't opened the app for weeks.
 */
export function buildOfflineLockScreenSyncMap(): Record<string, LockScreenDatePayload> {
  const today = getNepalDateTimeParts();
  const map: Record<string, LockScreenDatePayload> = {};
  for (let offset = -1; offset <= 35; offset++) {
    const d = new Date(
      today.adYear,
      today.adMonth - 1,
      today.adDay + offset,
      12,
      0,
      0,
    );
    const payload = buildLockScreenPayloadForDate(d, 'ne');
    map[payload.adIso] = payload;
  }
  return map;
}

export function formatNotificationText(
  payload: LockScreenDatePayload,
  language: Language,
): {title: string; body: string} {
  if (language === 'ne') {
    const title = `${payload.bsDateNe} · ${payload.weekdayNe}`;
    const lines = [
      `${payload.adDateEn} · ${payload.tithiNe}`,
      payload.festivalNe
        ? `चाडपर्व/बिदा: ${payload.festivalNe}`
        : `${payload.bsMonthNe} महिना`,
    ];
    return {title, body: lines.join('\n')};
  }

  const title = `${payload.bsDateEn} · ${payload.weekdayEn}`;
  const lines = [
    `${payload.adDateEn} · ${payload.tithiEn}`,
    payload.festivalEn
      ? `Festival/Holiday: ${payload.festivalEn}`
      : `${payload.bsMonthEn} Month`,
  ];
  return {title, body: lines.join('\n')};
}

export function isLockScreenNotificationEnabled(): boolean {
  try {
    return localStorage.getItem(LOCKSCREEN_PREF_KEY) === 'true';
  } catch {
    return false;
  }
}

export function hasSeenLockScreenPrompt(): boolean {
  try {
    return localStorage.getItem(LOCKSCREEN_PROMPTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markLockScreenPromptSeen(): void {
  try {
    localStorage.setItem(LOCKSCREEN_PROMPTED_KEY, 'true');
  } catch {
    // ignore storage errors
  }
}

export function setLockScreenNotificationPref(enabled: boolean): void {
  try {
    localStorage.setItem(LOCKSCREEN_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function getWebNotificationSupport(): {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
} {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {supported: false, permission: 'unsupported'};
  }
  return {supported: true, permission: Notification.permission};
}

export async function dispatchLockScreenNotification(
  language: Language,
): Promise<{ok: boolean; reason?: string}> {
  const todayPayload = getTodayLockScreenPayload();
  const nativePlugin = getNativeLockScreenPlugin();

  if (nativePlugin) {
    const upcomingMap = buildOfflineLockScreenSyncMap();
    const res = await nativePlugin.enableDailyNotification({
      today: todayPayload,
      upcomingDaysJson: JSON.stringify(upcomingMap),
    });
    return {
      ok: res.enabled && res.permissionGranted,
      reason: res.permissionGranted ? undefined : 'permission_denied',
    };
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {ok: false, reason: 'unsupported'};
  }

  if (Notification.permission !== 'granted') {
    return {ok: false, reason: 'permission_required'};
  }

  const {title, body} = formatNotificationText(todayPayload, language);

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'nepali-patro-lockscreen-date',
          silent: true,
          requireInteraction: false,
          data: {url: '/'},
        } as NotificationOptions);
        try {
          localStorage.setItem(LOCKSCREEN_LAST_DATE_KEY, todayPayload.adIso);
        } catch {
          // ignore
        }
        return {ok: true};
      }
    }

    const n = new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: 'nepali-patro-lockscreen-date',
      silent: true,
    });
    n.onclick = () => {
      window.focus();
      n.close();
    };
    try {
      localStorage.setItem(LOCKSCREEN_LAST_DATE_KEY, todayPayload.adIso);
    } catch {
      // ignore
    }
    return {ok: true};
  } catch {
    return {ok: false, reason: 'notification_failed'};
  }
}

export async function enableLockScreenNotification(
  language: Language,
): Promise<{ok: boolean; reason?: string}> {
  const nativePlugin = getNativeLockScreenPlugin();
  if (nativePlugin) {
    const res = await dispatchLockScreenNotification(language);
    if (res.ok) setLockScreenNotificationPref(true);
    return res;
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {ok: false, reason: 'unsupported'};
  }

  // Request permission ONLY when user explicitly enables the feature
  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') {
    setLockScreenNotificationPref(false);
    return {ok: false, reason: 'permission_denied'};
  }

  setLockScreenNotificationPref(true);

  // Attempt optional Periodic Background Sync on Android Chrome PWAs
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      const periodicSync = (
        reg as ServiceWorkerRegistration & {
          periodicSync?: {
            register: (tag: string, opts: {minInterval: number}) => Promise<void>;
          };
        }
      ).periodicSync;
      if (periodicSync) {
        await periodicSync.register('nepali-patro-daily-date', {
          minInterval: 12 * 60 * 60 * 1000,
        });
      }
    }
  } catch {
    // Periodic sync is optional; midnight timer & visibility sync remain active
  }

  return dispatchLockScreenNotification(language);
}

export async function disableLockScreenNotification(): Promise<void> {
  setLockScreenNotificationPref(false);

  const nativePlugin = getNativeLockScreenPlugin();
  if (nativePlugin) {
    try {
      await nativePlugin.disableDailyNotification();
    } catch {
      // ignore
    }
    return;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      const notifications = await reg.getNotifications({
        tag: 'nepali-patro-lockscreen-date',
      });
      notifications.forEach((n) => n.close());
    }
  } catch {
    // ignore
  }
}

export async function syncNativeCalendarIfEnabled(): Promise<void> {
  const nativePlugin = getNativeLockScreenPlugin();
  if (!nativePlugin || !isLockScreenNotificationEnabled()) return;
  try {
    const upcomingMap = buildOfflineLockScreenSyncMap();
    await nativePlugin.syncCalendarPayload({
      upcomingDaysJson: JSON.stringify(upcomingMap),
    });
  } catch {
    // ignore
  }
}
