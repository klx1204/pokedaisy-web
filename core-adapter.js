// CoreAdapter (Step 3, v1.7.2-beta.3): the one interface the page and companion use to drive an emulator core.
//
// Running cores:
//   mgba-wasm   GB / GBA / GBC on the bundled mGBA build (pk_web.js + pk_web.wasm, the pk_api C wrapper).
// Reserved (recognised, never bundled or emulated in this build):
//   nds-reserved  .nds                 -> ReservedCoreAdapter('nds')  (CoreAdapter slot for a future NDS core)
//   3ds-reserved  .3ds / .cia/.cci/.cxi -> ReservedCoreAdapter('3ds')  (CoreAdapter slot for a future 3DS core)
//
// The raw `window.Module` object is kept for the existing headless probes, which call pk_api_* on it directly;
// the page itself only talks to an adapter. A future core implements the same method set (see CoreAdapter /
// MgbaWasmAdapter below and web/CORE_ADAPTER.md), loads its own wasm, and registers itself with
// registerCoreAdapter(kind, factory). Nothing in this file contains an NDS / 3DS emulator.

export const RomKinds = Object.freeze({ GBA: 'gba', GB: 'gb', GBC: 'gbc', NDS: 'nds', N3DS: '3ds', UNKNOWN: 'unknown' });
export const PLATFORM_CODES = Object.freeze({ GBA: 0, GB: 1, NDS: 2, N3DS: 3 });
export const CoreIds = Object.freeze({ MGBA_WASM: 'mgba-wasm', NDS: 'nds-reserved', N3DS: '3ds-reserved' });
export const UNSUPPORTED_ROM_NOTICE = '请选择 .gba / .gb / .gbc 格式的 ROM 文件。';
export const NDS_RESERVED_NOTICE = 'NDS / 3DS 暂未支持：这个版本只支持 GB / GBA / GBC。NDS / 3DS 内核接口已预留，等待后续版本。';

const EXT_KIND = Object.freeze({
  gba: 'gba', agb: 'gba', gb: 'gb', gbc: 'gbc', nds: 'nds',
  '3ds': '3ds', cia: '3ds', cci: '3ds', cxi: '3ds',
});

export function romExtension(nameOrFile) {
  const name = typeof nameOrFile === 'string' ? nameOrFile : (nameOrFile && nameOrFile.name) || '';
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : '';
}

/** Which kind of ROM a file name (or File) is: gba / gb / gbc / nds / 3ds / unknown. */
export function romKindOf(nameOrFile) {
  return EXT_KIND[romExtension(nameOrFile)] || RomKinds.UNKNOWN;
}

export function isSupportedRomKind(kind) { return kind === 'gba' || kind === 'gb' || kind === 'gbc'; }
export function isReservedRomKind(kind) { return kind === 'nds' || kind === '3ds'; }

/** Platform label as the entry's ROM check shows it (GBA, GB, GBC, NDS, 3DS). */
export function platformNameOf(kind) {
  return ({ gba: 'GBA', gb: 'GB', gbc: 'GBC', nds: 'NDS', '3ds': '3DS' })[kind] || '';
}

/** The notice key shown when a reserved kind is picked or dropped (both NDS and 3DS share it). */
export function reservedNoticeKey(kind) {
  return isReservedRomKind(kind) ? NDS_RESERVED_NOTICE : '';
}

// ---------------------------------------------------------------------------
// The adapter contract. Every method below is part of the interface a core implements; the base class
// gives a safe "nothing here" answer so the page (and a probe) can call any of them on a reserved slot.

export class CoreAdapter {
  constructor(kind, id) {
    this.kind = kind;
    this.id = id;
    this.available = false;
    this.status = 'unimplemented';       // 'ready' | 'loading' | 'reserved' | 'unimplemented'
    this.platformName = platformNameOf(kind);
    this.config = {};
  }
  has() { return false; }
  call(name, ret, args, vals, fallback) { return fallback; }
  ccall(name, ret, args, vals, fallback) { return fallback; }
  attach() { return this; }

  // Emscripten memory + file system used by the page and companion.
  heapU8() { return null; }
  heap16() { return null; }
  heap32() { return null; }
  pixelView() { return null; }
  malloc() { return 0; }
  free() {}
  fsExists() { return false; }
  fsRead() { return null; }
  fsWrite() { return false; }
  fsUnlink() {}
  readBytes() { return null; }
  writeBytes() { return false; }

