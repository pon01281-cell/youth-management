/* 광양교회 청년회 통합관리 시스템 — Web Push Service Worker */
self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', event => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: '광양교회 청년회', body: event.data ? event.data.text() : '오늘의 일정을 확인해 주세요.' };
  }
  const title = data.title || '📅 오늘의 일정';
  const body = data.body || '오늘의 일정을 확인해 주세요.';
  const url = data.url || './#events';
  const tag = data.tag || 'ym-daily-events';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag,
      renotify: true,
      data: { url }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './#events';
  event.waitUntil((async () => {
    const absUrl = new URL(targetUrl, self.registration.scope).href;
    const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of allClients) {
      if (client.url.startsWith(self.registration.scope)) {
        try {
          if ('navigate' in client) await client.navigate(absUrl);
        } catch (e) {}
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(absUrl);
  })());
});
