package com.nepalipatro.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationCompat;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

public final class LockScreenNotificationHelper {

    public static final String PREFS_NAME = "nepali_patro_lockscreen_prefs";
    public static final String KEY_ENABLED = "enabled";
    public static final String KEY_UPCOMING_JSON = "upcoming_days_json";
    public static final String KEY_FALLBACK_TODAY = "fallback_today_json";

    public static final String CHANNEL_ID = "nepali_patro_lock_date";
    public static final int NOTIFICATION_ID = 1081;
    public static final String ACTION_UPDATE_DATE = "com.nepalipatro.app.ACTION_UPDATE_LOCKSCREEN_DATE";

    private LockScreenNotificationHelper() {}

    public static SharedPreferences getPrefs(Context context) {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static void ensureNotificationChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = context.getSystemService(NotificationManager.class);
            if (nm == null) return;
            NotificationChannel existing = nm.getNotificationChannel(CHANNEL_ID);
            if (existing == null) {
                NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    context.getString(R.string.notification_channel_name),
                    NotificationManager.IMPORTANCE_LOW
                );
                channel.setDescription(context.getString(R.string.notification_channel_desc));
                channel.setSound(null, null);
                channel.enableVibration(false);
                channel.setShowBadge(false);
                channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(channel);
            }
        }
    }

    public static JSONObject resolveTodayPayload(Context context) {
        SharedPreferences prefs = getPrefs(context);
        String upcomingStr = prefs.getString(KEY_UPCOMING_JSON, "{}");
        String todayIso = getTodayIsoInNepal();

        try {
            JSONObject map = new JSONObject(upcomingStr);
            if (map.has(todayIso)) {
                return map.getJSONObject(todayIso);
            }
        } catch (Exception ignored) {}

        try {
            String fallback = prefs.getString(KEY_FALLBACK_TODAY, "");
            if (!fallback.isEmpty()) {
                return new JSONObject(fallback);
            }
        } catch (Exception ignored) {}

        return null;
    }

    public static String getTodayIsoInNepal() {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        sdf.setTimeZone(TimeZone.getTimeZone("Asia/Kathmandu"));
        return sdf.format(new Date());
    }

    public static void showOrUpdateNotification(Context context) {
        SharedPreferences prefs = getPrefs(context);
        if (!prefs.getBoolean(KEY_ENABLED, false)) return;

        ensureNotificationChannel(context);

        JSONObject day = resolveTodayPayload(context);
        String title;
        String shortText;
        String bigText;

        if (day != null) {
            String bsDateNe = day.optString("bsDateNe", "");
            String weekdayNe = day.optString("weekdayNe", "");
            String bsMonthNe = day.optString("bsMonthNe", "");
            String adDateEn = day.optString("adDateEn", "");
            String tithiNe = day.optString("tithiNe", "");
            String festivalNe = day.optString("festivalNe", "");

            title = bsDateNe + " · " + weekdayNe;
            shortText = adDateEn + " · " + tithiNe;

            StringBuilder sb = new StringBuilder();
            sb.append(adDateEn).append(" · ").append(bsMonthNe).append(" महिना\n");
            sb.append("तिथि: ").append(tithiNe);
            if (!festivalNe.isEmpty()) {
                sb.append("\nपर्व/बिदा: ").append(festivalNe);
            }
            bigText = sb.toString();
        } else {
            title = context.getString(R.string.app_name);
            shortText = getTodayIsoInNepal();
            bigText = shortText;
        }

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentPendingIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_patro)
            .setContentTitle(title)
            .setContentText(shortText)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(bigText))
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setSilent(true)
            .setOnlyAlertOnce(true)
            .setOngoing(true)
            .setShowWhen(false)
            .setContentIntent(contentPendingIntent);

        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.notify(NOTIFICATION_ID, builder.build());
        }
    }

    public static void disable(Context context) {
        SharedPreferences prefs = getPrefs(context);
        prefs.edit().putBoolean(KEY_ENABLED, false).apply();

        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.cancel(NOTIFICATION_ID);
        }

        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = getUpdatePendingIntent(context);
        if (am != null && pi != null) {
            am.cancel(pi);
        }
    }

    public static void scheduleNextMidnightUpdate(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = getUpdatePendingIntent(context);
        if (am == null || pi == null) return;

        Calendar nextMidnight = Calendar.getInstance(TimeZone.getTimeZone("Asia/Kathmandu"));
        nextMidnight.add(Calendar.DAY_OF_MONTH, 1);
        nextMidnight.set(Calendar.HOUR_OF_DAY, 0);
        nextMidnight.set(Calendar.MINUTE, 1);
        nextMidnight.set(Calendar.SECOND, 0);
        nextMidnight.set(Calendar.MILLISECOND, 0);

        am.setAndAllowWhileIdle(AlarmManager.RTC, nextMidnight.getTimeInMillis(), pi);
    }

    private static PendingIntent getUpdatePendingIntent(Context context) {
        Intent intent = new Intent(context, DailyDateUpdateReceiver.class);
        intent.setAction(ACTION_UPDATE_DATE);
        return PendingIntent.getBroadcast(
            context,
            1082,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
