// Game look for PokeDaisy Web (Step 4, v1.7.2-beta.3): VIEW MODERN / RETRO, the theme catalogue (Theme.kt),
// DARK MODE, GAME COLORS / MY THEME and the companion skins (CompanionSkin.kt: PIXEL, FIRERED, EMERALD).
// Pure data + functions (no DOM needed): player.html turns computeLook() into dataset flags and CSS variables,
// and tests / probes call the same function against the app's own values.
//
// The six main games:
//   FireRed            -> FIRERED skin (RETRO) / game hue gold (MODERN GAME COLORS)
//   Emerald            -> EMERALD skin (RETRO) / game hue gold (MODERN GAME COLORS)
//   SoulGold           -> PIXEL (app default; no game hue: MODERN stays POKéDAISY)
//   Mercury v1.33 zh-CN-> PIXEL
//   Wishes of Tomorrow -> PIXEL
//   Polished Crystal   -> PIXEL, with the Game Boy paper look in RETRO (black on white)

export const DAISY_THEME_ID = 8;

const rgba = (r, g, b, a = 1) => (a >= 1 ? '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase() : `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${+a.toFixed(3)})`);

export function parseHex(hex) {
  const s = String(hex || '').replace('#', '');
  if (s.length === 6) return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16), a: 1 };
  if (s.length === 8) return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16), a: parseInt(s.slice(6, 8), 16) / 255 };
  return { r: 0, g: 0, b: 0, a: 1 };
}

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h;
  if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (mx === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s, l];
}

