// P4: cache the app shell (not ROMs or saves: those are the player's own files).
const CACHE = 'pokedaisy-web-v43';
const SHELL = [
  './player.html', './pk_web.js', './pk_web.wasm', './core-adapter.js', './companion.js', './besteffort.js', './skins.js', './skinstore.js', './vendor/pdfjs/pdf.min.mjs', './vendor/pdfjs/pdf.worker.min.mjs', './shared-js.js', './shared-js-stdlib.js', './layout.js',
  './store.js', './settings.js', './i18n.js', './romcheck.js', './manifest.json', './icon.svg',
  // v31 (Step 1): the app's visual system — tokens, components, icon sprite, style page and the 12 bundled fonts
  './app-tokens.css?v=43', './app-ui.css?v=43', './app-ui.js', './app-icons.js', './ui-components.html',
  // v32 (Step 2): the entry screen / save library and the PokeDaisy logo drawings (from LogoGen.kt / ModernIcons.kt)
  './entry.css?v=43', './app-logo.svg', './app-logo-pixel.svg',
  // v34 (Step 4): game look (VIEW / themes / GAME COLORS / skins / status bar / HUD / start cover)
  './game-look.css?v=43', './game-look.js',
  // v36 (Step 6): Settings centre / CUSTOMIZE wizard / MY LOOK (pictures, custom themes, custom fonts)
  './look.js', './settings-look.css?v=43',
  // v37 (Step 7): WebGL filters / smoothing, EXPAND zoom camera, configurable HUD, full quick menu, smart FF, gamepad
  './fx.js', './step7.js', './step7.css?v=43',
  // v38: Polished Crystal's town map (graphics read from the player ROM, layout/palettes data), draggable companion
  './townmap.js', './data/townmap-polishedcrystal.json', './data/gen2-polished-extra.json', './data/zh-charmap-polishedcrystal.json',
  // v35 (Step 5): the app's companion panels (HOME / PARTY / BAG / DEX / MAP / GUIDE / BATTLE / BOXES / CARD / STATES / extra tabs)
  './companion-app.css?v=43',
  './fonts/PixelOperator.ttf', './fonts/PixelSmall.ttf', './fonts/PixelMplusJP.ttf', './fonts/GalmuriKO.ttf',
  './fonts/PixelCJK.ttf', './fonts/GalmuriCYR.ttf', './fonts/Nunito-Medium.ttf', './fonts/Nunito-SemiBold.ttf',
  './fonts/Nunito-ExtraBold.ttf', './fonts/AtkinsonHyperlegible-Regular.ttf', './fonts/AtkinsonHyperlegible-Bold.ttf',
  './fonts/AtkinsonHyperlegible-Italic.ttf',
  // the companion's name tables: a game works offline the first time it is played
  './data/species-emerald.json', './data/species-wishes.json', './data/species-teamrocket.json',
  './data/species-crystal.json', './data/species-polishedcrystal.json',
  './data/items-emerald.json', './data/items-wishes.json', './data/items-teamrocket.json',
  './data/items-crystal.json', './data/items-polishedcrystal.json',
  './data/maps-firered.json', './data/maps-emerald.json', './data/maps-wishes.json', './data/maps-teamrocket.json',
  './data/maps-crystal.json', './data/maps-polishedcrystal.json',
  './data/landmarks-crystal.json', './data/landmarks-polishedcrystal.json', './data/tm-items.json',
  './data/moves-emerald.json', './data/moves-wishes.json', './data/moves-teamrocket.json',
  './data/moves-crystal.json', './data/moves-polishedcrystal.json',
  './data/types-emerald.json', './data/types-firered.json', './data/types-crystal.json', './data/types-polishedcrystal.json',
  './data/guide-emerald.json', './data/guide-emerald-pages.json', './data/guide-emerald-areas.json',
  './data/guide-firered.json', './data/guide-firered-pages.json', './data/guide-firered-areas.json',
  './data/species-yellow.json', './data/items-yellow.json', './data/moves-yellow.json', './data/maps-yellow.json', './data/types-yellow.json', './data/gen1-internal-yellow.json',
  './data/species-soulgold.json', './data/items-soulgold.json', './data/moves-soulgold.json',
  './data/maps-soulgold.json', './data/types-soulgold.json',
  './data/species-rogue.json', './data/items-rogue.json', './data/moves-rogue.json',
  './data/maps-rogue.json', './data/types-rogue.json',
  './data/gen2stats-polishedcrystal.json', './data/gen2stats-crystal.json',
  './data/gen2dex-polishedcrystal.json', './data/gen2dex-crystal.json',
  './data/guide-polishedcrystal.json', './data/guide-polishedcrystal-pages.json', './data/guide-polishedcrystal-areas.json',
  './data/zh-polishedcrystal.json', './data/zh-emerald.json', './data/zh-firered.json', './data/zh-wishes.json', './data/zh-teamrocket.json', './data/zh-soulgold.json', './data/zh-rogue.json', './data/zh-crystal.json', './data/zh-yellow.json',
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
