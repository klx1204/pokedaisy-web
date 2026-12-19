// Polished Crystal's town map, drawn from the player's own ROM (no game art is bundled).
// The ROM's tile sheet is located by two FNV-1a fingerprints of small slices (see
// scripts/export-townmap-polished.py); the 20x18 layouts, colours, tile palettes and
// landmark positions are the data in data/townmap-polishedcrystal.json, like the app's
// own tables. When the ROM doesn't have the sheet, ready() stays false and the caller
// keeps its schematic map.
export const TOWNMAP_W = 160, TOWNMAP_H = 144;

function fnv32(bytes, at, len) {
  let h = 0x811c9dc5;
  for (let i = 0; i < len; i++) { h ^= bytes[at + i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function b64(s) {
  const bin = atob(s); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function hexToRgb(h) {
  const n = parseInt(String(h).replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function initTownMap(spec, rom, crc) {
  const api = { ready: () => false, regionOf: () => 0, landmark: () => null, pick: () => null, draw: () => false, drawHud: () => false };
  if (!spec || !rom || !spec.tileset || !Array.isArray(spec.regions)) return api;
  const ts = spec.tileset;
  let off = -1;
  const crcHex = (Number(crc) >>> 0).toString(16).padStart(8, '0');
  if (ts.rawOffsetsByCrc && ts.rawOffsetsByCrc[crcHex] != null) {
    const cand = Number(ts.rawOffsetsByCrc[crcHex]);
    if (cand >= 0 && cand + ts.tileCount * 16 <= rom.length && fnv32(rom, cand, 32) === ts.fnvB && fnv32(rom, cand + ts.at, 32) === ts.fnvA) off = cand;
  }
  if (off < 0) {
    // Other builds: scan for the sheet's second slice, then step back to its start and check both slices.
    for (let i = 32; i + 32 <= rom.length; i++) {
      if (fnv32(rom, i, 32) !== ts.fnvA) continue;
      const cand = i - ts.at;
      if (cand >= 0 && cand + ts.tileCount * 16 <= rom.length && fnv32(rom, cand, 32) === ts.fnvB) { off = cand; break; }
    }
  }
  if (off < 0) return api;
  const sheet = rom.subarray(off, off + ts.tileCount * 16);
  const palettes = spec.palettes.map((p) => p.map(hexToRgb));
  const tilePal = spec.palmap;
  const regionById = {};
  for (const r of spec.regions) regionById[r.id] = b64(r.tiles);
  const decoded = {};
  function buildRegion(rid) {
    if (decoded[rid]) return decoded[rid];
    const tm = regionById[rid]; if (!tm) return null;
    const out = new ImageData(TOWNMAP_W, TOWNMAP_H);
    const d = out.data;
    for (let idx = 0; idx < 360; idx++) {
      const b = tm[idx]; const tid = b & 0x3f; if (tid >= ts.tileCount) continue;
      const fx = !!(b & 0x40), fy = !!(b & 0x80);
      const pal = palettes[tilePal[tid] != null ? tilePal[tid] : 0] || palettes[0];
      const t = tid * 16; const bx = (idx % 20) * 8, by = Math.floor(idx / 20) * 8;
      for (let y = 0; y < 8; y++) {
        const sy = fy ? 7 - y : y; const b0 = sheet[t + sy * 2], b1 = sheet[t + sy * 2 + 1];
        for (let x = 0; x < 8; x++) {
          const sx = fx ? 7 - x : x;
          const c = ((b0 >> (7 - sx)) & 1) | (((b1 >> (7 - sx)) & 1) << 1);
          const rgb = pal[c]; const o = ((by + y) * TOWNMAP_W + bx + x) * 4;
          d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
        }
      }
    }
    decoded[rid] = out; return out;
  }
  function mark(g, x, y, color, size, border) {
    g.fillStyle = border || '#ffffff';
    g.fillRect(Math.round(x) - size - 1, Math.round(y) - size - 1, size * 2 + 3, size * 2 + 3);
    g.fillStyle = color;
    g.fillRect(Math.round(x) - size, Math.round(y) - size, size * 2 + 1, size * 2 + 1);
  }
  function drawToCanvas(canvas, rid, opts = {}) {
    const img = buildRegion(rid); if (!img || !canvas) return false;
    canvas.width = TOWNMAP_W; canvas.height = TOWNMAP_H;
    const g = canvas.getContext('2d'); if (!g) return false;
    g.imageSmoothingEnabled = false;
    g.putImageData(img, 0, 0);
    const sel = opts.selectedId != null ? spec.landmarks[String(opts.selectedId)] : null;
    if (sel && sel.r === rid) {
      // a box around the selected place (white rim, dark blue ring)
      const x = Math.round(sel.x), y = Math.round(sel.y);
      g.fillStyle = '#ffffff'; g.fillRect(x - 7, y - 7, 15, 15);
      g.fillStyle = '#2B55B8'; g.fillRect(x - 6, y - 6, 13, 13);
      g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 5, 11, 11);
      g.fillStyle = '#3D6FE0'; g.fillRect(x - 3, y - 3, 7, 7);
    }
    const cur = opts.currentId != null ? spec.landmarks[String(opts.currentId)] : null;
    if (cur && cur.r === rid) {
      // the player: a red pin with a white rim
      const x = Math.round(cur.x), y = Math.round(cur.y);
      g.fillStyle = '#ffffff'; g.fillRect(x - 4, y - 4, 9, 9);
      g.fillStyle = '#CB0707'; g.fillRect(x - 3, y - 3, 7, 7);
      g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 3, 3);
    }
    return true;
  }
  api.ready = () => true;
  api.landmark = (id) => spec.landmarks[String(id)] || null;
  api.regionOf = (id) => { const m = spec.landmarks[String(id)]; return m ? m.r : 0; };
  api.pick = (rid, px, py) => {
    let best = null, bd = 13;
    for (const k of Object.keys(spec.landmarks)) {
      const m = spec.landmarks[k]; if (m.r !== rid) continue;
      const d = Math.hypot(m.x - px, m.y - py);
      if (d < bd) { bd = d; best = Number(k); }
    }
    return best;
  };
  api.draw = (canvas, rid, opts) => drawToCanvas(canvas, rid, opts || {});
  api.drawHud = (canvas, rid, opts) => {
    if (!canvas) return false;
    const ok = drawToCanvas(canvas, rid, Object.assign({ selectedId: null }, opts || {}));
    if (ok) { canvas.style.width = '100%'; canvas.style.height = 'auto'; canvas.style.imageRendering = 'pixelated'; }
    return ok;
  };
  api._off = off;
  return api;
}