export function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  if (s === 0) { const v = l * 255; return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = ((t % 1) + 1) % 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/** Hue (0..360) of a #RRGGBB / #RRGGBBAA colour, as the app's hueOf does. */
export function hueOfHex(hex) {
  const c = parseHex(hex);
  return Math.round(rgbToHsl(c.r, c.g, c.b)[0] * 100) / 100;
}

/** Move a colour into another hue, keeping its saturation / lightness (the app's `rehued`), alpha kept too. */
export function rehue(hex, hue, satMul = 1, lightAdd = 0) {
  const c = parseHex(hex);
  const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
  if (satMul === 1 && lightAdd === 0 && s < 0.02) return hex;
  const [r, g, b] = hslToRgb(hue == null ? h : hue, Math.max(0, Math.min(1, s * satMul)), Math.max(0, Math.min(1, l + lightAdd)));
  return rgba(r, g, b, c.a);
}

export function hslHex(h, s, l) {
  const [r, g, b] = hslToRgb(h, s, l);
  return rgba(r, g, b, 1);
}

// ---------------------------------------------------------------------------
// Themes (Theme.kt v1.7.2-beta.3: APP_THEMES + SEASONAL_THEMES, ids kept; 0-7 are old ids -> POKéDAISY)

export const APP_THEMES = [
  { id: 8, label: 'POKéDAISY', zh: 'POKéDAISY', hue: null, wash: 0, value: '#CB0707', valueNight: '#FF6A5C', page: '#F7F6FB', blobs: ['#FFD2CC', '#FFF0B0', '#D6E2FF'], gameWash: null },
  { id: 20, label: 'CHERRY', zh: '樱桃', hue: 345, wash: 0.5, value: '#C8143C', valueNight: '#FF6A88', page: '#FFF3F6', blobs: ['#FFC2D4', '#FFE3EC', '#F7B0C8'], gameWash: '#FFD6E0' },
  { id: 21, label: 'RAINBOW', zh: '彩虹', hue: null, wash: 0, value: '#CB0707', valueNight: '#FF6A5C', page: '#FBF9FF', blobs: ['#FFC4C4', '#FFEFA8', '#C8F0C8', '#C4DAFF', '#E2CCFF'], gameWash: null, rainbow: true },
  { id: 22, label: 'OCEAN', zh: '海洋', hue: 200, wash: 0.5, value: '#0062B0', valueNight: '#6CC0FF', page: '#EFF7FC', blobs: ['#B4E2F8', '#C4F0E8', '#CCD8FF'], gameWash: '#CCE6FF' },
  { id: 23, label: 'MINT', zh: '薄荷', hue: 155, wash: 0.42, value: '#0F8A64', valueNight: '#5EE0B0', page: '#F1FBF6', blobs: ['#C0F0DA', '#E6F8C4', '#C4EAF0'], gameWash: '#D2F4E4' },
  { id: 24, label: 'LAVENDER', zh: '薰衣草', hue: 265, wash: 0.45, value: '#7434C4', valueNight: '#C4A0FF', page: '#F7F4FD', blobs: ['#DDCCFF', '#FFD6EC', '#D0DAFF'], gameWash: '#E2D8FF' },
  { id: 25, label: 'SUNSET', zh: '日落', hue: 22, wash: 0.55, value: '#D0440C', valueNight: '#FF9858', page: '#FFF5EC', blobs: ['#FFC4A0', '#FFE49A', '#FFB4C2'], gameWash: '#FFDCC4' },
  { id: 26, label: 'FOREST', zh: '森林', hue: 110, wash: 0.4, value: '#2E7A28', valueNight: '#8AD878', page: '#F3F8EE', blobs: ['#CCE6B4', '#E8E2B8', '#B4DAC0'], gameWash: '#D8ECCC' },
  { id: 27, label: 'LEMON', zh: '柠檬', hue: 50, wash: 0.6, value: '#B86E00', valueNight: '#FFCC4A', page: '#FFFCEA', blobs: ['#FFEE98', '#FFF6C4', '#E6F2A4'], gameWash: '#FFF2B8' },
  { id: 28, label: 'NAVIGATOR', zh: '导航仪', hue: 30, wash: 0.55, value: '#C2410C', valueNight: '#FFB060', page: '#FFE2BC', blobs: ['#FFA945', '#FFC47E', '#F58E3A'], gameWash: '#FFD8A8', accentHue: 292, tabLook: 'nav' },
];

export const SEASONAL_THEMES = [
  { id: 40, label: 'LUNAR NEW YEAR', zh: '农历新年', hue: 4, wash: 0.5, value: '#C20E2A', valueNight: '#FF6E6E', page: '#FFF4EA', blobs: ['#FFBCAC', '#FFDE86', '#FFAC9C'], gameWash: '#FFD4C4', season: 'lunar', darkPage: false },
  { id: 41, label: "VALENTINE'S DAY", zh: '情人节', hue: 340, wash: 0.6, value: '#DA1E58', valueNight: '#FF7099', page: '#FFF0F4', blobs: ['#FFB4CA', '#FFD4E0', '#F0BCE6'], gameWash: '#FFD0DE', season: 'valentines' },
  { id: 42, label: "ST. PATRICK'S DAY", zh: '圣帕特里克节', hue: 135, wash: 0.55, value: '#108436', valueNight: '#66DC86', page: '#F0FAF2', blobs: ['#B4E6BC', '#E0F4AC', '#C4F0D6'], gameWash: '#CCF0D4', season: 'stpatricks' },
  { id: 43, label: 'EASTER', zh: '复活节', hue: 290, wash: 0.3, value: '#A43CB8', valueNight: '#E6A0FF', page: '#FCF8FF', blobs: ['#FFE6A4', '#D4F4CC', '#D4E2FF', '#FFD4EA'], gameWash: '#F0E0FF', season: 'easter' },
  { id: 44, label: 'HALLOWEEN', zh: '万圣节', hue: 28, wash: 0.6, value: '#D45A00', valueNight: '#FF9A3C', page: '#22162E', blobs: ['#6E3A0E', '#4A2268', '#2C561C'], gameWash: '#FFC890', season: 'halloween', darkPage: true },
  { id: 46, label: 'CHRISTMAS', zh: '圣诞节', hue: 140, wash: 0.45, value: '#C41C26', valueNight: '#FF6A6A', page: '#F3F8F5', blobs: ['#FFC2C6', '#C2E8CC', '#FFE4A6', '#FFB6BE', '#B6E2C2'], gameWash: '#E0F0E0', season: 'christmas', accentHue: 355, snow: true },
  { id: 47, label: 'NEW YEAR', zh: '新年', hue: 45, wash: 0.38, value: '#A86400', valueNight: '#FFCC50', page: '#131A32', blobs: ['#6A5016', '#5A1E50', '#1C3A7A'], gameWash: '#FFF0C8', season: 'newyear', darkPage: true },
];

const LUNAR_DAYS = { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8] };

