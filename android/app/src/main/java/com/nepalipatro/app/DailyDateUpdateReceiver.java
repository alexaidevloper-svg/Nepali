package com.nepalipatro.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

public class DailyDateUpdateReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        SharedPreferences prefs = LockScreenNotificationHelper.getPrefs(context);
        boolean enabled = prefs.getBoolean(LockScreenNotificationHelper.KEY_ENABLED, false);

        if (enabled) {
            LockScreenNotificationHelper.showOrUpdateNotification(context);
            LockScreenNotificationHelper.scheduleNextMidnightUpdate(context);
        }
        NepaliDateWidgetProvider.updateAllWidgets(context);
    }
}
