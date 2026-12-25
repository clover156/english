import { registerSW } from 'virtual:pwa-register';

const RELOAD_STATE_KEY = 'escapeless_last_auto_reload';
const MIN_RELOAD_GAP_MS = 15_000;
const POLL_INTERVAL_MS = 60_000;
const MIN_CHECK_GAP_MS = 8_000;
const CACHE_BUST_PARAM = '_r';

interface ReloadOptions {
  purgeCaches?: boolean;
  resetStuckSw?: boolean;
  cacheBustUrl?: boolean;
}

let activeBusyCount = 0;
let pendingReloadReason: string | null = null;
let pendingReloadOptions: ReloadOptions | undefined;
let reloadInProgress = false;
let lastCheckAt = 0;
let swRegistration: ServiceWorkerRegistration | null = null;
let triggerSwUpdate: ((reloadPage?: boolean) => Promise<void>) | null = null;

/**
 * Mark an active learner task (voice recording, AI grading, active timed exam)
 * so auto-updates wait politely until they finish instead of interrupting mid-task.
 */
export function setAutoReloadBusy(busy: boolean): void {
  activeBusyCount = Math.max(0, activeBusyCount + (busy ? 1 : -1));
  if (activeBusyCount === 0 && pendingReloadReason) {
    const reason = pendingReloadReason;
    const options = pendingReloadOptions;
    pendingReloadReason = null;
    pendingReloadOptions = undefined;
    executeSafeReload(reason, options);
  }
}

function getCurrentBuildId(): string {
  try {
    return typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : 'dev';
  } catch {
    return 'dev';
  }
}

function stripCacheBustParam(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has(CACHE_BUST_PARAM)) {
      url.searchParams.delete(CACHE_BUST_PARAM);
      const clean = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(window.history.state, '', clean || '/');
    }
  } catch {
    // ignore history API errors in restricted WebViews
  }
}

function canReloadNow(targetBuildId: string): boolean {
  try {
    const raw = sessionStorage.getItem(RELOAD_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { buildId?: string; at?: number };
      const now = Date.now();
      if (parsed.at && now - parsed.at < MIN_RELOAD_GAP_MS) {
        return false;
      }
      if (
        targetBuildId &&
        targetBuildId !== 'chunk-error' &&
        parsed.buildId === targetBuildId &&
        parsed.at &&
        now - parsed.at < 120_000
      ) {
        return false;
      }
    }
  } catch {
    // ignore storage restriction
  }
  return true;
}

function recordReloadAttempt(targetBuildId: string): void {
  try {
    sessionStorage.setItem(
      RELOAD_STATE_KEY,
      JSON.stringify({ buildId: targetBuildId, at: Date.now() })
    );
  } catch {
    // ignore
  }
}

function showUpdatingToast(): void {
  if (typeof document === 'undefined' || !document.body) return;
  if (document.getElementById('escapeless-auto-update-toast')) return;
  const el = document.createElement('div');
  el.id = 'escapeless-auto-update-toast';
  el.setAttribute('role', 'status');
  el.style.cssText =
    'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:99999;' +
    'background:#0F172A;color:#FFFFFF;padding:8px 16px;border-radius:9999px;' +
    'font-family:system-ui,-apple-system,sans-serif;font-size:13px;font-weight:600;' +
    'box-shadow:0 10px 25px rgba(15,23,42,0.28);display:flex;align-items:center;gap:8px;' +
    'pointer-events:none;white-space:nowrap;';
  el.textContent = 'Đang cập nhật phiên bản mới nhất…';
  document.body.appendChild(el);
}

/**
 * Purge stale app shell / JS precaches while preserving cached fonts & TTS audio
 * (and never touching localStorage or IndexedDB learner progress).
 */
export async function purgeStaleAssetCaches(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const keys = await window.caches.keys();
    await Promise.all(
      keys
        .filter(
          (k) =>
            !k.includes('google-fonts') &&
            !k.includes('gstatic-fonts') &&
            !k.startsWith('escapeless-tts-')
        )
        .map((k) => window.caches.delete(k))
    );
  } catch {
    // ignore cache deletion failures
  }
}

async function clearStaleCachesAndStuckSw(forceUnregisterOldSw: boolean): Promise<void> {
  await purgeStaleAssetCaches();
  if (!forceUnregisterOldSw || !('serviceWorker' in navigator)) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      regs.map(async (reg) => {
        const scriptUrl =
          reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
        if (scriptUrl.includes('push-sw.js')) return false;
        // Preserve active Web Push subscriptions so reminders never break on update
        const hasPushSub = Boolean(
          await reg.pushManager?.getSubscription().catch(() => null)
        );
        if (hasPushSub) {
          await reg.update().catch(() => {});
          return false;
        }
        return reg.unregister();
      })
    );
  } catch {
    // ignore unregister errors
  }
}