/** A plain { year, month (1-12), day } date (a Date is accepted too). */
export function plainDate(d) {
  const x = d instanceof Date ? d : new Date(d || Date.now());
  return { year: x.getFullYear(), month: x.getMonth() + 1, day: x.getDate() };
}
const dayNum = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 86400000);
const addDays = (y, m, d, n) => { const t = new Date(Date.UTC(y, m - 1, d + n)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
const inRange = (date, a, b) => { const v = dayNum(date.year, date.month, date.day), lo = dayNum(a[0], a[1], a[2]), hi = dayNum(b[0], b[1], b[2]); return v >= lo && v <= hi; };

/** Western Easter Sunday (anonymous Gregorian computus, as Seasons.kt). */
export function easterOf(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return [year, month, day];
}

/** The season's window around its holiday for [year], or null (Lunar New Year past 2035 has none). */
export function seasonWindow(season, year) {
  switch (season) {
    case 'lunar': { const d = LUNAR_DAYS[year]; return d ? [addDays(year, d[0], d[1], -7), addDays(year, d[0], d[1], 15)] : null; }
    case 'valentines': return [[year, 2, 7], [year, 2, 15]];
    case 'stpatricks': return [[year, 3, 10], [year, 3, 18]];
    case 'easter': { const e = easterOf(year); return [addDays(e[0], e[1], e[2], -7), addDays(e[0], e[1], e[2], 2)]; }
    case 'halloween': return [[year, 10, 17], [year, 11, 3]];
    case 'christmas': return [[year, 12, 1], [year, 12, 27]];
    case 'newyear': return [[year - 1, 12, 28], [year, 1, 4]];
    default: return null;
  }
}

/** Whether a theme is in its window on [date] (a Date / plainDate / nothing = now); always true for non-seasonal ones. */
export function inSeasonWindow(theme, date) {
  if (!theme || !theme.season) return true;
  const d = plainDate(date || Date.now());
  for (let y = d.year - 1; y <= d.year + 1; y++) {
    const w = seasonWindow(theme.season, y);
    if (w && inRange(d, w[0], w[1])) return true;
  }
  return false;
}

// MY LOOK custom themes (Step 6): a theme file's own colours, worked out from `color` when the rest is left out
let CUSTOM_THEMES = [];
export function customThemeFromSpec(spec, id) {
  const color = String(spec.color || '#3D6FE0').toUpperCase();
  const hue = hueOfHex(color);
  const derived = {
    id, label: spec.name, zh: spec.name, hue, wash: spec.tint != null ? spec.tint : 0.5, value: color,
    valueNight: spec.darkColor || hslHex(hue, 0.72, 0.68),
    page: spec.page || hslHex(hue, 0.6, 0.955),
    blobs: Array.isArray(spec.glows) && spec.glows.length ? spec.glows : [hslHex(hue, 0.7, 0.82), hslHex((hue + 40) % 360, 0.65, 0.86), hslHex((hue + 320) % 360, 0.65, 0.84)],
    gameWash: spec.gameTint !== undefined ? spec.gameTint : hslHex(hue, 0.6, 0.9),
    darkPage: !!spec.darkPage, custom: true,
  };
  if (spec.textColor) derived.text = spec.textColor;
  if (spec.darkTextColor) derived.textNight = spec.darkTextColor;
  if (spec.secondColor) derived.accentHue = hueOfHex(spec.secondColor);
  return derived;
}
export function registerCustomThemes(specs) {
  CUSTOM_THEMES = (Array.isArray(specs) ? specs : []).filter((s) => s && s.name && s.color).map((s, i) => customThemeFromSpec(s, 1000 + (Number(s.id) >= 1000 ? Number(s.id) - 1000 : i)));
  return CUSTOM_THEMES.slice();
}
export function customThemes() { return CUSTOM_THEMES.slice(); }

export function normalizeThemeId(id) {
  const n = Number(id);
  return Number.isFinite(n) && n >= 8 && (APP_THEMES.some((t) => t.id === n) || SEASONAL_THEMES.some((t) => t.id === n) || CUSTOM_THEMES.some((t) => t.id === n)) ? n : DAISY_THEME_ID;
}

export function themeById(id) {
  const n = normalizeThemeId(id);
  return (APP_THEMES.concat(SEASONAL_THEMES, CUSTOM_THEMES)).find((t) => t.id === n) || APP_THEMES[0];
}

/** Every theme the picker offers on [date]: the always-there ones, then the seasonal ones in their window, then MY LOOK themes. */
export function availableThemes(date) {
  return APP_THEMES.concat(SEASONAL_THEMES.filter((t) => inSeasonWindow(t, date)), CUSTOM_THEMES);
}

/** The theme to wear for a stored id on [date]: a limited one past its window goes back to `before` or POKéDAISY. */
export function themeToWear(id, beforeId, date) {
  const t = themeById(id);
  if (!t.season || inSeasonWindow(t, date)) return t;
  const b = themeById(beforeId);
  return b.season ? APP_THEMES[0] : b;
}

export function themeLabel(theme, lang) {
  if (!theme) return '';
  return lang === 'en' ? theme.label : (theme.zh || theme.label);
}

// ---------------------------------------------------------------------------
// Skins (CompanionSkin.kt)

const FIRERED_HUD = {
  fill: 'rgba(255,255,206,0.753)', layers: [['#6B6B6B', 1], ['#F7CE73', 1], ['#D6B552', 1]],
  buttonTop: '#E0FFFFFF', buttonLow: '#E0EFE7AD', buttonLayers: [['#6B6B6B', 1], ['#D6B552', 1]],
  text: '#383838', shadow: '#D6D6CE', accent: '#CB0707', accentShadow: '#E0A564', onAccent: '#FFFFFF',
  muted: '#4E4E56', cell: '#1F6B5A20', cellOn: '#66F7CE73', divider: '#EFE7AD', selected: '#D83020', dropShadow: '#4C141820',
};
const EMERALD_HUD = {
  fill: 'rgba(255,255,255,0.75)', layers: [['#293942', 1], ['#396B8C', 1], ['#FFE78C', 1]],
  buttonTop: '#E0FFFFFF', buttonLow: '#FFE78CE0', buttonLayers: [['#293942', 1], ['#636373', 1]],
  text: '#202020', shadow: '#D6D6CE', accent: '#E03018', accentShadow: '#F8B8A0', onAccent: '#FFFFFF',
  muted: '#4A4A4A', cell: '#1F293942', cellOn: '#99FFE78C', divider: '#D6D6CE', selected: '#D83020', dropShadow: '#4C141820',
};

export const GAME_SKINS = {
  pixel: {
    id: 'pixel', label: 'PIXEL', smooth: false, flatFaces: false, darkToo: true, shadow: 'pixel', hud: null,
    colors: null, // OptionColors default (app-tokens.css) + theme hue in MY THEME
  },
  firered: {
    id: 'firered', label: 'FIRERED', smooth: false, flatFaces: true, darkToo: false, shadow: 'pixel', hud: FIRERED_HUD,
    colors: {
      titleLayers: [['#63737B', 2], ['#CED6D6', 1]], titleFill: '#FFFFFF', titleText: '#636363', titleShadow: '#D6D6CE',
      listLayers: [['#6B6B6B', 2], ['#EFE7AD', 1], ['#F7CE73', 2], ['#D6B552', 2]], listFill: 'rgba(255,255,255,0.807)', rowSelected: '#FFFFFF',
      label: '#636363', labelShadow: '#D6D6CE', value: '#CB0707', valueShadow: '#E0A564',
      tabSelectedFill: 'rgba(255,255,255,0.807)', tabIdleFill: '#EFE7AD', onBackdrop: '#FFFFFF', onBackdropShadow: '#404850',
      muted: '#8C8C94', mutedShadow: '#D6D6CE', divider: '#EFE7AD', frameDark: '#6B6B6B', frameLight: '#F7CE73',
      buttonLayers: null, buttonFill: null, buttonText: null, buttonShadow: null,
    },
  },
  emerald: {
    id: 'emerald', label: 'EMERALD', smooth: false, flatFaces: true, darkToo: false, shadow: 'pixel', hud: EMERALD_HUD,
    colors: {
      titleLayers: [['#293942', 1], ['#636373', 1], ['#D6D6CE', 1]], titleFill: '#FFFFFF', titleText: '#202020', titleShadow: '#D6D6CE',
      listLayers: [['#295273', 1], ['#396B8C', 1], ['#293942', 1], ['#636373', 1], ['#FFE78C', 2]], listFill: 'rgba(255,255,255,0.807)', rowSelected: '#FFFFFF',
      label: '#202020', labelShadow: '#D6D6CE', value: '#E03018', valueShadow: '#F8B8A0',
      tabSelectedFill: 'rgba(255,255,255,0.807)', tabIdleFill: '#FFE78C', onBackdrop: '#FFFFFF', onBackdropShadow: '#293942',
      muted: '#7B7B7B', mutedShadow: '#D6D6CE', divider: '#D6D6CE', frameDark: '#293942', frameLight: '#396B8C',
      buttonLayers: null, buttonFill: null, buttonText: null, buttonShadow: null,
    },
  },
};

const strongestHudHex = (hud) => {
  if (!hud) return null;
  const all = hud.layers.map((x) => x[0]).concat(hud.buttonLayers.map((x) => x[0])).concat([hud.fill, hud.buttonTop, hud.buttonLow]);
  let best = null, bestChroma = -1;
  for (const c of all) { const p = parseHex(c); const ch = Math.max(p.r, p.g, p.b) - Math.min(p.r, p.g, p.b); if (ch > bestChroma) { bestChroma = ch; best = c; } }
  return best;
};
const skinHue = (skin) => { const h = skin && skin.hud ? strongestHudHex(skin.hud) : null; return h ? hueOfHex(h) : null; };

/** hueOf(skin) as CompanionSkins.hueOf does: the whole skin's HUD's most chromatic colour (FireRed gold, Emerald gold). */
export const GAME_HUES = { firered: skinHue(GAME_SKINS.firered), emerald: skinHue(GAME_SKINS.emerald) };

/** The six main games (plus the other profiles this Web build reads) -> skin / game hue. */
export const GAME_LOOK_TABLE = {
  firered: { skinId: 'firered', paper: false, label: 'FireRed' },
  emerald: { skinId: 'emerald', paper: false, label: 'Emerald' },
  soulgold: { skinId: 'pixel', paper: false, label: 'SoulGold' },
  mercury: { skinId: 'pixel', paper: false, label: 'Mercury v1.33 zh-CN' },
  polishedcrystal: { skinId: 'pixel', paper: true, label: 'Polished Crystal' },
  wishes: { skinId: 'pixel', paper: false, label: 'Wishes of Tomorrow' },
  crystal: { skinId: 'pixel', paper: true, label: 'Crystal' },
  yellow: { skinId: 'pixel', paper: true, label: 'Yellow' },
  emerald_rogue: { skinId: 'pixel', paper: false, label: 'Emerald Rogue' },
  crystal_clear: { skinId: 'pixel', paper: true, label: 'Crystal Clear' },
  prism: { skinId: 'pixel', paper: true, label: 'Prism' },
  red: { skinId: 'pixel', paper: true, label: 'Red' },
  blue: { skinId: 'pixel', paper: true, label: 'Blue' },
};

/** The skin a game wears: { key, skinId, skin, gameHue, paper, label }. */
export function gameSkinFor(gameKey, platform) {
  const k = typeof gameKey === 'string' ? gameKey : (gameKey && gameKey.name) || '';
  const entry = GAME_LOOK_TABLE[k] || { skinId: 'pixel', paper: platform === 1 || platform === 2, label: k || 'PIXEL' };
  const skin = GAME_SKINS[entry.skinId] || GAME_SKINS.pixel;
  return { key: k || 'pixel', skinId: skin.id, skin, gameHue: skin.id === 'firered' || skin.id === 'emerald' ? GAME_HUES[skin.id] : null, paper: !!entry.paper && (platform === 1 || platform === 2 || k === 'polishedcrystal'), label: entry.label };
}

export function gameLookLabel(key) {
  return (GAME_LOOK_TABLE[key] && GAME_LOOK_TABLE[key].label) || key || 'PIXEL';
}

// ---------------------------------------------------------------------------
// computeLook: the one pure decision the page calls (dataset flags + CSS variables)

const PIXEL_LIGHT = { titleFill: '#FFFFFF', titleText: '#636363', titleShadow: '#D6D6CE', listFill: '#E0DFDF', rowSelected: '#FFFFFF', label: '#575656', tabSelected: '#FFFFFF', tabIdle: '#E0DFDF', frameDark: '#293131', frameLight: '#8C8CCE', divider: '#C6C5C5', muted: '#8C8C94', buttonFill: '#FFFFFF', buttonText: '#575656', onBackdrop: '#FFFFFF', accent: '#CB0707', hudFill: '#FFFFFF', hudAccent: '#CB0707' };
const PIXEL_DARK = { titleFill: '#262B34', titleText: '#E3E6EC', titleShadow: '#3F4652', listFill: '#1D2128', rowSelected: '#2E3A52', label: '#CDD1D9', tabSelected: '#262B34', tabIdle: '#1D2128', frameDark: '#050608', frameLight: '#6F6FB8', divider: '#3A4252', muted: '#8F95A3', buttonFill: '#1D2430', buttonText: '#E3E6EC', onBackdrop: '#FFFFFF', accent: '#FF6A5C', hudFill: '#262B34', hudAccent: '#FF6A5C' };

const MODERN_BASE = {
  light: { accent: '#3D6FE0', accentHi: '#6C93F2', accentLow: '#2B55B8', glowA: '#5585EE', glowB: '#FF9474', top: '#EAF0FF', low: '#DDE6FA', ink: '#1E2230', dim: '#57627A', card: '#FFFFFF', rim: '#FFFFFF' },
  dark: { accent: '#5B86F0', accentHi: '#7FA3F6', accentLow: '#3A5DB8', glowA: '#3556A8', glowB: '#8A4A3A', top: '#151B2B', low: '#0E1320', ink: '#E3E6EC', dim: '#9AA3B5', card: '#262B34', rim: '#B8C4DE' },
};

/**
 * Work out the whole look for the current state.
 *  view: 'modern' | 'retro'; scheme: 'light' | 'dark'
 *  themeId / themeBefore: the chosen theme (appTheme; ids 0-7 and unknown read as POKéDAISY)
 *  gameLook: 'game' (GAME COLORS) | 'theme' (MY THEME)
 *  inGame: true while a game runs; gameKey: the detected profile (firered, emerald, soulgold, mercury, polishedcrystal, wishes ...)
 *  platform: core platform code (0 GBA, 1 Game Boy, 2 reserved NDS); date: for the seasonal windows (default now)
 */
export function computeLook({ view = 'modern', scheme = 'light', themeId = DAISY_THEME_ID, themeBefore = DAISY_THEME_ID, gameLook = 'game', inGame = false, gameKey = '', platform = 0, date = null } = {}) {
  const v = view === 'retro' ? 'retro' : 'modern';
  const dark = scheme === 'dark';
  const chosenTheme = themeToWear(themeId, themeBefore, date);
  const gameInfo = gameSkinFor(gameKey, platform);
  const gameActive = !!inGame && gameLook !== 'theme';
  // GAME COLORS: the theme gives way to the default, the game's own hue (if its skin has one) colours the menus.
  const effectiveTheme = gameActive ? APP_THEMES[0] : chosenTheme;
  const hue = gameActive ? gameInfo.gameHue : effectiveTheme.hue;
  // a theme's SECOND COLOUR (accentHue: CHRISTMAS red bands, NAVIGATOR plum) drives the accents, the page stays the hue
  const accentHue = !gameActive && effectiveTheme.accentHue != null ? effectiveTheme.accentHue : hue;
  const paper = v === 'retro' && !dark && gameInfo.paper && gameActive;
  const skin = gameInfo.skin;
  const skinActive = v === 'retro' && gameActive && (dark ? skin.darkToo : true);

  // values (reds): the effective theme's own - in GAME COLORS the theme gives way to POKéDAISY (its red stays the
  // value colour, the blue accents take the game's hue, as the app's SkinColors.inTheme(hue, value) does).
  const value = dark ? effectiveTheme.valueNight : effectiveTheme.value, valueNight = effectiveTheme.valueNight;
  const skinColorsActive = skinActive && !!skin.colors;

  // page + blobs (entry backdrop / DaisyBackdrop / modern companion page)
  const useThemePage = !gameActive && !dark || (!gameActive && effectiveTheme.darkPage) || (effectiveTheme.darkPage && !gameActive);
  const page = useThemePage ? effectiveTheme.page : '#F7F6FB';
  const blobs = useThemePage ? effectiveTheme.blobs : APP_THEMES[0].blobs;

  // MODERN tokens (rehued when there is a hue)
  const mb = MODERN_BASE[dark ? 'dark' : 'light'];
  let m;
  if (hue == null) m = { ...mb };
  else if (gameActive) {
    m = {
      accent: rehue(mb.accent, accentHue), accentHi: rehue(mb.accentHi, accentHue), accentLow: rehue(mb.accentLow, accentHue),
      top: dark ? hslHex(hue, 0.26, 0.13) : hslHex(hue, 0.64, 0.955), low: dark ? hslHex(hue, 0.28, 0.09) : hslHex(hue, 0.58, 0.92),
      glowA: dark ? hslHex(hue, 0.45, 0.34) : hslHex(hue, 0.74, 0.66), glowB: dark ? hslHex((hue + 26) % 360, 0.5, 0.36) : hslHex((hue + 28) % 360, 0.84, 0.68),
      ink: mb.ink, dim: mb.dim, card: mb.card, rim: mb.rim,
    };
  } else {
    m = {
      accent: rehue(mb.accent, accentHue), accentHi: rehue(mb.accentHi, accentHue), accentLow: rehue(mb.accentLow, accentHue),
      top: dark ? rehue(mb.top, hue, 1, 0) : hslHex(hue, 0.62, 0.955), low: dark ? rehue(mb.low, hue, 1, 0) : hslHex(hue, 0.56, 0.92),
      glowA: effectiveTheme.blobs[0] || rehue(mb.glowA, hue), glowB: effectiveTheme.blobs[1] || rehue(mb.glowB, hue),
      ink: effectiveTheme.text || mb.ink, dim: mb.dim, card: mb.card, rim: mb.rim,
    };
  }

  // RETRO skin tokens
  let sk;
  if (paper) {
    sk = { titleFill: '#FFFFFF', titleText: '#111111', titleShadow: '#D6D6CE', listFill: '#F7F7EE', rowSelected: '#FFFFFF', label: '#111111', tabSelected: '#FFFFFF', tabIdle: '#F1F1E6', frameDark: '#111111', frameLight: '#B8B8B8', divider: '#D6D6CE', muted: '#555555', buttonFill: '#FFFFFF', buttonText: '#111111', onBackdrop: '#111111', accent: '#111111', hudFill: '#FFFFFF', hudAccent: '#111111' };
  } else if (skinColorsActive) {
    const c = skin.colors;
    sk = {
      titleFill: c.titleFill, titleText: c.titleText, titleShadow: c.titleShadow, listFill: c.listFill, rowSelected: c.rowSelected,
      label: c.label, tabSelected: c.tabSelectedFill, tabIdle: c.tabIdleFill, frameDark: c.frameDark, frameLight: c.frameLight, divider: c.divider,
      muted: c.muted, buttonFill: c.buttonFill || c.titleFill, buttonText: c.buttonText || c.titleText, onBackdrop: c.onBackdrop,
      accent: c.value, hudFill: skin.hud ? skin.hud.fill : c.titleFill, hudAccent: skin.hud ? skin.hud.accent : c.value,
    };
  } else {
    const base = dark ? PIXEL_DARK : PIXEL_LIGHT;
    const th = !gameActive && effectiveTheme.hue != null ? effectiveTheme.hue : null;
    // MY THEME in RETRO: the windows' greys take a wash of the theme's hue (the app's themed(hue, wash)); whites stay white.
    const tint = (hex) => {
      if (th == null) return hex;
      const c = parseHex(hex); const [, s, l] = rgbToHsl(c.r, c.g, c.b);
      if (l > 0.97) return hex;
      if (s < 0.16) { const [r, g, b] = hslToRgb(th, 0.30, l); return rgba(r, g, b, c.a); }
      return rehue(hex, th);
    };
    sk = { ...base, titleFill: tint(base.titleFill), listFill: tint(base.listFill), rowSelected: tint(base.rowSelected), tabIdle: tint(base.tabIdle), tabSelected: tint(base.tabSelected), frameLight: tint(base.frameLight), frameDark: tint(base.frameDark), buttonFill: tint(base.buttonFill), hudFill: tint(base.hudFill), accent: value, hudAccent: value, titleText: effectiveTheme.text && !dark ? effectiveTheme.text : base.titleText, label: base.label, buttonText: base.buttonText, value: dark ? valueNight : value };
  }
  // skin's own value colour in GAME COLORS (light; in dark FIRERED/EMERALD give way to the app's dark tokens, night value)
  const skinValue = dark ? valueNight : (paper ? '#111111' : skinColorsActive ? skin.colors.value : value);

  const vars = {
    // theme / game identity
    '--theme-value': effectiveTheme.value, '--theme-value-night': effectiveTheme.valueNight, '--theme-page': effectiveTheme.page,
    '--theme-blob-1': effectiveTheme.blobs[0] || '#FFD2CC', '--theme-blob-2': effectiveTheme.blobs[1] || '#FFF0B0', '--theme-blob-3': effectiveTheme.blobs[2] || '#D6E2FF',
    '--theme-game-wash': effectiveTheme.gameWash || '', '--theme-hue': hue == null ? '' : String(hue), '--theme-accent-hue': accentHue == null ? '' : String(accentHue),
    '--game-hue': gameInfo.gameHue == null ? '' : String(gameInfo.gameHue),
    // the POKéDAISY tokens every sheet / entry / companion reads
    '--pd-red': value, '--pd-red-night': valueNight, '--pd-page': page,
    '--pd-blob-1': blobs[0] || '#FFD2CC', '--pd-blob-2': blobs[1] || '#FFF0B0', '--pd-blob-3': blobs[2] || '#D6E2FF',
    // MODERN page / accents (CSS uses these on the page, the entry backdrop and the companion shell)
    '--view-accent': m.accent, '--view-accent-hi': m.accentHi, '--view-accent-low': m.accentLow,
    '--view-page-top': m.top, '--view-page-low': m.low, '--view-glow-a': m.glowA, '--view-glow-b': m.glowB,
    '--view-ink': m.ink, '--view-ink-dim': m.dim, '--view-card': m.card, '--view-rim': m.rim,
    // RETRO skin tokens
    '--skin-title-fill': sk.titleFill, '--skin-title-text': sk.titleText, '--skin-title-shadow': sk.titleShadow, '--skin-list-fill': sk.listFill,
    '--skin-row-selected': sk.rowSelected, '--skin-label': sk.label, '--skin-value': skinValue, '--skin-tab-selected': sk.tabSelected, '--skin-tab-idle': sk.tabIdle,
    '--skin-frame-dark': sk.frameDark, '--skin-frame-light': sk.frameLight, '--skin-divider': sk.divider, '--skin-muted': sk.muted,
    '--skin-button-fill': sk.buttonFill, '--skin-button-text': sk.buttonText, '--skin-on-backdrop': sk.onBackdrop,
    '--skin-accent': skinValue, '--skin-hud-fill': sk.hudFill, '--skin-hud-accent': sk.hudAccent,
  };

  // RETRO keeps its own view tokens (app-tokens.css body[data-view="retro"]): only MODERN is rehued here.
  if (v === 'retro') {
    for (const k of ['--view-accent', '--view-accent-hi', '--view-accent-low', '--view-page-top', '--view-page-low', '--view-glow-a', '--view-glow-b', '--view-ink', '--view-ink-dim', '--view-card', '--view-rim']) delete vars[k];
  }
  return {
    view: v, scheme: dark ? 'dark' : 'light', inGame: !!inGame, gameActive, gameKey: gameInfo.key,
    skinId: gameActive ? skin.id : 'pixel', skinLabel: gameActive ? skin.label : 'PIXEL', skinActive,
    gameHue: gameInfo.gameHue, activeHue: hue, paper, paperRetro: paper,
    theme: effectiveTheme, chosenTheme, themeId: effectiveTheme.id, themeOverridden: gameActive,
    gameLook, value, valueNight, accent: m.accent, pageTop: m.top, pageLow: m.low, page, blobs,
    skinValue, vars,
  };
}

/** How the page writes a look onto <body> (dataset flags + the CSS variables above). */
export function lookDataset(look) {
  return {
    view: look.view, scheme: look.scheme, inGame: look.inGame ? '1' : '0', gameKey: look.gameActive ? look.gameKey : '',
    skin: look.skinActive || look.paper ? look.skinId : (look.inGame && look.gameActive ? look.skinId : 'pixel'),
    gameLookMode: look.gameActive ? 'game' : 'theme', appTheme: String(look.theme.id), themeHue: look.activeHue == null ? 'none' : String(look.activeHue),
    paper: look.paper ? '1' : '0', rainbow: look.theme.rainbow ? '1' : '0',
  };
}

/** Apply look.vars (and only those) to a CSSStyleDeclaration: values left empty fall back to the stylesheet. */
export function applyLookVars(style, vars, previousKeys) {
  if (!style || !vars) return [];
  for (const k of (previousKeys || [])) { if (!(k in vars)) style.removeProperty(k); }
  for (const [k, v] of Object.entries(vars)) {
    if (v === '' || v == null) style.removeProperty(k);
    else style.setProperty(k, String(v));
  }
  return Object.keys(vars);
}
