// Companion reads from the running game's memory (P2), for the retail games and the
// recompiled hacks (P5).
//
// Every address below is the app's own mapping, from gamedata/gen3/ (retail/*.toml and
// hacks/*.toml) - the same tables the Android companion reads with its NativeConfig.
// Reading goes through pk_api_read, exactly like the app's EmulatorCore.readBytes.
//
// A ROM that isn't in ROMS still gets its party: scanParty() looks for a valid party
// record anywhere in EWRAM (checksum + species + level + HP), so a hack built from the
// games' source reads without an address table at all.

// ---------------------------------------------------------------------------
// Address profiles

const EMERALD_FAMILY = {
  key: 'emerald',
  partyCount: 0x020244e9,
  party: 0x020244ec,
  saveBlock1Ptr: 0x03005d8c,
  saveBlock2Ptr: 0x03005d90,
  mapHeader: 0x02037318,
  objectEvents: 0x02037350,
  moneyOff: 0x490,
  encryptionKeyOff: 0xac,
  bagPockets: 0x02039dd8,
  bagPocketCount: 5,
  bagPocketsArePointers: true,
  battleTypeFlags: 0x02022fec,
  battlersCount: 0x0202406c,
  battleMons: 0x02024084,
  enemyParty: 0x02024744, battlerPartyIndexes: 0x0202406e, battleStructPtr: 0x0202449c,
  moveTypeBase: 0,
  speciesMask: 0x7ff,
  plainParty: false,
  dexSeenBlock1: false,         // struct Pokedex in SaveBlock2 (seen at +0x5C, 52 bytes)
  dexSeenOff: 0x5c,
  // EMERALD_BAG_POCKET_ORDER: ITEMS, POKé BALLS, TMs & HMs, BERRIES, KEY ITEMS.
  pockets: ['ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES', 'KEY ITEMS'],
  guide: {
    trainers: 0x08310030, probeTrainer: 265, probeName: 'ROXANNE',
    learnsets: 0x0832937c, wildHeaders: 0x08552d48, mapGroups: 0x08486578, sb1FlagsOff: 0x1270,
  },
  fieldItems: {
    varGet: 0x0809d694, varSet: 0x0809d6b0, checkBagHasItem: 0x080d6724,
    removeBagItem: 0x080d6aa4, fieldControlsLocked: 0x08098e6c, repelVar: 0x4021,
    items: 0x085839a0,
    // USE / GIVE / TAKE through the game's own functions (PARTY_ITEMS_EMERALD).
    partyItems: {
      get: 0x0806a518, set: 0x0806acac, effect: 0x0806bd04, add: 0x080d6928,
      party: 0x020244ec, count: 0x020244e9, scratch: 0x0203fff0,
      itemSize: 44, importanceOff: 0x18, pocketOff: 0x1a,
    },
  },
  scriptSetup: 0x08098ef9,   // ScriptContext_SetupScript (Emerald)
  battleScriptRam: 0x0203ff00,
  fly: {
    flagGet: 0x0809d790, badgeFlag: 0x86c, setUpFieldMoveFly: 0x081b5884,
    getMapsecType: 0x08123d58, fadeScreen: 0x080abcd0, lockControls: 0x08098e54,
    unlockControls: 0x08098e60, setFlyWarpDestination: 0, partyMenuSlotId: 0x0203ced1,
    destinations: 0x085a1e3c, firstMapsec: 0, count: 50, flyTypes: [2, 4],
  },
  healWarp: {
    toHealLocation: 0x08084ccc, toMapWarp: 0x08084c28, returnToField: 0x080b69dc,
    special: { 15: 11, 58: 22 },
  },
  pokedex: { speciesInfo: 0x083203cc, stride: 28, evolutions: 0x0832531c,
    abilityNames: 0x0831b6db, abilityNameStride: 13,
    tmhmLearnsets: 0x0831e898, tmhmMoves: 0x08615b94,
    // SaveBlock2's struct Pokedex sits at +0x18; its nationalMagic byte at struct +2 (the app's 0x18 + 2).
    regionalOrder: 0x0831dfb8, regionalCount: 202, nationalMagicOff: 0x1a, nationalMagic: 0xda,
    speciesToNational: 0x0831dc80 },
  boxes: { storagePtr: 0x03005d94, count: 14,
    monToMon: 0x08069004, restorePP: 0x0806e930, getBoxMon: 0x0806a674 },
  battleInput: {
    // gamedata/gen3/retail/emerald.toml's values, confirmed on a live battle through the page:
    // the action menu's handler is 0x08057588 (thumb 0x08057589), the move menu's 0x08057bfc.
    controllerFuncs: 0x03005d60, chooseAction: 0x08057588, chooseMove: 0x08057bfc,
    waitForMonSelection: 0x08059828, completeWhenChoseItem: 0x080598e0,
    partyMenu: 0x0203cec8,
    actionCursor: 0x020244ac, moveCursor: 0x020244b0,
  },
};

// SoulGold v1.2.1 (the Chinese translation build): the app's NATIVE_SOULGOLD_V1_2_1.
// 96-byte plaintext party records (12-letter nicknames, bit-packed attacks), 8 bag pockets,
// its dex in SaveBlock1 and the map sections u16. gamedata/gen3/hacks/soulgold.toml.
const SOULGOLD = {
  key: 'soulgold',
  // The Chinese v1.2.1 build (32 MB, its save's party at SaveBlock1+0x238): the runtime copies sit
  // 0xC / 8 bytes lower than the English v1.2.1's, the save pointers 0x14 higher. Mapped from a dump
  // of the player's own save (one Lv7 Sprigatito at 0x02038E5C, count 1 at 0x02038C15) and checked live.
  partyCount: 0x02038c15, party: 0x02038e5c, monStride: 96,
  saveBlock1Ptr: 0x030040d8, saveBlock2Ptr: 0x030040d4,
  mapHeader: 0x0200382c, mapSecWide: true,   // its map section id (u16) lands at +0x14 (0x02003840)
  moneyOff: 0x478, encryptionKeyOff: 0xb4,
  bagPockets: 0x020088d8, bagPocketCount: 8, bagPocketsArePointers: true,
  pockets: ['ITEMS', 'MEDICINE', 'BATTLE ITEMS', 'POKé BALLS', 'TMs & HMs', 'MEGA STONES', 'BERRIES', 'KEY ITEMS'],
  battleTypeFlags: 0x02001ab4, battlersCount: 0x02001ab8, battleMons: 0x02001ecc,
  enemyParty: 0x02038c1c, battlerPartyIndexes: 0x02001b5c, battleStructPtr: 0x02001abc,
  plainParty: true,
  partyMonLayout: { size: 96, status: 0x4c, level: 0x50, hp: 0x52, maxHp: 0x54, flags: 0x15,
    speciesMask: 0x7ff, itemMask: 0x3ff, nicknameLen: 12, language: 0x14,
    shinyBelow: 256, shinyModifier: 0x1f, packedAttacks: true, hasStats: true,
    statsOff: [0x56, 0x58, 0x5c, 0x5e, 0x5a] },
  battleMonLayout: { size: 0x98, moves: 0x0c, type1: 0x22, type2: 0x23, pp: 0x25,
    hp: 0x2a, level: 0x2c, maxHp: 0x2e, status: 0x54, ability: 0x20, abilityU16: true,
    item: 0x30, personality: 0x50, otId: 0x88, stages: 0x18, stats: 0x02 },
  // gSpeciesInfo: 0x120-byte entries; the level-up / evolution lists are pointers inside.
  // Dex bits in SaveBlock1 (expansion's 1025-entry arrays).
  pokedex: { speciesInfo: 0x08873298, stride: 0x120, levelUpOff: 0xa8, evOff: 0xb4, evoExpansion: true,
    regionalOrder: 0x08f1a588, regionalCount: 702, regionalOrderStride: 4,
    dexSeenBlock1: true, dexSeenOff: 0x31f8, dexOwnedOff: 0x3279, dexCount: 1025 },
  // GUIDE: trainers / wild headers / map groups (SoulGold's own layouts; HERE only for now).
  guide: { trainers: 0x084ad384, wildHeaders: 0x0945a8e0, mapGroups: 0x095cc3a8,
    sb1FlagsOff: 0x1898, trainerStride: 0x34, trainerNameOff: 0x1f, trainerNameLen: 11,
    trainerPartyOff: 8, trainerSizeOff: 0x2b, mapSecWide: true },
};

const FIRERED_FAMILY = {
  key: 'firered',
  partyCount: 0x02024029,
  party: 0x02024284,
  saveBlock1Ptr: 0x03005008,
  saveBlock2Ptr: 0x0300500c,
  mapHeader: 0x02036dfc,
  moneyOff: 0x290,
  encryptionKeyOff: 0xf20,
  bagPockets: 0x0203988c,
  bagPocketCount: 5,
  bagPocketsArePointers: true,
  battleTypeFlags: 0x02022b4c,
  battlersCount: 0x02023bcc,
  battleMons: 0x02023be4,
  moveTypeBase: 0,
  speciesMask: 0x7ff,
  plainParty: false,
  dexSeenBlock1: false,
  dexSeenOff: 0x5c,
  // EMERALD_BAG_POCKET_ORDER: ITEMS, POKé BALLS, TMs & HMs, BERRIES, KEY ITEMS.
  pockets: ['ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES', 'KEY ITEMS'],
  // DEX / GUIDE from FireRed rev 1 (the app's POKEDEX_FIRERED_REV1 / GUIDE_TABLES_FIRERED_REV1, the same
  // addresses as NATIVE_FIRERED_REV0's retail config): base stats, evolutions, level-up lists, the TM/HM
  // bitfield, trainers and wild headers. LeafGreen shares the RAM; its ROM tables differ (a later job).
  pokedex: { speciesInfo: 0x082547f4, stride: 28, evolutions: 0x082597c4,
    tmhmLearnsets: 0x08252c38, tmhmMoves: 0x0845a604,
    // Kanto's regional order is the species -> national table's first 151 entries (1..151); there
    // is no separate order table in the cart (a u16 run 1..151 appears only at 0x0825205E).
    regionalOrder: 0x0825205e, regionalCount: 151, regionalOrderStride: 2,
    speciesToNational: 0x0825205e },
  guide: { trainers: 0x0823eb38, probeTrainer: 414, probeName: 'BROCK',
    learnsets: 0x0825d824, wildHeaders: 0x083c9d28, mapGroups: 0x08352718, sb1FlagsOff: 0xee0 },
  // BAG USE / BOXES' gate: FIELD_ITEMS_FIRERED_REV1 and PARTY_ITEMS_FIRERED_REV1 (pret's firered_rev1).
  fieldItems: {
    varGet: 0x0806e57c, varSet: 0x0806e598, checkBagHasItem: 0x08099f54,
    removeBagItem: 0x0809a1ec, fieldControlsLocked: 0x0806996c, repelVar: 0x4020,
    items: 0x083db098,
    partyItems: {
      get: 0x0803fbfc, set: 0x08040390, effect: 0x080413d4, add: 0x0809a098,
      party: 0x02024284, count: 0x02024029, scratch: 0x0203fff0,
      itemSize: 44, importanceOff: 0x18, pocketOff: 0x1a,
    },
  },
  // BOXES: FireRed's gPokemonStoragePtr (gSaveBlock2Ptr + 4) and BOX_SWAP_FIRERED_REV1's functions.
  boxes: { storagePtr: 0x03005010, count: 14,
    monToMon: 0x0803e788, restorePP: 0x080442f8, getBoxMon: 0x0803fd58 },
  // CARD: Kanto's badge flags start at 0x820 (FLAG_BADGE01_GET).
  card: { badgeFirst: 0x820 },
  // FLY from FLY_FIRERED_REV1 (pret's firered_rev1 = retail): the party menu's slot, the badge flag,
  // SetUpFieldMove_Fly / GetMapsecType / FadeScreen / SetFlyWarpDestination and sMapFlyDestinations.
  fly: {
    flagGet: 0x0806e6e4, badgeFlag: 0x822, setUpFieldMoveFly: 0x08124b04,
    getMapsecType: 0x080c35f0, fadeScreen: 0x0807a82c, lockControls: 0x08069954,
    unlockControls: 0x08069960, setFlyWarpDestination: 0x080c5290, partyMenuSlotId: 0x0203b0a9,
    destinations: 0x083f2f50, firstMapsec: 0x58, count: 108, flyTypes: [2, 4],
  },
  scriptSetup: 0x08069af9,   // ScriptContext_SetupScript (FireRed rev 1)
  battleScriptRam: 0x0203ff00,
  battleInput: {
    controllerFuncs: 0x03004fe0, chooseAction: 0x0802e438, chooseMove: 0x0802ea10,
    actionCursor: 0x02023ff8, moveCursor: 0x02023ffc,
  },
};

// Wishes of Tomorrow v1.3.2 (BPEE, 32 MB): its own pokeemerald-expansion build, EWRAM
// moved 0x298 from v1.2.6's (gamedata/gen3/hacks/wishes.toml), ROM tables and save
// layout expansion's. Its box checksum sums halfwords, not bytes (see sumOf()).
// The ROM tables come from the build's own map (Wishes-Game/pokeemerald.map):
// gSpeciesInfo 0x087E31C0, gTrainers 0x084E6F00, gWildMonHeaders 0x08F80ECC,
// gMapGroups 0x09128C18, gPokemonStorage 0x0200798C.

// Pokémon Unbound v2.1.1.1 Chinese translation beta 0.281 (BPRE, 32 MB): FireRed rev 0's RAM (the
// engine sites' addresses match the original Unbound), expansion ids and its own tables.
const UNBOUND = {
  ...FIRERED_FAMILY,
  key: 'unbound',
  pockets: ['ITEMS', 'KEY ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES'],
  pokedex: null, guide: null, boxes: null, fly: null, fieldItems: null, card: null, noDex: true, noCard: true,
};

// Pokémon RougeRogue v1.0.2 Chinese name translation (BPEE, 32 MB): gamedata/gen3/hacks/rougerogue.toml
// (pokeemerald-expansion 1.16.4, battle-only roguelike; standard 100-byte encrypted party records).
const ROUGEROGUE = {
  key: 'rougerogue',
  partyCount: 0x02020ae4, party: 0x02000228, monStride: 100,
  saveBlock1Ptr: 0x03002618, saveBlock2Ptr: 0x03002614,
  mapHeader: 0x02020ae8, moneyOff: 0x490, encryptionKeyOff: 0xac,
  bagPockets: 0x02020b04, bagPocketCount: 5, bagPocketsArePointers: true,
  pockets: ['ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES', 'KEY ITEMS'],
  battleTypeFlags: 0x0200006c, battlersCount: 0x02000024, battleMons: 0x02000b88,
  enemyParty: 0x02000480, battlerPartyIndexes: 0x020000e4, battleStructPtr: 0x020000d8,
  battleMonLayout: { size: 0x8c, moves: 0x0c, type1: 0x22, type2: 0x23, pp: 0x25, hp: 0x2a, level: 0x2c,
    maxHp: 0x2e, status: 0x50, ability: 0x20, abilityU16: true, item: 0x30, personality: 0x4c, otId: 0x84, stages: 0x18, stats: 0x02 },
  moveTypeBase: 1, speciesMask: 0x7ff, plainParty: false,
  pokedex: null, guide: null, boxes: null, fly: null, fieldItems: null, card: null, noDex: true, noCard: true,
};

// Pokémon Journey v1.0.5 Chinese translation (BPRE, 32 MB): gamedata/gen3/hacks/journey.toml journey_v1_0_5.
// Party / money / map / battle addresses from the engine-site fingerprints; bag / battle menus not mapped yet.
const JOURNEY_105 = {
  key: 'journey',
  partyCount: 0x02000058, party: 0x02005568, monStride: 100,
  saveBlock1Ptr: 0x03002798, saveBlock2Ptr: 0x03002794,
  mapHeader: 0x02000070, moneyOff: 0x490, encryptionKeyOff: 0xac,
  bagPockets: 0, bagPocketCount: 0, bagPocketsArePointers: true,
  battleTypeFlags: 0x02005f0c, battlersCount: 0x02000044, battleMons: 0x0200084c,
  enemyParty: 0x020057c0, battlerPartyIndexes: 0x02005f1c, battleStructPtr: 0x02005f10,
  battleMonLayout: { size: 0x8c, moves: 0x0c, type1: 0x22, type2: 0x23, pp: 0x25, hp: 0x2a, level: 0x2c,
    maxHp: 0x2e, status: 0x50, ability: 0x20, abilityU16: true, item: 0x30, personality: 0x4c, otId: 0x84, stages: 0x18, stats: 0x02 },
  moveTypeBase: 1, speciesMask: 0x7ff, plainParty: false,
  pokedex: null, guide: null, boxes: null, fly: null, fieldItems: null, card: null, noDex: true, noCard: true,
};

// Pokémon Quetzal+ v0.9.1 Chinese Plus (BPEE, 32 MB): gamedata/gen3/hacks/quetzal.toml quetzal_v1. Its
// 104-byte plaintext party records (QUETZAL_PARTY_MON) and Bag3/Bag4 aren't read here yet (party / money / map / battle).
const QUETZAL = {
  key: 'quetzal',
  partyCount: 0x020235c9, party: 0x020235cc, monStride: 0x68,
  saveBlock1Ptr: 0x030055bc, saveBlock2Ptr: 0x030055c0, saveBlock1PosOff: 0x470,
  mapHeader: 0x02038cb0, moneyOff: 0x918, encryptionKeyOff: 0x2c,
  bagPockets: 0, bagPocketCount: 0, bagPocketsArePointers: true,
  battleTypeFlags: 0x02022fbc, battlersCount: 0x02023044, battleMons: 0x0202305c,
  enemyParty: 0x02023aac, battlerPartyIndexes: 0x02023046, battleStructPtr: 0x0202352c,
  battleMonLayout: { size: 0x60, moves: 0x0c, type1: 0x22, type2: 0x23, pp: 0x25, hp: 0x2a, level: 0x2c,
    maxHp: 0x2e, status: 0x50, ability: 0x20, abilityU16: true, item: 0x30, personality: 0x4c, otId: 0x58, stages: 0x18, stats: 0x02 },
  moveTypeBase: 1, speciesMask: 0x7ff, plainParty: true,
  partyMonLayout: { size: 0x68, status: 0x24, statusShift: 2, statusMask: 0xfff, level: 0x58, hp: 0x23, hpBits: 10, maxHp: 0x5a,
    plainBox: 0x28, plainExp: true, packedAttacks: false, hasStats: true, statsOff: [0x5c, 0x5e, 0x62, 0x64, 0x60] },
  pokedex: null, guide: null, boxes: null, fly: null, fieldItems: null, card: null, noDex: true, noCard: true,
};

const WISHES_132 = {
  key: 'wishes',
  partyCount: 0x02031ef5,
  party: 0x02032154,
  saveBlock1Ptr: 0x0300522c,
  saveBlock2Ptr: 0x03005228,
  mapHeader: 0x020015ac,
  moneyOff: 0x490,
  encryptionKeyOff: 0xac,
  bagPockets: 0x02006b7c,
  bagPocketCount: 5,
  bagPocketsArePointers: true,
  battleTypeFlags: 0x020000b8,
  battlersCount: 0x020000be,
  battleMons: 0x0200042c,
  moveTypeBase: 1,
  speciesMask: 0x7ff,
  plainParty: false,
  halfwordChecksum: true,
  // expansion moves the seen bits into SaveBlock1 (FREE_EXTRA_SEEN_FLAGS_SAVEBLOCK1 off)
  dexSeenBlock1: true,
  dexSeenOff: 0x359c,
  pockets: ['ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES', 'KEY ITEMS'],
  pokedex: { speciesInfo: 0x087e31c0, stride: 0x104, evOff: 0xa0, levelUpOff: 0x94, evoExpansion: true,
    dexCount: 1025, dexOwnedOff: 0x361d },
  guide: {
    trainers: 0x084e6f00, probeTrainer: 0, wildHeaders: 0x08f80ecc, mapGroups: 0x09128c18,
    sb1FlagsOff: 0x1270,
  },
  boxes: { storagePtr: 0x0200798c, count: 14, direct: true },
};

