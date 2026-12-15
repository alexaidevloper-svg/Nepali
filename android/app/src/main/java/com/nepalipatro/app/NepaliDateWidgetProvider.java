package com.nepalipatro.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

public class NepaliDateWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, NepaliDateWidgetProvider.class));
        for (int id : ids) {
            updateSingleWidget(context, manager, id);
        }
    }

    private static void updateSingleWidget(Context context, AppWidgetManager manager, int widgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_nepali_date);
        JSONObject day = LockScreenNotificationHelper.resolveTodayPayload(context);

        if (day != null) {
            views.setTextViewText(R.id.widget_bs_date, day.optString("bsDateNe", ""));
            views.setTextViewText(R.id.widget_weekday, day.optString("weekdayNe", ""));
            views.setTextViewText(
                R.id.widget_ad_tithi,
                day.optString("adDateEn", "") + " · " + day.optString("tithiNe", "")
            );

            String festival = day.optString("festivalNe", "");
            if (!festival.isEmpty()) {
                views.setTextViewText(R.id.widget_festival, festival);
                views.setViewVisibility(R.id.widget_festival, View.VISIBLE);
            } else {
                views.setViewVisibility(R.id.widget_festival, View.GONE);
            }
        } else {
            views.setTextViewText(R.id.widget_bs_date, context.getString(R.string.app_name));
            views.setTextViewText(R.id.widget_weekday, LockScreenNotificationHelper.getTodayIsoInNepal());
            views.setTextViewText(R.id.widget_ad_tithi, context.getString(R.string.widget_tap_to_sync));
            views.setViewVisibility(R.id.widget_festival, View.GONE);
        }

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        manager.updateAppWidget(widgetId, views);
    }
}
