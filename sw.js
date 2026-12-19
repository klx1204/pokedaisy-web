// P4: cache the app shell (not ROMs or saves: those are the player's own files).
const CACHE = 'pokedaisy-web-v44';
const SHELL = [
  // The core shell needed to open the app and boot a game offline (~40 files). Game data, each game's
  // name tables, PDF.js and other lazy pieces are cached by the fetch handler when they are first used;
  // pre-caching all ~75 data files here cost over a hundred requests on every update and slowed boot.
  './player.html', './pk_web.js', './pk_web.wasm', './core-adapter.js', './companion.js', './besteffort.js', './skins.js', './skinstore.js', './shared-js.js', './shared-js-stdlib.js', './layout.js',
  './store.js', './settings.js', './i18n.js', './romcheck.js', './manifest.json', './icon.svg',
  './app-tokens.css?v=44', './app-ui.css?v=44', './app-ui.js', './app-icons.js',
  './entry.css?v=44', './app-logo.svg', './app-logo-pixel.svg',
  './game-look.css?v=44', './game-look.js',
  './look.js', './settings-look.css?v=44',
  './fx.js', './step7.js', './step7.css?v=44',
  './townmap.js', './companion-app.css?v=44',
  './fonts/PixelOperator.ttf', './fonts/PixelSmall.ttf', './fonts/PixelMplusJP.ttf', './fonts/GalmuriKO.ttf',
  './fonts/PixelCJK.ttf', './fonts/GalmuriCYR.ttf', './fonts/Nunito-Medium.ttf', './fonts/Nunito-SemiBold.ttf',
  './fonts/Nunito-ExtraBold.ttf', './fonts/AtkinsonHyperlegible-Regular.ttf', './fonts/AtkinsonHyperlegible-Bold.ttf',
  './fonts/AtkinsonHyperlegible-Italic.ttf',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (/\.(gba|gb|gbc|sav|srm)$/i.test(url.pathname)) return;   // never cache the player's game files
  // A page load goes to the network first (so a new player.html shows up on the next refresh),
  // the shell's assets come from the cache.
  // The page, the core and the name tables go to the network first (a new build shows up on the
  // next refresh); anything else comes from the cache.
  if (e.request.mode === 'navigate' || /\.(js|wasm|json|html)$/i.test(url.pathname)) {
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
    return res;
  })));
});