// Emerald Rogue v2.2.1-EX (BPEE, 32 MB): expansion's structs, a 104-byte party record (vanilla's
// first 100 + Rogue's tail), one sorted 450-slot bag behind 9 pocket views, its own ROM tables.
// Every address from gamedata/gen3/hacks/emerald_rogue.toml (the app's NATIVE_EMERALD_ROGUE).
const EMERALD_ROGUE = {
  key: 'emerald_rogue',
  partyCount: 0x02036c79, party: 0x02036c7c, monStride: 104,
  saveBlock1Ptr: 0x03003614, saveBlock2Ptr: 0x03003618,
  mapHeader: 0x020264b4, objectEvents: 0x02020a48,
  moneyOff: 0x4a8, encryptionKeyOff: 0x4c,
  bagPockets: 0x02026524, bagPocketCount: 9, bagPocketsArePointers: true,
  pockets: ['ITEMS', 'ITEMS', 'ITEMS', 'ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES', 'ITEMS', 'KEY ITEMS'],
  battleTypeFlags: 0x0201c2c0, battlersCount: 0x0201c33c, battleMons: 0x0201c358,
  enemyParty: 0x02036eec, battlerPartyIndexes: 0x0201c340, battleStructPtr: 0x0201c83c,
  moveTypeBase: 1, speciesMask: 0x7ff,
  plainParty: false,
  battleMonLayout: { size: 0x60, moves: 0x0c, type1: 0x22, type2: 0x23, pp: 0x25, hp: 0x2a,
    level: 0x2c, maxHp: 0x2e, status: 0x50, ability: 0x20, abilityU16: true, item: 0x30,
    personality: 0x4c, otId: 0x58, stages: 0x18, stats: 0x02 },
  // POKEDEX_EMERALD_ROGUE: 0x98-byte gSpeciesInfo, its own 400-entry MODERN list (species ids, not
  // national numbers) and the 2-bit dex state per species in SaveBlock1.
  pokedex: { speciesInfo: 0x0905bc40, stride: 0x98, evOff: 0x8c,
    regionalOrder: 0x084a96d8, regionalCount: 400, regionalOrderStride: 2,
    dexSeenBlock1: true, dexSeenOff: 0x30b4, dexOwnedOff: 0x3179, dexCount: 1574 },
};

// Team Rocket Edition: Dragonsden v1.5 (BPEE, 32 MB): vanilla's EWRAM, expansion's ids.
const TEAM_ROCKET = {
  key: 'teamrocket',
  partyCount: 0x0202516d,
  party: 0x02025170,
  saveBlock1Ptr: 0x0300524c,
  saveBlock2Ptr: 0x03005250,
  mapHeader: 0x020382d8,
  moneyOff: 0x490,
  encryptionKeyOff: 0xac,
  bagPockets: 0x0203addc,
  bagPocketCount: 8,
  bagPocketsArePointers: true,
  battleTypeFlags: 0x02024bb8,
  battlersCount: 0x02024c38,
  battleMons: 0x02024c50,
  moveTypeBase: 1,
  speciesMask: 0x7ff,
  plainParty: false,
  pockets: ['ITEMS', 'KEY ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES', 'POCKET 6', 'POCKET 7', 'POCKET 8'],
};

// Team Rocket Edition 2026 v3.1 (BPEE, 32 MB): v3.0.9 rebuilt at other ROM addresses.
const TEAM_ROCKET_V3 = {
  key: 'teamrocket',
  partyCount: 0x02039369,
  party: 0x020395c8,
  saveBlock1Ptr: 0x030040f0,
  saveBlock2Ptr: 0x030040ec,
  mapHeader: 0x020011a0, mapSecWide: true,   // its map section id is a u16 (the dump read 266, Almacén Rocket)
  moneyOff: 0x490,
  encryptionKeyOff: 0x44,
  bagPockets: 0x02006254,
  bagPocketCount: 8,
  bagPocketsArePointers: true,
  battleTypeFlags: 0x020000a8,
  battlersCount: 0x020000ac,
  battleMons: 0x0200055c,
  moveTypeBase: 1,
  speciesMask: 0x7ff,
  plainParty: false,
  pockets: ['ITEMS', 'KEY ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES', 'POCKET 6', 'POCKET 7', 'POCKET 8'],
  // Its own gSpeciesInfo (expansion 1.14: 0xA8-byte entries). The CN build's Bulbasaur sits at
  // 0x08975818, one entry before the app's Spanish v3.1 address, so the base is one entry earlier.
  pokedex: { speciesInfo: 0x08975770, stride: 0xa8, levelUpOff: 0x90, evOff: 0x9c, natDexOff: 0x3c,
    speciesCount: 1698, dexSeenBlock1: true, dexSeenOff: 0x3740, dexOwnedOff: 0x37c5, dexCount: 1062 },
};

// Mercury (BPRE, 32 MB, a FireRed rebuild): FireRed rev 0's RAM and save blocks, but its
// party records are plaintext with expansion's ids (species at +0x20, EXP at +0x24) -
// gamedata/gen3/hacks/mercury.toml's plainExp layout.
const MERCURY = {
  ...FIRERED_FAMILY,
  key: 'firered',
  plainParty: true,
  mapLabel: '水银地区',
  pockets: ['ITEMS', 'KEY ITEMS', 'POKé BALLS', 'TMs & HMs', 'BERRIES'],
  // Mercury v1.33 CN keeps FireRed's party and SaveBlocks, but its bag, map header, dex, boxes and guide are its
  // own and the app has no tables for this build: FireRed's are turned off rather than showing wrong data.
  // its own base-stat table (0x0976DFBC, 28-byte entries; includes Sinistcha / Dipplin at 1013 / 1011): read the
  // six base stats; there is no level-up / evolution table mapped yet, and the dex flags / boxes stay off.
  pokedex: { speciesInfo: 0x0976dfbc, stride: 28 }, guide: null, boxes: null, fly: null, fieldItems: null, card: null, noDex: true, noCard: true,
};

export const PROFILES = {
  emerald: EMERALD_FAMILY,
  firered: FIRERED_FAMILY,
  wishes: WISHES_132,
  teamrocket: TEAM_ROCKET_V3,
  teamrocket_15: TEAM_ROCKET,
  mercury: MERCURY,
  soulgold: SOULGOLD,
  emerald_rogue: EMERALD_ROGUE,
  unbound: UNBOUND,
  rougerogue: ROUGEROGUE,
  journey: JOURNEY_105,
  quetzal: QUETZAL,
  voltopia: { key: 'voltopia', gameboy: true },
};

// A ROM's profile: CRC32 first. `python3 web/scripts/rom-crc.py <rom>` prints a row.
// A family fallback (the cart's game code) covers an unknown hack that kept its base
// game's RAM; everything else still reads its party through scanParty().
export const ROMS = [
  { crc32: 0x1f1c08fb, profile: 'emerald', note: 'pokeemerald build (tests)' },
  // Polished Crystal's Chinese builds: the same RAM and tables, and the names the player reads
  // in game (the translation's), so the page wears its Chinese tables.
  { crc32: 0x170604da, profile: 'polishedcrystal', note: 'Polished Crystal 3.2.3 zh (RTC)', chinese: true },
  { crc32: 0x5d43c25e, profile: 'polishedcrystal', note: 'Polished Crystal 3.2.3 zh', chinese: true },
  { crc32: 0x96825e, profile: 'wishes', note: 'Wishes of Tomorrow v1.3.2 zh-CN' },
  { crc32: 0x518482f7, profile: 'mercury', note: 'Mercury v1.33 zh-CN' },
  { crc32: 0x6bd9aa10, profile: 'teamrocket', note: 'Team Rocket Edition 2026 v3.1 zh-CN' },
  { crc32: 0xd14f12a3, profile: 'emerald_rogue', note: 'Emerald Rogue v2.2.1-EX' },
  { crc32: 0xd48f050c, profile: 'emerald_rogue', note: 'Emerald Rogue v2.2.1a-EX zh-CN' },
  { crc32: 0x1747d0ae, profile: 'soulgold', note: 'SoulGold v1.2.1 zh' },
  { crc32: 0x5a619f35, profile: 'quetzal', note: 'Quetzal v0.9.1-ZH-Plus' },
  { crc32: 0x5f9148da, profile: 'unbound', note: 'Unbound v2.1.1.1 zh-CN beta 0.281' },
  { crc32: 0xfdbd678b, profile: 'journey', note: 'Journey v1.0.5 zh-CN' },
  { crc32: 0x5b0ab6dd, profile: 'rougerogue', note: 'RougeRogue v1.0.2 zh-CN names' },
  { crc32: 0xf064fa01, profile: 'voltopia', note: 'Voltopia v0.1.0 zh', gameboy: true },
];

export const FAMILY_BY_CODE = { BPEE: 'emerald', AXVE: 'emerald', AXPE: 'emerald', BPRE: 'firered', BPRJ: 'firered', BPGE: 'firered', BPEE01: 'emerald' };

// ---------------------------------------------------------------------------
// CRC32

let CRC_TABLE = null;
function crc32(bytes) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[i] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** The profile a ROM's bytes name, or a guess from its header's game code, or null. */
/** A Game Boy cart's title (0x134..0x143), or null when the file isn't one: a GBA ROM keeps 0x96 at
 * 0xB2 and no CGB flag, a Game Boy cart has its cart-type byte (0x147) under 0x20. */
function gameBoyTitle(bytes) {
  if (bytes.length < 0x150 || bytes.length > 0x800000) return null;
  if (bytes[0xb2] === 0x96) return null;
  if (bytes[0x143] !== 0x80 && bytes[0x143] !== 0xc0) return null;
  if (bytes[0x147] > 0x1f) return null;
  const t = String.fromCharCode(...bytes.subarray(0x134, 0x144));
  const nul = t.indexOf('\u0000');
  return (nul >= 0 ? t.slice(0, nul) : t).trim();
}

export function profileForRom(bytes) {
  const crc = crc32(bytes);
  const found = ROMS.find(r => r.crc32 === crc);
  if (found) return { name: found.profile, crc32: crc, by: 'crc32', note: found.note, chinese: !!found.chinese, ...(found.gameboy ? { gameboy: true } : {}) };
  // BEST EFFORT's pick, kept by the page (a known CRC always wins above it).
  let picked = null;
  try { picked = localStorage.getItem('pd-best-' + crc); } catch (e) {}
  if (picked && PROFILES[picked]) return { name: picked, crc32: crc, by: 'player pick', picked: true };
  const gb = gameBoyTitle(bytes);
  if (gb) {
    // Gen 1 carts are their own reader (pret/pokeyellow's and pokered's WRAM).
    const g1 = gb.toUpperCase();
    const gen1 = g1.startsWith('POKEMON YELLOW') ? 'yellow' : g1.startsWith('POKEMON RED') ? 'red'
      : g1.startsWith('POKEMON BLUE') ? 'blue' : null;
    if (gen1) return { name: gen1, crc32: crc, by: 'game boy title', gameboy: true, gen1: true };
    // Polished Crystal keeps its own title in the header (both the English builds and the Chinese
    // translations); every other Game Boy cart is read as Crystal's RAM, and a guessed one says so.
    if (gb.startsWith('PKPCRYSTAL')) return { name: 'polishedcrystal', crc32: crc, by: 'game boy title', gameboy: true };
    const crystal = gb.startsWith('PM_CRYSTAL');
    return { name: 'crystal', crc32: crc, by: 'game boy title', gameboy: true,
      guessed: !crystal, note: crystal ? undefined : gb };
  }
  const code = String.fromCharCode(...bytes.slice(0xac, 0xb0));
  const family = FAMILY_BY_CODE[code];
  if (family) return { name: family, crc32: crc, by: 'game code ' + code, guessed: true };
  return { name: null, crc32: crc, by: 'none' };
}

// ---------------------------------------------------------------------------
// Decoding

const ORDERS = [
  [0,1,2,3],[0,1,3,2],[0,2,1,3],[0,3,1,2],[0,2,3,1],[0,3,2,1],
  [1,0,2,3],[1,0,3,2],[2,0,1,3],[3,0,1,2],[2,0,3,1],[3,0,2,1],
  [1,2,0,3],[1,3,0,2],[2,1,0,3],[3,1,0,2],[2,3,0,1],[3,2,0,1],
  [1,2,3,0],[1,3,2,0],[2,1,3,0],[3,1,2,0],[2,3,1,0],[3,2,1,0],
];

/** Decrypted substructs of a box record: G A E M in canonical order. */
function substructs(buf, o) {
  const pers = u32(buf, o), ot = u32(buf, o + 4), key = (pers ^ ot) >>> 0;
  const words = new Array(12);
  for (let j = 0; j < 12; j++) words[j] = (u32(buf, o + 0x20 + j * 4) ^ key) >>> 0;
  const order = ORDERS[pers % 24];   // order[type] = which 12-byte slot that substruct sits in
  const at = type => order[type] * 3;
  const sub = [at(0), at(1), at(2), at(3)].map(i => words.slice(i, i + 3));
  let sum8 = 0, sum16 = 0;
  for (let j = 0; j < 12; j++) {
    const w = words[j];
    sum8 += (w & 0xff) + ((w >>> 8) & 0xff) + ((w >>> 16) & 0xff) + ((w >>> 24) & 0xff);
    sum16 += (w & 0xffff) + (w >>> 16);
  }
  return { pers, ot, sub, sum8: sum8 & 0xffff, sum16: sum16 & 0xffff };
}

const u16 = (b, o) => b[o] | (b[o + 1] << 8);
const u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;

// ---------------------------------------------------------------------------
// The companion

// Game Boy / Color's Gen 2 RAM: wramx(1, x) is bank 1 read as 0x1xxxx (pk_gb_read_banked), which is
// how the app's Gen2Config spells it. English Crystal first; Polished Crystal's own addresses come from
// its build map (polishededitor-cn/polishedcrystal.sym): wPartyCount 1:DCCE, wPartyMons 1:DCD6,
// wBattleMon C4A5, wEnemyMon 1:D209, wBattleMode 1:D233, wMenuCursorY CE84, wMapGroup 1:DCAC.
const GEN2_CRYSTAL = {
  key: 'crystal',
  partyCount: 0x1dcd7, partySpecies: 0x1dcd8, partyMons: 0x1dcdf,
  numItems: 0x1d892, numKeyItems: 0x1d8bc, numBalls: 0x1d8d7, numPcItems: 0x1d8f1,
  tmsHms: 0x1d859,
  money: 0x1d84e,
  dexCaught: 0x1de99, dexSeen: 0x1deb9,
  mapGroup: 0x1dcb5, mapNumber: 0x1dcb6, backupMapGroup: 0x1dcad,
  battleMode: 0x1d22d, battleMon: 0xc62c, enemyMon: 0x1d206, curBattleMon: 0x1d0d4,
  menu2D: 0xcfa1, menuCursor: 0xcfa9, moveMenuType: 0x1d235, tileMap: 0xc4a0,
  cursorTile: 0xed, battleMenuLeft: 0x09, moveMenuLeft: 0x05,
  speciesCount: 251, battleMonSize: 32, polished: false,
};
const GEN2_POLISHED = {
  key: 'polishedcrystal',
  partyCount: 0x1dcce, partyMons: 0x1dcd6,
  numItems: 0x1d827, numMedicine: 0x1d8bf, numKeyItems: 0x1d800, numBalls: 0x1d90b, numBerries: 0x1d93f,
  numPcItems: -1, tmsHms: 0x1d7f5,
  money: 0x1d7e5,
  dexCaught: 0x1de7b, dexSeen: 0x1dead,
  mapGroup: 0x1dcac, mapNumber: 0x1dcad, backupMapGroup: 0x1dca7,
  battleMode: 0x1d233, battleMon: 0xc745, enemyMon: 0x1d209, curBattleMon: 0x1d0da,
  menu2D: 0xce7c, menuCursor: 0xce84, moveMenuType: 0x1d239, tileMap: 0xc1a0,
  cursorTile: 0xf0, battleMenuLeft: 0x09, moveMenuLeft: 0x05,
  speciesCount: 336, battleMonSize: 35, polished: true,
};
const GEN2_PROFILES = { crystal: GEN2_CRYSTAL, polishedcrystal: GEN2_POLISHED };

// Gen 1 (Red / Blue / Yellow): WRAM addresses from pret/pokeyellow (Yellow) and pokered (Red / Blue, one byte
// later). The party's structs are big-endian and plaintext, the species byte is the game's own internal index
// (gen1-internal-yellow.json), the bag is one list and money is BCD. Yellow's tables (species / items / maps /
// moves / types) are shared by Red / Blue, as the app does.
const GEN1_YELLOW = {
  key: 'yellow', gen1: true,
  partyCount: 0xd162, partyMons: 0xd16a,
  bagCount: 0xd31c, bagSlots: 20,
  money: 0xd346, badges: 0xd355,
  curMap: 0xd35d, yCoord: 0xd360, xCoord: 0xd361,
  battle: 0xd056, battleMon: 0xd013, enemyMon: 0xcfe4,
  enemyPartyCount: 0xd89b, enemyMons: 0xd8a3, enemyMonPartyPos: 0xcfe7,
  dexOwned: 0xd2f6, dexSeen: 0xd309,
  playTime: 0xda40, nameLen: 11, partyMonSize: 44, dexCount: 151, currentItem: 0xcc26, moveMenuType: 0xccdb,
  // The battle party menu and POKéMON switch (GbPartySwitch.kt): wTopMenuItemY / X, wCurrentMenuItem and
  // wMaxMenuItem are 5 bytes at 0xCC24, the screen's 20x18 tile map at 0xC3A0 (a filled ▶ = 0xED while the
  // menu waits), wPartyMenuTypeOrMessageID and wPlayerMonNumber.
  topMenuItemY: 0xcc24, tileMap: 0xc3a0, partyMenuType: 0xd07c, playerMonNumber: 0xcc2f, battlePartyMenu: 2,
};
const GEN1_RED = {
  ...GEN1_YELLOW,
  partyCount: 0xd163, partyMons: 0xd16b,
  bagCount: 0xd31d,
  money: 0xd347, badges: 0xd356,
  curMap: 0xd35e, yCoord: 0xd361, xCoord: 0xd362,
  battle: 0xd057, battleMon: 0xd014, enemyMon: 0xcfe5,
  enemyPartyCount: 0xd89c, enemyMons: 0xd8a4, enemyMonPartyPos: 0xcfe8,
  dexOwned: 0xd2f7, dexSeen: 0xd30a,
  playTime: 0xda41, currentItem: 0xcc27, moveMenuType: 0xccdc, partyMenuType: 0xd07d,
};
const GEN1_PROFILES = { yellow: GEN1_YELLOW, red: GEN1_RED, blue: GEN1_RED };

// The page passes its CoreAdapter; a raw wasm Module (older harnesses / a probe) is wrapped in the same
// tiny shape here, so a core call only ever goes through one object (Step 3, web/core-adapter.js).
function asCore(M) {
  if (M && typeof M.readBytes === 'function' && typeof M.callSafe === 'function') return M;
  return {
    has: (name) => !!(M && typeof M['_' + name] === 'function'),
    readBytes: (addr, len) => {
      const p = M._malloc(len);
      try {
        M.ccall('pk_api_read', 'number', ['number', 'number', 'number'], [addr, p, len]);
        return new Uint8Array(M.HEAPU8.buffer, p, len).slice();
      } finally { M._free(p); }
    },
    writeBytes: (at, bytes) => {
      if (!M || typeof M['_pk_api_write'] !== 'function') return false;
      const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      const p = M._malloc(u8.length);
      try {
        M.HEAPU8.set(u8, p);
        return !!M.ccall('pk_api_write', 'number', ['number', 'number', 'number'], [at, p, u8.length]);
      } finally { M._free(p); }
    },
    callSafe: () => { try { return !!M._pk_api_call_safe(); } catch (e) { return false; } },
    callGame: (fn, a0, a1, a2, a3) => {
      try {
        return M.ccall('pk_api_call', 'number', ['number', 'number', 'number', 'number', 'number'], [fn, a0 | 0, a1 | 0, a2 | 0, a3 | 0]);
      } catch (e) { return null; }
    },
  };
}

