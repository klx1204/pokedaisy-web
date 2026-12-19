// A clean schematic of the Gen 2 town maps built from the game's own landmark coordinates
// (data/townmap-polishedcrystal.json: landmark x/y, region, kind), not from game art. The
// earlier attempt to locate the ROM's 2bpp sheet picked the wrong compressed data (the map
// looked like coloured noise), so this draws roads / waterways / towns directly: readable
// at 160x144, pickable, used by both the MAP tab and the HUD minimap.
export const TOWNMAP_W = 160, TOWNMAP_H = 144;

export function initTownMap(spec) {
  const api = { ready: () => false, regionOf: () => 0, landmark: () => null, pick: () => null, draw: () => false, drawHud: () => false };
  if (!spec || !spec.landmarks) return api;
  const lm = spec.landmarks;
  const idsByRegion = { 0: [], 1: [], 2: [] };
  for (const id of Object.keys(lm)) { const m = lm[id]; if (idsByRegion[m.r]) idsByRegion[m.r].push(Number(id)); }
  const kindOf = (id) => { const m = lm[String(id)]; return (m && m.k) || 'town'; };
  function drawSchematic(canvas, rid, opts = {}) {
    if (!canvas) return false;
    canvas.width = TOWNMAP_W; canvas.height = TOWNMAP_H;
    const g = canvas.getContext('2d'); if (!g) return false;
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#CBE4F8'; g.fillRect(0, 0, TOWNMAP_W, TOWNMAP_H);
    // a soft cartographic grid, so the map never reads as an empty box
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1;
    for (let x = 16; x < TOWNMAP_W; x += 16) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, TOWNMAP_H); g.stroke(); }
    for (let y = 16; y < TOWNMAP_H; y += 16) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(TOWNMAP_W, y + 0.5); g.stroke(); }
    const ids = idsByRegion[rid] || [];
    // roads / waterways: join nearby landmarks (NEVER two towns only); blue when both ends are on water
    const edges = [];
    for (let i = 0; i < ids.length; i++) {
      const a = lm[String(ids[i])]; const ka = kindOf(ids[i]);
      for (let j = i + 1; j < ids.length; j++) {
        const b = lm[String(ids[j])]; const kb = kindOf(ids[j]);
        if (ka === 'town' && kb === 'town') continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > 27 || d < 1) continue;
        edges.push({ a, b, d, water: ka === 'water' && kb === 'water' });
      }
    }
    edges.sort((p, q) => p.d - q.d);
    for (const e of edges) {
      g.strokeStyle = e.water ? '#3F92D6' : '#C29B5A';
      g.lineWidth = e.water ? 2.2 : 1.6;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(e.a.x + 0.5, e.a.y + 0.5); g.lineTo(e.b.x + 0.5, e.b.y + 0.5); g.stroke();
    }
    // landmarks: towns as pale squares, routes as amber dots, water spots as blue dots
    for (const id of ids) {
      const m = lm[String(id)], k = kindOf(id);
      const x = Math.round(m.x), y = Math.round(m.y);
      if (k === 'town') {
        g.fillStyle = '#4A5A78'; g.fillRect(x - 3, y - 3, 7, 7);
        g.fillStyle = '#FFFFFF'; g.fillRect(x - 2, y - 2, 5, 5);
        g.fillStyle = '#E2564A'; g.fillRect(x - 1, y - 1, 3, 3);
      } else if (k === 'water') {
        g.fillStyle = '#1F5F9E'; g.fillRect(x - 1, y - 1, 3, 3);
      } else {
        g.fillStyle = '#7A5B30'; g.fillRect(x - 1, y - 1, 3, 3);
      }
    }
    const sel = opts.selectedId != null ? lm[String(opts.selectedId)] : null;
    if (sel && sel.r === rid) {
      const x = Math.round(sel.x), y = Math.round(sel.y);
      g.fillStyle = '#2B55B8'; g.fillRect(x - 8, y - 8, 17, 17);
      g.fillStyle = '#FFFFFF'; g.fillRect(x - 7, y - 7, 15, 15);
      g.fillStyle = 'rgba(61,111,224,.22)'; g.fillRect(x - 6, y - 6, 13, 13);
    }
    const cur = opts.currentId != null ? lm[String(opts.currentId)] : null;
    if (cur && cur.r === rid) {
      const x = Math.round(cur.x), y = Math.round(cur.y);
      g.fillStyle = '#FFFFFF'; g.fillRect(x - 5, y - 5, 11, 11);
      g.fillStyle = '#CB0707'; g.fillRect(x - 4, y - 4, 9, 9);
      g.fillStyle = '#FFFFFF'; g.fillRect(x - 1, y - 1, 3, 3);
    }
    return true;
  }
  api.ready = () => true;
  api.landmark = (id) => lm[String(id)] || null;
  api.regionOf = (id) => { const m = lm[String(id)]; return m ? m.r : 0; };
  api.pick = (rid, px, py) => {
    let best = null, bd = 13;
    for (const id of (idsByRegion[rid] || [])) {
      const m = lm[String(id)];
      const d = Math.hypot(m.x - px, m.y - py);
      if (d < bd) { bd = d; best = id; }
    }
    return best;
  };
  api.draw = (canvas, rid, opts) => drawSchematic(canvas, rid, opts || {});
  api.drawHud = (canvas, rid, opts) => {
    const ok = drawSchematic(canvas, rid, Object.assign({ selectedId: null }, opts || {}));
    if (ok) { canvas.style.width = '100%'; canvas.style.height = 'auto'; canvas.style.imageRendering = 'pixelated'; }
    return ok;
  };
  return api;
}
