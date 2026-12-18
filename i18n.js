// The app's own words in Chinese and English. Game data (species, moves, items,
// map sections) stays in the game's language; types, natures and statuses are
// the app's words and are translated here too.
const STORE_KEY = 'pd-language';
let current = (() => { try { return localStorage.getItem(STORE_KEY) === 'en' ? 'en' : 'zh'; } catch (e) { return 'zh'; } })();

const EN = {
  // chrome
  '伴侣': 'Companion', '收起': 'Hide', '版本：': 'Version: ', '更新/清缓存': 'Update / clear cache',
  '声音：': 'Sound: ', '帧：': 'FPS: ', '速度：': 'Speed: ', '画面：': 'Aspect: ',
  '原始': 'Original', '拉伸填满': 'Stretch', '扩展': 'Expand', '窗口太窄': 'window too narrow',
  '按键：': 'Keys: ', '空格：快速前进（按住）': 'Space: fast-forward (hold)',
  '触屏手柄：': 'Touch pad: ', '开': 'on', '关': 'off', '自动': 'auto',
  '菜单': 'Menu', '快进': 'Fast-forward', '未启动': 'not started', '次回调 · 队列 ': ' callbacks · queued ',
  '按键 0x': 'keys 0x', '就绪，选 ROM': 'Ready. Pick a ROM', '加载中…': 'Loading...',
  '点一下画面开启声音': 'Click the picture to enable sound',
  '选 ROM（.gba / .gbc）和存档（.sav / .srm，可选）。全部在本机读，不上传。': 'Pick a ROM (.gba / .gbc) and a save (.sav / .srm, optional). Everything is read on this device; nothing is uploaded.',
  '先选存档再选 ROM，或者玩着换存档也行。': 'Pick the save first, then the ROM, or swap the save while playing.',
  '加载失败（这个 wasm 不认识这个 ROM，或者文件读不出来）': 'Could not load (this wasm does not know this ROM, or the file cannot be read)',
  '启动失败：': 'Start failed: ',
  '这个 ROM 不在 EXPAND 的地址表里（重编译的改版要单独映射）；拉伸仍然可用。': 'This ROM is not in EXPAND’s address table (a recompiled hack needs its own mapping); Stretch still works.',
  '图鉴（已见）': 'Dex (seen)', '（按游戏代码猜的）': ' (guessed from the game code)',
  '哪个游戏？': 'Which game is this?', '都不是 / 请求支持': 'None of these / Ask for support', '改': 'change',
  '任务': 'Missions', '没有已开始的任务': 'No missions started', '（没有任务表）': '(no mission table)',
  '皮肤': 'Skins', '控制器皮肤': 'Controller skin', '导入 .deltaskin': 'Import a .deltaskin',
  '主题': 'Theme', '深色': 'Dark', '浅色': 'Light', '字体': 'Font', '等宽': 'Monospace', '像素': 'Pixel', '系统': 'System',
  '字号': 'Text size', '小': 'Small', '标准': 'Normal', '大': 'Large', '滤镜': 'Filter', '无': 'None', '扫描线': 'Scanlines',
  'GBA 颜色': 'GBA colors', '平滑': 'Smoothing', '像素化': 'Pixelated', '画框': 'Frame',
  '未开始': 'not started', '进行中': 'in progress', '可领奖': 'reward ready', '已完成': 'done',
  // companion headings and rows
  '队伍': 'Party', '金钱': 'Money', '地图': 'Map', '背包': 'Bag', '技能': 'Moves', '战斗': 'Battle',
  '· 地图': '· Map', '· 球': '· Balls', '· 扩展': '· Expand', '抓 /': 'caught /',
  '飞翔': 'Fly', '等级': 'Lv', '· 编号': '· ID', '名字': 'Name', '数量': 'Qty',
  '（已见）': '(seen)', '（没读到图鉴）': '(no dex read)',
  '按键：方向键 / X=A / Z=B / Enter=START / Shift=SELECT / A=L / S=R': 'Keys: arrows / X=A / Z=B / Enter=START / Shift=SELECT / A=L / S=R',
  '建议': 'Suggestions', '训练家战': 'Trainer battle', '战斗中': 'In battle',
  '对手': 'Foe', '我方': 'You', '状态 ': 'Status ', '性格': 'Nature', '特性': 'Ability',
  '个体': 'IVs', '努力': 'EVs', '能力': 'Stats', '携带物': 'Held item', '亲密度': 'Friendship',
  '第一特性': 'Ability 1', '第二特性': 'Ability 2', '编号': 'ID', '游戏时间': 'Play time',
  '徽章': 'Badges', '游戏': 'Game', '已见': 'Seen', '已抓': 'Caught', '抓 /': 'caught / ',
  '见': 'seen', '无': 'none', '（空）': '(empty)', '（没有技能）': '(no moves)',
  '（没有读到队伍）': '(no party read)', '（没读到图鉴）': '(no dex read)',
  '使用': 'Use', '排序：': 'Sort: ', '★ 收藏': '★ Favorites',
  '给予': 'Give', '拿取': 'Take', '取消': 'Cancel', '换下': 'swapped out',
  '使用了': 'Used it', '交给了它': 'It is holding it now', '拿走了': 'Took',
  '袋子里没有': 'None in the bag', '现在不能用（菜单或战斗中）': 'Not now (a menu or battle is open)',
  '没有效果': 'It would have no effect', '袋子满了': 'The bag is full', '它还拿着邮件': 'It is holding Mail',
  '已经拿着它': 'It already holds it', '蛋不能使用': 'An Egg cannot use it', '队伍变了': 'The party changed',
  '游戏拒绝了': 'The game refused', '点一下看提示': 'tap for a hint', '本区域': 'this area',
  '道具与人物': 'Items and people', '待办': 'To do', '没有下一个头目': 'No next boss', '队伍里没有能进化的': 'None in the party can evolve',
  'HERE': 'HERE', 'NEXT BOSS': 'NEXT BOSS', 'EVOLUTIONS': 'EVOLUTIONS', 'TIPS': 'TIPS', 'WHERE IS': 'WHERE IS', 'STUCK?': 'STUCK?',
  '道具': 'Item', '隐藏道具': 'Hidden item', '礼物': 'Gift', '重要物品': 'Key item', '赠送宝可梦': 'Gift Pokémon', '蛋': 'Egg', '交换': 'Trade',
  '此处': 'Here', '全部类型': 'All types', '不排序': 'Sort by', '队伍+PC': 'Party + PC',
  '地区图鉴': 'Regional dex', '全国图鉴': 'National dex', '种': 'species', '已存入电脑': 'Stored in the PC', '已取到队伍': 'Withdrawn to the party',
  '取出': 'Withdraw', '存入电脑': 'Store in PC', '这是最后一只可以战斗的': 'That is the last Pokémon that can fight',
  '盒子满了': 'The box is full', '队伍满了（先用交换）': 'The party is full (swap instead)',
  '队伍或盒子变了': 'The party or the box changed', 'TM 技能': 'TM move', '可以学': 'can learn', '已学会': 'knows it', '不能学': 'cannot learn',
  '★ 闪光': '★ Shiny', '蛋': 'Egg', '病毒': 'Pokérus', '变化': 'Status',
  '换 ': 'Switch ', '逃跑': 'Run',
  '即时存档': 'States', '存档': 'Save', '读档': 'Load', '倒带': 'Rewind',
  '攻略': 'Guide', '下一个头目': 'Next boss', '进化': 'Evolutions', '此处': 'Here',
  '分布': 'Locations', '升级技能': 'Level-up moves', '这里没有野生宝可梦': 'No wild Pokémon here.',
  '训练家卡': 'Trainer card', '电脑盒子': 'PC boxes', '图鉴': 'Dex',
  '（没有 FLY 表）': '(no FLY table)', '这里不能起飞（室内，或现在不能飞）': 'Cannot take off here (indoors, or not now).',
  '队伍里没有会飞的宝可梦': 'No Pokémon in the party can fly.', '还没有去过能飞的城市': 'No visited town can be flown to yet.',
  '这个改版的种族值表还没定位': 'This hack’s base stats are not located yet.',
  'GB 的种族值表网页版还没读（队伍与战斗里的数值不受影响）': 'GB base stats are not read by the web version yet (party and battle values are unaffected).',
  '用驱虫喷雾': 'Use Repel', '背包里没有驱虫喷雾': 'No Repel in the bag.', '驱虫喷雾还剩 ': 'Repel steps left: ',
  ' 步': ' steps', '不能现在用：': 'Cannot use now: ', '用了 ': 'Used ',
  '还没有存档': 'No save state yet.', '存档中…': 'Saving...', '读档中…': 'Loading...',
  '存档失败': 'Save failed.', '读档失败': 'Load failed.', '已读档': 'Loaded.',
  '已存档（': 'Saved (', '这个 wasm 还没有存档接口': 'This wasm has no state-save API.',
  '这个 wasm 还没有读档接口': 'This wasm has no state-load API.',
  '绿宝石': 'Emerald', '火红': 'FireRed', '水晶': 'Crystal', '抛光水晶': 'Polished Crystal',
  '明日之愿': 'Wishes of Tomorrow', '水银': 'Mercury', '火箭队': 'Team Rocket', '未识别': 'Unknown',
  // types
  '一般': 'Normal', '格斗': 'Fighting', '飞行': 'Flying', '毒': 'Poison', '地面': 'Ground',
  '岩石': 'Rock', '虫': 'Bug', '幽灵': 'Ghost', '钢': 'Steel', '火': 'Fire', '水': 'Water',
  '草': 'Grass', '电': 'Electric', '超能力': 'Psychic', '冰': 'Ice', '龙': 'Dragon',
  '恶': 'Dark', '妖精': 'Fairy',
  // statuses
  '睡眠': 'Sleep', '中毒': 'Poison', '剧毒': 'Badly poisoned', '灼伤': 'Burn', '冰冻': 'Freeze', '麻痹': 'Paralysis',
  // stats
  '攻击': 'Attack', '防御': 'Defense', '特攻': 'Sp. Atk', '特防': 'Sp. Def', '速度': 'Speed',
  // natures
  '勤奋': 'Hardy', '怕寂寞': 'Lonely', '勇敢': 'Brave', '固执': 'Adamant', '顽皮': 'Naughty',
  '大胆': 'Bold', '坦率': 'Docile', '悠闲': 'Relaxed', '淘气': 'Impish', '乐天': 'Lax',
  '胆小': 'Timid', '急躁': 'Hasty', '认真': 'Serious', '爽朗': 'Jolly', '天真': 'Naive',
  '内敛': 'Modest', '慢吞吞': 'Mild', '冷静': 'Quiet', '害羞': 'Bashful', '马虎': 'Rash',
  '沉着': 'Calm', '温和': 'Gentle', '温顺': 'Sassy', '慎重': 'Careful', '浮躁': 'Quirky',
  // kinds
  '草地': 'Grass', '水面': 'Water', '碎岩': 'Rock Smash', '钓鱼': 'Fishing',
  // save library (M1)
  '存档库': 'Save library', '当前存档': 'Current save', '导入存档': 'Import save',
  '下载 .sav': 'Download .sav', '下载 .srm': 'Download .srm', '备份': 'Backups',
  '恢复': 'Restore', '删除': 'Delete', '没有存档': 'No save', '导入成功': 'Imported.',
  '导入': 'Import', '手动': 'manual',
  '恢复成功': 'Restored.', '删除成功': 'Deleted.', '导入失败': 'Import failed.',
  '备份份数': 'Backups kept', '自动备份': 'Auto backup', '继续上次': 'Continue last',
  // settings (M1)
  '设置': 'Settings', '球': 'balls', '语言': 'Language', '中文': 'Chinese', 'English': 'English',
  '点击换人': 'tap to switch', '换': 'Switch', '不能换上这只': 'Cannot switch to this one',
  '对手队伍': 'Foe team', '点击查看': 'tap for details', '场上': 'out', '下一个': 'next', '已倒': 'fainted',
  '技能（对你）': 'Moves (against you)',
  '它已经在场上': 'It is already out', '换人中…': 'Switching...', '没有打开队伍菜单': 'The party menu did not open',
  '没有移到这只': 'The cursor did not reach it', '换人完成': 'Switch done', '换人失败': 'Switch failed',
  '这个游戏还没有换人映射': 'This game has no switch mapping yet',
  '首页': 'Home', '更多': 'More', '快捷键': 'Shortcuts',
  '界面': 'Interface', '操作': 'Controls',
  '画面': 'Aspect', '触屏手柄': 'Touch pad', '全局': 'Global', '当前游戏': 'This game',
  '应用': 'Apply', '关闭': 'Close', '每游戏设置': 'Per-game settings',
  '显示': 'Display', '控制器皮肤文件': 'Controller skin file', '选择文件': 'Choose file', '确定': 'OK', '选项': 'Options',
  // Step 4: VIEW / THEME / GAME COLORS
  '深色模式': 'Dark mode', '视图': 'View', '游戏内外观': 'In-game look', '游戏色彩': 'Game colors', '跟随主题': 'My theme',
  '快捷菜单': 'Quick menu', '驱虫喷雾': 'Repel', '场地 HUD': 'Field HUD', '状态栏': 'Status bar',
  '设置会保存到本机。': 'Settings are saved on this device.',
  // Step 2: the entry screen and the save library
  '选好 ROM 和存档，马上在浏览器里开始。GB、GBA 和 GBC 都在本机运行，不上传。': 'Pick a ROM and a save to start right in your browser. GB, GBA and GBC run on this device; nothing is uploaded.',
  '本机运行': 'On-device', '离线可玩': 'Works offline', '自动备份存档': 'Auto save backups',
  '游戏 ROM': 'Game ROM', '把 ROM 拖到这里，或者点击选择文件': 'Drop a ROM here, or choose a file',
  '选择 ROM 文件': 'Choose ROM file', '更换 ROM 文件': 'Change ROM file',
  '存档（可选）': 'Save (optional)', '先选存档再选 ROM，或者玩着换存档也行': 'Pick a save before the ROM, or swap it while playing',
  '选择存档文件': 'Choose save file', '更换存档文件': 'Change save file',
  '全部在本机读，不上传 · 只支持 GB / GBA / GBC · NDS / 3DS 内核仅预留': 'Everything is read on this device, nothing uploaded · GB / GBA / GBC only · NDS / 3DS cores reserved',
  '当前游戏存档': 'Current game save', '导出 .sav': 'Export .sav', '导出 .srm': 'Export .srm',
  '导入存档文件': 'Import save file', '还没有存档备份': 'No save backups yet',
  '选择 ROM 并开始游戏后，存档会自动备份到这里。': 'Once you pick a ROM and start playing, saves are backed up here automatically.',
  '已选择': 'Selected', '当前': 'Current', '载入': 'Load', '导出': 'Export', '导出存档': 'Export save',
  '标准电池存档': 'Standard battery save', 'mGBA 等模拟器的存档格式': 'Save format for mGBA and similar emulators',
  '已开始下载': 'Download started', '正在载入存档…': 'Loading save...',
  '已选择存档，选择 ROM 后载入': 'Save selected. Pick a ROM to load it.',
  '删除存档': 'Delete save', '删除后无法恢复。要删除这个备份吗？': 'This cannot be undone. Delete this backup?',
  '已删除存档备份': 'Save backup deleted', '请选择 .sav / .srm 存档文件。': 'Choose a .sav / .srm save file.',
  '已导入存档，正在载入…': 'Save imported, loading...', '管理存档': 'Manage saves', '导入 / 导出': 'Import / export',
  'NDS / 3DS 暂未支持：这个版本只支持 GB / GBA / GBC。NDS / 3DS 内核接口已预留，等待后续版本。': 'NDS / 3DS is not supported yet: this build runs GB / GBA / GBC only. The NDS / 3DS core interface is reserved for a later release.',
  'NDS / 3DS 内核尚未实现': 'NDS / 3DS cores are not implemented yet',
  '请选择 .gba / .gb / .gbc 格式的 ROM 文件。': 'Choose a .gba / .gb / .gbc ROM file.',
  '这个浏览器不支持拖放上传，请点按钮选择文件。': 'This browser does not support drag and drop; use the button to choose a file.',
  // ROM check (M1)
  'ROM 检查': 'ROM check', '支持': 'Supported', '部分支持': 'Partially supported',
  '图鉴数据、盒子和 FLY 还没有映射。': 'Dex data, boxes and FLY are not mapped yet.',
  '缺 NEXT BOSS 和盒子；HERE 可用。': 'NEXT BOSS and boxes are missing; HERE works.',
  '地图、图鉴、攻略和盒子还没有映射。': 'Map, dex, guide and boxes are not mapped.',
  'companion 数据还没有完整验证。': 'Companion data is not fully verified.',
  '图鉴细节（种族值/进化）、GUIDE、盒子和训练家卡还没有读。': 'Dex details (stats/evolutions), GUIDE, boxes and card are not read yet.',
  '图鉴细节、GUIDE、盒子和训练家卡还没有读。': 'Dex details, GUIDE, boxes and card are not read yet.',
  '能玩，但 companion 还没有这个游戏的地址表。': 'Playable, but the companion has no address table for this game.',
  '能玩；companion 的数据可能不完整。': 'Playable; companion data may be incomplete.',
  '没有识别到支持的游戏；仍然可以当普通模拟器玩。': 'Not recognised as a supported game; it still plays as a plain emulator.',
  '不支持': 'Unsupported', '平台': 'Platform', '游戏名': 'Game',
  '开始游戏': 'Start game', '继续': 'Continue', '从头开始': 'Start over',
  '继续上次的进度？': 'Continue where you left off?',
};

