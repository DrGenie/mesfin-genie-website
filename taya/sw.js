/* TAYA service worker.

   WHY THIS IS CAREFUL ABOUT STALENESS
   -----------------------------------
   Caching a tool that contains phone numbers is not the same as caching a
   blog. If a service changes its number and someone is served a six month old
   cache, the tool sends a distressed young person to a dead line and looks
   confident doing it.

   So: the cache name carries the build version, every old cache is deleted on
   activation, and the page is told when a new version is waiting so it can
   offer a reload. Navigations are network first, falling back to cache only
   when the network genuinely fails. Static assets are cache first, because
   they change only when the version changes.

   The offline capability exists for rural users on patchy data, which is
   exactly the group with the fewest local services. */

const VERSION = 'taya-v28';
const SHELL = [
  './',
  './index.html',
  './css/app.css',
  './assets/favicon.svg',
  './js/config.js',
  './js/data.services.js',
  './js/data.model.js',
  './js/data.guides.js',
  './js/data.context.js',
  './js/icons.js',
  './js/core.js',
  './js/match.js',
  './js/lookup.js',
  './js/journey.js',
  './js/prior.js',
  './js/profile.js',
  './js/fit.js',
  './js/adapt.js',
  './js/dynamic.js',
  './js/waiting.js',
  './js/friend.js',
  './js/qr.js',
  './js/youth.js',
  './js/parent.js',
  './js/planner.js',
  './js/assistant.js',
  './js/measures.js',
  './js/study.js',
  './js/reach.js',
  './js/share.js',
  './js/snapshot.js',
  './js/extras.js',
  './js/home.js',
  './js/boot.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // never touch service websites

  if (req.mode === 'navigate') {
    // Network first, so a deployed correction reaches people immediately.
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => hit))
  );
});

self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});
