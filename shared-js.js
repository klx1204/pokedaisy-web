(function (factory) {
  if (typeof define === 'function' && define.amd)
    define(['exports', './kotlin-kotlin-stdlib.js'], factory);
  else if (typeof exports === 'object')
    factory(module.exports, require('./kotlin-kotlin-stdlib.js'));
  else {
    if (typeof globalThis['kotlin-kotlin-stdlib'] === 'undefined') {
      throw new Error("Error loading module 'pokedaisy-shared-js'. Its dependency 'kotlin-kotlin-stdlib' was not found. Please, check whether 'kotlin-kotlin-stdlib' is loaded prior to 'pokedaisy-shared-js'.");
    }
    globalThis['pokedaisy-shared-js'] = factory(typeof globalThis['pokedaisy-shared-js'] === 'undefined' ? {} : globalThis['pokedaisy-shared-js'], globalThis['kotlin-kotlin-stdlib']);
  }
}(function (_, kotlin_kotlin) {
  'use strict';
  //region block: imports
  var imul = Math.imul;
  var fromInt = kotlin_kotlin.$_$.r;
  var Long = kotlin_kotlin.$_$.j1;
  var bitwiseAnd = kotlin_kotlin.$_$.m;
  var VOID = kotlin_kotlin.$_$.a;
  var protoOf = kotlin_kotlin.$_$.b1;
  var initMetadataForClass = kotlin_kotlin.$_$.y;
  var bitwiseXor = kotlin_kotlin.$_$.o;
  var add = kotlin_kotlin.$_$.l;
  var shiftRightUnsigned = kotlin_kotlin.$_$.v;
  var multiply = kotlin_kotlin.$_$.t;
  var modulo = kotlin_kotlin.$_$.s;
  var convertToInt = kotlin_kotlin.$_$.q;
  var shiftRight = kotlin_kotlin.$_$.w;
  var ArrayList_init_$Create$ = kotlin_kotlin.$_$.d;
  var Unit_instance = kotlin_kotlin.$_$.c;
  var to = kotlin_kotlin.$_$.m1;
  var _Char___init__impl__6a9atx = kotlin_kotlin.$_$.b;
  var copyOfRange = kotlin_kotlin.$_$.f;
  var copyOf = kotlin_kotlin.$_$.g;
  var toByte = kotlin_kotlin.$_$.c1;
  var THROW_CCE = kotlin_kotlin.$_$.k1;
  var isCharSequence = kotlin_kotlin.$_$.a1;
  var trim = kotlin_kotlin.$_$.h1;
  var toString = kotlin_kotlin.$_$.d1;
  var charSequenceLength = kotlin_kotlin.$_$.x;
  var contains = kotlin_kotlin.$_$.f1;
  var convertToByte = kotlin_kotlin.$_$.p;
  var shiftLeft = kotlin_kotlin.$_$.u;
  var bitwiseOr = kotlin_kotlin.$_$.n;
  var Enum = kotlin_kotlin.$_$.i1;
  var toString_0 = kotlin_kotlin.$_$.l1;
  var initMetadataForObject = kotlin_kotlin.$_$.z;
  var emptyMap = kotlin_kotlin.$_$.i;
  var emptyList = kotlin_kotlin.$_$.h;
  var coerceAtMost = kotlin_kotlin.$_$.e1;
  var ArrayList_init_$Create$_0 = kotlin_kotlin.$_$.e;
  var joinToString = kotlin_kotlin.$_$.k;
  var joinToString_0 = kotlin_kotlin.$_$.j;
  var replace = kotlin_kotlin.$_$.g1;
  //endregion
  //region block: pre-declaration
  initMetadataForClass(PartyMonLayout, 'PartyMonLayout', PartyMonLayout);
  initMetadataForClass(Gen3Substructs, 'Gen3Substructs');
  initMetadataForClass(BattleMonLayout, 'BattleMonLayout');
  initMetadataForClass(MonStats, 'MonStats');
  initMetadataForClass(StatKind, 'StatKind', VOID, Enum);
  initMetadataForClass(Mon, 'Mon');
  initMetadataForObject(Gen3Text, 'Gen3Text');
  initMetadataForClass(GameKind, 'GameKind', VOID, Enum);
  //endregion
  function get_gen3SubstructOrder() {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return gen3SubstructOrder;
  }
  var gen3SubstructOrder;
  function get_VANILLA_PARTY_MON() {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return VANILLA_PARTY_MON;
  }
  var VANILLA_PARTY_MON;
  var EXPANSION_LONG_NAME_PARTY_MON;
  function get_ROWE_PARTY_MON() {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return ROWE_PARTY_MON;
  }
  var ROWE_PARTY_MON;
  function get_ELITE_REDUX_PARTY_MON() {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return ELITE_REDUX_PARTY_MON;
  }
  var ELITE_REDUX_PARTY_MON;
  var TEAM_ROCKET_PARTY_MON;
  var MONOMYTH_PARTY_MON;
  var QUETZAL_PARTY_MON;
  function get_SOULGOLD_PARTY_MON() {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return SOULGOLD_PARTY_MON;
  }
  var SOULGOLD_PARTY_MON;
  var SOULGOLD_V1_2_1_PARTY_MON;
  var VANILLA_BATTLE_MON;
  function get_EXPANSION_BATTLE_MON() {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return EXPANSION_BATTLE_MON;
  }
  var EXPANSION_BATTLE_MON;
  var TMT2_BATTLE_MON;
  var ELITE_REDUX_BATTLE_MON;
  var TEAM_ROCKET_BATTLE_MON;
  var TEAM_ROCKET_V3_BATTLE_MON;
  var WISHES_BATTLE_MON;
  var GEN3_EVOLVED_BATTLE_MON;
  var RECORDKEEPERS_BATTLE_MON;
  var MONOMYTH_BATTLE_MON;
  var ROWE_BATTLE_MON;
  var SOULGOLD_BATTLE_MON;
  function u32(b, off) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return bitwiseAnd(fromInt(s32le(b, off)), new Long(-1, 0));
  }
  function u16(b, off) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return b[off] & 255 | (b[off + 1 | 0] & 255) << 8;
  }
  function PartyMonLayout(size, status, level, hp, maxHp, flags, plainSpeciesMask, plainItemMask, plainBox, plainExp, hpBits, statusShift, statusMask, eggInIvWord, hasStats, eggMask, shinyBelow, shinyModifier, nicknameLen, language, nicknameOff, packedExpansionNickname, rowe, eliteRedux, natureModifier, shinyBits, shinyBitsMask, monomythKey, packedAttacks) {
    size = size === VOID ? 100 : size;
    status = status === VOID ? 80 : status;
    level = level === VOID ? 84 : level;
    hp = hp === VOID ? 86 : hp;
    maxHp = maxHp === VOID ? 88 : maxHp;
    flags = flags === VOID ? 19 : flags;
    plainSpeciesMask = plainSpeciesMask === VOID ? 65535 : plainSpeciesMask;
    plainItemMask = plainItemMask === VOID ? 65535 : plainItemMask;
    plainBox = plainBox === VOID ? 32 : plainBox;
    plainExp = plainExp === VOID ? false : plainExp;
    hpBits = hpBits === VOID ? 16 : hpBits;
    statusShift = statusShift === VOID ? 0 : statusShift;
    statusMask = statusMask === VOID ? new Long(-1, 0) : statusMask;
    eggInIvWord = eggInIvWord === VOID ? false : eggInIvWord;
    hasStats = hasStats === VOID ? size === 100 : hasStats;
    eggMask = eggMask === VOID ? 4 : eggMask;
    shinyBelow = shinyBelow === VOID ? 0 : shinyBelow;
    shinyModifier = shinyModifier === VOID ? 0 : shinyModifier;
    nicknameLen = nicknameLen === VOID ? 10 : nicknameLen;
    language = language === VOID ? 18 : language;
    nicknameOff = nicknameOff === VOID ? 8 : nicknameOff;
    packedExpansionNickname = packedExpansionNickname === VOID ? false : packedExpansionNickname;
    rowe = rowe === VOID ? false : rowe;
    eliteRedux = eliteRedux === VOID ? false : eliteRedux;
    natureModifier = natureModifier === VOID ? true : natureModifier;
    shinyBits = shinyBits === VOID ? -1 : shinyBits;
    shinyBitsMask = shinyBitsMask === VOID ? 0 : shinyBitsMask;
    monomythKey = monomythKey === VOID ? false : monomythKey;
    packedAttacks = packedAttacks === VOID ? false : packedAttacks;
    this.h2_1 = size;
    this.i2_1 = status;
    this.j2_1 = level;
    this.k2_1 = hp;
    this.l2_1 = maxHp;
    this.m2_1 = flags;
    this.n2_1 = plainSpeciesMask;
    this.o2_1 = plainItemMask;
    this.p2_1 = plainBox;
    this.q2_1 = plainExp;
    this.r2_1 = hpBits;
    this.s2_1 = statusShift;
    this.t2_1 = statusMask;
    this.u2_1 = eggInIvWord;
    this.v2_1 = hasStats;
    this.w2_1 = eggMask;
    this.x2_1 = shinyBelow;
    this.y2_1 = shinyModifier;
    this.z2_1 = nicknameLen;
    this.a3_1 = language;
    this.b3_1 = nicknameOff;
    this.c3_1 = packedExpansionNickname;
    this.d3_1 = rowe;
    this.e3_1 = eliteRedux;
    this.f3_1 = natureModifier;
    this.g3_1 = shinyBits;
    this.h3_1 = shinyBitsMask;
    this.i3_1 = monomythKey;
    this.j3_1 = packedAttacks;
  }
  protoOf(PartyMonLayout).k3 = function (size, status, level, hp, maxHp, flags, plainSpeciesMask, plainItemMask, plainBox, plainExp, hpBits, statusShift, statusMask, eggInIvWord, hasStats, eggMask, shinyBelow, shinyModifier, nicknameLen, language, nicknameOff, packedExpansionNickname, rowe, eliteRedux, natureModifier, shinyBits, shinyBitsMask, monomythKey, packedAttacks) {
    return new PartyMonLayout(size, status, level, hp, maxHp, flags, plainSpeciesMask, plainItemMask, plainBox, plainExp, hpBits, statusShift, statusMask, eggInIvWord, hasStats, eggMask, shinyBelow, shinyModifier, nicknameLen, language, nicknameOff, packedExpansionNickname, rowe, eliteRedux, natureModifier, shinyBits, shinyBitsMask, monomythKey, packedAttacks);
  };
  protoOf(PartyMonLayout).l3 = function (size, status, level, hp, maxHp, flags, plainSpeciesMask, plainItemMask, plainBox, plainExp, hpBits, statusShift, statusMask, eggInIvWord, hasStats, eggMask, shinyBelow, shinyModifier, nicknameLen, language, nicknameOff, packedExpansionNickname, rowe, eliteRedux, natureModifier, shinyBits, shinyBitsMask, monomythKey, packedAttacks, $super) {
    size = size === VOID ? this.h2_1 : size;
    status = status === VOID ? this.i2_1 : status;
    level = level === VOID ? this.j2_1 : level;
    hp = hp === VOID ? this.k2_1 : hp;
    maxHp = maxHp === VOID ? this.l2_1 : maxHp;
    flags = flags === VOID ? this.m2_1 : flags;
    plainSpeciesMask = plainSpeciesMask === VOID ? this.n2_1 : plainSpeciesMask;
    plainItemMask = plainItemMask === VOID ? this.o2_1 : plainItemMask;
    plainBox = plainBox === VOID ? this.p2_1 : plainBox;
    plainExp = plainExp === VOID ? this.q2_1 : plainExp;
    hpBits = hpBits === VOID ? this.r2_1 : hpBits;
    statusShift = statusShift === VOID ? this.s2_1 : statusShift;
    statusMask = statusMask === VOID ? this.t2_1 : statusMask;
    eggInIvWord = eggInIvWord === VOID ? this.u2_1 : eggInIvWord;
    hasStats = hasStats === VOID ? this.v2_1 : hasStats;
    eggMask = eggMask === VOID ? this.w2_1 : eggMask;
    shinyBelow = shinyBelow === VOID ? this.x2_1 : shinyBelow;
    shinyModifier = shinyModifier === VOID ? this.y2_1 : shinyModifier;
    nicknameLen = nicknameLen === VOID ? this.z2_1 : nicknameLen;
    language = language === VOID ? this.a3_1 : language;
    nicknameOff = nicknameOff === VOID ? this.b3_1 : nicknameOff;
    packedExpansionNickname = packedExpansionNickname === VOID ? this.c3_1 : packedExpansionNickname;
    rowe = rowe === VOID ? this.d3_1 : rowe;
    eliteRedux = eliteRedux === VOID ? this.e3_1 : eliteRedux;
    natureModifier = natureModifier === VOID ? this.f3_1 : natureModifier;
    shinyBits = shinyBits === VOID ? this.g3_1 : shinyBits;
    shinyBitsMask = shinyBitsMask === VOID ? this.h3_1 : shinyBitsMask;
    monomythKey = monomythKey === VOID ? this.i3_1 : monomythKey;
    packedAttacks = packedAttacks === VOID ? this.j3_1 : packedAttacks;
    return $super === VOID ? this.k3(size, status, level, hp, maxHp, flags, plainSpeciesMask, plainItemMask, plainBox, plainExp, hpBits, statusShift, statusMask, eggInIvWord, hasStats, eggMask, shinyBelow, shinyModifier, nicknameLen, language, nicknameOff, packedExpansionNickname, rowe, eliteRedux, natureModifier, shinyBits, shinyBitsMask, monomythKey, packedAttacks) : $super.k3.call(this, size, status, level, hp, maxHp, flags, plainSpeciesMask, plainItemMask, plainBox, plainExp, hpBits, statusShift, statusMask, eggInIvWord, hasStats, eggMask, shinyBelow, shinyModifier, nicknameLen, language, nicknameOff, packedExpansionNickname, rowe, eliteRedux, natureModifier, shinyBits, shinyBitsMask, monomythKey, packedAttacks);
  };
  protoOf(PartyMonLayout).toString = function () {
    return 'PartyMonLayout(size=' + this.h2_1 + ', status=' + this.i2_1 + ', level=' + this.j2_1 + ', hp=' + this.k2_1 + ', maxHp=' + this.l2_1 + ', flags=' + this.m2_1 + ', plainSpeciesMask=' + this.n2_1 + ', plainItemMask=' + this.o2_1 + ', plainBox=' + this.p2_1 + ', plainExp=' + this.q2_1 + ', hpBits=' + this.r2_1 + ', statusShift=' + this.s2_1 + ', statusMask=' + this.t2_1.toString() + ', eggInIvWord=' + this.u2_1 + ', hasStats=' + this.v2_1 + ', eggMask=' + this.w2_1 + ', shinyBelow=' + this.x2_1 + ', shinyModifier=' + this.y2_1 + ', nicknameLen=' + this.z2_1 + ', language=' + this.a3_1 + ', nicknameOff=' + this.b3_1 + ', packedExpansionNickname=' + this.c3_1 + ', rowe=' + this.d3_1 + ', eliteRedux=' + this.e3_1 + ', natureModifier=' + this.f3_1 + ', shinyBits=' + this.g3_1 + ', shinyBitsMask=' + this.h3_1 + ', monomythKey=' + this.i3_1 + ', packedAttacks=' + this.j3_1 + ')';
  };
  function monomythKey(personality, otId) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    var r3 = bitwiseAnd(add(otId, monomythKey$ror(bitwiseXor(personality, new Long(1680, 0)), 7)), new Long(-1, 0));
    r3 = monomythKey$ror(bitwiseAnd(add(r3, monomythKey$ror(personality, 11)), new Long(-1, 0)), 13);
    r3 = bitwiseAnd(add(personality, monomythKey$ror(bitwiseXor(bitwiseXor(new Long(1509949440, 0), r3), otId), 17)), new Long(-1, 0));
    return bitwiseXor(r3, monomythKey$ror(otId, 5));
  }
  function monomythNature(personality) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    var x = bitwiseXor(personality, shiftRightUnsigned(personality, 16));
    x = bitwiseAnd(multiply(x, new Long(2146121005, 0)), new Long(-1, 0));
    x = bitwiseXor(x, shiftRightUnsigned(x, 15));
    x = bitwiseAnd(multiply(x, new Long(-2073254261, 0)), new Long(-1, 0));
    x = bitwiseXor(x, shiftRightUnsigned(x, 16));
    // Inline function 'kotlin.Long.rem' call
    var this_0 = x;
    var tmp$ret$0 = modulo(this_0, fromInt(250));
    return convertToInt(tmp$ret$0);
  }
  function decodeEliteReduxMon(raw, off, layout) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    var w08 = u32(raw, off + 8 | 0);
    var w0c = u32(raw, off + 12 | 0);
    var w10 = u32(raw, off + 16 | 0);
    var w14 = u32(raw, off + 20 | 0);
    var species = convertToInt(bitwiseAnd(w10, new Long(65535, 0)));
    if (species === 0)
      return null;
    var speedDown = !((raw[off + 50 | 0] & 32) === 0);
    var tmp = raw[off + 60 | 0] & 255;
    var tmp_0 = u16(raw, off + 62 | 0);
    var tmp_1 = u16(raw, off + 64 | 0);
    var tmp_2 = u32(raw, off + 56 | 0);
    // Inline function 'kotlin.intArrayOf' call
    var tmp_3 = new Int32Array([convertToInt(bitwiseAnd(w08, new Long(2047, 0))), convertToInt(bitwiseAnd(w0c, new Long(2047, 0))), convertToInt(bitwiseAnd(shiftRight(w0c, 11), new Long(2047, 0))), convertToInt(bitwiseAnd(shiftRight(w10, 16), new Long(2047, 0)))]);
    var tmp_4 = 0;
    var tmp_5 = new Int32Array(4);
    while (tmp_4 < 4) {
      var tmp_6 = tmp_4;
      tmp_5[tmp_6] = raw[(off + 52 | 0) + tmp_6 | 0] & 255;
      tmp_4 = tmp_4 + 1 | 0;
    }
    var tmp_7 = bitwiseAnd(shiftRight(w08, 11), new Long(2097151, 0));
    var tmp_8 = u32(raw, off);
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable = 0;
    if (inductionVariable < 6)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var tmp$ret$6 = index === 3 && speedDown ? 0 : 31;
        list.u(tmp$ret$6);
      }
       while (inductionVariable < 6);
    var tmp_9 = list;
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list_0 = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable_0 = 0;
    if (inductionVariable_0 < 6)
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var tmp$ret$11 = raw[(off + 24 | 0) + index_0 | 0] & 255;
        list_0.u(tmp$ret$11);
      }
       while (inductionVariable_0 < 6);
    var tmp_10 = list_0;
    var tmp_11 = convertToInt(bitwiseAnd(shiftRight(w14, 10), new Long(31, 0)));
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list_1 = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable_1 = 0;
    if (inductionVariable_1 < 6)
      do {
        var index_1 = inductionVariable_1;
        inductionVariable_1 = inductionVariable_1 + 1 | 0;
        var tmp$ret$16 = u16(raw, (off + 64 | 0) + imul(2, index_1) | 0);
        list_1.u(tmp$ret$16);
      }
       while (inductionVariable_1 < 6);
    return new Mon(species, tmp, tmp_0, tmp_1, tmp_2, tmp_3, tmp_5, VOID, tmp_7, tmp_8, new MonStats(tmp_9, tmp_10, tmp_11, list_1), VOID, convertToInt(bitwiseAnd(w14, new Long(1023, 0))), gen3Nickname(raw, off, get_ELITE_REDUX_PARTY_MON()), layout.x2_1 > 0 && !((raw[off + layout.g3_1 | 0] & layout.h3_1) === 0));
  }
  function decodeRoweMon(raw, off, layout) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    var w14 = u32(raw, off + 20 | 0);
    var w18 = u32(raw, off + 24 | 0);
    var species = convertToInt(bitwiseAnd(u32(raw, off + 28 | 0), new Long(4095, 0)));
    if (species === 0)
      return null;
    var tmp = raw[off + 60 | 0] & 255;
    var tmp_0 = u16(raw, off + 62 | 0);
    var tmp_1 = u16(raw, off + 64 | 0);
    var tmp_2 = u32(raw, off + 56 | 0);
    // Inline function 'kotlin.intArrayOf' call
    var tmp_3 = new Int32Array([convertToInt(bitwiseAnd(w14, new Long(1023, 0))), convertToInt(bitwiseAnd(w18, new Long(1023, 0))), convertToInt(bitwiseAnd(shiftRight(w18, 10), new Long(1023, 0))), u16(raw, off + 30 | 0) >> 1 & 1023]);
    var tmp_4 = 0;
    var tmp_5 = new Int32Array(4);
    while (tmp_4 < 4) {
      var tmp_6 = tmp_4;
      tmp_5[tmp_6] = raw[(off + 52 | 0) + tmp_6 | 0] & 255;
      tmp_4 = tmp_4 + 1 | 0;
    }
    var tmp_7 = bitwiseAnd(shiftRight(w14, 10), new Long(2097151, 0));
    var tmp_8 = u32(raw, off);
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable = 0;
    if (inductionVariable < 6)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        list.u(0);
      }
       while (inductionVariable < 6);
    var tmp_9 = list;
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list_0 = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable_0 = 0;
    if (inductionVariable_0 < 6)
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var tmp$ret$11 = raw[(off + 32 | 0) + index_0 | 0] & 255;
        list_0.u(tmp$ret$11);
      }
       while (inductionVariable_0 < 6);
    var tmp_10 = list_0;
    var tmp_11 = (raw[off + 39 | 0] & 255) >> 2 & 31;
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list_1 = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable_1 = 0;
    if (inductionVariable_1 < 6)
      do {
        var index_1 = inductionVariable_1;
        inductionVariable_1 = inductionVariable_1 + 1 | 0;
        var tmp$ret$16 = u16(raw, (off + 64 | 0) + imul(2, index_1) | 0);
        list_1.u(tmp$ret$16);
      }
       while (inductionVariable_1 < 6);
    return new Mon(species, tmp, tmp_0, tmp_1, tmp_2, tmp_3, tmp_5, VOID, tmp_7, tmp_8, new MonStats(tmp_9, tmp_10, tmp_11, list_1), VOID, VOID, gen3Nickname(raw, off, get_ROWE_PARTY_MON()), layout.x2_1 > 0 && !((raw[off + layout.g3_1 | 0] & layout.h3_1) === 0));
  }
  function plainAttacks(raw, a, layout) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    if (!layout.j3_1) {
      var tmp = 0;
      var tmp_0 = new Int32Array(4);
      while (tmp < 4) {
        var tmp_1 = tmp;
        tmp_0[tmp_1] = u16(raw, a + imul(tmp_1, 2) | 0);
        tmp = tmp + 1 | 0;
      }
      var tmp_2 = 0;
      var tmp_3 = new Int32Array(4);
      while (tmp_2 < 4) {
        var tmp_4 = tmp_2;
        tmp_3[tmp_4] = raw[(a + 8 | 0) + tmp_4 | 0] & 255;
        tmp_2 = tmp_2 + 1 | 0;
      }
      return to(tmp_0, tmp_3);
    }
    var tmp_5 = 0;
    var tmp_6 = new Int32Array(4);
    while (tmp_5 < 4) {
      var tmp_7 = tmp_5;
      tmp_6[tmp_7] = u16(raw, a + imul(tmp_7, 2) | 0);
      tmp_5 = tmp_5 + 1 | 0;
    }
    var w = tmp_6;
    // Inline function 'kotlin.intArrayOf' call
    var moves = new Int32Array([w[0] & 2047, w[1] & 2047, w[2] & 2047, (w[2] >>> 11 | 0 | w[3] << 5) & 2047]);
    var ppWord = u32(raw, a + 8 | 0);
    var tmp_8 = 0;
    var tmp_9 = new Int32Array(4);
    while (tmp_8 < 4) {
      var tmp_10 = tmp_8;
      tmp_9[tmp_10] = convertToInt(bitwiseAnd(shiftRightUnsigned(ppWord, imul(7, tmp_10)), new Long(127, 0)));
      tmp_8 = tmp_8 + 1 | 0;
    }
    return to(moves, tmp_9);
  }
  function decodePartyMon(raw, off, layout) {
    layout = layout === VOID ? get_VANILLA_PARTY_MON() : layout;
    _init_properties_Gen3Mon_kt__dbf1xl();
    if (raw.length < (off + layout.h2_1 | 0))
      return null;
    if (layout.d3_1)
      return decodeRoweMon(raw, off, layout);
    if (layout.e3_1)
      return decodeEliteReduxMon(raw, off, layout);
    var species;
    var heldItem = 0;
    var moves;
    var pp;
    var exp = null;
    var evs;
    var ivWord;
    var dec = decryptGen3Substructs(raw, off, layout.i3_1);
    if (!(dec == null)) {
      species = dec.m3_1;
      heldItem = dec.s3_1;
      moves = dec.o3_1;
      pp = dec.p3_1;
      exp = dec.n3_1;
      evs = dec.q3_1;
      ivWord = dec.r3_1;
    } else {
      if (layout.c3_1)
        return null;
      var box = off + layout.p2_1 | 0;
      species = u16(raw, box) & layout.n2_1;
      if (species === 0 || species > 4000)
        return null;
      heldItem = u16(raw, box + 2 | 0) & layout.o2_1;
      var _destruct__k2r9zo = plainAttacks(raw, box + 12 | 0, layout);
      var m = _destruct__k2r9zo.f2();
      var p = _destruct__k2r9zo.g2();
      moves = m;
      pp = p;
      // Inline function 'kotlin.collections.List' call
      // Inline function 'kotlin.collections.MutableList' call
      var list = ArrayList_init_$Create$(6);
      // Inline function 'kotlin.repeat' call
      var inductionVariable = 0;
      if (inductionVariable < 6)
        do {
          var index = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          var tmp$ret$4 = raw[(box + 24 | 0) + index | 0] & 255;
          list.u(tmp$ret$4);
        }
         while (inductionVariable < 6);
      evs = list;
      ivWord = u32(raw, box + 40 | 0);
      if (layout.q2_1)
        exp = u32(raw, box + 4 | 0);
    }
    if (species === 0)
      return null;
    var tmp3_species = species;
    var tmp4_level = raw[off + layout.j2_1 | 0] & 255;
    var tmp5_hp = u16(raw, off + layout.k2_1 | 0) & ((1 << layout.r2_1) - 1 | 0);
    var tmp6_maxHp = u16(raw, off + layout.l2_1 | 0);
    var tmp7_status = bitwiseAnd(shiftRight(u32(raw, off + layout.i2_1 | 0), layout.s2_1), layout.t2_1);
    var tmp8_exp = exp;
    var tmp9_personality = u32(raw, off);
    var tmp10_stats = layout.v2_1 ? monStats(raw, off, layout, evs, ivWord) : null;
    var tmp11_heldItem = heldItem;
    var tmp12_nickname = gen3Nickname(raw, off, layout, dec == null ? null : dec.t3_1);
    var tmp2_elvis_lhs = dec == null ? null : dec.u3_1;
    var tmp13_pokerus = tmp2_elvis_lhs == null ? 0 : tmp2_elvis_lhs;
    var tmp14_shiny = layout.x2_1 > 0 && !(shinyValue(u32(raw, off), u32(raw, off + 4 | 0)) < layout.x2_1 === (layout.y2_1 > 0 && !((raw[off + layout.y2_1 | 0] & 64) === 0)));
    return new Mon(tmp3_species, tmp4_level, tmp5_hp, tmp6_maxHp, tmp7_status, moves, pp, VOID, tmp8_exp, tmp9_personality, tmp10_stats, VOID, tmp11_heldItem, tmp12_nickname, tmp14_shiny, tmp13_pokerus);
  }
  function shinyValue(personality, otId) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    return convertToInt(bitwiseXor(bitwiseXor(bitwiseXor(shiftRightUnsigned(otId, 16), bitwiseAnd(otId, new Long(65535, 0))), shiftRightUnsigned(personality, 16)), bitwiseAnd(personality, new Long(65535, 0))));
  }
  function gen3Nickname(raw, off, layout, nicknameTail) {
    nicknameTail = nicknameTail === VOID ? null : nicknameTail;
    _init_properties_Gen3Mon_kt__dbf1xl();
    if (layout.a3_1 >= 0) {
      var languageMask = layout.c3_1 ? 7 : 255;
      var japanese = (raw[off + layout.a3_1 | 0] & languageMask) === 1;
      if (!(japanese === (get_romLanguage() === _Char___init__impl__6a9atx(74))))
        return null;
    }
    var start = off + layout.b3_1 | 0;
    var tmp;
    if (layout.c3_1 && !(nicknameTail == null)) {
      var name = copyOf(copyOfRange(raw, start, start + layout.z2_1 | 0), layout.z2_1 + 2 | 0);
      name[layout.z2_1] = toByte(nicknameTail);
      name[layout.z2_1 + 1 | 0] = toByte(nicknameTail >>> 8 | 0);
      tmp = Gen3Text_getInstance().x3(name);
    } else {
      tmp = Gen3Text_getInstance().w3(raw, start, layout.z2_1);
    }
    var s = tmp;
    // Inline function 'kotlin.text.trim' call
    // Inline function 'kotlin.takeIf' call
    var this_0 = toString(trim(isCharSequence(s) ? s : THROW_CCE()));
    var tmp_0;
    var tmp_1;
    // Inline function 'kotlin.text.isNotEmpty' call
    if (charSequenceLength(this_0) > 0) {
      tmp_1 = !contains(this_0, _Char___init__impl__6a9atx(65533));
    } else {
      tmp_1 = false;
    }
    if (tmp_1) {
      tmp_0 = this_0;
    } else {
      tmp_0 = null;
    }
    return tmp_0;
  }
  function monStats(raw, off, layout, evs, ivWord) {
    _init_properties_Gen3Mon_kt__dbf1xl();
    // Inline function 'kotlin.Long.rem' call
    var this_0 = u32(raw, off);
    var tmp$ret$0 = modulo(this_0, fromInt(25));
    var pidNature = convertToInt(tmp$ret$0);
    var tmp;
    if (layout.i3_1) {
      tmp = 25 + monomythNature(u32(raw, off)) | 0;
    } else if (!layout.f3_1) {
      tmp = pidNature;
    } else {
      // Inline function 'kotlin.takeIf' call
      var this_1 = pidNature ^ ((raw[off + 18 | 0] & 255) >>> 3 | 0);
      var tmp_0;
      if (this_1 < 25) {
        tmp_0 = this_1;
      } else {
        tmp_0 = null;
      }
      var tmp0_elvis_lhs = tmp_0;
      tmp = tmp0_elvis_lhs == null ? pidNature : tmp0_elvis_lhs;
    }
    var nature = tmp;
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable = 0;
    if (inductionVariable < 6)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var tmp$ret$7 = convertToInt(bitwiseAnd(shiftRight(ivWord, imul(5, index)), new Long(31, 0)));
        list.u(tmp$ret$7);
      }
       while (inductionVariable < 6);
    var tmp_1 = list;
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list_0 = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable_0 = 0;
    if (inductionVariable_0 < 6)
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var tmp$ret$12 = u16(raw, (off + layout.l2_1 | 0) + imul(2, index_0) | 0);
        list_0.u(tmp$ret$12);
      }
       while (inductionVariable_0 < 6);
    return new MonStats(tmp_1, evs, nature, list_0, VOID, convertToInt(bitwiseAnd(shiftRight(ivWord, 31), new Long(1, 0))));
  }
  function Gen3Substructs(species, exp, moves, pp, evs, ivWord, heldItem, nicknameTail, pokerus) {
    nicknameTail = nicknameTail === VOID ? 65535 : nicknameTail;
    pokerus = pokerus === VOID ? 0 : pokerus;
    this.m3_1 = species;
    this.n3_1 = exp;
    this.o3_1 = moves;
    this.p3_1 = pp;
    this.q3_1 = evs;
    this.r3_1 = ivWord;
    this.s3_1 = heldItem;
    this.t3_1 = nicknameTail;
    this.u3_1 = pokerus;
  }
  function decryptGen3Substructs(raw, off, monomyth) {
    monomyth = monomyth === VOID ? false : monomyth;
    _init_properties_Gen3Mon_kt__dbf1xl();
    var personality = u32(raw, off + 0 | 0);
    var otId = u32(raw, off + 4 | 0);
    var storedChecksum = u16(raw, off + 28 | 0);
    var key = monomyth ? monomythKey(personality, otId) : bitwiseXor(personality, otId);
    var block = new Int8Array(48);
    var sum = 0;
    var inductionVariable = 0;
    if (inductionVariable < 12)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var w = bitwiseAnd(bitwiseXor(u32(raw, (off + 32 | 0) + imul(i, 4) | 0), key), new Long(-1, 0));
        block[imul(i, 4)] = convertToByte(bitwiseAnd(w, new Long(255, 0)));
        block[imul(i, 4) + 1 | 0] = convertToByte(bitwiseAnd(shiftRight(w, 8), new Long(255, 0)));
        block[imul(i, 4) + 2 | 0] = convertToByte(bitwiseAnd(shiftRight(w, 16), new Long(255, 0)));
        block[imul(i, 4) + 3 | 0] = convertToByte(bitwiseAnd(shiftRight(w, 24), new Long(255, 0)));
        sum = ((sum + (convertToInt(w) & 65535) | 0) + (convertToInt(shiftRightUnsigned(w, 16)) & 65535) | 0) & 65535;
      }
       while (inductionVariable < 12);
    if (!(sum === storedChecksum) || storedChecksum === 0)
      return null;
    var tmp = get_gen3SubstructOrder();
    // Inline function 'kotlin.Long.rem' call
    var tmp$ret$0 = modulo(personality, fromInt(24));
    var order = tmp[convertToInt(tmp$ret$0)];
    var growthOff = 0;
    var attacksOff = {_v: 0};
    var evsOff = 0;
    var miscOff = 0;
    var inductionVariable_0 = 0;
    if (inductionVariable_0 < 4)
      do {
        var slot = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        switch (order[slot]) {
          case 0:
            growthOff = imul(slot, 12);
            break;
          case 1:
            attacksOff._v = imul(slot, 12);
            break;
          case 2:
            evsOff = imul(slot, 12);
            break;
          case 3:
            miscOff = imul(slot, 12);
            break;
        }
      }
       while (inductionVariable_0 < 4);
    var species = u16(block, growthOff);
    var heldItem = u16(block, growthOff + 2 | 0);
    var exp = u32(block, growthOff + 4 | 0);
    var nicknameTail = convertToInt(shiftRightUnsigned(exp, 21)) & 255 | ((u16(block, growthOff + 10 | 0) >>> 6 | 0) & 255) << 8;
    var tmp_0 = 0;
    var tmp_1 = new Int32Array(4);
    while (tmp_0 < 4) {
      var tmp_2 = tmp_0;
      tmp_1[tmp_2] = u16(block, attacksOff._v + imul(tmp_2, 2) | 0);
      tmp_0 = tmp_0 + 1 | 0;
    }
    var moves = tmp_1;
    var tmp_3 = 0;
    var tmp_4 = new Int32Array(4);
    while (tmp_3 < 4) {
      var tmp_5 = tmp_3;
      tmp_4[tmp_5] = block[(attacksOff._v + 8 | 0) + tmp_5 | 0] & 255;
      tmp_3 = tmp_3 + 1 | 0;
    }
    var pp = tmp_4;
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list = ArrayList_init_$Create$(6);
    // Inline function 'kotlin.repeat' call
    var inductionVariable_1 = 0;
    if (inductionVariable_1 < 6)
      do {
        var index = inductionVariable_1;
        inductionVariable_1 = inductionVariable_1 + 1 | 0;
        var tmp$ret$7 = block[evsOff + index | 0] & 255;
        list.u(tmp$ret$7);
      }
       while (inductionVariable_1 < 6);
    var evs = list;
    var ivWord = u32(block, miscOff + 4 | 0);
    return new Gen3Substructs(species, exp, moves, pp, evs, ivWord, heldItem, nicknameTail, block[miscOff] & 255);
  }
  function BattleMonLayout(size, moves, type1, type2, pp, hp, level, maxHp, status1, speciesMask, ability, abilityU16, item, species, stats, statStages, personality, otId, type3) {
    speciesMask = speciesMask === VOID ? 65535 : speciesMask;
    ability = ability === VOID ? 32 : ability;
    abilityU16 = abilityU16 === VOID ? false : abilityU16;
    item = item === VOID ? 46 : item;
    species = species === VOID ? 0 : species;
    stats = stats === VOID ? 2 : stats;
    statStages = statStages === VOID ? 24 : statStages;
    personality = personality === VOID ? -1 : personality;
    otId = otId === VOID ? -1 : otId;
    type3 = type3 === VOID ? -1 : type3;
    this.y3_1 = size;
    this.z3_1 = moves;
    this.a4_1 = type1;
    this.b4_1 = type2;
    this.c4_1 = pp;
    this.d4_1 = hp;
    this.e4_1 = level;
    this.f4_1 = maxHp;
    this.g4_1 = status1;
    this.h4_1 = speciesMask;
    this.i4_1 = ability;
    this.j4_1 = abilityU16;
    this.k4_1 = item;
    this.l4_1 = species;
    this.m4_1 = stats;
    this.n4_1 = statStages;
    this.o4_1 = personality;
    this.p4_1 = otId;
    this.q4_1 = type3;
  }
  protoOf(BattleMonLayout).r4 = function (size, moves, type1, type2, pp, hp, level, maxHp, status1, speciesMask, ability, abilityU16, item, species, stats, statStages, personality, otId, type3) {
    return new BattleMonLayout(size, moves, type1, type2, pp, hp, level, maxHp, status1, speciesMask, ability, abilityU16, item, species, stats, statStages, personality, otId, type3);
  };
  protoOf(BattleMonLayout).s4 = function (size, moves, type1, type2, pp, hp, level, maxHp, status1, speciesMask, ability, abilityU16, item, species, stats, statStages, personality, otId, type3, $super) {
    size = size === VOID ? this.y3_1 : size;
    moves = moves === VOID ? this.z3_1 : moves;
    type1 = type1 === VOID ? this.a4_1 : type1;
    type2 = type2 === VOID ? this.b4_1 : type2;
    pp = pp === VOID ? this.c4_1 : pp;
    hp = hp === VOID ? this.d4_1 : hp;
    level = level === VOID ? this.e4_1 : level;
    maxHp = maxHp === VOID ? this.f4_1 : maxHp;
    status1 = status1 === VOID ? this.g4_1 : status1;
    speciesMask = speciesMask === VOID ? this.h4_1 : speciesMask;
    ability = ability === VOID ? this.i4_1 : ability;
    abilityU16 = abilityU16 === VOID ? this.j4_1 : abilityU16;
    item = item === VOID ? this.k4_1 : item;
    species = species === VOID ? this.l4_1 : species;
    stats = stats === VOID ? this.m4_1 : stats;
    statStages = statStages === VOID ? this.n4_1 : statStages;
    personality = personality === VOID ? this.o4_1 : personality;
    otId = otId === VOID ? this.p4_1 : otId;
    type3 = type3 === VOID ? this.q4_1 : type3;
    return $super === VOID ? this.r4(size, moves, type1, type2, pp, hp, level, maxHp, status1, speciesMask, ability, abilityU16, item, species, stats, statStages, personality, otId, type3) : $super.r4.call(this, size, moves, type1, type2, pp, hp, level, maxHp, status1, speciesMask, ability, abilityU16, item, species, stats, statStages, personality, otId, type3);
  };
  protoOf(BattleMonLayout).toString = function () {
    return 'BattleMonLayout(size=' + this.y3_1 + ', moves=' + this.z3_1 + ', type1=' + this.a4_1 + ', type2=' + this.b4_1 + ', pp=' + this.c4_1 + ', hp=' + this.d4_1 + ', level=' + this.e4_1 + ', maxHp=' + this.f4_1 + ', status1=' + this.g4_1 + ', speciesMask=' + this.h4_1 + ', ability=' + this.i4_1 + ', abilityU16=' + this.j4_1 + ', item=' + this.k4_1 + ', species=' + this.l4_1 + ', stats=' + this.m4_1 + ', statStages=' + this.n4_1 + ', personality=' + this.o4_1 + ', otId=' + this.p4_1 + ', type3=' + this.q4_1 + ')';
  };
  function monomythKey$ror(x, n) {
    return bitwiseAnd(bitwiseOr(shiftRightUnsigned(x, n), shiftLeft(x, 32 - n | 0)), new Long(-1, 0));
  }
  var properties_initialized_Gen3Mon_kt_jcgs7b;
  function _init_properties_Gen3Mon_kt__dbf1xl() {
    if (!properties_initialized_Gen3Mon_kt_jcgs7b) {
      properties_initialized_Gen3Mon_kt_jcgs7b = true;
      // Inline function 'kotlin.intArrayOf' call
      var tmp = new Int32Array([0, 1, 2, 3]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_0 = new Int32Array([0, 1, 3, 2]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_1 = new Int32Array([0, 2, 1, 3]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_2 = new Int32Array([0, 2, 3, 1]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_3 = new Int32Array([0, 3, 1, 2]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_4 = new Int32Array([0, 3, 2, 1]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_5 = new Int32Array([1, 0, 2, 3]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_6 = new Int32Array([1, 0, 3, 2]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_7 = new Int32Array([1, 2, 0, 3]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_8 = new Int32Array([1, 2, 3, 0]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_9 = new Int32Array([1, 3, 0, 2]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_10 = new Int32Array([1, 3, 2, 0]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_11 = new Int32Array([2, 0, 1, 3]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_12 = new Int32Array([2, 0, 3, 1]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_13 = new Int32Array([2, 1, 0, 3]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_14 = new Int32Array([2, 1, 3, 0]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_15 = new Int32Array([2, 3, 0, 1]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_16 = new Int32Array([2, 3, 1, 0]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_17 = new Int32Array([3, 0, 1, 2]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_18 = new Int32Array([3, 0, 2, 1]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_19 = new Int32Array([3, 1, 0, 2]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_20 = new Int32Array([3, 1, 2, 0]);
      // Inline function 'kotlin.intArrayOf' call
      var tmp_21 = new Int32Array([3, 2, 0, 1]);
      // Inline function 'kotlin.intArrayOf' call
      // Inline function 'kotlin.arrayOf' call
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      gen3SubstructOrder = [tmp, tmp_0, tmp_1, tmp_2, tmp_3, tmp_4, tmp_5, tmp_6, tmp_7, tmp_8, tmp_9, tmp_10, tmp_11, tmp_12, tmp_13, tmp_14, tmp_15, tmp_16, tmp_17, tmp_18, tmp_19, tmp_20, tmp_21, new Int32Array([3, 2, 1, 0])];
      VANILLA_PARTY_MON = new PartyMonLayout();
      EXPANSION_LONG_NAME_PARTY_MON = get_VANILLA_PARTY_MON().l3(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, true);
      ROWE_PARTY_MON = new PartyMonLayout(76, 56, 60, 62, 64, 39, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, true, 128, VOID, VOID, 12, -1, VOID, VOID, true, VOID, VOID, 41, 128);
      ELITE_REDUX_PARTY_MON = new PartyMonLayout(76, 56, 60, 62, 64, 21, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, true, 128, VOID, VOID, 12, -1, 38, VOID, VOID, true, VOID, 23, 12);
      TEAM_ROCKET_PARTY_MON = new PartyMonLayout(VOID, VOID, VOID, VOID, VOID, 18, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 32, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, false);
      MONOMYTH_PARTY_MON = new PartyMonLayout(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, false, VOID, VOID, true);
      QUETZAL_PARTY_MON = new PartyMonLayout(104, 36, 88, 35, 90, VOID, VOID, VOID, 40, true, 10, 2, new Long(4095, 0), true, true);
      SOULGOLD_PARTY_MON = new PartyMonLayout(96, 76, 80, 82, 84, 21, 2047, 1023, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 256, 31, 12, 20);
      SOULGOLD_V1_2_1_PARTY_MON = get_SOULGOLD_PARTY_MON().l3(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, true);
      VANILLA_BATTLE_MON = new BattleMonLayout(88, 12, 33, 34, 36, 40, 42, 44, 76, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 72, 84);
      EXPANSION_BATTLE_MON = new BattleMonLayout(96, 12, 34, 35, 37, 42, 44, 46, 80, VOID, 32, true, 48, VOID, VOID, VOID, 76, 88);
      TMT2_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(VOID, VOID, VOID, VOID, 38, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 36);
      ELITE_REDUX_BATTLE_MON = new BattleMonLayout(104, 32, 68, 69, 71, 54, 75, 56, 8, VOID, 40, true, 58, 20, 22, 60);
      TEAM_ROCKET_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(92);
      TEAM_ROCKET_V3_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(104, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 96);
      WISHES_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(136);
      GEN3_EVOLVED_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(140, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 132);
      RECORDKEEPERS_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(108);
      MONOMYTH_BATTLE_MON = new BattleMonLayout(88, 24, 15, 16, 0, 44, 18, 46, 48, VOID, 14, VOID, 32, 12, 34, 4, 64, 56);
      ROWE_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 2047);
      SOULGOLD_BATTLE_MON = get_EXPANSION_BATTLE_MON().s4(152, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 84, VOID, VOID, VOID, VOID, VOID, VOID, VOID, 80, 136);
    }
  }
  function s32le(b, off) {
    return b[off] & 255 | (b[off + 1 | 0] & 255) << 8 | (b[off + 2 | 0] & 255) << 16 | b[off + 3 | 0] << 24;
  }
  function MonStats(ivs, evs, nature, stats, kind, abilityNum) {
    kind = kind === VOID ? StatKind_GBA_getInstance() : kind;
    abilityNum = abilityNum === VOID ? null : abilityNum;
    this.t4_1 = ivs;
    this.u4_1 = evs;
    this.v4_1 = nature;
    this.w4_1 = stats;
    this.x4_1 = kind;
    this.y4_1 = abilityNum;
  }
  protoOf(MonStats).toString = function () {
    return 'MonStats(ivs=' + toString(this.t4_1) + ', evs=' + toString(this.u4_1) + ', nature=' + this.v4_1 + ', stats=' + toString(this.w4_1) + ', kind=' + this.x4_1.toString() + ', abilityNum=' + this.y4_1 + ')';
  };
  var static_init_called;
  function static_init() {
    if (static_init_called)
      return Unit_instance;
    static_init_called = true;
    StatKind_GBA_instance = new StatKind('GBA', 0, 31);
    StatKind_GEN1_instance = new StatKind('GEN1', 1, 15);
    StatKind_GEN2_instance = new StatKind('GEN2', 2, 15);
    StatKind_POLISHED_instance = new StatKind('POLISHED', 3, 15);
  }
  var StatKind_GBA_instance;
  var StatKind_GEN1_instance;
  var StatKind_GEN2_instance;
  var StatKind_POLISHED_instance;
  function StatKind(name, ordinal, ivMax) {
    Enum.call(this, name, ordinal);
    this.b5_1 = ivMax;
  }
  function StatKind_GBA_getInstance() {
    static_init();
    return StatKind_GBA_instance;
  }
  function Mon(species, level, hp, maxHp, status, moves, pp, genderSymbol, exp, personality, stats, isEgg, heldItem, nickname, shiny, pokerus) {
    genderSymbol = genderSymbol === VOID ? 0 : genderSymbol;
    exp = exp === VOID ? null : exp;
    personality = personality === VOID ? new Long(0, 0) : personality;
    stats = stats === VOID ? null : stats;
    isEgg = isEgg === VOID ? false : isEgg;
    heldItem = heldItem === VOID ? 0 : heldItem;
    nickname = nickname === VOID ? null : nickname;
    shiny = shiny === VOID ? false : shiny;
    pokerus = pokerus === VOID ? 0 : pokerus;
    this.c5_1 = species;
    this.d5_1 = level;
    this.e5_1 = hp;
    this.f5_1 = maxHp;
    this.g5_1 = status;
    this.h5_1 = moves;
    this.i5_1 = pp;
    this.j5_1 = genderSymbol;
    this.k5_1 = exp;
    this.l5_1 = personality;
    this.m5_1 = stats;
    this.n5_1 = isEgg;
    this.o5_1 = heldItem;
    this.p5_1 = nickname;
    this.q5_1 = shiny;
    this.r5_1 = pokerus;
  }
  protoOf(Mon).toString = function () {
    return 'Mon(species=' + this.c5_1 + ', level=' + this.d5_1 + ', hp=' + this.e5_1 + ', maxHp=' + this.f5_1 + ', status=' + this.g5_1.toString() + ', moves=' + toString(this.h5_1) + ', pp=' + toString(this.i5_1) + ', genderSymbol=' + this.j5_1 + ', exp=' + toString_0(this.k5_1) + ', personality=' + this.l5_1.toString() + ', stats=' + toString_0(this.m5_1) + ', isEgg=' + this.n5_1 + ', heldItem=' + this.o5_1 + ', nickname=' + this.p5_1 + ', shiny=' + this.q5_1 + ', pokerus=' + this.r5_1 + ')';
  };
  function get_romLanguage() {
    _init_properties_Stubs_kt__1kt4z1();
    return romLanguage;
  }
  var romLanguage;
  var activeTypeNames;
  var activeGame;
  var retailDsGame;
  var localText;
  var natureNamesMonomyth;
  function Gen3Text() {
    Gen3Text_instance = this;
    this.v3_1 = _Char___init__impl__6a9atx(65533);
  }
  protoOf(Gen3Text).w3 = function (b, off, len) {
    return '';
  };
  protoOf(Gen3Text).x3 = function (b) {
    return '';
  };
  var Gen3Text_instance;
  function Gen3Text_getInstance() {
    if (Gen3Text_instance == null)
      new Gen3Text();
    return Gen3Text_instance;
  }
  var static_init_called_0;
  function static_init_0() {
    if (static_init_called_0)
      return Unit_instance;
    static_init_called_0 = true;
    GameKind_FIRERED_instance = new GameKind('FIRERED', 0);
    GameKind_EMERALD_instance = new GameKind('EMERALD', 1);
    GameKind_CRYSTAL_instance = new GameKind('CRYSTAL', 2);
    GameKind_CRYSTAL_CLEAR_instance = new GameKind('CRYSTAL_CLEAR', 3);
    GameKind_ORANGE_ISLANDS_instance = new GameKind('ORANGE_ISLANDS', 4);
  }
  var GameKind_FIRERED_instance;
  var GameKind_EMERALD_instance;
  var GameKind_CRYSTAL_instance;
  var GameKind_CRYSTAL_CLEAR_instance;
  var GameKind_ORANGE_ISLANDS_instance;
  function GameKind(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  function GameKind_FIRERED_getInstance() {
    static_init_0();
    return GameKind_FIRERED_instance;
  }
  var properties_initialized_Stubs_kt_i8p785;
  function _init_properties_Stubs_kt__1kt4z1() {
    if (!properties_initialized_Stubs_kt_i8p785) {
      properties_initialized_Stubs_kt_i8p785 = true;
      romLanguage = _Char___init__impl__6a9atx(69);
      activeTypeNames = emptyMap();
      activeGame = GameKind_FIRERED_getInstance();
      retailDsGame = false;
      localText = null;
      natureNamesMonomyth = emptyList();
    }
  }
  function decodePartyMonJson(raw, off) {
    off = off === VOID ? 0 : off;
    var tmp0_elvis_lhs = decodePartyMon(raw, off);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return 'null';
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var m = tmp;
    return monJson(m);
  }
  function readPartyJson(read, countAddr, partyAddr) {
    var count = coerceAtMost(read(countAddr, 1)[0] & 255, 6);
    if (count <= 0)
      return '[]';
    var raw = read(partyAddr, imul(count, 100));
    var out = ArrayList_init_$Create$_0();
    var inductionVariable = 0;
    if (inductionVariable < count)
      $l$loop: do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var tmp0_elvis_lhs = decodePartyMon(raw, imul(i, 100));
        var tmp;
        if (tmp0_elvis_lhs == null) {
          continue $l$loop;
        } else {
          tmp = tmp0_elvis_lhs;
        }
        var m = tmp;
        // Inline function 'kotlin.collections.plusAssign' call
        var element = monJson(m);
        out.u(element);
      }
       while (inductionVariable < count);
    return '[' + joinToString(out, ',') + ']';
  }
  function monJson(m) {
    var moves = joinToString_0(m.h5_1, ',');
    var pp = joinToString_0(m.i5_1, ',');
    var tmp0_safe_receiver = m.p5_1;
    var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : replace(tmp0_safe_receiver, '\\', '\\\\');
    var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : replace(tmp1_safe_receiver, '"', '\\"');
    var nickname = tmp2_elvis_lhs == null ? '' : tmp2_elvis_lhs;
    var tmp3_safe_receiver = m.m5_1;
    var tmp4_elvis_lhs = tmp3_safe_receiver == null ? null : tmp3_safe_receiver.v4_1;
    var nature = tmp4_elvis_lhs == null ? -1 : tmp4_elvis_lhs;
    return '{"species":' + m.c5_1 + ',"level":' + m.d5_1 + ',"hp":' + m.e5_1 + ',"maxHp":' + m.f5_1 + ',' + ('"moves":[' + moves + '],"pp":[' + pp + '],"nickname":"' + nickname + '","nature":' + nature + '}');
  }
  //region block: exports
  function $jsExportAll$(_) {
    var com = _.com || (_.com = {});
    var pokedaisy = com.pokedaisy || (com.pokedaisy = {});
    var web = pokedaisy.web || (pokedaisy.web = {});
    web.decodePartyMonJson = decodePartyMonJson;
    web.readPartyJson = readPartyJson;
  }
  $jsExportAll$(_);
  //endregion
  return _;
}));

//# sourceMappingURL=pokedaisy-shared-js.js.map
