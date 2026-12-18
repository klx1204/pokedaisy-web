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
  '排序': 'Sort', '收藏': 'Favorites', '驱虫喷雾还剩': 'Repel:', '步': 'steps',
  '类型': 'Type', '没有找到': 'Nothing found', '未发现': 'Unseen', '这里没有野生分布记录': 'No wild locations recorded here', '没有升级技能记录': 'No level-up moves recorded',
  '点地图上的区域或右侧的地点来查看': 'Tap a region on the map or a place on the right to look at it',
  '这个游戏还没有区域地图数据': 'No region map data for this game yet',
  '搜索地点': 'Search places',
  '当前位置': 'Current location',
  '当前': 'Here',
  '我的位置': 'My location',
  '这是区域图上的地点；走到那里后可以查看这里的野生宝可梦。': 'A place on the region map. Walk there to see its wild Pokémon.',
  '区域': 'Region',
  '飞翔目的地': 'Fly destinations',
  '地点': 'Places',
  '换人超时': 'Switch timed out',
  '游戏拒绝换人': 'The game refused the switch',
  '提示': 'Hint',
  '野生宝可梦': 'Wild Pokémon',
  '（这个游戏没有 FLY 表）': '(No FLY table in this game)',
  '现在不能飞往那里': 'Cannot fly there right now',
  '这一页暂时没有内容': 'Nothing on this page yet',
  '向导': 'Guide',
  '野外战斗': 'Wild battle',
  '对手的倍数': 'Move effectiveness',
  '换人': 'Switch',
  '战斗风格': 'Battle style',
  '信息': 'Info',
  '评分': 'Score',
  '对手详情': 'Foe details',
  '免疫': 'Immune',
  '克制': 'Super effective',
  '抵抗': 'Resisted',
  '普通': 'Neutral',
  '弱点': 'Weak to',
  '状态': 'Status',
  '推荐': 'Pick',
  '没有可用的技能': 'No usable moves',
  '没有建议': 'No suggestions',
  '宝可梦': 'Pokémon',
  '交换格子': 'Swap slots',
  '保存': 'Save',
  '先选中一个盒子里的宝可梦': 'Select a Pokémon in the box first',
  '壁纸': 'Wallpaper',
  '存档到快速栏': 'Save to quick slot',
  '存档文件太大或为空': 'State file is too large or empty',
  '已交换两个格子': 'The two cells were swapped',
  '已删除': 'Deleted',
  '已存档到': 'Saved to',
  '已导入到': 'Imported to',
  '已导出': 'Exported',
  '已读档到': 'State loaded into',
  '已重命名': 'Renamed',
  '快速存档': 'Quick save',
  '按名称': 'By name',
  '按编号': 'By number',
  '排序完成': 'Sorted',
  '槽位名称': 'Slot name',
  '游戏速度': 'Game speed',
  '点一个宝可梦查看': 'Tap a Pokémon to view it',
  '点一个盒子里的宝可梦查看详情': 'Tap a Pokémon in the box to see its details',
  '点另一格交换': 'Tap another cell to swap',
  '现在不能整理盒子（菜单或战斗中）': 'Cannot tidy the box right now (menu or battle)',
  '盒子': 'Box',
  '盒子里的宝可梦取到队伍后才能看等级与能力。': 'Boxed Pokémon show their level and stats once withdrawn to the party.',
  '空槽位': 'Empty slot',
  '读取': 'Load',
  '读取快速存档': 'Load quick save',
  '这个游戏还没有盒子数据': 'No box data for this game yet',
  '这个游戏还没有训练家卡数据': 'No trainer card data for this game yet',
  '选择要交换的格子': 'Choose the cell to swap',
  '队伍已满，先存入一只': 'Party is full: store one first',
  '不用了': 'No thanks',
  '任务日志会读取改版自带的任务表；当前游戏没有可读取的任务。': 'The mission log reads a hack\'s own mission table; this game has none to read.',
  '倒下的宝可梦视为死亡，不能再使用。': 'A fainted Pokémon is considered dead and can no longer be used.',
  '全队倒下时挑战失败。': 'The run fails when the whole party faints.',
  '全队倒下，挑战失败': 'The whole party fainted: run failed',
  '功能提示': 'Feature tips',
  '可以在 MORE > 防剧透 里改回显示全部。': 'Change it back to Show all under MORE > SPOILERS.',
  '图鉴里未遇见的宝可梦': 'Unseen Pokémon in the DEX',
  '头目情报': 'Boss info',
  '存活': 'Alive',
  '已找到': 'Found',
  '开启后记录这次挑战的队伍与阵亡情况': 'Track this run\'s party and fainted Pokémon when on',
  '开启后隐藏头目名称与队伍': 'Hides the boss\'s name and team when on',
  '当前区域': 'Current area',
  '找到了！': 'Found it!',
  '把还没见到的内容藏起来': 'Hide what you have not seen yet',
  '提示卡会介绍一个你还没发现的功能，可以点「试试」立即体验，或「不用了」关掉它。': 'A tip card introduces a feature you have not found yet: tap TRY IT to see it now, or NO THANKS to dismiss it.',
  '攻略里的下一个头目': 'Next boss in the GUIDE',
  '新的狩猎': 'New hunt',
  '显示一条提示': 'Show a tip',
  '显示全部': 'Show all',
  '未遇见的宝可梦': 'Unseen Pokémon',
  '概率约': 'About 1 in',
  '次遭遇': 'encounters',
  '每个区域只能收服遇到的第一只宝可梦。': 'Catch only the first Pokémon met in each area.',
  '没见过的名字会显示为 ???': 'Unseen names show as ???',
  '点「新的狩猎」选一只宝可梦开始计数': 'Tap NEW HUNT to pick a Pokémon and start counting',
  '狩猎记录': 'Hunt history',
  '累计': 'Total',
  '认识 PokeDaisy 的贴心功能': 'Get to know PokeDaisy\'s handy features',
  '记录当前队伍': 'Record current party',
  '试试': 'Try it',
  '还没有宝可梦数据': 'No Pokémon data yet',
  '还没有记录。点「记录当前队伍」把队伍加入这次挑战。': 'Nothing recorded yet. Tap RECORD CURRENT PARTY to add your party to this run.',
  '还没有进行中的闪光狩猎': 'No shiny hunt in progress',
  '这个游戏没有任务记录': 'No mission log for this game',
  '选择目标': 'Choose target',
  '遇到目标时会自动 +1；也可以手动补记。': 'Counts +1 automatically when the target appears; you can also add manual counts.',
  '遭遇计数': 'Encounter count',
  '重新开始': 'Start over',
  '重置计数': 'Reset count',
  '闪光狩猎': 'Shiny hunt',
  '防剧透': 'Spoilers',
  '防剧透只影响伴侣的显示，不会改动游戏存档或进度。每款游戏单独记住你的选择。': 'Spoiler-free only changes what the companion shows; it never touches the game\'s save or progress. Each game remembers your choice.',
  '防剧透已开启：下一个头目已隐藏': 'Spoilers are on: the next boss is hidden',
  '阵亡': 'Fainted',
  '查看': 'View', '空位': 'Empty slot', '未知地点': 'Unknown place', '探索中': 'Exploring', '标签栏': 'Tab bar', '(guessed)': '(guessed)',
  // Step 5 PARTY
  '闪光': 'Shiny', '威力': 'Power', '学招建议': 'Move advice', '建议学习': 'Learn it', '建议替换': 'Replace', '可跳过': 'Optional',
  '有空位，建议学习': 'Free slot: learn it', '没有即将学会的招式': 'No upcoming moves', '没有更多进化': 'No further evolutions', '给予道具': 'Give item',
  '选择要给予的道具': 'Pick an item to give', '袋子里没有可给予的道具': 'No holdable item in the bag',
  '治疗、回忆与改名请在游戏内进行（Web 内核暂不提供这些调用）。': 'Healing, remembering moves and renaming are done in the game itself (the Web core does not expose those calls yet).',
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