export function makeCompanion(M, opts = {}) {
  const core = asCore(M);
  const gen2 = !!opts.gen2;
  const gen1 = !!opts.gen1;
  const g2 = gen2 ? (GEN2_PROFILES[opts.gameboy] || GEN2_CRYSTAL) : null;
  const g1 = gen1 ? (GEN1_PROFILES[opts.gameboy] || GEN1_YELLOW) : null;
  const mapLandmarks = opts.landmarks || null;
  const addr = gen1 ? g1 : gen2 ? g2
    : (opts.profile ? (PROFILES[opts.profile] || PROFILES.emerald) : PROFILES.emerald);
  const names = opts.species || {};
  const moves = opts.moves || {};
  const natureNames = opts.natures || null;
  const types = opts.types || null;
  const chart = types ? types.chart : null;
  const bosses = opts.bosses || null;
  // Polished Crystal's GUIDE data (web/scripts/export-polished-guide.py): bosses, wild tables and
  // the flags / badges / clock they read.
  const polishedGuide = opts.polishedGuide || null;
  // Polished Crystal (zh 3.2.3): the save mirror (SRAM) has stable offsets (polishededitor-cn's addresses.json),
  // unlike the moved WRAM globals: read the player card, dex flags, bag and boxes from it.
  const g2x = opts.gen2Extra || null;
  const g2cm = opts.gen2Charmap || null;
  const g2d = opts.gen2Details || null;   // evolutions, learnsets and wild areas from the Polished source
  const G2SRAM = { id: 0x1208, name: 0x120b, hours: 0x1247, minutes: 0x1249, seconds: 0x124a, money: 0x1575, badges: 0x157e,
    tms: 0x1585, keyItems: 0x1590, numItems: 0x15b7, numMedicine: 0x164f, numBalls: 0x169b, numBerries: 0x16cf,
    dexCaught: 0x1c0b, dexSeen: 0x1c3d, boxBase: 0x3378,
    boxMons: { '1A': 0x4000, '1B': 0x0000, '1C': 0x360c, '2A': 0x6000, '2B': 0x0bf1, '2C': 0x3858 } };
  let sramCache = null, sramAt = 0;
  function sram() {
    const now = Date.now();
    if (sramCache && now - sramAt < 150) return sramCache;
    try {
      if (core && typeof core.fsRead === 'function') {
        const b = core.fsRead('/save.srm');
        if (b && b.length >= 0x8000) { sramCache = b; sramAt = now; return b; }
      }
    } catch (e) {}
    return null;
  }
  function gb2Text(bytes) {
    if (!g2cm) return '';
    const zh = g2cm.zh || {}, sg = g2cm.single || {};
    let s = '';
    for (let i = 0; i < bytes.length;) {
      const b = bytes[i];
      if (b === 0 || b === 0xff || b === 0x53) break;
      if (b === 0x7f) { s += ' '; i++; continue; }
      if (b >= 0x0f && b <= 0x2e && i + 1 < bytes.length && bytes[i + 1] >= 0x80) {
        const k = ((b << 8) | bytes[i + 1]).toString(16).toUpperCase().padStart(4, '0');
        s += zh[k] || '?'; i += 2; continue;
      }
      const k = b.toString(16).toUpperCase().padStart(2, '0');
      s += sg[k] || (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '');
      i++;
    }
    return s.trim();
  }
  function g2SramSpecies(bitsAt, sb) {
    const max = g2x ? g2x.dexMax : 393, map = g2x ? (g2x.dexToSpecies || {}) : {};
    const out = new Set();
    for (let d = 1; d <= max; d++) {
      if ((sb[bitsAt + ((d - 1) >> 3)] >> ((d - 1) & 7)) & 1) { const sp = map[String(d)]; if (sp) out.add(sp); }
    }
    return [...out].sort((a, b) => a - b);
  }
  function gen2PcBoxes(box) {
    if (!(gen2 && g2 && g2.polished && g2x)) return null;
    const sb = sram(); if (!sb) return null;
    const count = 20, per = 20;
    if (box == null) box = 0;
    if (box < 0 || box >= count) return null;
    const base = G2SRAM.boxBase, mons = [];
    for (let i = 0; i < per; i++) {
      const saved = sb[base + 33 * box + i];
      if (!saved) continue;
      const idx = saved - 1;
      const flag = (sb[base + 33 * box + 20 + (i >> 3)] >> (i & 7)) & 1;
      const blk = (flag === 0 ? '1' : '2') + (idx < 167 ? 'A' : idx < 195 ? 'B' : 'C');
      let at = G2SRAM.boxMons[blk];
      if (blk[1] === 'A') at += idx * 49; else if (blk[1] === 'B') at += (idx - 167) * 49; else at += (idx - 195) * 49;
      if (at < 0 || at + 49 > sb.length) continue;
      const sp = (((sb[at + 21] << 3) & 0x100) | sb[at]);
      if (!sp) continue;
      mons.push({ slot: i, species: sp, name: (names && names[sp]) || ('#' + sp), level: sb[at + 28] || null,
        heldItem: sb[at + 1] || 0, egg: !!(sb[at + 21] & 0x40) });
    }
    return { box, current: 0, mons, cap: per, count };
  }

  // Gen 3's own text encoding, enough for the trainer names (English carts).
  const G3CHARS = (() => {
    const t = new Array(256).fill('?');
    for (let i = 0; i < 10; i++) t[0xa1 + i] = String(i);
    for (let i = 0; i < 26; i++) { t[0xbb + i] = String.fromCharCode(65 + i); t[0xd5 + i] = String.fromCharCode(97 + i); }
    t[0x00] = ' '; t[0xab] = '!'; t[0xac] = '?'; t[0xad] = '.'; t[0xae] = '-'; t[0xaf] = '·';
    t[0xb1] = '“'; t[0xb2] = '”'; t[0xb3] = '‘'; t[0xb4] = '’'; t[0xb5] = '♂'; t[0xb6] = '♀';
    t[0xb7] = '$'; t[0xb8] = ','; t[0xb9] = '×'; t[0xba] = '/'; t[0xef] = ':'; t[0xf0] = 'Ä';
    t[0x1b] = 'é'; t[0x06] = 'é';
    return t;
  })();
  function g3Text(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      if (b === 0xff) break;
      s += G3CHARS[b];
    }
    return s.replace(/\s+$/, '');
  }
  const itemNames = opts.items || {};
  const placeNames = opts.maps || {};
  let found = opts.located || null;   // {party, count} once scanParty() found them

  function read(addr32, len) {
    return core.readBytes(addr32, len) || new Uint8Array(len);
  }

  // Gen 3's 25 natures, Hardy..Quirky (the games' English order).
  const NATURES = ['Hardy', 'Lonely', 'Brave', 'Adamant', 'Naughty', 'Bold', 'Docile', 'Relaxed',
    'Impish', 'Lax', 'Timid', 'Hasty', 'Serious', 'Jolly', 'Naive', 'Modest', 'Mild', 'Quiet',
    'Bashful', 'Rash', 'Calm', 'Gentle', 'Sassy', 'Careful', 'Quirky'];
  // The six stats, in the order every Gen 3 record and the summary keep them.
  const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

  function decodeMon(buf, o) {
    const L = addr.partyMonLayout || null;   // a plaintext game's own struct (SoulGold, Mercury's are the defaults)
    const pers = u32(buf, o);
    const ot = u32(buf, o + 4);
    let G, A, E, M;
    if (addr.plainParty) {
      // Plaintext: the substructs sit in G-A-E-M order, no encryption (SoulGold's box at the layout's plainBox).
      const box = (L && L.plainBox) || 0x20;
      const words = [];
      for (let j = 0; j < 12; j++) words.push(u32(buf, o + box + j * 4));
      G = words.slice(0, 3); A = words.slice(3, 6); E = words.slice(6, 9); M = words.slice(9, 12);
    } else {
      const s = substructs(buf, o);
      [G, A, E, M] = s.sub;
    }
    const species = G[0] & (L && L.speciesMask != null ? L.speciesMask : addr.speciesMask);
    const item = (G[0] >>> 16) & (L && L.itemMask != null ? L.itemMask : 0x3ff);
    const exp = L && L.plainExp === false ? 0 : (G[1] & 0x1fffff);
    const friendship = (G[2] >>> 8) & 0xff;
    const ball = (G[2] >>> 16) & 0x3f;
    let moves, pp;
    if (L && L.packedAttacks) {
      // SoulGold v1.2.1: four 11-bit moves (the fourth across the third and fourth u16), PP in 7-bit fields of a u32.
      const w = [0, 1, 2, 3].map(k => u16(buf, o + (L.plainBox || 0x20) + 0x0c + k * 2));
      moves = [w[0] & 0x7ff, w[1] & 0x7ff, w[2] & 0x7ff, ((w[2] >>> 11) | (w[3] << 5)) & 0x7ff];
      const ppWord = u32(buf, o + (L.plainBox || 0x20) + 0x14);
      pp = [0, 1, 2, 3].map(k => (ppWord >>> (7 * k)) & 0x7f);
    } else {
      moves = [A[0] & 0x7ff, (A[0] >>> 16) & 0x7ff, A[1] & 0x7ff, (A[1] >>> 16) & 0x7ff];
      pp = [A[2] & 0x7f, (A[2] >>> 8) & 0x7f, (A[2] >>> 16) & 0x7f, (A[2] >>> 24) & 0x7f];
    }
    // Records keep EVs and IVs as HP, ATK, DEF, SPEED, SP.ATK, SP.DEF; the summary shows
    // HP, ATK, DEF, SP.ATK, SP.DEF, SPEED, so both lists come out in the summary's order.
    const evRaw = [0, 1, 2, 3, 4, 5].map(k => (k < 4 ? (E[0] >>> (k * 8)) & 0xff : (E[1] >>> ((k - 4) * 8)) & 0xff));
    const evs = [evRaw[0], evRaw[1], evRaw[2], evRaw[4], evRaw[5], evRaw[3]];
    const ivWord = M[1] >>> 0;
    const ivRaw = [0, 1, 2, 3, 4, 5].map(k => (ivWord >>> (5 * k)) & 0x1f);
    const ivs = [ivRaw[0], ivRaw[1], ivRaw[2], ivRaw[4], ivRaw[5], ivRaw[3]];
    const abilityNum = (ivWord >>> 31) & 1;
    const pokerus = M[0] & 0xff;
    const metLevel = (M[0] >>> 8) & 0x7f;

    // A Mint (the expansion) XORs its nature into +0x12's bits above the language.
    const pidNature = pers % 25;
    let nature = pidNature ^ ((buf[o + 0x12] & 0xff) >>> 3);
    if (nature >= 25) nature = pidNature;

    const level = buf[o + (L && L.level != null ? L.level : 0x54)];
    const hp = u16(buf, o + (L && L.hp != null ? L.hp : 0x56)) & (L && L.hpBits ? ((1 << L.hpBits) - 1) : 0xffff);
    const maxHp = u16(buf, o + (L && L.maxHp != null ? L.maxHp : 0x58));
    const stats = L && L.hasStats === false
      ? [hp, 0, 0, 0, 0, 0]
      : L && L.statsOff
        ? [hp, ...L.statsOff.map(k => u16(buf, o + k))]
        : [hp, u16(buf, o + 0x5a), u16(buf, o + 0x5c), u16(buf, o + 0x60), u16(buf, o + 0x62), u16(buf, o + 0x5e)];
    const status = (u32(buf, o + (L && L.status != null ? L.status : 0x50)) >>> ((L && L.statusShift) || 0)) & ((L && L.statusMask) || 0xffffffff);
    let shiny = ((ot & 0xffff) ^ (ot >>> 16) ^ (pers & 0xffff) ^ (pers >>> 16)) < (L && L.shinyBelow ? L.shinyBelow : 8);
    // A game whose forced-shiny bit flips the answer (SoulGold's +0x1F bit 6).
    if (L && L.shinyModifier) shiny = shiny !== !!(buf[o + L.shinyModifier] & 0x40);

    return {
      personality: pers, species,
      name: names[species] || ('#' + species),
      level, hp, maxHp, stats, ivs, evs, nature: NATURES[nature] || ('#' + nature), natureId: nature,
      abilityNum, moves, pp, item, exp, friendship, ball, pokerus, metLevel, status, shiny,
      egg: !!(buf[o + (L && L.flags != null ? L.flags : 0x13)] & (L && L.eggMask != null ? L.eggMask : 4)),
    };
  }

  /** A record that looks like a party member, at `o`. */
  function recordAt(buf, o) {
    const L = addr.partyMonLayout || null;
    const size = (L && L.size) || 100;
    if (o + size > buf.length) return null;
    let species, level, hp, maxHp;
    if (addr.plainParty) {
      const box = (L && L.plainBox) || 0x20;
      species = u32(buf, o + box) & (L && L.speciesMask != null ? L.speciesMask : 0xffff);
      level = buf[o + (L && L.level != null ? L.level : 0x54)];
      hp = u16(buf, o + (L && L.hp != null ? L.hp : 0x56)) & (L && L.hpBits ? ((1 << L.hpBits) - 1) : 0xffff);
      maxHp = u16(buf, o + (L && L.maxHp != null ? L.maxHp : 0x58));
    } else {
      if (!(buf[o + 0x13] & 2)) return null;   // hasSpecies
      const s = substructs(buf, o);
      const chk = u16(buf, o + 0x1c);
      if (s.sum8 !== chk && s.sum16 !== chk) return null;
      species = s.sub[0][0] & addr.speciesMask;
      level = buf[o + 0x54]; hp = u16(buf, o + 0x56); maxHp = u16(buf, o + 0x58);
    }
    if (species < 1 || species > 2000) return null;
    if (level < 1 || level > 100) return null;
    if (maxHp < 1 || maxHp > 999 || hp > maxHp) return null;
    return { species, level, hp, maxHp };
  }

  /**
   * Looks for the party anywhere in EWRAM: a run of records 100 bytes apart, each one
   * passing the record check. The longest run wins; its address is gPlayerParty and the
   * count byte sits just before it in SaveBlock1 (the games' own layout).
   */
  function scanParty() {
    if (found) return found;
    const ew = read(0x02000000, 0x40000);
    const stride = addr.monStride || 100;
    let best = null;
    for (let o = 0; o + stride <= ew.length; o += 4) {
      const first = recordAt(ew, o);
      if (!first) continue;
      let run = 1;
      while (run < 6 && recordAt(ew, o + run * stride)) run++;
      // SaveBlock1 keeps the party count 0x238 (Emerald / expansion) or 0x38 (FireRed)
      // bytes before the party; a run whose count agrees wins over a longer stray one.
      const countBefore = stride === 100 && [0x238, 0x38].some(k => o >= k && ew[o - k] === run);
      const score = run + (countBefore ? 10 : 0);
      if (!best || score > best.score) best = { party: 0x02000000 + o, count: run, score };
      if (run === 6) break;
    }
    if (!best) return null;
    found = { party: best.party, count: best.count, by: 'scan' };
    return found;
  }

  function validRun(at, n) {
    if (!(n >= 1 && n <= 6)) return false;
    const stride = addr.monStride || 100;
    const b = read(at, n * stride);
    for (let i = 0; i < n; i++) if (!recordAt(b, i * stride)) return false;
    return true;
  }

  let scannedAt = 0;
  // Gen 2 stats come as HP, Attack, Defense, Speed, Sp. Atk, Sp. Def in RAM; the summary's
  // table wants HP, Attack, Defense, Sp. Atk, Sp. Def, Speed, so both lists are reordered.
  const gbBe16 = (b, o) => (b[o] << 8) | b[o + 1];
  function summaryOrder(v) { return [v[0], v[1], v[2], v[4], v[5], v[3]]; }

  // A Game Boy party struct, 48 bytes (Crystal: species +0, moves +2, EXP +8, stat exp +11, DVs +21,
  // PP +23, level +31, status +32, HP +34, max HP +36, the five stats from +38; Polished Crystal moves
  // the DVs to +17, adds a nature +20 and a form byte +21, and its PP to +22).
  function partyMonGen2(raw, o, egg) {
    const species = raw[o];
    if (!species || species === 0xff) return null;
    const level = raw[o + 31];
    if (level < 1 || level > 100) return null;
    const id = g2.polished ? species | ((raw[o + 21] & 0x20) ? 0x100 : 0) : species;
    const dvs = g2.polished
      ? polishedDvs(raw[o + 17], raw[o + 18], raw[o + 19])
      : crystalDvs(raw[o + 21], raw[o + 22]);
    const evs = summaryOrder(Array.from({ length: 6 }, (_, k) => g2.polished ? raw[o + 11 + k]
      : (k < 5 ? gbBe16(raw, o + 11 + 2 * k) : gbBe16(raw, o + 19))));
    const stats = summaryOrder(Array.from({ length: 6 }, (_, k) => gbBe16(raw, o + 36 + 2 * k)));
    const nat = g2.polished ? (raw[o + 20] & 0x1f) : -1;
    return {
      species: id,
      name: names[id] || ('#' + id),
      level,
      hp: gbBe16(raw, o + 34), maxHp: gbBe16(raw, o + 36),
      status: raw[o + 32],
      moves: [0, 1, 2, 3].map(k => raw[o + 2 + k]),
      pp: [0, 1, 2, 3].map(k => raw[o + (g2.polished ? 22 : 23) + k] & 0x3f),
      item: raw[o + 1],
      egg: g2.polished ? !!(raw[o + 21] & 0x40) : egg,
      exp: (raw[o + 8] << 16) | (raw[o + 9] << 8) | raw[o + 10],
      stats, ivs: dvs, evs,
      nature: nat >= 0 && nat < 25 ? (natureNames ? natureNames[nat] : NATURES[nat]) : '—',
      abilityNum: 0,
      friendship: null,
      shiny: g2.polished ? false : crystalShiny(raw[o + 21], raw[o + 22]),
    };
  }

  // Gen 2's four DVs (Attack | Defense, Speed | Special) in the summary's order; HP's is their low bits.
  function crystalDvs(b0, b1) {
    const atk = (b0 >> 4) & 15, def = b0 & 15, spe = (b1 >> 4) & 15, spc = b1 & 15;
    const hp = ((atk & 1) << 3) | ((def & 1) << 2) | ((spe & 1) << 1) | (spc & 1);
    return [hp, atk, def, spc, spc, spe];
  }
  // Polished Crystal's three bytes: HP | Attack, Defense | Speed, Sp. Atk | Sp. Def.
  function polishedDvs(b0, b1, b2) {
    return [(b0 >> 4) & 15, b0 & 15, (b1 >> 4) & 15, (b2 >> 4) & 15, b2 & 15, b1 & 15];
  }
  function crystalShiny(b0, b1) {
    const atk = (b0 >> 4) & 15, def = b0 & 15, spe = (b1 >> 4) & 15, spc = b1 & 15;
    return def === 10 && spe === 10 && spc === 10 && [2, 3, 6, 7, 10, 11, 14, 15].includes(atk);
  }

  function partyGen2() {
    const n = read(g2.partyCount, 1)[0];
    if (n < 1 || n > 6) return [];
    const raw = read(g2.partyMons, n * 48);
    const speciesList = g2.partySpecies ? read(g2.partySpecies, 6) : null;
    const out = [];
    for (let i = 0; i < n; i++) {
      const mon = partyMonGen2(raw, i * 48, speciesList ? speciesList[i] === 0xfd : false);
      if (mon) out.push(mon);
    }
    return out;
  }

  // Gen 2 bags: a count byte then {id, qty} pairs, each list ending in 0xFF. Polished Crystal keeps
  // medicine and berries in their own lists, key items as a 0-terminated list of 0x200 + n, and a bit
  // per TM / HM (the same ids English Crystal's TMs have).
  function gen2Pairs(at, max) {
    if (!(at > 0)) return null;
    const raw = read(at, 2 + 2 * max);
    const n = raw[0];
    if (n > max || raw[1 + 2 * n] !== 0xff) return null;
    const out = [];
    for (let i = 0; i < n; i++) {
      const id = raw[1 + i * 2], qty = raw[2 + i * 2];
      if (!id || !qty) continue;
      out.push({ id, name: (opts.items && opts.items[id]) || ('#' + id), qty });
    }
    return out;
  }
  function bagGen2() {
    const out = [];
    const items = gen2Pairs(g2.numItems, g2.polished ? 75 : 60);
    if (!items) return [];
    const balls = gen2Pairs(g2.numBalls, g2.polished ? 25 : 60) || [];
    const tms = gen2Tms();
    let keys = [];
    if (g2.polished && g2x && sram()) {
      const sb = sram();
      const pairsAt = (at, max) => {
        const n = sb[at]; if (n > max) return [];
        const res = [];
        for (let i = 0; i < n; i++) {
          const id = sb[at + 1 + i * 2], qty = sb[at + 2 + i * 2];
          if (!id || !qty) continue;
          res.push({ id, name: (opts.items && opts.items[id]) || ('#' + id), qty });
        }
        return res;
      };
      const its = pairsAt(G2SRAM.numItems, 75).concat(pairsAt(G2SRAM.numMedicine, 37));
      const bls = pairsAt(G2SRAM.numBalls, 25), brs = pairsAt(G2SRAM.numBerries, 31);
      const tmList = [];
      for (let i = 0; i < g2x.tmhms.length; i++) {
        const tm = g2x.tmhms[i];
        if (!((sb[G2SRAM.tms + (i >> 3)] >> (i & 7)) & 1)) continue;
        const baseNm = opts.lang === 'en' ? tm.key : (tm.kind === 'HM' ? '秘传学习器' : '招式学习器') + String(tm.no).padStart(2, '0');
        const mn = tm.move != null && moves[tm.move] ? moves[tm.move].name : tm.moveEn;
        const nm = mn ? (baseNm + ' · ' + mn) : baseNm;
        tmList.push({ id: 1000 + i, name: nm, qty: 1, move: tm.move, moveName: mn, tm: tm.key });
      }
      const ky = [];
      const kRaw = sb.subarray(G2SRAM.keyItems, G2SRAM.keyItems + 38);
      for (let i = 0; i < 38 && kRaw[i]; i++) {
        const k = (g2x.keyItems || []).find((x) => x.index === kRaw[i]);
        if (k) ky.push({ id: 2000 + k.index, name: k.name, qty: 1 });
      }
      out.push({ pocket: 0, name: 'ITEMS', capacity: 75, items: its });
      out.push({ pocket: 1, name: 'POKé BALLS', capacity: 25, items: bls });
      out.push({ pocket: 2, name: 'TM / HM', capacity: g2x.tmhms.length, items: tmList });
      out.push({ pocket: 3, name: 'BERRIES', capacity: 31, items: brs });
      out.push({ pocket: 4, name: 'KEY ITEMS', capacity: 38, items: ky });
      return out;
    }
    if (g2.polished) {
      const med = gen2Pairs(g2.numMedicine, 37) || [];
      const berries = gen2Pairs(g2.numBerries, 31) || [];
      const keyRaw = read(g2.numKeyItems, 39);
      const kn = keyRaw.indexOf(0);
      keys = Array.from({ length: kn < 0 ? 0 : kn }, (_, i) => {
        const id = 0x200 + keyRaw[i];
        return { id, name: (opts.items && opts.items[id]) || ('#' + id), qty: 1 };
      });
      out.push({ pocket: 0, name: 'ITEMS', capacity: 75, items: items.concat(med) });
      out.push({ pocket: 1, name: 'POKé BALLS', capacity: 25, items: balls });
      out.push({ pocket: 2, name: 'TM / HM', capacity: tms.length, items: tms });
      out.push({ pocket: 3, name: 'BERRIES', capacity: 31, items: berries });
      out.push({ pocket: 4, name: 'KEY ITEMS', capacity: 39, items: keys });
      return out;
    }
    const keyRaw = read(g2.numKeyItems, 2 + 60);
    const kn = keyRaw[0];
    const keyOk = kn <= 60 && keyRaw[1 + kn] === 0xff;
    keys = keyOk ? Array.from({ length: kn }, (_, i) => {
      const id = keyRaw[1 + i];
      return { id, name: (opts.items && opts.items[id]) || ('#' + id), qty: 1 };
    }).filter(x => x.id) : [];
    out.push({ pocket: 0, name: 'ITEMS', capacity: 60, items });
    out.push({ pocket: 1, name: 'KEY ITEMS', capacity: 60, items: keys });
    out.push({ pocket: 2, name: 'POKé BALLS', capacity: 60, items: balls });
    out.push({ pocket: 3, name: 'TM / HM', capacity: tms.length, items: tms });
    return out.filter(p => p.items.length || p.pocket < 3);
  }
  function gen2Tms() {
    const tms = opts.tmItems;
    if (!tms || !g2.tmsHms) return [];
    const out = [];
    // Crystal keeps a quantity per TM / HM; Polished Crystal a bit per one (a TM is permanent there).
    const raw = read(g2.tmsHms, g2.polished ? Math.ceil(tms.length / 8) : tms.length);
    for (let i = 0; i < tms.length; i++) {
      const have = g2.polished ? ((raw[i >> 3] >> (i & 7)) & 1) : raw[i];
      if (!have) continue;
      const id = tms[i];
      out.push({ id, name: (opts.items && opts.items[id]) || ('#' + id), qty: g2.polished ? 1 : Math.min(have, 99) });
    }
    return out;
  }

  // Gen 1's text: A-Z 0x80, a-z 0xA0, digits 0xF6, space 0x7F, the usual punctuation.
  const GEN1_CHARS = (() => {
    const t = new Array(256).fill(null);
    for (let i = 0; i < 26; i++) { t[0x80 + i] = String.fromCharCode(65 + i); t[0xa0 + i] = String.fromCharCode(97 + i); }
    for (let i = 0; i < 10; i++) t[0xf6 + i] = String(i);
    Object.assign(t, { 0x7f: ' ', 0x9a: '(', 0x9b: ')', 0x9c: ':', 0x9d: ';', 0x9e: '[', 0x9f: ']',
      0xe0: "'", 0xe3: '-', 0xe6: '?', 0xe7: '!', 0xe8: '.', 0xf2: '.', 0xf3: '/', 0xf4: ',',
      0xf5: '♀', 0xef: '♂', 0x75: '…', 0x54: 'POKé', 0xba: 'é' });
    return t;
  })();
  function gen1Text(bytes) {
    let s = '';
    for (const b of bytes) { if (b === 0x00 || b === 0x50) break; const c = GEN1_CHARS[b]; if (c) s += c; }
    return s.trim();
  }
  const be16 = (b, o) => ((b[o] & 0xff) << 8) | (b[o + 1] & 0xff);
  function gen1DexOf(internal) {
    const t = opts.gen1dex;
    return Array.isArray(t) ? (t[internal] | 0) : internal;
  }
  function partyGen1() {
    try {
      const n = Math.min(read(addr.partyCount, 1)[0], 6);
      const size = addr.partyMonSize || 44;
      const raw = read(addr.partyMons, 6 * size);
      const nicks = read(addr.partyMons + 6 * (size + addr.nameLen), 6 * addr.nameLen);
      const out = [];
      for (let i = 0; i < n; i++) {
        const o = i * size;
        const species = gen1DexOf(raw[o]);
        const level = raw[o + 33];
        if (!species || level < 1 || level > 100) continue;
        const statExp = [0, 1, 2, 3, 4].map(k => be16(raw, o + 17 + k * 2));
        out.push({
          personality: ((species << 24) ^ (be16(raw, o + 17) << 8) ^ raw[o + 27]) >>> 0,
          species, name: gen1Text(nicks.subarray(i * addr.nameLen, (i + 1) * addr.nameLen)) || names[species] || ('#' + species),
          level, hp: be16(raw, o + 1), maxHp: be16(raw, o + 34),
          stats: [be16(raw, o + 34), be16(raw, o + 36), be16(raw, o + 38), be16(raw, o + 42), be16(raw, o + 42), be16(raw, o + 40)],
          status: raw[o + 4], moves: [0, 1, 2, 3].map(k => raw[o + 8 + k]), pp: [0, 1, 2, 3].map(k => raw[o + 29 + k] & 0x3f),
          ivs: [0, 0, 0, 0, 0, 0], evs: statExp, nature: '', natureId: -1, abilityNum: 0, item: 0,
          exp: ((raw[o + 14] << 16) | (raw[o + 15] << 8) | raw[o + 16]) >>> 0,
          friendship: 0, shiny: false, egg: false, gen1: true,
        });
      }
      return out;
    } catch (e) { return []; }
  }
  function bagGen1() {
    try {
      const n = Math.min(read(addr.bagCount, 1)[0], addr.bagSlots || 20);
      const raw = read(addr.bagCount + 1, (addr.bagSlots || 20) * 2);
      const items = [];
      for (let i = 0; i < n; i++) {
        const id = raw[2 * i];
        if (!id || id === 0xff) break;
        items.push({ id, name: itemNames[id] || ('#' + id), qty: raw[2 * i + 1] });
      }
      return [{ pocket: 0, name: 'ITEMS', capacity: addr.bagSlots || 20, items }];
    } catch (e) { return []; }
  }
  function moneyGen1() {
    try {
      const b = read(addr.money, 3);
      return ((b[0] >> 4) * 10 + (b[0] & 15)) * 10000 + ((b[1] >> 4) * 10 + (b[1] & 15)) * 100 + ((b[2] >> 4) * 10 + (b[2] & 15));
    } catch (e) { return null; }
  }
  function mapSectionGen1() {
    try {
      const id = read(addr.curMap, 1)[0];
      const p = placeNames[id];
      return { id, name: (p && p.name) || null, group: 0, number: id };
    } catch (e) { return null; }
  }
  function gen1DexBits(at) {
    try {
      const b = read(at, 19);
      const out = [];
      for (let n = 1; n <= (addr.dexCount || 151); n++) {
        const i = n - 1;
        if (b[i >> 3] & (1 << (i & 7))) out.push(n);
      }
      return out;
    } catch (e) { return []; }
  }
  function battleMonGen1(raw) {
    const sp = gen1DexOf(raw[0]);
    if (!sp) return null;
    return { species: sp, name: names[sp] || ('#' + sp), level: raw[14], hp: be16(raw, 1), maxHp: be16(raw, 15),
      status: raw[4], type1: raw[5], type2: raw[6], moves: [0, 1, 2, 3].map(k => raw[8 + k]),
      pp: [0, 1, 2, 3].map(k => raw[25 + k] & 0x3f) };
  }

  function party() {
    if (gen1) return partyGen1();
    if (gen2) return partyGen2();
    // The profile's own addresses: count, then every record must check out.
    const n = read(addr.partyCount, 1)[0];
    if (validRun(addr.party, n)) {
      found = { party: addr.party, count: n, by: 'table' };
    } else if (Date.now() - scannedAt > 1000) {
      // Not there (a hack whose EWRAM moved, or a game before its save is in): scan,
      // and never keep a run that stops checking out.
      scannedAt = Date.now();
      found = null;
      scanParty();
    }
    if (!found || !validRun(found.party, found.count)) return [];
    const stride = addr.monStride || 100;
    const b = read(found.party, found.count * stride);
    return Array.from({ length: found.count }, (_, i) => decodeMon(b, i * stride));
  }

  /** The profile's own party, strictly: 1 to 6 records that decode at its addresses, never
   * scanParty's fallback. BEST EFFORT tries a profile with this before trusting it. */
  function peekParty() {
    if (gen2) return null;
    try {
      const n = read(addr.partyCount, 1)[0];
      if (!(n >= 1 && n <= 6)) return null;
      const stride = addr.monStride || 100;
      const b = read(addr.party, n * stride);
      const out = [];
      for (let i = 0; i < n; i++) {
        const r = recordAt(b, i * stride);
        if (!r) return null;
        out.push({ species: r.species, level: r.level, hp: r.hp, maxHp: r.maxHp });
      }
      return out;
    } catch (e) { return null; }
  }

  function money() {
    if (gen1) return moneyGen1();
    if (gen2) {
      const raw = read(g2.money, 3);
      return (raw[0] << 16) | (raw[1] << 8) | raw[2];
    }
    try {
      if (addr.moneyOff === undefined) return null;
      const sb1p = u32(read(addr.saveBlock1Ptr, 4), 0);
      const sb2p = u32(read(addr.saveBlock2Ptr, 4), 0);
      if (!sb1p || !sb2p) return null;
      const key = u32(read(sb2p + addr.encryptionKeyOff, 4), 0);
      return (u32(read(sb1p + addr.moneyOff, 4), 0) ^ key) >>> 0;
    } catch { return null; }
  }

  /**
   * gMapHeader.regionMapSectionId (+0x14, a u16 on the games whose table is wide) and the
   * section's name from the game's own map-section table. The map's group / number are
   * SaveBlock1's position (x, y, group, number at +4 / +5).
   */
  function mapSection() {
    if (gen1) return mapSectionGen1();
    if (gen2) {
      // wMapGroup / wMapNumber (bank 1); a SPECIAL landmark reads the backup map's, as the town map does.
      const group = read(g2.mapGroup, 1)[0], number = read(g2.mapNumber, 1)[0];
      let lm = mapLandmarks ? mapLandmarks[group * 256 + number] : null;
      if (!lm) {
        const bg = read(g2.backupMapGroup, 2);
        lm = mapLandmarks ? mapLandmarks[bg[0] * 256 + bg[1]] : null;
      }
      const place = lm != null ? placeNames[lm] : null;
      return { id: lm || 0, name: (place && place.name) || (typeof place === 'string' ? place : null), group, number };
    }
    try {
      const mh = addr.mapHeader;
      if (!mh) return null;
      const b = read(mh, 0x18);
      const id = addr.mapSecWide ? u16(b, 0x14) : b[0x14];
      let group = null, number = null;
      const sb1p = u32(read(addr.saveBlock1Ptr, 4), 0);
      if (sb1p) {
        const pos = read(sb1p + (addr.saveBlock1PosOff || 0), 6);
        group = pos[4]; number = pos[5];
      }
      const place = addr.mapLabel || placeNames[id];
      return { id, name: addr.mapLabel || (place && place.name) || (typeof place === 'string' ? place : null), group, number };
    } catch { return null; }
  }

  // struct BattlePokemon (vanilla / FireRed / Emerald): species +0, the five stats +2, moves +0xC,
  // type1 / type2 +0x21 / +0x22, PP +0x24, HP +0x28, level +0x2A, max HP +0x2C, status +0x4C.
  function battleMon(i) {
    const V = { size: 0x58, moves: 0x0c, type1: 0x21, type2: 0x22, pp: 0x24, hp: 0x28, level: 0x2a,
      maxHp: 0x2c, status: 0x4c, ability: 0x20, abilityU16: false, item: 0x2e, personality: 0x48,
      otId: 0x54, stages: 0x18, stats: 0x02 };
    const B = Object.assign(V, addr.battleMonLayout || {});
    const o = addr.battleMons + i * B.size;
    const b = read(o, B.size);
    const species = u16(b, 0);
    if (!species) return null;
    const abilities = B.abilityU16 ? [u16(b, B.ability), (u16(b, B.ability) >>> 0)] : [b[B.ability], 0];
    return {
      species,
      name: names[species] || ('#' + species),
      level: b[B.level],
      hp: u16(b, B.hp), maxHp: u16(b, B.maxHp),
      status: u32(b, B.status),
      // The battle struct keeps the same 0-based type ids as the tables (Grass 12, Rock 5).
      type1: b[B.type1],
      type2: b[B.type2] !== b[B.type1] ? b[B.type2] : -1,
      moves: [0, 1, 2, 3].map(k => u16(b, B.moves + k * 2)),
      pp: [0, 1, 2, 3].map(k => b[B.pp + k]),
      // attack, defense, speed, sp. atk, sp. def (u16 each)
      stats: [0, 1, 2, 3, 4].map(k => u16(b, B.stats + k * 2)),
      // the ability (a byte, or expansion's u16), the seven stat stages (s8), the held item
      ability: abilities[0],
      stages: [0, 1, 2, 3, 4, 5, 6].map(k => (b[B.stages + k] << 24) >> 24),
      item: u16(b, B.item),
      personality: u32(b, B.personality),
    };
  }

  // A Game Boy battle: wBattleMon is the player's Pokémon, wEnemyMon the foe's; wBattleMode 1 is a
  // wild battle, 2 a trainer's. The battle structs keep the five stats in Gen 3's order and the type
  // ids of their own game's table (Crystal's 0-9 + 20-27, Polished Crystal's 0-17 with Fairy).
  function battleMonGen2(bytes) {
    const species = bytes[0];
    if (!species || species === 0xff) return null;
    const b = g2.polished;
    const level = bytes[b ? 16 : 13];
    if (level < 1 || level > 100) return null;
    const id = b ? species | ((bytes[10] & 0x20) ? 0x100 : 0) : species;
    const t1 = bytes[b ? 33 : 30], t2 = bytes[b ? 34 : 31];
    const hp = gbBe16(bytes, b ? 19 : 16), maxHp = gbBe16(bytes, b ? 21 : 18);
    const stats = [0, 1, 2, 3, 4].map(k => gbBe16(bytes, (b ? 23 : 20) + k * 2));
    // A struct the game hasn't filled yet (the seconds before a Pokémon is sent out) reads as
    // 0xFFFF fields: no card rather than 32639 HP on screen.
    if (maxHp < 1 || maxHp > 999 || hp > maxHp || stats.some(v => v > 999)) return null;
    return {
      species: id,
      name: names[id] || ('#' + id),
      level,
      hp, maxHp,
      status: bytes[b ? 17 : 14],
      type1: t1,
      type2: t2 !== t1 ? t2 : -1,
      moves: [0, 1, 2, 3].map(k => bytes[2 + k]),
      pp: [0, 1, 2, 3].map(k => bytes[(b ? 11 : 8) + k] & 0x3f),
      stats,
      item: bytes[1],
    };
  }

  // A translated rebuild moves wBattleMon (the Chinese Polished Crystal keeps it at C745, the app's
  // table has C4A5), so the player's battler is also found by the party slot that is out: the same
  // species, level and first two moves in WRAM bank 0. The table's own address answers first.
  function findPlayerBattleMon() {
    const team = partyGen2();
    let idx = 0;
    try { idx = read(g2.curBattleMon, 1)[0]; } catch (e) { idx = 0; }
    const mon = team[idx] || team[0];
    if (!mon) return null;
    const b = read(0xc000, 0x1000);
    const lvAt = g2.polished ? 16 : 13;
    for (let i = 0; i + g2.battleMonSize <= b.length; i++) {
      if (b[i] !== (mon.species & 0xff) || b[i + lvAt] !== mon.level) continue;
      if (b[i + 2] !== mon.moves[0] || b[i + 3] !== mon.moves[1]) continue;
      return battleMonGen2(b.subarray(i, i + g2.battleMonSize));
    }
    return null;
  }

  /**
   * MISSIONS: the app's MissionTable (web/data/missions.json), read from the running ROM and the save by its
   * own addresses. Layout 0 is Unbound's Mission Log (a pointer table of 16-byte records, states from vars),
   * 1 the expansion's quest menu (28-byte records, five bits a quest in SaveBlock2), 2 a list of records with
   * an unlock and a done flag (Odyssey / Rhythm). Names and texts are the ROM's own Gen 3 text.
   */
  function missions() {
    const t = opts.missions;
    if (!t) return null;
    try {
      const sb1 = t.saveBlock1Ptr ? u32(read(t.saveBlock1Ptr, 4), 0) : 0;
      const sb2 = t.saveBlock2Ptr ? u32(read(t.saveBlock2Ptr, 4), 0) : 0;
      const out = [];
      const text = ptr => (ptr ? g3Text(read(ptr, 96)) : '');
      if (t.layout === 1) {
        const n = t.maxCount || 68;
        const bits = sb2 && t.questBitsOff ? read(sb2 + t.questBitsOff, Math.ceil(n * 5 / 8) + 2) : null;
        for (let i = 0; i < n; i++) {
          const o = t.table + i * 28;
          const namePtr = u32(read(o, 4), 0);
          if (!namePtr) break;
          const st = [0, 1, 2, 3].map(k => {
            const b = i * 5 + k;
            return bits ? (bits[b >> 3] >> (b & 7)) & 1 : 0;
          });
          if (!st.some(Boolean)) continue;
          out.push({ index: i, name: text(namePtr), text: text(u32(read(o + 4, 4), 0)),
            state: st[3] ? 'done' : st[2] ? 'reward' : st[1] ? 'active' : 'unlocked', done: !!st[3] });
        }
      } else if (t.layout === 2) {
        const lists = [{ table: t.table, count: t.maxCount || 0 }]
          .concat((t.moreTables || []).map((tb, k) => ({ table: tb, count: (t.moreCounts || [])[k] || 0 })));
        const flags = t.flagsAddr ? read(t.flagsAddr, Math.ceil((t.flagsCount || 0x1000) / 8) + 1) : null;
        const flagAt = f => {
          if (flags && f >= (t.flagsFirst || 0)) {
            const i = f - (t.flagsFirst || 0);
            return !!(flags[i >> 3] & (1 << (i & 7)));
          }
          if (sb1) {
            const b = read(sb1 + (t.lowFlagsOff || 0) + (f >> 3), 1)[0];
            return !!(b & (1 << (f & 7)));
          }
          return false;
        };
        const stride = t.recordStride || 16;
        for (const L of lists) {
          for (let i = 0; i < L.count; i++) {
            const b = read(L.table + i * stride, stride);
            const namePtr = u32(b, t.nameOff || 0);
            if (!namePtr) break;
            const unlock = u16(b, t.unlockOff || 0), done = u16(b, t.doneOff || 0);
            if (!flagAt(unlock)) continue;
            const isDone = flagAt(done);
            out.push({ index: i, name: text(namePtr), text: text(u32(b, t.textOff || 4)),
              state: isDone ? 'done' : 'active', done: isDone });
          }
        }
      } else {
        const lowVars = sb1 && t.lowVarsOff ? read(sb1 + t.lowVarsOff, (t.varsCount || 0x200) * 2) : null;
        const vars = t.varsAddr ? read(t.varsAddr, (t.varsCount || 0x200) * 2) : null;
        const varAt = id => {
          if (vars && id >= (t.varsFirst || 0)) return u16(vars, (id - (t.varsFirst || 0)) * 2);
          if (lowVars && id >= 0x4000) return u16(lowVars, (id - 0x4000) * 2);
          return 0;
        };
        for (let i = 0; i < (t.maxCount || 84); i++) {
          const p = u32(read(t.table + i * 4, 4), 0);
          if (!p) break;
          const b = read(p, 16);
          const namePtr = u32(b, 0);
          if (!namePtr) break;
          const v = varAt(u16(b, 4));
          const activeAt = b[6], rewardAt = b[7], doneAt = b[8];
          if (v < activeAt) continue;
          const state = v >= doneAt ? 'done' : rewardAt !== 0 && v >= rewardAt ? 'reward' : 'active';
          out.push({ index: i, name: text(namePtr), text: '', state, done: state === 'done' });
        }
      }
      return out;
    } catch (e) { return []; }
  }

  function battle() {
    if (gen1) { try { const mode = read(addr.battle, 1)[0]; if (mode !== 1 && mode !== 2) return null; const you = battleMonGen1(read(addr.battleMon, 29)); const foe = battleMonGen1(read(addr.enemyMon, 29)); if (!you && !foe) return null; return { flags: mode === 2 ? 8 : 0, battlers: 2, trainer: mode === 2, you, foe, mons: [you, foe] }; } catch (e) { return null; } }
    if (gen2) {
      try {
        const mode = read(g2.battleMode, 1)[0];
        if (mode !== 1 && mode !== 2) return null;
        let you = battleMonGen2(read(g2.battleMon, g2.battleMonSize));
        // The Chinese Polished Crystal moved wBattleMon (C745, not the English table's C4A5): when the
        // table's slot doesn't hold the party's active battler, find it in WRAM bank 0 by the party
        // mon's species, level and first two moves. (A wrong slot's bytes can be a valid-looking mon.)
        let active = null;
        try { const team = partyGen2(); const idx = read(g2.curBattleMon, 1)[0]; active = team[idx] || team[0] || null; } catch (e) {}
        const sameMon = (b, p) => !!(b && p && b.species === p.species && b.level === p.level
          && (b.moves || []).slice(0, 2).join(',') === (p.moves || []).slice(0, 2).join(','));
        if (!you || you.species > g2.speciesCount || (active && !sameMon(you, active))) you = findPlayerBattleMon() || you;
        const foe = battleMonGen2(read(g2.enemyMon, g2.battleMonSize));
        if (!you && !foe) return null;
        return { flags: mode === 2 ? 8 : 0, battlers: 2, trainer: mode === 2, you, foe, mons: [you, foe] };
      } catch { return null; }
    }
    try {
      const flags = u32(read(addr.battleTypeFlags, 4), 0);
      if (!flags) return null;
      const n = read(addr.battlersCount, 1)[0];
      const mons = [];
      for (let i = 0; i < Math.min(n, 4); i++) mons.push(battleMon(i));
      return {
        flags, battlers: n, trainer: !!(flags & 0x8),
        you: mons[0] || null, foe: mons[1] || null, mons,
      };
    } catch { return null; }
  }

  // gBagPockets: { ItemSlot *itemSlots; u8 capacity; } per pocket (8 bytes each).
  // A stack's quantity is XORed with the save key's low half.
  function bag() {
    if (gen1) return bagGen1();
    if (gen2) return bagGen2();
    try {
      const sb2p = u32(read(addr.saveBlock2Ptr, 4), 0);
      const key = sb2p ? (u32(read(sb2p + addr.encryptionKeyOff, 4), 0) & 0xffff) : 0;
      const p = read(addr.bagPockets, 8 * addr.bagPocketCount);
      const out = [];
      for (let i = 0; i < addr.bagPocketCount; i++) {
        const ptr = u32(p, i * 8), cap = p[i * 8 + 4];
        if (!ptr || !cap || cap > 500) continue;
        const slots = read(ptr, cap * 4);
        const items = [];
        for (let j = 0; j < cap; j++) {
          const id = u16(slots, j * 4);
          if (!id) continue;
          const qty = (u16(slots, j * 4 + 2) ^ key) & 0xffff;
          items.push({ id, name: itemNames[id] || ('#' + id), qty });
        }
        out.push({ pocket: i, name: (addr.pockets && addr.pockets[i]) || ('POCKET ' + i), capacity: cap, items });
      }
      return out;
    } catch { return []; }
  }

  /**
   * The Pokédex's seen bits: the games' struct Pokedex in SaveBlock2 (seen at +0x5C, 52
   * bytes = 411 species) or, in the expansion, SaveBlock1's own array (Pokedex.kt's
   * DexFlags + wishes.toml's +0x359C). The bit index is the game's dex number: the
   * internal species id in Gen 3, and the species id itself in the expansion.
   */
  /**
   * A trainer: gTrainers' 0x28-byte record (name +4, party size +0x20, party pointer +0x24) and
   * its team ({u16 iv, u8 level, pad, u16 species}, then held item / custom moves by the flags).
   */
  // A call of the game's own routine (pk_api_call), only while its depth is safe.
  function syscall(fn, a0, a1, a2, a3) {
    if (!core.has('pk_api_call_safe') || !core.has('pk_api_call')) return null;
    try {
      if (!core.callSafe()) return null;
      const r = core.callGame(fn, a0, a1, a2, a3);
      return r == null ? null : (r | 0);
    } catch (e) { return null; }
  }

  // REPEL / SUPER REPEL / MAX REPEL: the item ids and the steps their gItems entries give.
  const REPEL_STEPS = { 86: 100, 83: 200, 84: 250 };   // Repel / Super Repel / Max Repel

  /**
   * Uses a Repel on the field, the app's FieldItems.repel: the game's own field-lock check, its
   * bag check and removal, then VAR_REPEL_STEP_COUNT. Refused while one is working, as the game does.
   */
  function useRepel(itemId) {
    const f = addr.fieldItems;
    if (!f) return { ok: false, why: 'this game has no field-item table' };
    if (!(itemId in REPEL_STEPS)) return { ok: false, why: 'not a Repel' };
    if (syscall(f.fieldControlsLocked) === null) return { ok: false, why: 'the game is busy (battle or menu)' };
    if ((syscall(f.fieldControlsLocked) & 0xffff) !== 0) return { ok: false, why: 'controls are locked (a menu or script)' };
    if ((syscall(f.varGet, f.repelVar) & 0xffff) !== 0) return { ok: false, why: 'a Repel is still working' };
    if ((syscall(f.checkBagHasItem, itemId, 1) & 0xffff) === 0) return { ok: false, why: 'none in the bag' };
    const left = syscall(f.removeBagItem, itemId, 1);
    if (left === null) return { ok: false, why: 'the game refused the call' };
    syscall(f.varSet, f.repelVar, REPEL_STEPS[itemId]);
    return { ok: true, steps: REPEL_STEPS[itemId] };
  }

  /** True for an item the bag page offers a USE for (the Repels, for now). */
  function canUse(itemId) {
    return !!(addr.fieldItems && (itemId in REPEL_STEPS));
  }

  /** One attacking type (0-based) against a defender's types, as a percentage (100 = 1x). */
  function effectiveness(atkType, defTypes) {
    if (!chart || atkType == null) return 100;
    let m = 100;
    for (const t of defTypes || []) {
      if (t == null || t < 0) continue;
      const row = chart[atkType];
      m = (m * ((row && row[t] != null) ? row[t] : 100)) / 100;
    }
    return Math.round(m);
  }

  /** A move's type in the map's indexing (the expansion's tables are 1-based, the originals' 0-based). */
  function moveType(moveId) {
    const mv = moves && moves[moveId];
    if (!mv) return null;
    return mv.type - (addr.moveTypeBase || 0);
  }

  // Gen 3 splits a move's damage by its type, not the move.
  const PHYSICAL_TYPES = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);

  function moveInfo(id) { return (moves && moves[id]) || null; }

  /** Rough expected damage of one move by `attacker` on `foe` (the app's scoring, without accuracy). */
  function moveScore(attacker, foe, moveId) {
    const mv = moveInfo(moveId);
    if (!mv || !mv.power) return 0;
    const t = moveType(moveId);
    if (t == null) return 0;
    const eff = effectiveness(t, [foe.type1, foe.type2]) / 100;
    if (eff <= 0) return 0;
    const stab = (t === attacker.type1 || t === attacker.type2) ? 1.5 : 1;
    const phys = PHYSICAL_TYPES.has(t);
    const atk = phys ? attacker.stats[0] : attacker.stats[3];
    const def = phys ? foe.stats[1] : foe.stats[4];
    const dmg = Math.floor(((2 * attacker.level / 5 + 2) * mv.power * atk / Math.max(1, def)) / 50 + 2);
    return Math.round(dmg * stab * eff);
  }

  /**
   * The three best things to do now: the turn's moves (expected damage on the foe) and the party
   * members a switch would bring in, each by its own best move.
   */
  function suggestions() {
    const bt = battle();
    if (!bt || !bt.you || !bt.foe) return [];
    const me = bt.you, foe = bt.foe;
    const out = [];
    for (const id of me.moves) {
      if (!id) continue;
      const mv = moveInfo(id);
      if (!mv || !mv.power) continue;
      const score = moveScore(me, foe, id);
      if (score <= 0) continue;
      out.push({ kind: 'move', id, name: mv.name, score,
        eff: effectiveness(moveType(id), [foe.type1, foe.type2]),
        stab: (moveType(id) === me.type1 || moveType(id) === me.type2) });
    }
    const team = party();
    team.forEach((m, i) => {
      if (m.hp <= 0) return;
      if (m.species === me.species && m.level === me.level) return;  // the one already out
      let best = 0, bestName = '';
      for (const id of m.moves) {
        const sc = moveScore({ level: m.level, stats: [m.stats[1], m.stats[2], m.stats[5], m.stats[3], m.stats[4]],
          type1: (types && types.species && types.species[m.species]) ? types.species[m.species][0] : -1,
          type2: (types && types.species && types.species[m.species]) ? types.species[m.species][1] : -1 }, foe, id);
        if (sc > best) { best = sc; bestName = (moveInfo(id) || {}).name || ('#' + id); }
      }
      if (best > 0) out.push({ kind: 'switch', index: i, name: m.name, level: m.level, move: bestName, score: best });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 3);
  }

  /**
   * Starts a wild battle with the game's own script engine (the app's probes do the same):
   * `setwildbattle species, level, 0; dowildbattle; end` poked into free EWRAM, then
   * ScriptContext_SetupScript. Returns false when the game isn't on a field.
   */
  function startWildBattle(species, level) {
    const setup = addr.scriptSetup, ram = addr.battleScriptRam;
    if (!setup || !ram || !core.has('pk_api_write')) return false;
    const script = new Uint8Array([
      0xb6, species & 0xff, (species >> 8) & 0xff, level & 0xff, 0, 0,
      0xb7, 0x02,
    ]);
    if (!core.writeBytes(ram, script)) return false;
    return syscall(setup, ram) !== null;
  }

  /**
   * Which battle menu the player is at: 'action' (FIGHT / BAG / POKéMON / RUN), 'move' (the four
   * moves) or null (an animation, the foe's turn, a sub-screen). The game's own handler pointer
   * says so, so a button is only pressed while that menu is really up.
   */
  function battleState() {
    if (gen1) {
      try {
        const m = read(addr.battle, 1)[0];
        return m === 1 || m === 2 ? 'action' : null;
      } catch (e) { return null; }
    }
    if (gen2) return gen2BattleState();
    const f = addr.battleInput;
    if (!f) return null;
    // Thumb function pointers carry bit 0; the table's are odd (0x08057589 etc.).
    const ctl = u32(read(f.controllerFuncs, 4), 0) & 0xfffffffe;
    if (ctl === (f.chooseAction & 0xfffffffe)) return 'action';
    if (ctl === (f.chooseMove & 0xfffffffe)) return 'move';
    if (f.waitForMonSelection && ctl === (f.waitForMonSelection & 0xfffffffe)) return 'party';
    if (f.completeWhenChoseItem && ctl === (f.completeWhenChoseItem & 0xfffffffe)) return 'bag';
    return null;
  }

  /**
   * Picks an entry by writing the game's own cursor (the app's one-press pick) and returns true;
   * the page then presses A once. `kind` is 'action' (0 FIGHT, 1 BAG, 2 POKéMON, 3 RUN) or 'move'.
   */
  // The _2DMenu the game is drawing, wherever its w2DMenuData sits: a translated rebuild moves the
  // globals (the Chinese Polished Crystal keeps it at CE48, English Crystal at CFA1), so it is found by
  // its own shape and by the filled cursor it has just drawn into the screen's tile map (VRAM 9800 /
  // 9C00), never by an address. {initY, initX, rows, cols, flags1, flags2, offsets, joypad, cursorY,
  // cursorX} is _2DMenuData's 10 bytes.
  const CURSOR_TILE = 0xf0;
  function vramTile(tx, ty) {
    return read(0x9800 + ty * 32 + tx, 1)[0];
  }
  function findBattleMenu() {
    if (read(g2.battleMode, 1)[0] !== 1 && read(g2.battleMode, 1)[0] !== 2) return null;
    for (const at of [0xc000, 0x1d000]) {
      const b = read(at, 0x1000);
      for (let i = 0; i + 10 <= b.length; i++) {
        const y0 = b[i], x0 = b[i + 1], rows = b[i + 2], cols = b[i + 3];
        if (rows < 1 || rows > 4 || cols < 1 || cols > 4 || y0 > 17 || x0 > 19) continue;
        const off = b[i + 6];
        if (off < 0x10 || off > 0x7f) continue;
        const y = b[i + 8], x = b[i + 9];
        if (y < 1 || y > rows || x < 1 || x > cols) continue;
        const tx = x0 + (x - 1) * (off & 0x0f), ty = y0 + (y - 1) * (off >> 4);
        if (tx > 19 || ty > 17) continue;
        if (vramTile(tx, ty) !== CURSOR_TILE) continue;
        const kind = rows === 2 && cols === 2 ? 'action'
          : cols === 1 && rows >= 2 ? 'move' : null;
        if (kind) return { base: at + i, rows, cols, x, y, kind };
      }
    }
    return null;
  }

  /**
   * Gen 1's party menu, or its SWITCH / STATS / CANCEL menu, while one waits for a press (in a battle only) -
   * the app's readGen1PartyMenu: the list has wTopMenuItemY 1, X 0, wCurrentMenuItem = the slot and its filled ▶;
   * the SWITCH menu sits at (0x0C, 0x0C), three rows. An item's "use on which?" (type 1) is not a switch menu.
   */
  function gen1PartyMenu() {
    if (!gen1 || !addr.topMenuItemY || !addr.partyMenuType) return null;
    try {
      const battle = read(addr.battle, 1)[0];
      if (battle !== 1 && battle !== 2) return null;
      const m = read(addr.topMenuItemY, 5);
      const top = m[0], x = m[1], item = m[2], max = m[4];
      const cursorShown = row => row >= 0 && row < 18 && x < 20 &&
        read(addr.tileMap + row * 20 + x, 1)[0] === 0xed;
      if (top === 0x0c && x === 0x0c && max === 2 && item <= 2 && cursorShown(top + 2 * item)) {
        return { submenu: true, cursor: item, forced: false };
      }
      if (top !== 1 || x !== 0 || item > max) return null;
      const count = read(addr.partyCount, 1)[0];
      const type = read(addr.partyMenuType, 1)[0];
      if (!(count >= 1 && count <= 6) || max !== count - 1) return null;
      if (type !== 0 && type !== (addr.battlePartyMenu == null ? 2 : addr.battlePartyMenu)) return null;
      if (!cursorShown(top + 2 * item)) return null;
      return { submenu: false, cursor: item, forced: type === (addr.battlePartyMenu == null ? 2 : addr.battlePartyMenu) };
    } catch (e) { return null; }
  }

  function gen2BattleState() {
    const m = findBattleMenu();
    return m ? m.kind : null;
  }

  function battlePick(kind, index) {
    if (gen1) {
      // Gen 1's HandleMenuInput reads wCurrentMenuItem on A: the action menu's cells are FIGHT / PKéMON /
      // ITEM / RUN (the page's FIGHT / BAG / POKéMON / RUN -> 0 / 2 / 1 / 3); the move list's entries follow it.
      try {
        if (kind === 'action') {
          const cell = [0, 2, 1, 3][index] || 0;
          return writeBytes(addr.currentItem, new Uint8Array([cell]));
        }
        if (kind === 'move') return writeBytes(addr.currentItem, new Uint8Array([index & 3]));
        return false;
      } catch (e) { return false; }
    }
    if (gen2) {
      const m = findBattleMenu();
      if (!m || m.kind !== kind) return false;
      let x = 1, y = index + 1;
      if (kind === 'action') {
        // The game's cells: FIGHT, PKMN / PACK, RUN. The page's buttons are FIGHT, BAG, POKéMON, RUN.
        const cell = [0, 2, 1, 3][index] || 0;
        x = 1 + (cell % 2); y = 1 + Math.floor(cell / 2);
      }
      if (y > m.rows) return false;
      return writeBytes(m.base + 8, new Uint8Array([y, x]));
    }
    const f = addr.battleInput;
    if (!f) return false;
    // The handler addresses in gamedata don't all match this build's RAM, so the state is a
    // hint only: writing the cursor and pressing A is safe while the game waits on that menu,
    // and the page asks for FIGHT before a move.
    const st = battleState();
    if (st && st !== kind) return false;
    const at = kind === 'action' ? f.actionCursor : f.moveCursor;
    const cur = read(at, 4);
    cur[0] = index & 0xff;
    return writeBytes(at, cur);
  }

  /** Writes bytes into the game's memory (EWRAM / IWRAM). */
  function writeBytes(at, bytes) {
    if (!core.has('pk_api_write')) return false;
    return !!core.writeBytes(at, bytes);
  }

  /**
   * FLY, read side only for now: a party member that knows it, whether the map allows taking off,
   * and the sections the game's own Fly map would offer (sMapFlyDestinations filtered by
   * GetMapsecType - the same check the game's menu makes).
   */
  function flyInfo() {
    const f = addr.fly;
    if (!f) return null;
    const team = party();
    const flyer = team.findIndex(m => m.moves.includes(19));
    let allowed = false;
    if (syscall(f.setUpFieldMoveFly) !== null) allowed = (syscall(f.setUpFieldMoveFly) & 0xffff) !== 0;
    const dests = [];
    for (let i = 0; i < f.count; i++) {
      const mapsec = f.firstMapsec + i;
      const t = syscall(f.getMapsecType, mapsec);
      if (t === null || !f.flyTypes.includes(t & 0xffff)) continue;
      // sMapFlyDestinations: three bytes each - map group, map number, heal location.
      const rec = read(f.destinations + i * 3, 3);
      if (!rec[0] && !rec[1] && !rec[2]) continue;
      dests.push({ mapsec, group: rec[0], num: rec[1], heal: rec[2],
        name: (placeNames[mapsec] && placeNames[mapsec].name) || ('#' + mapsec) });
    }
    return { hasFly: flyer >= 0, flyer, allowed, dests };
  }

  /**
   * Flies to one of [flyInfo]'s destinations, the app's order: lock the field, fade to black, put the
   * flying Pokémon in gPartyMenu.slotId, then (a few frames later) the heal location and back to the
   * field (Emerald) - or SetFlyWarpDestination (FireRed).
   */
  function flyTo(mapsec) {
    const f = addr.fly, h = addr.healWarp;
    const info = flyInfo();
    if (!f || !info || !info.allowed || info.flyer < 0) return false;
    const dest = info.dests.find(d => d.mapsec === mapsec);
    if (!dest) return false;
    if (syscall(f.lockControls) === null) return false;
    syscall(f.fadeScreen, 1, 0);
    writeBytes(f.partyMenuSlotId, new Uint8Array([info.flyer]));
    const heal = h && h.special[mapsec] != null ? h.special[mapsec] : dest.heal;
    setTimeout(() => {
      if (h) {
        // The app's order: the heal location, else the destination map; then back to the field.
        if (heal !== 0) syscall(h.toHealLocation, heal);
        else if (dest.group || dest.num) syscall(h.toMapWarp, dest.group, dest.num, -1 >>> 0);
        syscall(h.returnToField);
      } else {
        syscall(f.setFlyWarpDestination, mapsec);
      }
    }, 700);
    return true;
  }

  /** The Pokédex's caught bits (struct Pokedex's owned array, SaveBlock2 + 0x28). */
  function ownedSpecies(limit) {
    if (addr.noDex) return [];
    if (gen1) return gen1DexBits(addr.dexOwned);
    if (gen2) { if (g2.polished && g2x && g2cm) { const sb = sram(); if (sb) { const sp = g2SramSpecies(G2SRAM.dexCaught, sb); return limit != null ? sp.slice(0, limit) : sp; } } return gen2DexBits(g2.dexCaught); }
    // A profile that keeps its dex in `pokedex` (SoulGold, Team Rocket v3, Wishes) reads through it.
    const D = addr.pokedex || addr;
    if (limit == null) limit = D.dexCount || 411;
    try {
      const ptr = u32(read((D.dexSeenBlock1 || addr.dexSeenBlock1) ? addr.saveBlock1Ptr : addr.saveBlock2Ptr, 4), 0);
      if (!ptr) return [];
      const off = D.dexOwnedOff != null ? D.dexOwnedOff : 0x28;
      const bits = read(ptr + off, Math.ceil(limit / 8) + 4);
      const out = [];
      for (let i = 0; i < limit; i++) if (bits[i >> 3] & (1 << (i & 7))) out.push(i + 1);
      return out;
    } catch { return []; }
  }

  // A game whose dex tables moved (a 32 MB rebuild): find gSpeciesInfo from the ROM itself. The
  // species names are plain strings; each entry points at its own, so two names give the stride,
  // and the entry's first six bytes are Bulbasaur's base stats.
  let speciesInfoFound = null, speciesInfoScanned = false;
  function findAscii(needle) {
    const CHUNK = 1 << 20;
    for (let base = 0x08000000; base < 0x0a000000; base += CHUNK) {
      let buf;
      try { buf = read(base, CHUNK); } catch (e) { return 0; }
      for (let i = 0; i + needle.length < buf.length; i++) {
        let hit = true;
        for (let k = 0; k < needle.length; k++) if (buf[i + k] !== needle[k]) { hit = false; break; }
        if (hit) return base + i;
      }
    }
    return 0;
  }
  function findPtr(target) {
    const CHUNK = 1 << 20;
    const bytes = [target & 255, (target >> 8) & 255, (target >> 16) & 255, (target >>> 24) & 255];
    for (let base = 0x08000000; base < 0x0a000000; base += CHUNK) {
      let buf;
      try { buf = read(base, CHUNK); } catch (e) { return 0; }
      for (let i = 0; i + 4 < buf.length; i++) {
        if (buf[i] === bytes[0] && buf[i + 1] === bytes[1] && buf[i + 2] === bytes[2] && buf[i + 3] === bytes[3]) {
          return base + i;
        }
      }
    }
    return 0;
  }
  function findSpeciesInfo() {
    if (speciesInfoScanned) return speciesInfoFound;
    speciesInfoScanned = true;
    const bulba = findAscii([66, 117, 108, 98, 97, 115, 97, 117, 114, 0]);    // "Bulbasaur"
    const ivy = findAscii([73, 118, 121, 115, 97, 117, 114, 0]);                // "Ivysaur"
    if (!bulba || !ivy) return null;
    const pb = findPtr(bulba), pi = findPtr(ivy);
    if (!pb || !pi || pi <= pb) return null;
    const stride = pi - pb;
    const BULBA_STATS = [45, 49, 49, 65, 65, 45];
    for (let off = 0; off < 0x80; off++) {
      const at = pb - off;
      if (at < 0) break;
      const s = read(at, 6);
      let ok = true;
      for (let k = 0; k < 6; k++) if (s[k] !== BULBA_STATS[k]) { ok = false; break; }
      if (ok) { speciesInfoFound = { addr: at - stride, stride }; return speciesInfoFound; }
    }
    return null;
  }

  /** A species' six base stats (gBaseStats / gSpeciesInfo's first 12 bytes). */
  // Vanilla's 15 evolution methods (pokeemerald's include/constants/pokemon.h).
  const EVO_NAMES = ['', '亲密度', '白天亲密度', '夜晚亲密度', '等级', '交换', '交换+道具', '道具',
    '等级(攻击>防御)', '等级(攻击=防御)', '等级(攻击<防御)', '等级(刺尾虫→甲壳茧)', '等级(刺尾虫→盾甲茧)',
    '等级(土居忍士→铁面忍者)', '等级(土居忍士→脱壳忍者)', '美丽度'];
  // pokeemerald-expansion's enum EvolutionMethods (modern hacks: SoulGold, Wishes).
  const EVO_NAMES_EXPANSION = ['', '等级', '交换', '道具', '特殊进化', '剧情触发', '对战中升级', '对战结束', '原地旋转'];

  /** A species' evolutions: vanilla's gEvolutionTable, five 8-byte {method, param, target} entries. */
  function evolutions(species) {
    if (gen2 && g2 && g2.polished && g2d && g2d.evos) {
      const rows = g2d.evos[String(species)] || [];
      return rows.map(e => ({ method: 0, param: 0, target: e.target,
        name: opts.lang === 'en' ? (e.nameEn || e.name) : e.name,
        targetName: names[e.target] || ('#' + e.target) }));
    }
    if (addr.noDex) return [];
    const p = addr.pokedex;
    if (p && p.evOff != null && p.speciesInfo) {
      // The expansion keeps each species' list in its own entry, pointed at by gSpeciesInfo + evOff:
      // 12-byte {u16 method, u16 param, u16 target, ...}, 0xFFFF ends, 0 is EVO_NONE (breeding only).
      const ptr = u32(read(p.speciesInfo + species * p.stride + p.evOff, 4), 0);
      if (!ptr) return [];
      const raw = read(ptr, 12 * 16);
      const out = [];
      for (let i = 0; i < 16; i++) {
        const o = i * 12;
        const method = u16(raw, o);
        if (method === 0xffff) break;
        if (method === 0 || method >= 0xf0) continue;
        const param = u16(raw, o + 2), target = u16(raw, o + 4);
        if (!target || target >= 0xffff) continue;
        const expNames = p.evoExpansion ? EVO_NAMES_EXPANSION : EVO_NAMES;
        let evoName = expNames[method] || ('方法 ' + method);
        if (p.evoExpansion && method === 1) evoName += ' ' + param;
        else if (!p.evoExpansion && method === 4) evoName += ' ' + param;
        else if (method === 3 && p.evoExpansion) { const it = itemNames[param] || ''; if (it) evoName += ' · ' + it; }
        out.push({ method, param, target,
          name: evoName,
          targetName: names[target] || ('#' + target) });
      }
      return out;
    }
    if (!p || !p.evolutions || species < 1) return [];
    const out = [];
    for (let i = 0; i < 5; i++) {
      const b = read(p.evolutions + (species * 5 + i) * 8, 8);
      const method = u16(b, 0), param = u16(b, 2), target = u16(b, 4);
      if (!method || !target) continue;
      out.push({ method, param, target,
        name: EVO_NAMES[method] ? (EVO_NAMES[method] + (method === 4 ? ' ' + param : '')) : ('方法 ' + method),
        targetName: names[target] || ('#' + target) });
    }
    return out;
  }

  // struct WildPokemonHeader: {u8 group, u8 num, u8 pad[2], land*, water*, rockSmash*, fishing*}, 0xFF ends.
  // struct WildPokemonInfo: {u8 rate, u8 pad[3], const struct WildPokemon*}, then 4-byte {min, max, species} slots.
  const WILD_SLOTS = { land: 12, water: 5, rock: 5, fishing: 10 };

  function wildTable(ptr, count) {
    if (!ptr) return null;
    const info = read(ptr, 8);
    const rate = info[0];
    const mons = u32(info, 4);
    if (!rate || !mons) return null;
    const raw = read(mons, count * 4);
    const slots = [];
    for (let i = 0; i < count; i++) {
      const min = raw[i * 4], max = raw[i * 4 + 1], species = u16(raw, i * 4 + 2);
      if (species) slots.push({ min, max, species });
    }
    return { rate, slots };
  }

  function wildHeaderAt(i) {
    const g = addr.guide;
    const h = read(g.wildHeaders + i * 20, 20);
    if (h[0] === 0xff) return null;
    return { group: h[0], num: h[1], land: wildTable(u32(h, 4), WILD_SLOTS.land),
      water: wildTable(u32(h, 8), WILD_SLOTS.water), rock: wildTable(u32(h, 12), WILD_SLOTS.rock),
      fishing: wildTable(u32(h, 16), WILD_SLOTS.fishing) };
  }

  /** The section a map group/number belongs to (gMapGroups: a pointer per group, then the section per map). */
  function mapSecOf(group, num) {
    const g = addr.guide;
    if (!g || !g.mapGroups) return -1;
    const mg = read(g.mapGroups + group * 8, 8);
    const ptr = u32(mg, 0), count = mg[4];
    if (!ptr || num >= count) return -1;
    return read(ptr + num, 1)[0];
  }

  /** The wild tables of the map the player stands on (GUIDE's HERE). */
  function wildHere() {
    if (gen2) return gen2WildHere();
    const g = addr.guide;
    const m = mapSection();
    if (!g || !g.wildHeaders || !m) return null;
    for (let i = 0; i < 400; i++) {
      const h = wildHeaderAt(i);
      if (!h) break;
      if (h.group === m.group && h.num === m.number) return h;
    }
    return null;
  }

  /** The wild tables of one map group/number (the dex's AREA and the guide's HERE share these). */
  function wildAt(group, num) {
    if (gen2) return gen2WildAt(group, num);
    const g = addr.guide;
    if (!g || !g.wildHeaders) return null;
    for (let i = 0; i < 400; i++) {
      const h = wildHeaderAt(i);
      if (!h) break;
      if (h.group === group && h.num === num) return h;
    }
    return null;
  }

  /** Every place a species is found (the dex's AREA). */
  function wildPlaces(species) {
    if (gen2) {
      if (g2 && g2.polished && g2d && g2d.wild) {
        const rows = g2d.wild[String(species)] || [];
        const badges = gen2Badges();
        return rows.map(r => ({ name: opts.lang === 'en' ? (r.nameEn || r.name) : r.name, kind: r.kind,
          min: gen2Level(r.min, badges), max: gen2Level(r.max, badges), rate: 0 }));
      }
      return [];
    }
    const g = addr.guide;
    if (!g || !g.wildHeaders || !species) return [];
    const out = [];
    for (let i = 0; i < 400; i++) {
      const h = wildHeaderAt(i);
      if (!h) break;
      for (const kind of ['land', 'water', 'rock', 'fishing']) {
        const t = h[kind];
        if (!t) continue;
        for (const s of t.slots) {
          if (s.species !== species) continue;
          const sec = mapSecOf(h.group, h.num);
          out.push({ group: h.group, num: h.num, mapsec: sec,
            name: (placeNames[sec] && placeNames[sec].name) || (sec >= 0 ? ('#' + sec) : (h.group + '-' + h.num)),
            kind, min: s.min, max: s.max, rate: t.rate });
          break;
        }
      }
    }
    return out;
  }

  /** A species' level-up moves: gLevelUpLearnsets' pointer, then {u16 move | level << 9} until 0xFFFF. */
  function learnset(species) {
    if (gen2 && g2 && g2.polished && g2d && g2d.learnsets) {
      const rows = g2d.learnsets[String(species)] || [];
      return rows.map(r => ({ level: r[0], move: r[1] }));
    }
    if (addr.noDex) return [];
    const p = addr.pokedex;
    if (p && p.levelUpOff != null && p.speciesInfo) {
      // The expansion's own list in the species' entry: {u16 move, u16 level} pairs, 0xFFFF ends.
      const ptr = u32(read(p.speciesInfo + species * p.stride + p.levelUpOff, 4), 0);
      if (!ptr) return [];
      const raw = read(ptr, 256);
      const out = [];
      for (let i = 0; i < 64; i++) {
        const move = u16(raw, i * 4), level = u16(raw, i * 4 + 2);
        if (move === 0xffff) break;
        out.push({ move, level });
      }
      return out;
    }
    const g = addr.guide;
    if (!g || !g.learnsets || species < 1) return [];
    const ptr = u32(read(g.learnsets + species * 4, 4), 0);
    if (!ptr) return [];
    const raw = read(ptr, 128);
    const out = [];
    for (let i = 0; i < 64; i++) {
      const v = u16(raw, i * 2);
      if (v === 0xffff) break;
      out.push({ level: v >>> 9, move: v & 0x1ff });
    }
    return out;
  }

  /** One PC box's Pokémon (struct PokemonStorage: currentBox at +0, 30 x 80-byte BoxPokemon from +1). */
  function pcBoxes(box) {
    if (gen2) return gen2PcBoxes(box);
    const b = addr.boxes;
    if (!b || !b.storagePtr) return null;
    const at = b.direct ? b.storagePtr : u32(read(b.storagePtr, 4), 0);
    if (!at) return null;
    const current = read(at, 1)[0] & 0x7f;
    if (box == null) box = current;
    if (box < 0 || box >= b.count) return null;
    // The records start 4 bytes in (this build's struct has a word before currentBox), 30 x 80 bytes each.
    const raw = read(at + 4 + box * 30 * 80, 30 * 80);
    const mons = [];
    for (let i = 0; i < 30; i++) {
      const m = decodeBoxMon(raw, i * 80);
      if (m) mons.push(Object.assign({ slot: i }, m));
    }
    return { box, current, mons };
  }

  /** A box record (80 bytes): the same encrypted box as a party's first 80 bytes, no level or stats. */
  function decodeBoxMon(raw, off) {
    const pers = u32(raw, off), ot = u32(raw, off + 4);
    if (!pers && !ot) return null;
    const key = (pers ^ ot) >>> 0;
    const words = [];
    for (let j = 0; j < 12; j++) words.push((u32(raw, off + 0x20 + j * 4) ^ key) >>> 0);
    let sum = 0;
    for (const w of words) sum += (w & 0xffff) + (w >>> 16);
    const chk = u16(raw, off + 0x1c);
    if ((sum & 0xffff) !== chk) return null;   // the game's own Bad Egg test
    const order = ORDERS[pers % 24];
    const g = order[0] * 3;
    const species = words[g] & addr.speciesMask;
    if (!species) return null;
    return { species, name: names[species] || ('#' + species), egg: !!(raw[off + 0x13] & 4), personality: pers >>> 0 };
  }

  /** Polished Crystal's progress: wEventFlags, the two badge bytes and the trade bits (its guide's banks). */
  function gen2Flag(id) {
    if (!polishedGuide) return false;
    try {
      if (id >= 0x20000) { const bit = id - 0x20000; const b = read(0x1d9e0, 2); return !!((b[bit >> 3] >> (bit & 7)) & 1); }
      if (id >= 0x10000) { const bit = id - 0x10000; const b = read(0x1d7ee, 2); return !!((b[bit >> 3] >> (bit & 7)) & 1); }
      if (id < 0) return false;
      const b = read(0x1da5a, 288);
      return !!((b[id >> 3] >> (id & 7)) & 1);
    } catch (e) { return false; }
  }
  function gen2Badges() {
    if (gen2 && g2 && g2.polished && g2x) {
      const sb = sram();
      if (sb) {
        let n = 0;
        for (let i = 0; i < 16; i++) if ((sb[G2SRAM.badges + (i >> 3)] >> (i & 7)) & 1) n++;
        return Math.min(16, n);
      }
    }
    try {
      const b = read(0x1d7ee, 2);
      let n = 0;
      for (let i = 0; i < 16; i++) if ((b[i >> 3] >> (i & 7)) & 1) n++;
      return n;
    } catch (e) { return 0; }
  }
  function gen2TimeOfDay() { try { return read(0x1d26f, 1)[0]; } catch (e) { return 1; } }
  /** AdjustLevelForBadges: a raw level past 100 counts from the badges' base level. */
  function gen2Level(raw, badges) {
    if (raw <= 100) return raw;
    const base = (polishedGuide && polishedGuide.badgeBaseLevels) || [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 43, 46, 49, 52, 55, 58, 61];
    const v = base[Math.max(0, Math.min(base.length - 1, badges))] + (raw - 178);
    return v < 2 ? 2 : v < 100 ? v : v < 178 ? 99 : 2;
  }
  function gen2WildHere() {
    if (!polishedGuide) return null;
    const m = mapSection();
    if (!m || m.group == null || m.number == null) return null;
    return gen2WildAt(m.group, m.number);
  }
  function gen2WildAt(group, num) {
    if (!polishedGuide) return null;
    const rows = polishedGuide.wild || [];
    const tod = gen2TimeOfDay();
    const tIdx = tod === 2 || tod === 3 ? 2 : tod === 0 ? 0 : 1;   // the evening uses the night's list
    const badges = gen2Badges();
    const grass = rows.find(r => r.k === 'G' && r.g === group && r.n === num);
    const water = rows.find(r => r.k === 'W' && r.g === group && r.n === num);
    const out = {};
    if (grass && grass.rates && grass.rates[tIdx] > 0) {
      out.land = {
        rate: grass.rates[tIdx],
        slots: grass.slots.slice(tIdx * 7, tIdx * 7 + 7).map(([lv, sp]) => {
          const l = gen2Level(lv, badges);
          return { species: sp, min: l, max: l };
        }),
      };
    }
    if (water && water.rate > 0) {
      out.water = { rate: water.rate, slots: water.slots.map(([lv, sp]) => ({
        species: sp, min: gen2Level(lv, badges), max: gen2Level(lv + 4, badges) })) };
    }
    return out.land || out.water ? out : null;
  }
  function gen2NextBoss() {
    if (!polishedGuide || !polishedGuide.bosses) return null;
    const badges = gen2Badges();
    const left = [];
    for (const b of polishedGuide.bosses) {
      let done;
      if (b.doneIf === 'pcLeague') done = gen2Flag(73) || gen2Flag(b.own);
      else if (b.doneIf === 'pcRematch') done = gen2Flag(2180) || (badges === 16 && gen2Flag(b.own));
      else done = gen2Flag(b.done);
      if (!done) left.push(b);
    }
    const b = left[0];
    return b ? { title: b.title, where: b.where, flag: b.done,
      team: (b.team || []).map(m => ({ species: m.species, level: gen2Level(m.level, badges) })) } : null;
  }

  /** A SaveBlock1 flag (the guide's badge / boss-done flags). */
  function flag(id) {
    if (gen2) return gen2Flag(id);
    try {
      const sb1 = u32(read(addr.saveBlock1Ptr, 4), 0);
      const off = addr.guide && addr.guide.sb1FlagsOff != null ? addr.guide.sb1FlagsOff : 0x1270;
      if (!sb1) return false;
      const b = read(sb1 + off + (id >> 3), 1);
      return ((b[0] >> (id & 7)) & 1) === 1;
    } catch { return false; }
  }

  /** The trainer card's facts: name, ID, play time, money, badges, dex counts and the party. */
  function trainerCard() {
    if (gen2) {
      const sb = sram();
      if (!sb) return null;
      const name = gb2Text(sb.subarray(G2SRAM.name, G2SRAM.name + 11));
      const id = (sb[G2SRAM.id] << 8) | sb[G2SRAM.id + 1];
      const hours = (sb[G2SRAM.hours] << 8) | sb[G2SRAM.hours + 1];
      const minutes = sb[G2SRAM.minutes], seconds = sb[G2SRAM.seconds];
      const moneyVal = (sb[G2SRAM.money] << 16) | (sb[G2SRAM.money + 1] << 8) | sb[G2SRAM.money + 2];
      const badges = [];
      const bb = sb[G2SRAM.badges];
      for (let i = 0; i < 8; i++) if (bb & (1 << i)) badges.push(i + 1);
      return { name: name || '?', id, hours, minutes, seconds, money: moneyVal, badges,
        seen: seenSpecies().length, owned: ownedSpecies().length, party: party() };
    }
    if (addr.noCard) return null;
    try {
      const sb2 = u32(read(addr.saveBlock2Ptr, 4), 0);
      if (!sb2) return null;
      const b = read(sb2, 0x14);
      let name = g3Text(b.subarray(0, 8));
      if (/[?\ufffd]/.test(name) || !name.trim()) name = '训练家';
      const id = u32(b, 0x0a) & 0xffff;
      const badges = [];
      const first = (addr.card && addr.card.badgeFirst != null) ? addr.card.badgeFirst : 0x867;
      for (let i = 0; i < 8; i++) if (flag(first + i)) badges.push(i + 1);
      return {
        name: name || '?',
        id,
        hours: u16(b, 0x0e), minutes: b[0x10], seconds: b[0x11],
        money: money(), badges,
        seen: seenSpecies().length, owned: ownedSpecies().length,
        party: party(),
      };
    } catch { return null; }
  }

  /** The first boss the save hasn't beaten (GUIDE's NEXT BOSS), with its team. */
  function nextBoss() {
    if (gen2) return gen2NextBoss();
    if (!bosses || !bosses.length) return null;
    for (const b of bosses) {
      if (flag(b.flag)) continue;
      const t = trainer(b.trainer);
      return { title: b.title, where: b.where, flag: b.flag, trainerId: b.trainer, team: t ? t.party : [] };
    }
    return null;
  }

  // A recompiled hack moves gBaseStats, so find it by what it must contain: Bulbasaur's six base
  // stats followed by Ivysaur's at the record stride (28 vanilla, 24 expansion's older shape).
  let foundStats = null, statsScanned = false;
  function scanBaseStats() {
    if (statsScanned) return foundStats;
    statsScanned = true;
    const BULBA = [45, 49, 49, 65, 65, 45], IVY = [60, 62, 63, 80, 80, 60];
    const CHUNK = 1 << 20;
    for (let base = 0x08000000; base < 0x0a000000; base += CHUNK) {
      let buf;
      try { buf = read(base, CHUNK); } catch (e) { break; }
      for (let i = 0; i + 12 < buf.length; i++) {
        let hit = true;
        for (let k = 0; k < 6; k++) if (buf[i + k] !== BULBA[k]) { hit = false; break; }
        if (!hit) continue;
        for (const stride of [28, 24, 0x104, 32]) {
          if (i + stride + 6 > buf.length) continue;
          let ok = true;
          for (let k = 0; k < 6; k++) if (buf[i + stride + k] !== IVY[k]) { ok = false; break; }
          if (ok) { foundStats = { addr: base + i - stride, stride }; return foundStats; }
        }
      }
    }
    return null;
  }

  function baseStats(species) {
    if (addr.noDex && !(addr.pokedex && addr.pokedex.speciesInfo)) return null;
    const p = addr.pokedex;
    let info = p && p.speciesInfo;
    let stride = p && p.stride;
    if (!info) {
      let found = findSpeciesInfo();
      if (!found) found = scanBaseStats();
      if (!found) return null;
      info = found.addr; stride = found.stride;
    }
    if (species < 1) return null;
    // Vanilla's gBaseStats: six u8 base stats, then types, catch rate, ...
    const b = read(info + species * stride, 12);
    // gBaseStats keeps HP, ATK, DEF, SPEED, SP.ATK, SP.DEF; the summary's order is HP, ATK, DEF, SP.ATK, SP.DEF, SPEED.
    const raw = [0, 1, 2, 3, 4, 5].map(k => b[k]);
    const stats = [raw[0], raw[1], raw[2], raw[4], raw[5], raw[3]];
    return stats.some(v => v > 0) ? stats : null;
  }

  function repelLeft() {
    const f = addr.fieldItems;
    if (!f) return 0;
    const v = syscall(f.varGet, f.repelVar);
    return v === null ? 0 : (v & 0xffff);
  }

  function trainer(id) {
    try {
      const g = addr.guide;
      if (!g || !g.trainers || id < 0 || id > 4000) return null;
      const rec = read(g.trainers + id * 0x28, 0x28);
      const flags = rec[0];
      const name = g3Text(rec.subarray(4, 16));
      const size = rec[0x20];
      const ptr = u32(rec, 0x24);
      const party = [];
      if (ptr && size > 0 && size <= 6) {
        const stride = (flags & 1) ? 16 : 8;
        const raw = read(ptr, size * stride);
        for (let i = 0; i < size; i++) {
          const o = i * stride;
          const species = u16(raw, o + 4);
          if (!species) continue;
          const item = (flags & 2) ? u16(raw, o + 6) : 0;
          const movesOff = (flags & 2) ? o + 8 : o + 6;
          const moves = (flags & 1) ? [0, 1, 2, 3].map(k => u16(raw, movesOff + k * 2)).filter(Boolean) : [];
          party.push({ species, level: raw[o + 2], item, moves });
        }
      }
      return { id, name, flags, size, party };
    } catch { return null; }
  }

  function gen2DexBits(at) {
    if (!at) return [];
    const bits = read(at, Math.ceil(g2.speciesCount / 8));
    const out = [];
    for (let i = 0; i < g2.speciesCount; i++) if (bits[i >> 3] & (1 << (i & 7))) out.push(i + 1);
    return out;
  }

  function seenSpecies(limit) {
    if (addr.noDex) return [];
    if (gen1) return gen1DexBits(addr.dexSeen);
    if (gen2) { if (g2.polished && g2x && g2cm) { const sb = sram(); if (sb) { const sp = g2SramSpecies(G2SRAM.dexSeen, sb); return limit != null ? sp.slice(0, limit) : sp; } } return gen2DexBits(g2.dexSeen); }
    const D = addr.pokedex || addr;
    if (limit == null) limit = D.dexCount || 411;
    try {
      const ptr = u32(read((D.dexSeenBlock1 || addr.dexSeenBlock1) ? addr.saveBlock1Ptr : addr.saveBlock2Ptr, 4), 0);
      if (!ptr) return [];
      const bits = read(ptr + D.dexSeenOff, Math.ceil(limit / 8) + 4);
      const out = [];
      for (let i = 0; i < limit; i++) if (bits[i >> 3] & (1 << (i & 7))) out.push(i + 1);
      return out;
    } catch { return []; }
  }

  /** The move a TM / HM item teaches: 289..338 are TM01..TM50, 339..346 HM01..HM08. */
  function tmMove(itemId) {
    const p = addr.pokedex;
    if (!p || !p.tmhmMoves) return null;
    const idx = itemId >= 289 && itemId <= 338 ? itemId - 289
      : itemId >= 339 && itemId <= 346 ? 50 + itemId - 339 : -1;
    if (idx < 0) return null;
    return u16(read(p.tmhmMoves + idx * 2, 2), 0) || null;
  }

  /** Every party slot's verdict for a TM / HM: able (the cart's tmhm bit), already knows it. */
  function tmLearners(itemId) {
    const p = addr.pokedex;
    const move = tmMove(itemId);
    if (!move || !p || !p.tmhmLearnsets) return null;
    const idx = itemId >= 289 && itemId <= 338 ? itemId - 289 : 50 + itemId - 339;
    return party().map((m, i) => {
      const bits = read(p.tmhmLearnsets + m.species * 8, 8);
      return { index: i, name: m.name, move, able: !!((bits[idx >> 3] >> (idx & 7)) & 1), known: m.moves.includes(move) };
    });
  }

  /** A species' two types from gBaseStats (+6 / +7; 0 = none). */
  // Species id <-> national dex number (Emerald's Hoenn ids aren't in national order), from the game's own
  // gSpeciesToNationalPokedexNum. Built once per companion instance.
  let natToSpecies = null, speciesNat = null;
  function nationalMaps() {
    if (natToSpecies) return { natToSpecies, speciesNat };
    const p = addr.pokedex;
    natToSpecies = {}; speciesNat = {};
    if (p && p.speciesToNational) {
      const raw = read(p.speciesToNational, 500 * 2);
      for (let sp = 1; sp < 411; sp++) {
        const nat = u16(raw, sp * 2);
        if (!nat || nat > 2000) continue;
        if (!natToSpecies[nat]) natToSpecies[nat] = sp;
        speciesNat[sp] = nat;
      }
    } else if (p && p.speciesInfo && p.natDexOff != null) {
      // Expansion's own national number per gSpeciesInfo entry (its struct's field).
      for (let sp = 1; sp < (p.speciesCount || 1200); sp++) {
        const nat = u16(read(p.speciesInfo + sp * p.stride + p.natDexOff, 2), 0);
        if (!nat || nat > 2000) continue;
        if (!natToSpecies[nat]) natToSpecies[nat] = sp;
        speciesNat[sp] = nat;
      }
    }
    return { natToSpecies, speciesNat };
  }
  function speciesOfNational(nat) { return nationalMaps().natToSpecies[nat] || nat; }
  function nationalOfSpecies(sp) { return nationalMaps().speciesNat[sp] || sp; }

  /** The game's regional dex order: **national** dex numbers (the game's own list maps them to species ids). */
  function regionalDex() {
    if (addr.noDex) return null;
    const p = addr.pokedex;
    if (!p || !p.regionalOrder) return null;
    const n = p.regionalCount || 202;
    const w = p.regionalOrderStride || 2;
    const raw = read(p.regionalOrder, n * w);
    return Array.from({ length: n }, (_, i) => (w === 4 ? u32(raw, i * 4) : u16(raw, i * 2)));
  }

  /** Whether the save has the National Dex (SaveBlock2's magic byte), as the game's own Pokédex checks. */
  function nationalDexUnlocked() {
    const p = addr.pokedex;
    if (!p || p.nationalMagic == null) return true;
    try {
      const sb2 = u32(read(addr.saveBlock2Ptr, 4), 0);
      if (!sb2) return false;
      return read(sb2 + p.nationalMagicOff, 1)[0] === (p.nationalMagic & 0xff);
    } catch (e) { return false; }
  }

  /** Every species in the party or the PC boxes (the DEX's PARTY + PC filter). */
  function heldSpecies() {
    const out = new Set();
    for (const m of party()) if (m.species) out.add(m.species);
    if (gen2) {
      if (g2 && g2.polished && g2x) for (let i = 0; i < 20; i++) { const bx = gen2PcBoxes(i); if (bx) for (const m of bx.mons) out.add(m.species); }
      return [...out];
    }
    const b = addr.boxes;
    if (b) for (let i = 0; i < b.count; i++) {
      const box = pcBoxes(i);
      if (box) for (const m of box.mons) out.add(m.species);
    }
    return [...out];
  }

  /** A species' two types from gBaseStats (+6 / +7; 0 = none). */
  function speciesTypes(species) {
    const p = addr.pokedex;
    if (!p || !p.speciesInfo || !species) return null;
    const b = read(p.speciesInfo + species * p.stride + 6, 2);
    return [b[0], b[1] !== b[0] ? b[1] : -1];
  }

  /** An ability's name from the game's own gAbilityNames (13-byte rows, by ability id). */
  function abilityName(id) {
    const p = addr.pokedex;
    if (!p || !p.abilityNames || !id) return null;
    const stride = p.abilityNameStride || 13;
    return g3Text(read(p.abilityNames + id * stride, stride)) || null;
  }

  /**
   * gEnemyParty: the battle's whole foe team (a trainer's six, or the wild one), decoded with the
   * same records as the party. slot is its place in the team; active / next come from
   * gBattlerPartyIndexes (battler 1) and gBattleStruct's monToSwitchIntoId, when the game has them.
   */
  function foeParty() {
    if (gen2 || !addr.enemyParty) return [];
    try {
      const raw = read(addr.enemyParty, 6 * 100);
      const out = [];
      for (let i = 0; i < 6; i++) {
        const m = decodeMon(raw, i * 100);
        if (!m || !m.species) continue;
        out.push({ slot: i, species: m.species, name: m.name, level: m.level, hp: m.hp, maxHp: m.maxHp,
          status: m.status, item: m.item, personality: m.personality, abilityNum: m.abilityNum,
          types: speciesTypes(m.species) });
      }
      let active = -1, next = -1;
      if (addr.battlerPartyIndexes) active = u16(read(addr.battlerPartyIndexes + 2, 2), 0);
      if (addr.battleStructPtr) {
        const bs = u32(read(addr.battleStructPtr, 4), 0);
        if (bs) next = read(bs + 0x5c + 1, 1)[0];
      }
      return out.map(m => ({ ...m, active: m.slot === active, next: m.slot === next && m.slot !== active }));
    } catch (e) { return []; }
  }

  // The app's own item sets (FieldItems.kt): medicine on one Pokémon, PP items for one move or
  // all of them, and Mail (a holder keeps its letter; the game asks for it first).
  const MEDICINE_ITEMS = new Set([...Array.from({ length: 21 }, (_, i) => 13 + i), 38, 44, 63, 64, 65, 66, 67, 70,
    133, 134, 135, 136, 137, 139, 141, 142]);
  const PP_ONE_MOVE = new Set([34, 35, 138, 69, 71]);
  const PP_BOOST = new Set([69, 71]);
  const MAIL_ITEMS = new Set(Array.from({ length: 12 }, (_, i) => 121 + i));
  const MON_PERSONALITY = 0, MON_SPECIES = 11, MON_HELD = 12, MON_MOVE1 = 13, MON_IS_EGG = 45;

  function partyItems() { return addr.fieldItems && addr.fieldItems.partyItems; }
  function mono(slot) { return partyItems().party + slot * 100; }
  function monField(slot, field) { const r = syscall(partyItems().get, mono(slot), field); return r === null ? -1 : (r | 0); }
  function monHeld(slot) { return monField(slot, MON_HELD) & 0x3ff; }
  function monPersonality(slot) { return monField(slot, MON_PERSONALITY) >>> 0; }
  function monEgg(slot) { const v = monField(slot, MON_IS_EGG); return v < 0 ? true : v !== 0; }
  function bagHas(itemId) { const v = syscall(addr.fieldItems.checkBagHasItem, itemId, 1); return v === null ? null : (v & 0xffff) === 1; }
  function fieldBusy() { const v = syscall(addr.fieldItems.fieldControlsLocked); return v === null || (v & 0xffff) !== 0; }
  /** The overworld is loaded (the player's ObjectEvent is up) with the controls free: the gate for BAG / BOXES moves. */
  function fieldReady() {
    if (gen1) return true;
    try {
      if (!addr.objectEvents) return !fieldBusy();
      return read(addr.objectEvents, 1)[0] !== 0 && !fieldBusy();
    } catch (e) { return false; }
  }

  /** struct Item's importance / pocket: a Pokémon can hold it unless it's important (key or TM). */
  function holdable(id) {
    const f = addr.fieldItems;
    if (!f || !f.items || !f.partyItems || !id) return false;
    if (MAIL_ITEMS.has(id)) return false;
    const o = f.items + id * f.partyItems.itemSize;
    const imp = read(o + f.partyItems.importanceOff, 1)[0];
    const pocket = read(o + f.partyItems.pocketOff, 1)[0];
    return imp === 0 && pocket !== 3 && pocket !== 5;
  }

  /** What the bag can do with [id] from here: USE (medicine / PP) and / or GIVE. */
  function itemUsage(id) {
    // Only the games whose party functions this page knows (Emerald so far) act from the bag.
    if (!partyItems()) return { use: false, give: false, pp: false, boost: false };
    return {
      use: MEDICINE_ITEMS.has(id) || PP_ONE_MOVE.has(id) || id === 36 || id === 37,
      give: holdable(id),
      pp: PP_ONE_MOVE.has(id),
      boost: PP_BOOST.has(id),
    };
  }

  /**
   * Whether USE of [id] on [slot] would do something; for a PP item, which moves it would help.
   * Emerald has no PokemonItemUseNoEffect, so the effect itself runs and the Pokémon's 100 bytes
   * are put back (the app's rule, FieldItems.kt's helps()).
   */
  function helps(id, slot, move) {
    if (id === 63 && (monField(slot, MON_SPECIES) & 0xffff) === 303) return false;   // HP Up on Shedinja
    const at = mono(slot);
    const saved = read(at, 100);
    const r = syscall(partyItems().effect, at, id, slot, move);
    writeBytes(at, saved);
    return r === null ? null : r === 0;
  }

  /** The party pick for USE ([give] false) or GIVE: the game's verdict for every slot. */
  function partyTargets(id, give) {
    const p = partyItems();
    if (!p) return { result: 'FAILED', targets: [] };
    if (fieldBusy()) return { result: 'NOT_NOW', targets: [] };
    const has = bagHas(id);
    if (has !== true) return { result: has === false ? 'NONE_LEFT' : 'NOT_NOW', targets: [] };
    const n = Math.min(read(p.count, 1)[0], 6);
    const out = [];
    for (let slot = 0; slot < n; slot++) {
      const personality = monPersonality(slot), held = monHeld(slot), egg = monEgg(slot);
      let verdict = 'OK', moves = null;
      if (egg) verdict = 'EGG';
      else if (give && MAIL_ITEMS.has(held)) verdict = 'HOLDS_MAIL';
      else if (give && held === id) verdict = 'HOLDS_IT';
      else if (!give && PP_ONE_MOVE.has(id)) {
        moves = [0, 1, 2, 3].map(m => monField(slot, MON_MOVE1 + m) !== 0 && helps(id, slot, m));
        if (moves.includes(null)) verdict = 'FAILED';
        else if (!moves.some(Boolean)) verdict = 'NO_EFFECT';
      } else if (!give) {
        const h = helps(id, slot, 0);
        if (h === null) verdict = 'FAILED'; else if (!h) verdict = 'NO_EFFECT';
      }
      out.push({ slot, personality, held, verdict, moves });
    }
    return { result: 'OK', targets: out };
  }

  function stillThere(slot, personality) {
    return slot >= 0 && slot < read(partyItems().count, 1)[0]
      && monPersonality(slot) === personality && !monEgg(slot);
  }

  /** SetMonData(mon, MON_DATA_HELD_ITEM, &item) through the scratch bytes, then read back. */
  function setHeld(slot, item) {
    const p = partyItems();
    const before = read(p.scratch, 2);
    if (!writeBytes(p.scratch, [item & 0xff, (item >> 8) & 0xff])) return false;
    const called = syscall(p.set, mono(slot), MON_HELD, p.scratch);
    writeBytes(p.scratch, before);
    return called !== null && called >= 0 && monHeld(slot) === item;
  }

  /** USE [id] on one Pokémon ([move] for a one-move PP item). */
  function useItemOnMon(id, slot, personality, move) {
    const p = partyItems();
    if (!p) return { result: 'FAILED' };
    if (fieldBusy()) return { result: 'NOT_NOW' };
    const has = bagHas(id);
    if (has !== true) return { result: has === false ? 'NONE_LEFT' : 'NOT_NOW' };
    const m = PP_ONE_MOVE.has(id) ? Math.max(0, Math.min(3, move | 0)) : 0;
    if (!stillThere(slot, personality)) return { result: 'PARTY_CHANGED' };
    const h = helps(id, slot, m);
    if (h !== true) return { result: h === null ? 'NOT_NOW' : 'NO_EFFECT' };
    if (syscall(p.effect, mono(slot), id, slot, m) !== 0) return { result: 'NO_EFFECT' };
    if ((syscall(addr.fieldItems.removeBagItem, id, 1) & 0xffff) !== 1) return { result: 'FAILED' };
    return { result: 'USED' };
  }

  /** GIVE [id] to one Pokémon, the game's switch order (never loses an item). */
  function giveItemToMon(id, slot, personality) {
    const p = partyItems();
    if (!p) return { result: 'FAILED' };
    if (fieldBusy()) return { result: 'NOT_NOW' };
    const has = bagHas(id);
    if (has !== true) return { result: has === false ? 'NONE_LEFT' : 'NOT_NOW' };
    if (!stillThere(slot, personality)) return { result: 'PARTY_CHANGED' };
    const old = monHeld(slot);
    if (MAIL_ITEMS.has(old)) return { result: 'HOLDS_MAIL' };
    if (old === id) return { result: 'NO_EFFECT' };
    if ((syscall(addr.fieldItems.removeBagItem, id, 1) & 0xffff) !== 1) return { result: 'NONE_LEFT' };
    if (old !== 0 && (syscall(p.add, old, 1) & 0xffff) !== 1) {
      syscall(p.add, id, 1);
      return { result: 'BAG_FULL' };
    }
    if (setHeld(slot, id)) return { result: 'GIVEN', swapped: old };
    if (old !== 0 && (syscall(addr.fieldItems.removeBagItem, old, 1) & 0xffff) === 1) setHeld(slot, old);
    syscall(p.add, id, 1);
    return { result: 'FAILED' };
  }

  /** The party's held items, for TAKE (what each holds; Mail is refused here). */
  function takeTargets() {
    const p = partyItems();
    if (!p) return [];
    const n = Math.min(read(p.count, 1)[0], 6);
    const out = [];
    for (let slot = 0; slot < n; slot++) {
      const held = monHeld(slot);
      const verdict = monEgg(slot) ? 'EGG' : held === 0 ? 'NO_EFFECT' : MAIL_ITEMS.has(held) ? 'HOLDS_MAIL' : 'OK';
      out.push({ slot, personality: monPersonality(slot), held, verdict });
    }
    return out;
  }

  /** TAKE [slot]'s held item into the bag. */
  function takeItemFromMon(slot, personality) {
    const p = partyItems();
    if (!p) return { result: 'FAILED' };
    if (fieldBusy()) return { result: 'NOT_NOW' };
    if (!stillThere(slot, personality)) return { result: 'PARTY_CHANGED' };
    const held = monHeld(slot);
    if (held === 0) return { result: 'NO_EFFECT' };
    if (MAIL_ITEMS.has(held)) return { result: 'HOLDS_MAIL' };
    if ((syscall(p.add, held, 1) & 0xffff) !== 1) return { result: 'BAG_FULL', swapped: held };
    if (setHeld(slot, 0)) return { result: 'TAKEN', swapped: held };
    syscall(addr.fieldItems.removeBagItem, held, 1);
    return { result: 'FAILED' };
  }

  // -------------------------------------------------------------------------
  // BOXES: the game's own PC moves (BoxSwap.kt's deposit / withdraw).

  function storageBase() {
    const b = addr.boxes;
    if (!b || !b.storagePtr) return null;
    const at = u32(read(b.storagePtr, 4), 0);
    return at >= 0x02000000 && at < 0x02040000 ? at : null;
  }
  function currentBox() { const at = storageBase(); return at == null ? -1 : (read(at, 1)[0] & 0x7f); }
  function boxMonAddr(box, slot) {
    const at = storageBase();
    return at == null ? null : at + 4 + (box * 30 + slot) * 80;
  }
  function boxedField(at, field) { const r = syscall(addr.boxes.getBoxMon, at, field); return r === null ? -1 : (r | 0); }
  function partyCountNow() { return read(addr.partyCount, 1)[0]; }
  function partyHp(slot) { const h = read(partyItems().party + slot * 100 + 0x56, 2); return h[0] | (h[1] << 8); }
  function fighterLeft(without) {
    const n = partyCountNow();
    for (let i = 0; i < n; i++) {
      if (i === without) continue;
      if (monField(i, MON_SPECIES) !== 0 && !monEgg(i) && partyHp(i) > 0) return true;
    }
    return false;
  }

  /** The PC's "That's your last POKéMON!", Mail and a full box: the game's own refusals. */
  function depositToBox(slot, personality, box) {
    const p = partyItems();
    if (!p || !addr.boxes) return { result: 'FAILED' };
    if (fieldBusy()) return { result: 'NOT_NOW' };
    const n = partyCountNow();
    if (slot < 0 || slot >= n || monPersonality(slot) !== personality) return { result: 'CHANGED' };
    if (n <= 1 || !fighterLeft(slot)) return { result: 'LAST_MON' };
    if (MAIL_ITEMS.has(monHeld(slot))) return { result: 'HOLDS_MAIL' };
    if (box == null) box = currentBox();
    if (box < 0 || box >= addr.boxes.count) return { result: 'FAILED' };
    let free = -1;
    for (let s = 0; s < 30; s++) {
      const at = boxMonAddr(box, s);
      if (at != null && boxedField(at, MON_SPECIES) === 0) { free = s; break; }
    }
    if (free < 0) return { result: 'BOX_FULL' };
    const boxAt = boxMonAddr(box, free);
    const leftAt = p.party + slot * 100;
    const partyBefore = read(p.party, n * 100);
    const boxBefore = read(boxAt, 80);
    let changed = false;
    const putBack = () => { writeBytes(p.party, partyBefore); writeBytes(boxAt, boxBefore); writeBytes(p.count, [n]); return { result: 'FAILED' }; };
    try {
      const leaving = read(leftAt, 100);
      if (!writeBytes(boxAt, Array.from(leaving.subarray(0, 80)))) return putBack();
      changed = true;
      if (syscall(addr.boxes.restorePP, boxAt) === null) return putBack();
      if (boxedField(boxAt, MON_PERSONALITY) >>> 0 !== personality) return putBack();
      // The party with the slot taken out and the ones after it moved up (CompactPartySlots), the last slot zeroed.
      const compacted = new Uint8Array(n * 100);
      compacted.set(partyBefore.subarray(0, slot * 100), 0);
      compacted.set(partyBefore.subarray((slot + 1) * 100, n * 100), slot * 100);
      if (!writeBytes(p.party, compacted) || !writeBytes(p.count, [n - 1])) return putBack();
      if (partyCountNow() !== n - 1 || monField(n - 1, MON_SPECIES) !== 0) return putBack();
      return { result: 'DEPOSITED', box, slot: free };
    } catch (e) { return putBack(); }
  }

  /** Box [box]'s slot into the party's first free slot (BoxMonToMon); PARTY_FULL with six. */
  function withdrawFromBox(box, slot, personality) {
    const p = partyItems();
    if (!p || !addr.boxes) return { result: 'FAILED' };
    if (fieldBusy()) return { result: 'NOT_NOW' };
    const boxAt = boxMonAddr(box, slot);
    if (boxAt == null) return { result: 'FAILED' };
    if (boxedField(boxAt, MON_SPECIES) === 0 || (boxedField(boxAt, MON_PERSONALITY) >>> 0) !== personality) return { result: 'CHANGED' };
    const n = partyCountNow();
    if (n >= 6) return { result: 'PARTY_FULL' };
    const partyAt = p.party + n * 100;
    const partyBefore = read(partyAt, 100);
    const boxBefore = read(boxAt, 80);
    const putBack = () => { writeBytes(partyAt, partyBefore); writeBytes(boxAt, boxBefore); writeBytes(p.count, [n]); return { result: 'FAILED' }; };
    try {
      if (syscall(addr.boxes.monToMon, boxAt, partyAt) === null) return putBack();
      if (monPersonality(n) !== personality) return putBack();
      if (!writeBytes(boxAt, new Uint8Array(80)) || !writeBytes(p.count, [n + 1])) return putBack();
      if (partyCountNow() !== n + 1 || boxedField(boxAt, MON_SPECIES) !== 0) return putBack();
      return { result: 'WITHDRAWN', slot: n };
    } catch (e) { return putBack(); }
  }

  /** Sorts a box's 30 raw 80-byte records (self-contained encrypted records: each keeps its own checksum). */
  function sortBox(box, mode) {
    if (!addr.boxes) return { result: 'FAILED' };
    if (fieldBusy()) return { result: 'NOT_NOW' };
    const b = pcBoxes(box);
    const base = boxMonAddr(box, 0);
    if (!b || base == null) return { result: 'FAILED' };
    const before = read(base, 30 * 80);
    const mons = b.mons.slice();
    if (mode === 'name') mons.sort((a, c) => String(a.name).localeCompare(String(c.name)) || a.species - c.species);
    else if (mode === 'species') mons.sort((a, c) => a.species - c.species || a.slot - c.slot);
    else return { result: 'FAILED' };
    const out = new Uint8Array(30 * 80);
    mons.forEach((m, i) => out.set(before.subarray(m.slot * 80, m.slot * 80 + 80), i * 80));
    try {
      if (!writeBytes(base, out)) return { result: 'FAILED' };
      const after = pcBoxes(box);
      const ok = after && after.mons.length === mons.length && after.mons.every((m, i) => m.species === mons[i].species);
      if (!ok) { writeBytes(base, before); return { result: 'FAILED' }; }
      return { result: 'SORTED', count: mons.length, mode };
    } catch (e) {
      try { writeBytes(base, before); } catch (e2) {}
      return { result: 'FAILED' };
    }
  }

  /** Swaps two box cells' raw records (also works when one of them is empty). */
  function swapBoxSlots(box, a, bslot) {
    if (!addr.boxes) return { result: 'FAILED' };
    if (fieldBusy()) return { result: 'NOT_NOW' };
    if (a === bslot || a < 0 || bslot < 0 || a >= 30 || bslot >= 30) return { result: 'FAILED' };
    const base = boxMonAddr(box, 0);
    if (base == null) return { result: 'FAILED' };
    const beforeBox = pcBoxes(box);
    if (!beforeBox) return { result: 'FAILED' };
    const before = read(base, 30 * 80);
    const out = new Uint8Array(before);
    out.set(before.subarray(a * 80, a * 80 + 80), bslot * 80);
    out.set(before.subarray(bslot * 80, bslot * 80 + 80), a * 80);
    try {
      if (!writeBytes(base, out)) return { result: 'FAILED' };
      const after = pcBoxes(box);
      const expected = beforeBox.mons.map((m) => ({ slot: m.slot, species: m.species }))
        .filter((m) => m.slot !== a && m.slot !== bslot);
      const sa = beforeBox.mons.find((m) => m.slot === a), sb = beforeBox.mons.find((m) => m.slot === bslot);
      if (sa) expected.push({ slot: bslot, species: sa.species });
      if (sb) expected.push({ slot: a, species: sb.species });
      expected.sort((x, y) => x.slot - y.slot);
      const got = after ? after.mons.map((m) => ({ slot: m.slot, species: m.species })) : [];
      const ok = got.length === expected.length && got.every((m, i) => m.slot === expected[i].slot && m.species === expected[i].species);
      if (!ok) { writeBytes(base, before); return { result: 'FAILED' }; }
      return { result: 'SWAPPED', box, a, b: bslot };
    } catch (e) {
      try { writeBytes(base, before); } catch (e2) {}
      return { result: 'FAILED' };
    }
  }

  return { party, peekParty, regionalDex, missions, money, mapSection, battle, bag, seenSpecies, ownedSpecies, baseStats, evolutions, learnset, wildHere, wildAt, wildPlaces, flag, nextBoss, trainerCard, pcBoxes, trainer, useRepel, canUse, repelLeft, suggestions, startWildBattle, battleState, battlePick, flyInfo, flyTo,
    depositToBox, withdrawFromBox, sortBox, swapBoxSlots, currentBox, fieldReady, gen1PartyMenu,
    regionalDex, nationalDexUnlocked, heldSpecies, speciesTypes,
    speciesOfNational, nationalOfSpecies,
    abilityName, foeParty, itemUsage, partyTargets, useItemOnMon, giveItemToMon, takeTargets, takeItemFromMon, holdable, monHeld,
    tmMove, tmLearners,
    effectiveness, moveType, read, addr, scanParty, profile: addr.key,
    boxCount: () => (gen2 && g2 && g2.polished && g2x ? 20 : ((addr.boxes && addr.boxes.count) || 14)),
    boxEditable: !gen2 && !!(addr.boxes && addr.boxes.storagePtr) };
}


