package com.nepalipatro.app;

import android.Manifest;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "NepaliPatroLockScreen",
    permissions = {
        @Permission(
            alias = "notifications",
            strings = { Manifest.permission.POST_NOTIFICATIONS }
        )
    }
)
public class NepaliPatroLockScreenPlugin extends Plugin {

    @PluginMethod
    public void enableDailyNotification(PluginCall call) {
        Context context = getContext();
        String upcomingDaysJson = call.getString("upcomingDaysJson", "{}");
        JSObject todayObj = call.getObject("today");

        SharedPreferences prefs = LockScreenNotificationHelper.getPrefs(context);
        SharedPreferences.Editor editor = prefs.edit();
        editor.putString(LockScreenNotificationHelper.KEY_UPCOMING_JSON, upcomingDaysJson);
        if (todayObj != null) {
            editor.putString(LockScreenNotificationHelper.KEY_FALLBACK_TODAY, todayObj.toString());
        }
        editor.putBoolean(LockScreenNotificationHelper.KEY_ENABLED, true);
        editor.apply();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (getPermissionState("notifications") != PermissionState.GRANTED) {
                requestPermissionForAlias("notifications", call, "notificationsPermissionCallback");
                return;
            }
        }

        activateLockScreenDate(context);
        JSObject result = new JSObject();
        result.put("enabled", true);
        result.put("permissionGranted", true);
        call.resolve(result);
    }

    @PermissionCallback
    private void notificationsPermissionCallback(PluginCall call) {
        Context context = getContext();
        boolean granted = getPermissionState("notifications") == PermissionState.GRANTED;
        SharedPreferences prefs = LockScreenNotificationHelper.getPrefs(context);
        prefs.edit().putBoolean(LockScreenNotificationHelper.KEY_ENABLED, granted).apply();

        if (granted) {
            activateLockScreenDate(context);
        }

        JSObject result = new JSObject();
        result.put("enabled", granted);
        result.put("permissionGranted", granted);
        call.resolve(result);
    }

    @PluginMethod
    public void disableDailyNotification(PluginCall call) {
        Context context = getContext();
        LockScreenNotificationHelper.disable(context);
        JSObject result = new JSObject();
        result.put("enabled", false);
        call.resolve(result);
    }

    @PluginMethod
    public void syncCalendarPayload(PluginCall call) {
        Context context = getContext();
        String upcomingDaysJson = call.getString("upcomingDaysJson", "{}");
        SharedPreferences prefs = LockScreenNotificationHelper.getPrefs(context);
        prefs.edit().putString(LockScreenNotificationHelper.KEY_UPCOMING_JSON, upcomingDaysJson).apply();

        if (prefs.getBoolean(LockScreenNotificationHelper.KEY_ENABLED, false)) {
            LockScreenNotificationHelper.showOrUpdateNotification(context);
        }
        NepaliDateWidgetProvider.updateAllWidgets(context);

        JSObject result = new JSObject();
        result.put("synced", true);
        call.resolve(result);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        Context context = getContext();
        SharedPreferences prefs = LockScreenNotificationHelper.getPrefs(context);
        boolean enabled = prefs.getBoolean(LockScreenNotificationHelper.KEY_ENABLED, false);
        boolean permissionGranted = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissionGranted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED;
        }
        JSObject result = new JSObject();
        result.put("enabled", enabled && permissionGranted);
        result.put("permissionGranted", permissionGranted);
        call.resolve(result);
    }

    private void activateLockScreenDate(Context context) {
        LockScreenNotificationHelper.showOrUpdateNotification(context);
        LockScreenNotificationHelper.scheduleNextMidnightUpdate(context);
        NepaliDateWidgetProvider.updateAllWidgets(context);
    }
}
