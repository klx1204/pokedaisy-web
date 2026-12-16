// PokeDaisy Web layout math, ported from shared-ui's PortraitLayout / SidePanelState /
// GamePanelLayout / TouchGeometry (see pokedaisy-design-spec/tools/geom.py). Everything is
// computed from the physical viewport (CSS px * devicePixelRatio), so the same formulas hold
// on a phone, a tablet or a desktop, and the results are returned in CSS px for the DOM.

export const DEFAULT_RATIO = 1080 / 1240;
export const MIN_RATIO = 0.6;
export const PAD_GAP_RATIO = 0.45;

export function roundi(x) { return x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5); }

// TouchGeometry.kt constants (dp).
const EDGE = 14, DPAD = 136, FACE = 66, PILL_W = 74, PILL_H = 30, SHOULDER_W = 88, SHOULDER_H = 36;
const EXTRA_W = 66, EXTRA_H = 30, TURBO = 58, GAP = 8, DS_FACE = 45, FACE_DX = 36, FACE_DY = 12;
const DS_PILL_GAP = 24, SIDES_MIN_FIT = 0.78;
const BUTTONS = ['DPAD', 'A', 'B', 'L', 'R', 'START', 'SELECT', 'X', 'Y', 'FF', 'QUICK_MENU',
  'TURBO_A', 'TURBO_B', 'SAVE_STATE', 'LOAD_STATE', 'ZOOM', 'REWIND'];
const EXTRAS = new Set(['FF', 'QUICK_MENU', 'ZOOM', 'REWIND']);
const FACE_SET = new Set(['A', 'B', 'X', 'Y']);
const FACE_SHAPE = new Set(['A', 'B', 'X', 'Y', 'TURBO_A', 'TURBO_B']);