// ---------------------------------------------------------------------------
// Voltopia (Pokémon 伏特乐园 v0.1.0 zh, GBC): a custom Game Boy Color engine, not Crystal's RAM.
// The addresses below come from the game's own save layout (voltopia-editor/src/lib/save.ts) and the
// live WRAM banks it is assembled from: party / names / money in WRAM bank 1, the bag in bank 3,
// boxes in SRAM bank 2 with the slot list at 0x3210.
const VOLTOPIA_ROM_CRC = 0xf064fa01;
const VOLTOPIA_PARTY = 0x1dbab, VOLTOPIA_PARTY_SIZE = 0x3f, VOLTOPIA_PARTY_COUNT = 6;
const VOLTOPIA_NAMES = 0x1dd68, VOLTOPIA_NAME_SIZE = 13;
const VOLTOPIA_MONEY = 0x1dadd;
const VOLTOPIA_BAG = 0x3d1a9;        // bank 3, 0xD1A9: count[itemId] at + 2 * itemId
const VOLTOPIA_BOX_BASE = 0x4000, VOLTOPIA_BOX_SIZE = 69, VOLTOPIA_BOX_SLOTS = 20, VOLTOPIA_BOX_OCC = 0x3210;
const V_NATURES = ['勤奋', '怕寂寞', '勇敢', '固执', '顽皮', '大胆', '坦率', '悠闲', '淘气', '乐天',
  '胆小', '急躁', '认真', '爽朗', '天真', '内敛', '慢吞吞', '冷静', '害羞', '马虎',
  '温和', '温顺', '自大', '慎重', '浮躁'];

