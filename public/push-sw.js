/* Escapeless English PWA Web Push & Notification Click Handler */

self.addEventListener('push', (event) => {
  let payload = {
    title: 'Escapeless English',
    body: 'Chỉ cần 60 giây chạm 3 từ hôm nay để giữ chuỗi ngày học nhé!',
    url: '/',
    tag: 'escapeless-daily-reminder',
  };

  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        payload = {
          title: typeof parsed.title === 'string' && parsed.title ? parsed.title : payload.title,
          body: typeof parsed.body === 'string' && parsed.body ? parsed.body : payload.body,
          url: typeof parsed.url === 'string' && parsed.url ? parsed.url : payload.url,
          tag: typeof parsed.tag === 'string' && parsed.tag ? parsed.tag : payload.tag,
        };
      }
    }
  } catch {
    try {
      const text = event.data ? event.data.text() : '';
      if (text) payload.body = text;
    } catch {
      // keep default copy
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: payload.tag,
      renotify: false,
      data: { url: payload.url },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification && event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

/**
 * Legacy-client upgrade bridge:
 * When a new Service Worker activates over an older build that did not yet have
 * client-side autoUpdate.ts, ping open windows. New clients reply 'MANAGED'
 * immediately (letting autoUpdate.ts reload politely); old clients stay silent
 * and are automatically navigated to load the newest version without manual refresh.
 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const windowClients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        await Promise.all(
          windowClients.map(async (client) => {
            if (!client.url || !client.url.startsWith(self.location.origin)) return;
            if (client.url.includes('_r=')) return;

            const isManagedByNewClient = await new Promise((resolve) => {
              let settled = false;
              const done = (val) => {
                if (settled) return;
                settled = true;
                resolve(val);
              };
              const timer = setTimeout(() => done(false), 1200);
              try {
                const channel = new MessageChannel();
                channel.port1.onmessage = (msgEvent) => {
                  clearTimeout(timer);
                  done(Boolean(msgEvent && msgEvent.data === 'MANAGED'));
                };
                client.postMessage({ type: 'SW_UPDATED_PING' }, [channel.port2]);
              } catch {
                clearTimeout(timer);
                done(true);
              }
            });

            if (!isManagedByNewClient && 'navigate' in client) {
              try {
                const target = new URL(client.url);
                target.searchParams.set('_r', String(Date.now()));
                await client.navigate(target.toString());
              } catch {
                // ignore navigation failure on restricted WebViews
              }
            }
          })
        );
      } catch {
        // never block SW activation
      }
    })()
  );
});