  // Lifecycle + video.
  init() { return 0; }
  platformCode() { return -1; }
  videoWidth(def = 0) { return def; }
  videoHeight(def = 0) { return def; }
  runFrame() { return false; }
  videoPointer() { return 0; }
  wideKnows() { return false; }
  wideConfigure() { return 0; }
  wideSetView() {}
  wideSetDraw() {}
  wideVideo() { return 0; }
  wideWidth() { return 0; }
  wideHeight() { return 0; }

  // Input, audio, state, rewind, save-dirty and game calls (pk_api_call / pk_api_call_safe).
  setKeys() {}
  audio() { return 0; }
  setAudioRate() {}
  saveDirty() { return null; }
  supportsSaveDirty() { return false; }
  saveState() { return 0; }
  loadState() { return 0; }
  setRewind() {}
  setRewinding() {}
  callSafe() { return false; }
  callGame() { return null; }
}

// ---------------------------------------------------------------------------
// mGBA wasm: the bundled core for GB / GBA / GBC. Every pk_api_* call in the page goes through here.

export class MgbaWasmAdapter extends CoreAdapter {
  constructor(module) {
    super('mgba-wasm', CoreIds.MGBA_WASM);
    this.module = module || null;
    this.available = !!module;
    this.status = module ? 'ready' : 'loading';
    this.supportsKinds = ['gba', 'gb', 'gbc'];
    this.platformName = 'mGBA (wasm)';
    this.romKind = '';
    this.config = { coreUrl: './pk_web.js', wasmUrl: './pk_web.wasm', formats: ['gba', 'gb', 'gbc'], bundled: true };
  }
  attach(module) {
    this.module = module || null;
    this.available = !!module;
    this.status = module ? 'ready' : 'loading';
    return this;
  }
  has(name) { return !!(this.module && typeof this.module['_' + name] === 'function'); }
  call(name, ret, args, vals, fallback) {
    if (!this.has(name)) return fallback;
    try { return this.module.ccall(name, ret, args, vals); } catch (e) { return fallback; }
  }
  ccall(name, ret, args, vals, fallback) { return this.call(name, ret, args, vals, fallback); }

  heapU8() { return this.module ? this.module.HEAPU8 : null; }
  heap16() { return this.module ? this.module.HEAP16 : null; }
  heap32() { return this.module ? this.module.HEAP32 : null; }
  pixelView(ptr, len) { return new Uint8ClampedArray(this.module.HEAPU8.buffer, ptr, len); }
  malloc(n) { return this.module._malloc(n); }
  free(p) { this.module._free(p); }

  /** pk_api_read: a copy of the game's memory at addr (Uint8Array), or null when there is no core. */
  readBytes(addr, len) {
    if (!this.module) return null;
    const p = this.malloc(len);
    try {
      this.module.ccall('pk_api_read', 'number', ['number', 'number', 'number'], [addr, p, len]);
      return new Uint8Array(this.module.HEAPU8.buffer, p, len).slice();
    } catch (e) { return null; } finally { this.free(p); }
  }
  /** pk_api_write: writes bytes into the game's memory (EWRAM / IWRAM). */
  writeBytes(addr, bytes) {
    if (!this.module || !this.has('pk_api_write')) return false;
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const p = this.malloc(u8.length);
    try {
      this.module.HEAPU8.set(u8, p);
      return !!this.module.ccall('pk_api_write', 'number', ['number', 'number', 'number'], [addr, p, u8.length]);
    } catch (e) { return false; } finally { this.free(p); }
  }

  // pk_api_init(romPath, savePath): savePath may be null. 1 = started.
  init(romPath, savePath) {
    return this.call('pk_api_init', 'number', ['string', 'string'], [romPath, savePath || null], 0) | 0;
  }
  platformCode() { return this.call('pk_api_platform', 'number', [], [], 0) | 0; }
  videoWidth(def = 240) { return this.call('pk_api_video_width', 'number', [], [], def) | 0 || def; }
  videoHeight(def = 160) { return this.call('pk_api_video_height', 'number', [], [], def) | 0 || def; }
  runFrame() {
    if (!this.module || typeof this.module._pk_api_run_frame !== 'function') return false;
    try { this.module._pk_api_run_frame(); return true; } catch (e) { return false; }
  }
  videoPointer() { return this.call('pk_api_video', 'number', [], [], 0); }

  wideKnows(crc) { return !!this.call('pk_api_wide_knows', 'number', ['number'], [crc], 0); }
  wideConfigure(crc) { return this.call('pk_api_wide_configure', 'number', ['number'], [crc], 0); }
  wideSetView(x, y, w, h) { this.call('pk_api_wide_set_view', 'null', ['number', 'number', 'number', 'number'], [x, y, w, h], undefined); }
  wideSetDraw(on) { this.call('pk_api_wide_set_draw', 'null', ['number'], [on], undefined); }
  wideVideo() { return this.call('pk_api_wide_video', 'number', [], [], 0); }
  wideWidth() { return this.call('pk_api_wide_width', 'number', [], [], 0); }
  wideHeight() { return this.call('pk_api_wide_height', 'number', [], [], 0); }