export function makeVoltopiaCompanion(M, opts = {}) {
  const core = asCore(M);
  const names = opts.species || {};
  const moves = opts.moves || {};
  const items = opts.items || {};
  const charmap = opts.charmap || {};
  const read = (addr, len) => {
    try {
      const b = core.readBytes(addr >>> 0, len);
      return b && b.length >= len ? b : new Uint8Array(len);
    } catch (e) { return new Uint8Array(len); }
  };
  const u16 = (b, o) => b[o] | (b[o + 1] << 8);
  const u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
  const be24 = (b, o) => (b[o] << 16) | (b[o + 1] << 8) | b[o + 2];
  function glyphText(bytes, off, count) {
    let out = '';
    for (let i = 0; i < count; i++) {
      const code = (bytes[off + i * 2] << 8) | bytes[off + i * 2 + 1];
      if (!code || code === 0x5050) break;
      out += charmap[code.toString(16).toUpperCase().padStart(4, '0')] || '';
    }
    return out;
  }
  let sramCache = null, sramAt = 0;
  function sram() {
    const now = Date.now();
    if (sramCache && now - sramAt < 200) return sramCache;
    try {
      if (core && typeof core.fsRead === 'function') {
        const b = core.fsRead('/save.srm');
        if (b && b.length >= 0x4000) { sramCache = b; sramAt = now; return b; }
      }
    } catch (e) {}
    return null;
  }
  function party() {
    const rec = read(VOLTOPIA_PARTY, VOLTOPIA_PARTY_COUNT * VOLTOPIA_PARTY_SIZE);
    const nm = read(VOLTOPIA_NAMES, VOLTOPIA_PARTY_COUNT * VOLTOPIA_NAME_SIZE);
    const out = [];
    for (let i = 0; i < VOLTOPIA_PARTY_COUNT; i++) {
      const o = i * VOLTOPIA_PARTY_SIZE;
      const species = u16(rec, o + 0x01);
      if (!species || species > 4096) continue;
      const level = rec[o + 0x28];
      if (level < 1 || level > 100) continue;
      const nick = glyphText(nm, i * VOLTOPIA_NAME_SIZE, 6);
      const ivWord = u32(rec, o + 0x13);
      const ivRaw = [0, 1, 2, 3, 4, 5].map(k => (ivWord >>> (5 * k)) & 31);
      const ivs = [ivRaw[0], ivRaw[1], ivRaw[2], ivRaw[4], ivRaw[5], ivRaw[3]];
      const evRaw = [0, 1, 2, 3, 4, 5].map(k => rec[o + 0x17 + k]);
      const evs = [evRaw[0], evRaw[1], evRaw[2], evRaw[4], evRaw[5], evRaw[3]];
      const maxHp = u16(rec, o + 0x33), hp = u16(rec, o + 0x35);
      const atk = u16(rec, o + 0x37), def = u16(rec, o + 0x39), spe = u16(rec, o + 0x3b), spa = u16(rec, o + 0x3d);
      const nature = rec[o + 0x1e] & 0x1f;
      out.push({
        personality: ((u16(rec, o + 0x0e) << 16) ^ (species << 8) ^ ivWord) >>> 0,
        species, name: nick || names[species] || ('#' + species),
        level, hp, maxHp, stats: [hp, atk, def, spa, 0, spe], ivs, evs,
        nature: V_NATURES[nature] || ('#' + nature), natureId: nature,
        abilityNum: (rec[o + 0x1e] >> 5) & 3,
        moves: [0, 1, 2, 3].map(k => u16(rec, o + 0x06 + k * 2)),
        pp: [0, 1, 2, 3].map(k => rec[o + 0x20 + k]),
        item: u16(rec, o + 0x04), exp: be24(rec, o + 0x10),
        friendship: u16(rec, o + 0x24), ball: 0, pokerus: 0, metLevel: rec[o + 0x26],
        status: 0, shiny: !!(rec[o + 0x1d] & 0x80), egg: false, form: rec[o + 0x03],
      });
    }
    return out;
  }
  function money() { const b = read(VOLTOPIA_MONEY, 3); return be24(b, 0); }
  function bag() {
    const out = [];
    const maxId = 656;
    const raw = read(VOLTOPIA_BAG, maxId * 2 + 2);
    for (let id = 1; id <= maxId; id++) {
      const qty = raw[id * 2];
      if (!qty) continue;
      out.push({ id, name: items[id] || ('#' + id), qty });
    }
    return [{ pocket: 0, name: 'ITEMS', capacity: maxId, items: out }];
  }
  function mapSection() { return { id: 0, name: '伏特乐园', group: 0, number: 0 }; }
  function pcBoxes(box) {
    const sb = sram(); if (!sb) return null;
    if (box == null) box = 0;
    if (box !== 0) return null;
    const occ = sb.subarray(VOLTOPIA_BOX_OCC, VOLTOPIA_BOX_OCC + VOLTOPIA_BOX_SLOTS);
    const order = [];
    for (let i = 0; i < occ.length; i++) { const v = occ[i]; if (!v) break; if (v >= 1 && v <= VOLTOPIA_BOX_SLOTS && !order.includes(v - 1)) order.push(v - 1); }
    const mons = [];
    for (const slot of order) {
      const at = VOLTOPIA_BOX_BASE + slot * VOLTOPIA_BOX_SIZE;
      const rec = sb.subarray(at, at + VOLTOPIA_BOX_SIZE);
      if (rec.length < VOLTOPIA_BOX_SIZE) continue;
      const species = u16(rec, 0x00);
      if (!species) continue;
      const nick = glyphText(rec, 0x39, 6);
      mons.push({ slot, species, name: nick || names[species] || ('#' + species), level: rec[0x27] || null, egg: false, personality: 0 });
    }
    return { box: 0, current: 0, mons, cap: VOLTOPIA_BOX_SLOTS, count: 1 };
  }
  function trainerCard() {
    return { name: '', id: 0, hours: 0, minutes: 0, seconds: 0, money: money(), badges: [], seen: 0, owned: 0, party: party() };
  }
  const none = () => null;
  const noop = () => false;
  const empty = () => [];
  return {
    party, peekParty: party, money, bag, mapSection, pcBoxes,
    seenSpecies: empty, ownedSpecies: empty, baseStats: none, evolutions: empty, learnset: empty,
    wildHere: none, wildAt: none, wildPlaces: none, flag: noop, nextBoss: none, trainerCard,
    trainer: none, useRepel: none, canUse: () => ({ ok: false }), repelLeft: none,
    suggestions: none, startWildBattle: noop, battle: none, battleState: none, battlePick: noop,
    flyInfo: none, flyTo: noop, depositToBox: () => ({ result: 'FAILED' }), withdrawFromBox: () => ({ result: 'FAILED' }),
    sortBox: () => ({ result: 'FAILED' }), swapBoxSlots: () => ({ result: 'FAILED' }), currentBox: () => 0,
    fieldReady: () => true, gen1PartyMenu: none, regionalDex: none, nationalDexUnlocked: () => false,
    heldSpecies: empty, speciesTypes: empty, speciesOfNational: id => id, nationalOfSpecies: id => id,
    abilityName: none, foeParty: none, itemUsage: none, partyTargets: empty, useItemOnMon: noop,
    giveItemToMon: noop, takeTargets: empty, takeItemFromMon: noop, holdable: empty, monHeld: none,
    tmMove: none, tmLearners: none, effectiveness: none, moveType: none, missions: none,
    read: (addr, len) => read(addr, len), addr: { key: 'voltopia' }, scanParty: none, profile: 'voltopia',
    boxCount: () => 1, boxEditable: false,
  };
}