function baseSize(b) {
  if (b === 'DPAD') return [DPAD, DPAD];
  if (FACE_SET.has(b)) return [FACE, FACE];
  if (b === 'START' || b === 'SELECT') return [PILL_W, PILL_H];
  if (b === 'TURBO_A' || b === 'TURBO_B') return [TURBO, TURBO];
  return [EXTRA_W, EXTRA_H];
}
function shapeOf(b) {
  if (b === 'DPAD') return 'CROSS';
  if (FACE_SHAPE.has(b)) return 'ROUND';
  return 'PILL';
}
function shown(gameBoy, wide) {
  const out = [];
  for (const b of BUTTONS) {
    if ((b === 'TURBO_A' || b === 'TURBO_B' || b === 'SAVE_STATE' || b === 'LOAD_STATE') && !EXTRAS.has(b)) continue;
    if (EXTRAS.has(b)) {
      if (b === 'ZOOM' && !wide) continue;
      out.push(b);
      continue;
    }
    if (gameBoy && (b === 'L' || b === 'R')) continue;
    out.push(b);
  }
  return out;
}
function fitScale(w, h, dp, portrait) {
  const needW = portrait ? 380 : 420, needH = portrait ? 230 : 260;
  return Math.max(0.45, Math.min(1.0, Math.min(w / dp / needW, h / dp / needH)));
}
class Builder {
  constructor(dp, s) { this.dp = dp; this.s = s; this.items = []; }
  size(b) { const [bw, bh] = baseSize(b); return [bw * this.s * this.dp, bh * this.s * this.dp]; }
  sc(d) { return d * this.s * this.dp; }
  px(d) { return d * this.dp; }
  at(b, x, y) {
    const [w, h] = this.size(b);
    this.items.push({ button: b, cx: x, cy: y, w, h, shape: shapeOf(b) });
  }
}
function diamond(b, cx, cy) {
  const d = b.sc(DS_FACE);
  for (const [t, x, y] of [['X', cx, cy - d], ['A', cx + d, cy], ['B', cx, cy + d], ['Y', cx - d, cy]]) {
    b.items.push({ button: t, cx: x, cy: y, w: d, h: d, shape: 'ROUND' });
  }
}
function flow(b, items, left, top, right, bottom) {
  if (!items.length) return;
  const boxW = Math.max(right - left, 1), boxH = Math.max(bottom - top, 1), gap = b.px(GAP) * 0.75;
  const sizes = items.map(it => b.size(it));
  const cellW = Math.max(...sizes.map(s => s[0])), cellH = Math.max(...sizes.map(s => s[1]));
  let k = 1;
  for (;;) {
    let cols = Math.max(1, Math.floor((boxW + gap) / (cellW * k + gap)));
    cols = Math.max(1, Math.min(cols, items.length));
    const rows = Math.ceil(items.length / cols);
    if ((rows * (cellH * k + gap) - gap <= boxH && cellW * k <= boxW) || k <= 0.35) break;
    k -= 0.05;
  }
  let cols = Math.max(1, Math.floor((boxW + gap) / (cellW * k + gap)));
  cols = Math.max(1, Math.min(cols, items.length));
  const rows = Math.ceil(items.length / cols);
  const usedH = rows * (cellH * k + gap) - gap;
  for (let i = 0; i < items.length; i++) {
    const row = Math.floor(i / cols), inrow = Math.min(cols, items.length - row * cols), col = i % cols;
    const rowW = inrow * (cellW * k + gap) - gap;
    const x = left + (boxW - rowW) / 2 + col * (cellW * k + gap) + cellW * k / 2;
    const y = top + (boxH - usedH) / 2 + row * (cellH * k + gap) + cellH * k / 2;
    const [iw, ih] = sizes[i];
    b.items.push({ button: items[i], cx: x, cy: y, w: iw * k, h: ih * k, shape: shapeOf(items[i]) });
  }
}
function shiftTo(items, h, edge, position) {
  if (!items.length) return items;
  const top = Math.min(...items.map(i => i.cy - i.h / 2));
  const bottom = Math.max(...items.map(i => i.cy + i.h / 2));
  const room = h - 2 * edge - (bottom - top);
  if (room <= 0) return items;
  const want = position === 'TOP' ? edge : position === 'BOTTOM' ? edge + room : edge + room / 2;
  const dy = want - top;
  return items.map(i => ({ ...i, cy: i.cy + dy }));
}
function classicItems(buttons, w, h, dp, s, portrait, position) {
  const b = new Builder(dp, s);
  const e = b.px(EDGE);
  const has = t => buttons.includes(t);
  const dpadR = b.sc(DPAD) / 2, faceR = b.sc(FACE) / 2;
  const shoulderH = b.sc(SHOULDER_H), pillW = b.sc(PILL_W), pillH = b.sc(PILL_H);
  const dpadX = e + dpadR;
  const rowBottom = e + Math.max(shoulderH, pillH);
  const turboRoom = (has('TURBO_A') || has('TURBO_B')) ? b.sc(TURBO * 0.5) : 0;
  const dpadY = portrait ? Math.min(h - e - dpadR, rowBottom + b.px(GAP) + turboRoom + dpadR) : h - e - dpadR;
  b.at('DPAD', dpadX, dpadY);
  const faceX = w - e - faceR - b.sc(FACE_DX);
  const faceY = dpadY + dpadR - faceR - b.sc(FACE_DY);
  const diamondFace = has('X');
  if (diamondFace) diamond(b, w - e - dpadR, dpadY);
  else {
    b.at('A', faceX + b.sc(FACE_DX), faceY - b.sc(FACE_DY));
    b.at('B', faceX - b.sc(FACE_DX), faceY + b.sc(FACE_DY));
  }
  const faceTop = dpadY - dpadR;
  if (portrait) {
    const y = e + pillH / 2;
    b.at('SELECT', w / 2 - b.px(GAP) / 2 - pillW / 2, y);
    b.at('START', w / 2 + b.px(GAP) / 2 + pillW / 2, y);
  } else {
    const y = h - e - pillH / 2;
    b.at('SELECT', w / 2 - b.px(GAP) / 2 - pillW / 2, y);
    b.at('START', w / 2 + b.px(GAP) / 2 + pillW / 2, y);
  }
  // L/R shoulders (GBA): top corners in both orientations (the measured layouts are Game Boy,
  // which hides them; this keeps them reachable when a GBA game shows them).
  if (has('L')) b.at('L', e + b.sc(SHOULDER_W) / 2, e + shoulderH / 2);
  if (has('R')) b.at('R', w - e - b.sc(SHOULDER_W) / 2, e + shoulderH / 2);
  const extras = buttons.filter(t => EXTRAS.has(t) || t === 'TURBO_A' || t === 'TURBO_B' || t === 'SAVE_STATE' || t === 'LOAD_STATE');
  const gap = b.px(GAP);
  if (portrait) {
    const left = e + dpadR * 2 + gap;
    const right = (w - e - 2 * dpadR) - gap;
    const half = Math.max(dpadR, Math.min(dpadY - rowBottom - gap, h - e - dpadY));
    flow(b, extras, left, dpadY - half, right, dpadY + half);
  } else {
    const top = e;
    const topRowH = Math.max(has('L') ? shoulderH : 0, ...extras.map(t => baseSize(t)[1] * s * dp));
    // centre the extras row (leave the shoulder corners to L/R)
    flow(b, extras, e + (has('L') ? b.sc(SHOULDER_W) + gap : 0), top,
      w - e - (has('R') ? b.sc(SHOULDER_W) + gap : 0), top + topRowH);
  }
  let items = b.items.filter(it => buttons.includes(it.button));
  if (portrait) items = shiftTo(items, h, b.px(EDGE), position);
  for (const it of items) {
    it.left = it.cx - it.w / 2; it.right = it.cx + it.w / 2;
    it.top = it.cy - it.h / 2; it.bottom = it.cy + it.h / 2;
  }
  return items;
}
export function placeTouch(style, w, h, dp, portrait, gameBoy = true, options = {}) {
  const wide = !!options.wide;
  const gameAspect = options.gameAspect || 160 / 144;
  if (w <= 0 || h <= 0) return { w, h, items: [], preset: (style && style.preset) || 'SIDES', dp };
  const buttons = shown(gameBoy, wide);
  const preset = (style && style.preset) || 'SIDES';
  // SIDES only fits in wide margins beside the picture; the four measured forms fall back to CLASSIC.
  if (preset === 'SIDES' && !portrait && !gameBoy) {
    const margin = (w - h * gameAspect) / 2 / dp;
    const sidesFit = Math.min(1, (margin - 2 * GAP) / DPAD);
    if (sidesFit >= SIDES_MIN_FIT) return { w, h, items: [], preset: 'SIDES', dp };
  }
  const f = fitScale(w, h, dp, portrait);
  let s = f;
  if (portrait) {
    const shoulders = buttons.includes('L') ? 2 * SHOULDER_W : 0;
    s = Math.min(s, (w / dp - 2 * EDGE - 3 * GAP) / (shoulders + 2 * PILL_W));
  }
  const column = (portrait && buttons.some(t => EXTRAS.has(t) || t === 'TURBO_A' || t === 'TURBO_B' || t === 'SAVE_STATE' || t === 'LOAD_STATE')) ? EXTRA_W * 0.8 + GAP : 0;
  s = Math.min(s, (w / dp - 2 * EDGE - GAP) / (DPAD + FACE + 2 * FACE_DX + column));
  const extrasAny = buttons.some(t => EXTRAS.has(t) || t === 'TURBO_A' || t === 'TURBO_B' || t === 'SAVE_STATE' || t === 'LOAD_STATE');
  const extrasRow = extrasAny ? Math.max(EXTRA_H, (buttons.includes('TURBO_A') || buttons.includes('TURBO_B')) ? TURBO : 0) : 0;
  const topRow = portrait ? Math.max(SHOULDER_H, PILL_H) : Math.max(buttons.includes('L') ? SHOULDER_H : 0, extrasRow);
  const gaps = topRow > 0 ? GAP : 0;
  s = Math.min(s, (h / dp - 2 * EDGE - gaps) / (topRow + DPAD));
  const position = (style && style.position) || 'MIDDLE';
  const items = classicItems(buttons, w, h, dp, s, portrait, position);
  return { w, h, items, preset: preset === 'SIDES' ? 'CLASSIC' : preset, dp, scale: s };
}
export function naturalHeight(w, dp, gameBoy = true) {
  const p = placeTouch({ preset: 'SIDES', position: 'TOP' }, w, w * 3, dp, true, gameBoy, { wide: true });
  return Math.trunc((Math.max(0, ...p.items.map(it => it.bottom)) + EDGE * dp));
}
export function arrangePortrait(w, h, gameH, gripH, ratio = DEFAULT_RATIO, padStrip = 0) {
  const lo = Math.min(roundi(w * MIN_RATIO), Math.floor(h / 2));
  const val = roundi(w * ratio);
  const upper = Math.max(lo, h - gameH - gripH - padStrip);
  const c = Math.max(lo, Math.min(val, upper));
  const strip = padStrip > 0 ? Math.min(padStrip, Math.floor(h / 3)) : 0;
  const gameBottom = Math.min(gameH, h - c - gripH - strip);
  const gripTop = gameBottom + c;
  const below = gripTop + gripH;
  const inGap = (strip > 0) || (h - below >= w * PAD_GAP_RATIO);
  const u = Math.max(1, roundi(20 * (gripH / 24) / 16)); // gripH = 24*u -> recover u
  const gripW = 48 * (gripH / 24 || 3);
  return {
    game: [0, 0, w, gameBottom],
    companion: [0, gameBottom, w, gripTop],
    grip: { x: roundi(w / 2) - gripW / 2, y: gripTop, w: gripW, h: gripH },
    controls: [0, below, w, inGap ? h : gameBottom],
    gameBottom, companionTop: gameBottom, companionHeight: c, gripTop,
    padTop: inGap ? below : 0, padBottom: inGap ? h : gameBottom,
    padInGap: inGap, padStrip: strip,
  };
}
export function sideArrange(w, widthFraction = 0.5) {
  const panel = roundi(w * Math.max(0.3, Math.min(0.75, widthFraction)));
  return { panelWidth: panel, gameRightMargin: panel, controlsRightMargin: panel };
}
export function landscapeDocked(w, h, gameAspect = 160 / 144, widthFraction = 0.5) {
  const side = sideArrange(w, widthFraction);
  const panel = side.panelWidth;
  const column = Math.max(0, w - side.gameRightMargin);
  const gw = Math.min(column, h * gameAspect), gh = gw / gameAspect;
  const hs = 48 * 1; // 48 dp, scaled by caller's dp below
  return {
    panelWidth: panel,
    game: [roundi((column - gw) / 2), roundi((h - gh) / 2), roundi((column + gw) / 2), roundi((h + gh) / 2)],
    companion: [roundi(w - panel), 0, w, h],
    controls: [0, 0, column, h],
    gameColumn: column,
    handles: null,
  };
}