  setKeys(mask) { this.call('pk_api_set_keys', 'null', ['number'], [mask], undefined); }
  audio(cntPtr) { return this.call('pk_api_audio', 'number', ['number'], [cntPtr], 0); }
  setAudioRate(rate) { this.call('pk_api_set_audio_rate', 'null', ['number'], [rate], undefined); }

  supportsSaveDirty() { return this.has('pk_api_save_dirty'); }
  saveDirty() { return this.has('pk_api_save_dirty') ? !!this.call('pk_api_save_dirty', 'number', [], [], 0) : null; }
  saveState(path) { return this.call('pk_api_save_state', 'number', ['string'], [path], 0); }
  loadState(path) { return this.call('pk_api_load_state', 'number', ['string'], [path], 0); }
  setRewind(entries) { this.call('pk_api_set_rewind', 'null', ['number'], [entries], undefined); }
  setRewinding(on) { this.call('pk_api_set_rewinding', 'null', ['number'], [on], undefined); }

  callSafe() { return !!this.call('pk_api_call_safe', 'number', [], [], 0); }
  callGame(fn, a0, a1, a2, a3) {
    return this.call('pk_api_call', 'number', ['number', 'number', 'number', 'number', 'number'], [fn, a0 | 0, a1 | 0, a2 | 0, a3 | 0], null);
  }

  fsExists(path) {
    try { return !!(this.module && this.module.FS && this.module.FS.analyzePath(path).exists); } catch (e) { return false; }
  }
  fsRead(path) { return this.module.FS.readFile(path); }
  fsWrite(path, bytes) { this.module.FS.writeFile(path, bytes); return true; }
  fsUnlink(path) { try { this.module.FS.unlink(path); } catch (e) {} }
}

// ---------------------------------------------------------------------------
// Reserved slots: recognised kinds with no core in this build. A future core replaces one of these classes;
// the page can already ask every question through the same interface and gets an honest "nothing to run".

export class ReservedCoreAdapter extends CoreAdapter {
  constructor(kind) {
    super(kind, kind === 'nds' ? CoreIds.NDS : CoreIds.N3DS);
    this.available = false;
    this.status = 'reserved';
    this.platformName = platformNameOf(kind);
    this.platformCodeValue = kind === 'nds' ? PLATFORM_CODES.NDS : PLATFORM_CODES.N3DS;
    // The configuration slot a future core fills in: where its wasm lives and which files route to it.
    this.config = {
      coreUrl: null, wasmUrl: null, wired: false,
      formats: kind === 'nds' ? ['nds'] : ['3ds', 'cia', 'cci', 'cxi'],
      reservedFor: kind === 'nds' ? 'NDS' : '3DS',
    };
  }
  platformCode() { return this.platformCodeValue; }
}

// A core that is not built yet can be parked here while its adapter is written: every operation answers
// "unavailable" and the ROM kinds route to it. Registering a factory replaces the placeholder.
export class UnimplementedCoreAdapter extends ReservedCoreAdapter {
  constructor(kind, id, config = {}) {
    super(kind);
    this.id = id || this.id;
    this.status = 'unimplemented';
    this.config = { ...this.config, ...config };
  }
}

const factories = {
  gba: (module) => new MgbaWasmAdapter(module),
  gb: (module) => new MgbaWasmAdapter(module),
  gbc: (module) => new MgbaWasmAdapter(module),
  nds: () => new ReservedCoreAdapter('nds'),
  '3ds': () => new ReservedCoreAdapter('3ds'),
};

/** Register a core for a kind (for a future NDS / 3DS core: registerCoreAdapter('nds', (module) => new NdsAdapter(module))). */
export function registerCoreAdapter(kind, factory) {
  if (typeof factory !== 'function') throw new TypeError('core factory must be a function');
  factories[kind] = factory;
}

export const CoreAdapters = {
  ids: CoreIds,
  kinds: () => Object.keys(factories),
  mgba: (module) => new MgbaWasmAdapter(module),
  reserved: (kind) => new ReservedCoreAdapter(kind),
  forKind(kind, module) {
    const f = factories[kind];
    if (!f) return null;
    const adapter = f(module);
    if (adapter && !adapter.romKind) adapter.romKind = kind;
    return adapter;
  },
};
