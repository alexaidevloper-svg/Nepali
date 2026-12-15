/* Nepali Patro Service Worker Extension — Silent Lock Screen Date Notification */

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients
      .matchAll({type: 'window', includeUncontrolled: true})
      .then(function (clientList) {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if ('focus' in client) {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      }),
  );
});

self.addEventListener('message', function (event) {
  if (!event.data || event.data.type !== 'SHOW_LOCKSCREEN_DATE_NOTIFICATION') {
    return;
  }
  const payload = event.data.payload;
  if (!payload) return;

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: 'nepali-patro-lockscreen-date',
      renotify: false,
      silent: true,
      requireInteraction: false,
      data: {url: '/'},
    }),
  );
});

self.addEventListener('periodicsync', function (event) {
  if (event.tag === 'nepali-patro-daily-date') {
    event.waitUntil(
      self.clients
        .matchAll({type: 'window', includeUncontrolled: true})
        .then(function (clients) {
          clients.forEach(function (client) {
            client.postMessage({type: 'REFRESH_LOCKSCREEN_DATE'});
          });
        }),
    );
  }
});