const PATTERNS = [
  [/^已存档（(.+)）$/, 'Saved ($1)'],
  [/^恢复成功$/, 'Restored.'],
  [/^(.+) · 地图 (.+)$/, '$1 · Map $2'],
  [/^金钱 (.+)$/, 'Money $1'],
  [/^(\d+) 抓 \/ (\d+) 见$/, '$1 caught / $2 seen'],
  [/^已见 (\d+) · 已抓 (\d+)$/, 'Seen $1 · Caught $2'],
  [/^排序：编号$/, 'Sort: ID'],
  [/^排序：名字$/, 'Sort: Name'],
  [/^排序：数量$/, 'Sort: Qty'],
  [/^等级 (\d+)$/, 'Lv $1'],
  [/^(.+) · (\d+) 次回调 · 队列 (\d+)$/, '$1 · $2 callbacks · queued $3'],
  [/^按键 0x(.+)$/, 'keys 0x$1'],
  [/^画面：原始$/, 'Aspect: Original'],
  [/^画面：拉伸填满$/, 'Aspect: Stretch'],
  [/^画面：扩展(.*)$/, 'Aspect: Expand$1'],
  [/^· 编号 (.+)$/, '· ID $1'],
];

export function language() { return current; }

export function setLanguage(lang) {
  current = lang === 'en' ? 'en' : 'zh';
  // The html language picks the pixel font's CJK fallback order (PixelTypeface.kt: Chinese's own hanzi first on a
  // Chinese screen; Japanese / Korean before it otherwise). CSS reads html[lang].
  try { if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = current === 'en' ? 'en' : 'zh-CN'; } catch (e) {}
  try { localStorage.setItem(STORE_KEY, current); } catch (e) {}
  translateDom(document.body);
}

export function t(text) {
  if (current !== 'en') return text;
  return EN[text] || text;
}

function translateText(s) {
  if (current !== 'en' || !s) return s;
  const lead = s.match(/^\s*/)[0];
  const trail = s.match(/\s*$/)[0];
  const core = s.trim();
  for (const [re, to] of PATTERNS) {
    const m = core.match(re);
    if (m) return lead + to.replace(/\$(\d+)/g, (_, n) => m[Number(n)] || '') + trail;
  }
  // Exact text nodes only: a move or map name that happens to contain a UI word
  // (火, 水, 战斗 ...) must not be half translated.
  return EN[core] ? lead + EN[core] + trail : s;
}

/** Translate the text nodes under root (game data names are not in the table). */
export function translateDom(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const p = node.parentNode;
      if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (current === 'en') {
      if (n.__zh == null) n.__zh = n.nodeValue;
      n.nodeValue = translateText(n.nodeValue);
    } else if (n.__zh != null) {
      n.nodeValue = n.__zh;
      n.__zh = null;
    }
  }
}