function navigateFresh(cacheBustUrl: boolean, token: string): void {
  if (!cacheBustUrl) {
    window.location.reload();
    return;
  }
  try {
    const url = new URL(window.location.href);
    url.searchParams.set(CACHE_BUST_PARAM, token.slice(0, 24));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

function executeSafeReload(targetBuildId: string, options?: ReloadOptions): void {
  if (reloadInProgress) return;
  if (activeBusyCount > 0) {
    pendingReloadReason = targetBuildId;
    pendingReloadOptions = {
      purgeCaches: Boolean(pendingReloadOptions?.purgeCaches || options?.purgeCaches),
      resetStuckSw: Boolean(pendingReloadOptions?.resetStuckSw || options?.resetStuckSw),
      cacheBustUrl: Boolean(pendingReloadOptions?.cacheBustUrl || options?.cacheBustUrl),
    };
    return;
  }
  if (!canReloadNow(targetBuildId)) return;

  reloadInProgress = true;
  recordReloadAttempt(targetBuildId);
  showUpdatingToast();

  const cleanup = options?.purgeCaches
    ? clearStaleCachesAndStuckSw(Boolean(options?.resetStuckSw))
    : Promise.resolve();

  // Small grace period so any in-flight localStorage save completes & toast is visible
  void cleanup.finally(() => {
    window.setTimeout(() => {
      navigateFresh(Boolean(options?.cacheBustUrl), targetBuildId || String(Date.now()));
    }, 280);
  });
}

async function waitBrieflyForInstallingSw(reg: ServiceWorkerRegistration): Promise<boolean> {
  const installing = reg.installing;
  if (!installing) return false;
  return new Promise<boolean>((resolve) => {
    const timeout = window.setTimeout(() => resolve(false), 2500);
    const onStateChange = () => {
      if (installing.state === 'activated') {
        window.clearTimeout(timeout);
        installing.removeEventListener('statechange', onStateChange);
        resolve(true);
      } else if (installing.state === 'redundant') {
        window.clearTimeout(timeout);
        installing.removeEventListener('statechange', onStateChange);
        resolve(false);
      }
    };
    installing.addEventListener('statechange', onStateChange);
  });
}

async function checkForNewVersion(force = false): Promise<void> {
  if (typeof window === 'undefined' || reloadInProgress) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  const now = Date.now();
  if (!force && now - lastCheckAt < MIN_CHECK_GAP_MS) return;
  lastCheckAt = now;

  // 1. Nudge the Service Worker (critical for iOS & Android installed PWAs on resume)
  if (swRegistration) {
    try {
      await swRegistration.update();
      if (swRegistration.waiting) {
        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
        if (triggerSwUpdate) {
          void triggerSwUpdate(true);
        }
      } else if (swRegistration.installing) {
        await waitBrieflyForInstallingSw(swRegistration);
      }
    } catch {
      // ignore offline or transient SW check errors
    }
  }

  if (reloadInProgress) return;

  // 2. Poll uncached /version.json (works in iOS Private Mode, Zalo/FB WebView, or delayed SW)
  const localBuildId = getCurrentBuildId();
  if (!localBuildId || localBuildId === 'dev') return;

  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    if (!res.ok) return;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return;
    const data = (await res.json()) as { buildId?: string };
    const remoteBuildId = typeof data?.buildId === 'string' ? data.buildId.trim() : '';
    if (!remoteBuildId || remoteBuildId === 'dev') return;

    if (remoteBuildId !== localBuildId) {
      if (swRegistration?.waiting) {
        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      executeSafeReload(remoteBuildId, {
        purgeCaches: true,
        resetStuckSw: !swRegistration?.waiting,
        cacheBustUrl: true,
      });
    }
  } catch {
    // offline or transient network error — will retry on next wake/poll
  }
}

/**
 * Initialize automatic, zero-tap app updates across Web browsers and installed
 * Mobile PWAs (iOS Safari Home Screen, Android Chrome PWA, in-app WebViews).
 */
export function initAutoUpdate(): void {
  if (typeof window === 'undefined') return;

  // Immediately strip any transient cache-bust query param from a prior auto-reload
  stripCacheBustParam();

  if (!import.meta.env.PROD) {
    // Ensure dev preview never stays stuck on an old cached Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => {});
    }
    return;
  }

  // 1. Register PWA Service Worker with instant takeover + reload on controllerchange
  if ('serviceWorker' in navigator) {
    const hadControllerAtStart = Boolean(navigator.serviceWorker.controller);

    // Acknowledge SW upgrade pings so the SW knows this tab has polite auto-update handling
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'SW_UPDATED_PING' && event.ports?.[0]) {
        event.ports[0].postMessage('MANAGED');
      }
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadControllerAtStart) return;
      executeSafeReload(`sw-${Date.now()}`, { cacheBustUrl: true });
    });

    triggerSwUpdate = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          swRegistration = registration;
        }
      },
      onNeedRefresh() {
        if (triggerSwUpdate) {
          void triggerSwUpdate(true);
        } else {
          executeSafeReload(`sw-refresh-${Date.now()}`);
        }
      },
    });
  }

  // Always run an initial version check shortly after launch (works even if SW is blocked/unavailable)
  window.setTimeout(() => {
    void checkForNewVersion(true);
  }, 1500);

  // 2. Recover automatically if an open tab tries to load an outdated lazy-loaded JS chunk
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    executeSafeReload('chunk-error', {
      purgeCaches: true,
      resetStuckSw: true,
      cacheBustUrl: true,
    });
  });

  // 3. Re-check immediately whenever user returns to app (iOS/Android PWA app switcher, BFCache, resume, reconnect)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void checkForNewVersion(false);
    }
  });
  document.addEventListener('resume', () => {
    void checkForNewVersion(true);
  });
  window.addEventListener('focus', () => {
    void checkForNewVersion(false);
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      void checkForNewVersion(true);
    }
  });
  window.addEventListener('online', () => {
    void checkForNewVersion(true);
  });

  // 4. Periodic check while app stays open in foreground
  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      void checkForNewVersion(false);
    }
  }, POLL_INTERVAL_MS);
}
