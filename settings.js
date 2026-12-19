// Global and per-game settings. Global values live in one localStorage object;
// a game's own value lives beside it under `pd-game-<crc>-<key>`.
const KEY = 'pd-settings';
const GAME_PREFIX = 'pd-game-';

export const DEFAULTS = {
  language: 'zh',
  aspect: 'original',
  speed: 1,
  pad: 'auto',
  backups: 3,
  autoBackup: true,
  continueLast: true,
  font: 'pixel-small',
  size: 'normal',
  gbcColor: 'on',
};

function readAll() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

function writeAll(values) {
  try { localStorage.setItem(KEY, JSON.stringify(values)); } catch (e) {}
}

/** A setting's value: the game's own if it has one, else the global, else the default. */
export function getSetting(key, crc) {
  if (crc != null) {
    const own = localStorage.getItem(GAME_PREFIX + crc + '-' + key);
    if (own != null) {
      try { return JSON.parse(own); } catch (e) { return own; }
    }
  }
  return readAll()[key] ?? DEFAULTS[key];
}

export function setSetting(key, value, crc) {
  if (crc != null) {
    try { localStorage.setItem(GAME_PREFIX + crc + '-' + key, JSON.stringify(value)); } catch (e) {}
    return;
  }
  const all = readAll();
  all[key] = value;
  writeAll(all);
}

export function clearGameSettings(crc) {
  const prefix = GAME_PREFIX + crc + '-';
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) keys.push(k);
  }
  for (const k of keys) localStorage.removeItem(k);
}

export function allSettings() { return readAll(); }

/** One-time migration from the old ad-hoc keys (pd-aspect / pd-speed). */
export function migrate() {
  const all = readAll();
  let changed = false;
  const oldAspect = localStorage.getItem('pd-aspect');
  if (oldAspect && all.aspect === DEFAULTS.aspect) { all.aspect = oldAspect; changed = true; }
  const oldSpeed = Number(localStorage.getItem('pd-speed') || '');
  if (oldSpeed && all.speed === DEFAULTS.speed) { all.speed = oldSpeed; changed = true; }
  const oldPad = localStorage.getItem('pd-pad');
  if (oldPad != null && all.pad === DEFAULTS.pad) { all.pad = oldPad === '1' ? 'on' : 'off'; changed = true; }
  const oldLang = localStorage.getItem('pd-language');
  if (oldLang && all.language === DEFAULTS.language) { all.language = oldLang === 'en' ? 'en' : 'zh'; changed = true; }
  if (changed) writeAll(all);
}

export function hasOwn(key, crc) {
  return localStorage.getItem(GAME_PREFIX + crc + '-' + key) != null;
}