export function companionWindowSize(w, h, density) {
  // SidePanel.kt: a window over the game, at most 88% of the height (480 dp on tablets).
  const hh = Math.min(roundi(h * 0.88), roundi(480 * density));
  const aspect = Math.max(1240 / 1080, Math.min(1.4, (w / h) * 0.78));
  const ww = Math.min(roundi(w * 0.94), roundi(hh * aspect));
  return { w: ww, h: hh };
}

export function computeLayout(opts) {
  const {
    wCss, hCss, dpr = 1, safeTop = 0, safeBottom = 0, gameAspect = 160 / 144,
    gameBoy = true, wide = false, floating = false, closed = false, widthFraction = 0.5, ratio = DEFAULT_RATIO,
  } = opts;
  const w = Math.max(1, Math.round(wCss * dpr));
  const h = Math.max(1, Math.round(hCss * dpr));
  const dp = dpr;
  const topSafe = Math.max(0, Math.round(safeTop * dpr));
  const botSafe = Math.max(0, Math.round(safeBottom * dpr));
  const H = Math.max(1, h - topSafe - botSafe);
  const portrait = h >= w;
  const u = Math.max(1, roundi(20 * dp / 16));
  const portraitU = portrait;
  const offTop = topSafe;
  const offX = 0;
  // the picture rect inside a room
  const pictureRect = (room) => {
    const rw = room[2] - room[0], rh = room[3] - room[1];
    const gw = Math.min(rw, rh * gameAspect), gh = gw / gameAspect;
    return [roundi(room[0] + (rw - gw) / 2), roundi(room[1] + (rh - gh) / 2),
      roundi(room[0] + (rw + gw) / 2), roundi(room[1] + (rh + gh) / 2)];
  };
  let raw;
  if (portrait) {
    const gameH = roundi(w / gameAspect);
    const gripH = 24 * u;
    const padStrip = naturalHeight(w, dp, gameBoy);
    const lay = arrangePortrait(w, H, gameH, gripH, ratio, padStrip);
    const area = lay.controls;
    // portrait: the stage is the whole top area; the picture is fit inside it by fit()
    const touch = placeTouch({ preset: 'SIDES', position: 'MIDDLE' }, area[2] - area[0], area[3] - area[1], dp, true, gameBoy, { wide, gameAspect });
    const shift = area[1];
    for (const it of touch.items) { it.cy += shift; it.top += shift; it.bottom += shift; }
    const gripHit = { x: lay.grip.x, y: roundi(lay.grip.y + lay.grip.h / 2 - 16 * u), w: lay.grip.w, h: 32 * u };
    raw = {
      form: 'portrait', w, h, dp,
      stage: [0, 0, w, lay.gameBottom],
      game: [0, 0, w, lay.gameBottom],
      companion: lay.companion, grip: lay.grip, gripHit, controls: area, pad: touch, handles: null,
      padTop: lay.padTop, padBottom: lay.padBottom, padStrip: lay.padStrip, gameBottom: lay.gameBottom,
    };
  } else if (closed) {
    const stage = [0, 0, w, H];
    const touch = placeTouch({ preset: 'SIDES', position: 'MIDDLE' }, w, H, dp, false, gameBoy, { wide, gameAspect });
    raw = {
      form: 'landscape-closed', w, h, dp, stage, game: pictureRect(stage), companion: null, grip: null, gripHit: null,
      controls: stage, pad: touch, handles: null, padTop: 0, padBottom: H, gameColumn: w,
    };
  } else if (floating) {
    const stage = [0, 0, w, H];
    const touch = placeTouch({ preset: 'SIDES', position: 'MIDDLE' }, w, H, dp, false, gameBoy, { wide, gameAspect });
    const win = companionWindowSize(w, H, dp);
    const wx = roundi((w - win.w) / 2), wy = roundi((H - win.h) / 2);
    // the window must not be wider than the screen and stays above the top safe area
    const wr = [wx, wy, roundi(wx + win.w), roundi(wy + win.h)];
    raw = {
      form: 'landscape-floating', w, h, dp, stage, game: pictureRect(stage),
      companion: wr, companionWindow: wr, grip: null, gripHit: null,
      controls: stage, pad: touch, handles: null, padTop: 0, padBottom: H, gameColumn: w,
    };
  } else {
    const docked = landscapeDocked(w, H, gameAspect, widthFraction);
    const stage = docked.controls;
    const touch = placeTouch({ preset: 'SIDES', position: 'MIDDLE' }, stage[2] - stage[0], stage[3] - stage[1], dp, false, gameBoy, { wide, gameAspect });
    const handle = Math.round(48 * dp);
    const margin = Math.round(12 * dp);
    const col = docked.gameColumn;
    raw = {
      form: 'landscape-docked', w, h, dp, stage, game: docked.game,
      companion: docked.companion, controls: docked.controls, pad: touch, panelWidth: docked.panelWidth,
      handles: {
        unlock: [col - handle, margin, col, margin + handle],
        close: [col - handle, H - margin - handle, col, H - margin],
      },
      padTop: 0, padBottom: H, gameColumn: col,
    };
  }
  // shift down by the top safe area and convert physical px -> CSS px
  const d = dpr;
  const convRect = (r) => [r[0] / d, (r[1] + topSafe) / d, r[2] / d, (r[3] + topSafe) / d];
  const out = {
    ...raw,
    css: {
      w: wCss, h: hCss, dpr, portrait,
      stage: convRect(raw.stage),
      game: convRect(raw.game),
      companion: raw.companion ? convRect(raw.companion) : null,
      controls: convRect(raw.controls),
      grip: raw.grip ? { x: raw.grip.x / d, y: (raw.grip.y + topSafe) / d, w: raw.grip.w / d, h: raw.grip.h / d,
        hitX: raw.gripHit.x / d, hitY: (raw.gripHit.y + topSafe) / d, hitW: raw.gripHit.w / d, hitH: raw.gripHit.h / d } : null,
      handles: raw.handles ? { unlock: convRect(raw.handles.unlock), close: convRect(raw.handles.close) } : null,
      pad: raw.pad.items.map(it => ({
        button: it.button, shape: it.shape,
        x: (it.left - raw.controls[0]) / d, y: (it.top + topSafe - raw.controls[1]) / d, w: it.w / d, h: it.h / d,
        cx: (it.cx - raw.controls[0]) / d, cy: (it.cy + topSafe - raw.controls[1]) / d,
      })),
      padPreset: raw.pad.preset, padScale: raw.pad.scale,
      padTop: raw.padTop / d, padBottom: raw.padBottom / d,
      padStrip: raw.padStrip != null ? raw.padStrip / d : 0,
    },
  };
  return out;
}
