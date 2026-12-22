// What a selected ROM is, for the check shown before/while it boots.
export const GAME_NAMES = {
  emerald: 'Pokémon Emerald',
  firered: 'Pokémon FireRed',
  wishes: 'Wishes of Tomorrow',
  mercury: 'Mercury',
  teamrocket: 'Team Rocket Edition',
  polishedcrystal: 'Polished Crystal',
  crystal: 'Pokémon Crystal',
  soulgold: 'Pokémon SoulGold',
  unbound: 'Pokémon Unbound',
  journey: 'Pokémon Journey',
  rougerogue: 'Pokémon RougeRogue',
  quetzal: 'Pokémon Quetzal',
  voltopia: '宝可梦 伏特乐园 (Voltopia)',
};

const GBA_CODES = new Set(['BPRE', 'BPGE', 'BPEE', 'AXVE', 'AXPE', 'BPRJ', 'BPES', 'BPED', 'BPEF', 'BPEI', 'BPEJ', 'BPEE01']);

// Known, but with companion gaps the app also has. Emerald is the full one.
const PARTIAL = {
  firered: '图鉴数据、盒子和 FLY 还没有映射。',
  wishes: '攻略部分只到 HERE。',
  mercury: '自订地图名称与图鉴表还没有映射。',
  teamrocket: 'companion 数据还没有完整验证。',
  polishedcrystal: '图鉴细节（种族值/进化）、GUIDE、盒子和训练家卡还没有读。',
  crystal: '图鉴细节、GUIDE、盒子和训练家卡还没有读。',
};

function headerCode(bytes) {
  try { return String.fromCharCode(...bytes.slice(0xac, 0xb0)); } catch (e) { return ''; }
}

/**
 * detected: profileForRom(bytes). profiles: the PROFILES keys of companion.js.
 * Returns { game, platform, status, note, code }.
 */
export function checkRom(bytes, detected, profiles) {
  const profile = detected && detected.name;
  const known = profile && !detected.guessed
    && (profiles[profile] || profile === 'polishedcrystal' || profile === 'crystal');
  const supported = known && (profile === 'emerald' || profile === 'voltopia' || profile === 'wishes' || profile === 'soulgold' || profile === 'mercury' || profile === 'unbound' || profile === 'journey' || profile === 'rougerogue' || profile === 'quetzal' || (profile === 'polishedcrystal' && detected.chinese));
  const platform = detected && detected.gameboy ? 'GB / GBC'
    : (profile === 'polishedcrystal' || profile === 'crystal') ? 'GB / GBC'
    : (bytes && bytes.length <= 0x800000 && !headerCode(bytes).match(/^[A-Z]{4}$/)) ? 'GB / GBC'
    : 'GBA';
  const game = (detected && detected.chinese && profile === 'polishedcrystal')
    ? '抛光水晶 (Polished Crystal)'
    : (GAME_NAMES[profile] || (detected && detected.by) || '未知游戏');
  const code = headerCode(bytes || []);
  if (supported) {
    return { game, platform, status: 'supported', note: '', code, profile };
  }
  if (known) {
    return { game, platform, status: 'partial', note: PARTIAL[profile] || '', code, profile };
  }
  if (detected && detected.by === 'game boy title') {
    return { game: GAME_NAMES[profile] || ('Game Boy 游戏 (' + (detected.note || '') + ')'),
      platform: 'GB / GBC', status: 'partial',
      note: '能玩，但 companion 还没有这个游戏的地址表。', code, profile };
  }
  if (profile || GBA_CODES.has(code)) {
    return { game: GAME_NAMES[profile] || ('GBA 游戏 (' + code + ')'), platform: 'GBA',
      status: 'partial', note: '能玩；companion 的数据可能不完整。', code, profile };
  }
  return { game: '未识别', platform: '?', status: 'unsupported',
    note: '没有识别到支持的游戏；仍然可以当普通模拟器玩。', code, profile };
}