// Gen 3 English text (item descriptions etc.), decoded with the same table the companion uses for names.
const G3_TEXT_TABLE = (() => {
  const t = new Array(256).fill('');
  for (let i = 0; i < 10; i++) t[0xa1 + i] = String(i);
  for (let i = 0; i < 26; i++) { t[0xbb + i] = String.fromCharCode(65 + i); t[0xd5 + i] = String.fromCharCode(97 + i); }
  t[0x00] = ' '; t[0xab] = '!'; t[0xac] = '?'; t[0xad] = '.'; t[0xae] = '-'; t[0xaf] = '·';
  t[0xb1] = '‘'; t[0xb2] = '’'; t[0xb3] = '“'; t[0xb4] = '”'; t[0xb5] = '♂'; t[0xb6] = '♀';
  t[0xb7] = '$'; t[0xb8] = ','; t[0xb9] = '×'; t[0xba] = '/'; t[0xef] = ':'; t[0xf0] = 'Ä';
  t[0x1b] = 'é'; t[0x06] = 'é';
  t[0x15] = 'É'; t[0x16] = 'Í'; t[0x17] = 'Î'; t[0x18] = 'Ï'; t[0x19] = 'Ñ'; t[0x1a] = 'ß'; t[0x1c] = 'à'; t[0x1d] = 'á'; t[0x1e] = 'â'; t[0x1f] = 'í';
  return t;
})();
/** Decode a raw Gen 3 text buffer (stops at 0xFF): line breaks / control codes become spaces. */
export function decodeG3(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 0xff) break;
    if (b === 0xfa || b === 0xfe || b === 0xfd) { out += ' '; continue; }
    if (b === 0xfc) { i += 1; continue; }
    out += G3_TEXT_TABLE[b] || '';
  }
  return out.replace(/\s+/g, ' ').trim();
}

