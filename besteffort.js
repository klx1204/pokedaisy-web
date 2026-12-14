// BEST EFFORT for the web page: the app's own idea (shared/.../BestEffort.kt + RomNames.kt),
// cut down to the profiles this page can read.
//
// A ROM the page doesn't know is read through every profile its base game has here (the header's
// game code: BPE, BPR, BPG, AXV, AXP) and the ones that make sense are kept:
// - a strict party read at the profile's own gPlayerParty / count (no EWRAM scan): 1 to 6
//   records that decode with a plausible species, level and HP;
// - its names in the ROM: one pass over the ROM looks for every candidate's species and map
//   names, as whole game strings (word before, 0xFF after, spaces and punctuation folded away),
//   so a rebuild whose tables moved still holds and another hack sharing the engine's RAM doesn't.
// SURE = a party reads and the names hold, for one game only; anything else is the player's pick,
// kept per ROM (`pd-best-<crc>` in localStorage, read by profileForRom).

/** The profiles the page can try, by the header game code's first letters. */
export const BEST_EFFORT = [
  { profile: 'emerald', title: 'Pokémon Emerald', families: ['BPE', 'AXV', 'AXP'], species: 'emerald', maps: 'emerald' },
  { profile: 'wishes', title: 'Pokémon Wishes of Tomorrow', families: ['BPE'], species: 'wishes', maps: 'wishes' },
  { profile: 'soulgold', title: 'Pokémon SoulGold', families: ['BPE'], species: 'soulgold', maps: 'soulgold' },
  { profile: 'emerald_rogue', title: 'Emerald Rogue', families: ['BPE'], species: 'rogue', maps: 'rogue' },
  { profile: 'teamrocket', title: 'Team Rocket Edition 2026', families: ['BPE'], species: 'teamrocket', maps: 'teamrocket' },
  { profile: 'firered', title: 'Pokémon FireRed', families: ['BPR', 'BPG'], species: 'emerald', maps: 'firered', mapFromRom: true },
  { profile: 'mercury', title: 'Mercury', families: ['BPR'], species: 'wishes', maps: 'firered', mapFromRom: true },
];

/** A ROM's header game code (0xAC..0xAF), e.g. BPEE. */
export function gameCodeOf(bytes) {
  if (!bytes || bytes.length < 0xb0) return '';
  return String.fromCharCode(bytes[0xac], bytes[0xad], bytes[0xae], bytes[0xaf]);
}

export function candidatesFor(code) {
  if (!code) return [];
  return BEST_EFFORT.filter(c => c.families.some(f => code.startsWith(f)));
}

// ---------------------------------------------------------------------------
// Gen 3 text, folded for the scan (RomNames.key / norm): letters case-blind, é/♀/♂ folded,
// spaces and . - ' skipped (they're not part of a name's key), 0xFF kept as the terminator.
const FOLD = new Int16Array(256).fill(-2);   // -2: a character that isn't a letter (breaks a word)
for (let i = 0; i < 26; i++) { FOLD[0xbb + i] = 97 + i; FOLD[0xd5 + i] = 97 + i; }
for (let i = 0; i < 10; i++) FOLD[0xa1 + i] = 48 + i;
FOLD[0x1b] = 101;   // é
FOLD[0x06] = 101;
FOLD[0xb6] = 102;   // ♀
FOLD[0xb5] = 109;   // ♂
FOLD[0x00] = -1;    // a space (and a struct's padding): a gap, not a letter
FOLD[0xae] = -1;    // -
FOLD[0xad] = -1;    // .
FOLD[0xb4] = -1;    // '
FOLD[0xff] = 0xff;

const isWord = v => (v >= 48 && v <= 57) || (v >= 97 && v <= 122);

/** [name] as the scan compares it, or null when it can't be (no letters, or a character the game's
 *  own byte set doesn't have). */
export function nameKey(name) {
  if (typeof name !== 'string') return null;
  let s = '';
  for (const ch of name) {
    if (ch === ' ' || ch === '-' || ch === '.' || ch === '\'' || ch === '’' || ch === '　') continue;
    if (ch === 'é' || ch === 'É') s += 'e';
    else if (ch === '♀') s += 'f';
    else if (ch === '♂') s += 'm';
    else if (ch >= 'A' && ch <= 'Z') s += ch.toLowerCase();
    else if (ch >= 'a' && ch <= 'z') s += ch;
    else if (ch >= '0' && ch <= '9') s += ch;
    else return null;
  }
  return s.length >= 3 ? s : null;
}

/**
 * Every one of [keys] the ROM holds as a game string, in one pass: [keys] are [nameKey]ed names.
 * Reads 1 MB chunks (with enough after each for a name that starts near its end); a word may not
 * start right after a letter, and its last character is followed by 0xFF.
 */
