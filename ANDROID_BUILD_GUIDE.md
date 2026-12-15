# Nepali Patro — Android APK & Lock Screen Date Guide

This guide explains how to build and install the **Nepali Patro** Android APK (Android 8.0 / API 26+) with the native Lock Screen Date notification and compatible Lock/Home Screen AppWidget, while keeping the existing PWA and InfinityFree static build (`dist/`) intact.

## 1. Architecture Overview

- **Web / Android Chrome PWA**:
  - Uses `ServiceWorkerRegistration.showNotification()` (`public/sw-notifications.js` + `src/utils/lockScreenNotification.ts`) with `silent: true`, `tag: 'nepali-patro-lockscreen-date'`, and `notificationclick` focus/open handling.
  - Permission is requested **only** when the user enables the **Lock Screen** toggle.
- **Packaged Android APK (Android 8.0+ / API 26–35)**:
  - Uses Capacitor (`capacitor.config.json`) wrapping the built `dist/` bundle for 100% offline execution.
  - Uses `NepaliPatroLockScreenPlugin.java`, `LockScreenNotificationHelper.java`, and `DailyDateUpdateReceiver.java`:
    - Creates a silent `IMPORTANCE_LOW` notification channel (`VISIBILITY_PUBLIC`) so today's BS Date, AD Date, Nepali Weekday, Nepali Month, Tithi, and Festival/Holiday appear cleanly on the Android Lock Screen without sound or vibration.
    - Syncs a 35-day offline payload from the verified JS calendar/Panchang engine into `SharedPreferences` and refreshes automatically at Nepal Time (`Asia/Kathmandu`) midnight and on device boot.
    - Includes `NepaliDateWidgetProvider.java` (`widgetCategory="home_screen|keyguard"`) for devices/launchers that support lock screen widgets, while seamlessly using the `VISIBILITY_PUBLIC` lock screen notification on all Android 8–15 devices.

## 2. Permissions Used (Minimal)

Declared in `android/app/src/main/AndroidManifest.xml`:
- `android.permission.INTERNET` — Standard WebView container bridge.
- `android.permission.POST_NOTIFICATIONS` — Requested at runtime on Android 13+ **only** when the user turns on the Lock Screen Date switch.
- `android.permission.RECEIVE_BOOT_COMPLETED` — Reschedules the silent daily midnight date refresh after reboot when enabled.

## 3. Build the Android APK

Prerequisites: **Node.js 18+**, **Java 17 (JDK 17)**, and **Android Studio / Android SDK (API 35)**.

```bash
# 1. Build the static offline web bundle (dist/)
npm run build

# 2. Install Capacitor Android bridge packages locally (one-time)
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli

# 3. Copy dist/ into the native Android project
npx cap sync android

# 4. Build a debug APK via Gradle
cd android
./gradlew assembleDebug
```

The compiled APK will be output at:
`android/app/build/outputs/apk/debug/app-debug.apk`

For a signed Play Store release build, open `android/` in **Android Studio** and select **Build > Generate Signed Bundle / APK**.

## 4. Install on Android Device

1. Transfer `app-debug.apk` to your Android 8.0+ phone (or connect via USB with **USB Debugging** enabled and run `adb install android/app/build/outputs/apk/debug/app-debug.apk`).
2. Open **Nepali Patro** and tap **Lock Screen** in the top toolbar.
3. Toggle **Daily Lock Screen Notification** ON and grant notification permission when prompted.
4. Optionally long-press your Home Screen (or Lock Screen on supported OEMs) and add the **Nepali Patro Date** widget.