export function scanNames(bytes, keys) {
  const pats = [...new Set(keys)].filter(k => k.length >= 3);
  if (!pats.length) return new Set();
  const heads = new Map();   // 24-bit head -> names
  for (const k of pats) {
    const h = (k.charCodeAt(0) << 16) | (k.charCodeAt(1) << 8) | k.charCodeAt(2);
    const list = heads.get(h);
    if (list) list.push(k); else heads.set(h, [k]);
  }
  const maxLen = pats.reduce((m, k) => (k.length > m ? k.length : m), 3);
  const found = new Set();
  const CH = 1 << 20;
  let prev = -2;
  for (let base = 0; base < bytes.length; base += CH) {
    const len = Math.min(CH, bytes.length - base);
    const tail = Math.min(4 * maxLen + 8, bytes.length - base - len);
    const end = len + tail;
    const f = new Int16Array(end);
    const gap = new Uint8Array(end);
    let n = 0, skipped = false, starts = 0;
    for (let j = 0; j < end; j++) {
      const v = FOLD[bytes[base + j]];
      if (v === -1) { skipped = true; continue; }
      f[n] = v;
      if (skipped) gap[n] = 1;
      skipped = false;
      n++;
      if (j === len - 1) starts = n;
    }
    for (let i = 0; i < starts; i++) {
      const before = i === 0 ? prev : f[i - 1];
      if ((!gap[i] && isWord(before)) || i + 3 > n) continue;
      const list = heads.get((f[i] << 16) | (f[i + 1] << 8) | f[i + 2]);
      if (!list) continue;
      for (const k of list) {
        const e = i + k.length;
        if (e >= n || f[e] !== 0xff) continue;
        let ok = true;
        for (let x = 3; x < k.length; x++) if (f[i + x] !== k.charCodeAt(x)) { ok = false; break; }
        if (ok) found.add(k);
      }
    }
    if (starts > 0) prev = f[starts - 1];
  }
  return found;
}

function namesOf(table) {
  const out = new Set();
  for (const v of Object.values(table || {})) {
    const k = nameKey(typeof v === 'string' ? v : (v && v.name));
    if (k) out.add(k);
  }
  return out;
}

const share = (set, found) => (set.size ? [...set].filter(k => found.has(k)).length / set.size : 0);

/**
 * [namesFor] answers {species, maps} JSONs for a profile (the page's data tables); [partyFor]
 * answers the strict party read at a profile's addresses (null when nothing reads there).
 * Returns the ranked fits; [sure] is the one game to use without asking, when there is one.
 */
export function evaluateBestEffort({ romBytes, code, namesFor, partyFor, scan }) {
  const list = candidatesFor(code);
  if (!list.length) return { fits: [], sure: null, sawParty: false, scan: null };
  let keys, found, romSpecies, romMaps;
  if (scan && scan.code === code) {
    ({ keys, found, romSpecies, romMaps } = scan);
  } else {
    keys = new Map();
    const all = new Set();
    for (const c of list) {
      const names = namesFor(c.profile) || {};
      const species = namesOf(names.species), maps = namesOf(names.maps);
      keys.set(c.profile, { species, maps });
      for (const k of species) all.add(k);
      if (!c.mapFromRom) for (const k of maps) all.add(k);
    }
    found = scanNames(romBytes, all);
    // The ROM's own names per table: every candidate's keys that hold.
    romSpecies = new Set();
    romMaps = new Set();
    for (const k of keys.values()) {
      for (const x of k.species) if (found.has(x)) romSpecies.add(x);
      for (const x of k.maps) if (found.has(x)) romMaps.add(x);
    }
  }
  const fits = list.map(c => {
    const k = keys.get(c.profile);
    const party = partyFor(c.profile) || null;
    const ownSpecies = share(k.species, found);
    const ownMaps = c.mapFromRom ? 1 : share(k.maps, found);
    const coverSpecies = romSpecies.size >= 10 ? [...k.species].filter(x => romSpecies.has(x)).length / romSpecies.size : null;
    const coverMaps = c.mapFromRom || romMaps.size < 10 ? null
      : [...k.maps].filter(x => romMaps.has(x)).length / romMaps.size;
    // The species' names carry the check; map names are kept for the ranking (a name table's
    // strings appear whole in dialogue for only some of a game's own maps, so a share alone can't
    // gate - the app gates on a located table instead).
    const namesHold = ownSpecies >= 0.7 && (coverSpecies == null || coverSpecies >= 0.7);
    return { profile: c.profile, title: c.title, speciesCover: ownSpecies, mapCover: c.mapFromRom ? 1 : ownMaps,
      coverSpecies, coverMaps, party, partyCount: party ? party.length : 0, namesHold,
      // LIKELY needs a party that really reads: names alone can't tell a hack on the engine's RAM
      // from the engine's own game (Unbound's species names are FireRed's too).
      likely: namesHold && !!party };
  });
  fits.sort((a, b) => (Number(b.namesHold) - Number(a.namesHold)) || (b.partyCount - a.partyCount) ||
    (b.speciesCover - a.speciesCover) || (b.mapCover - a.mapCover));
  const sures = fits.filter(f => f.partyCount >= 1 && f.namesHold);
  let sure = null;
  if (sures.length === 1) sure = sures[0];
  else if (sures.length > 1) {
    const score = f => f.speciesCover + f.mapCover;
    if (score(sures[0]) - score(sures[1]) >= 0.15) sure = sures[0];
  }
  return { fits, sure, sawParty: fits.some(f => f.partyCount >= 1), scan: { code, keys, found, romSpecies, romMaps } };
}
