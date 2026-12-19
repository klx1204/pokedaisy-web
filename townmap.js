// A clean schematic of the Gen 2 town maps built from the game's own landmark coordinates
// (data/townmap-polishedcrystal.json: landmark x/y, region, kind), not from game art. The
// earlier attempt to locate the ROM's 2bpp sheet picked the wrong compressed data (the map
// looked like coloured noise), so this draws roads / waterways / towns directly: readable
// at 160x144, pickable, used by both the MAP tab and the HUD minimap.
export const TOWNMAP_W = 160, TOWNMAP_H = 144;

export function initTownMap(spec) {
  const api = { ready: () => false, regionOf: () => 0, landmark: () => null, pick: () => null, draw: () => false, drawHud: () => false, pos: () => null };
  if (!spec || !spec.landmarks) return api;
  const lm = spec.landmarks;
  const idsByRegion = { 0: [], 1: [], 2: [] };
  for (const id of Object.keys(lm)) { const m = lm[id]; if (idsByRegion[m.r]) idsByRegion[m.r].push(Number(id)); }
  const kindOf = (id) => { const m = lm[String(id)]; return (m && m.k) || 'town'; };
  // Fit each region's landmarks into the 160x144 canvas (the raw landmark coordinates leave the
  // top third of Johto / Kanto empty, so a map drawn at them looked clipped on phones).
  const projCache = {};
  function projector(rid) {
    if (projCache[rid]) return projCache[rid];
    const ids = idsByRegion[rid] || [];
    if (!ids.length) return (projCache[rid] = { scale: 1, ox: 0, oy: 0, minX: 0, minY: 0 });
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const id of ids) { const m = lm[String(id)]; minX = Math.min(minX, m.x); maxX = Math.max(maxX, m.x); minY = Math.min(minY, m.y); maxY = Math.max(maxY, m.y); }
    const pad = 11;
    const spanX = Math.max(1, maxX - minX), spanY = Math.max(1, maxY - minY);
    const scale = Math.min((TOWNMAP_W - 2 * pad) / spanX, (TOWNMAP_H - 2 * pad) / spanY);
    const w = spanX * scale, h = spanY * scale;
    const ox = (TOWNMAP_W - w) / 2, oy = (TOWNMAP_H - h) / 2;
    return (projCache[rid] = { scale, ox, oy, minX, minY });
  }
  function project(rid, id) {
    const m = lm[String(id)]; if (!m) return null;
    const p = projector(rid);
    return { x: p.ox + (m.x - p.minX) * p.scale, y: p.oy + (m.y - p.minY) * p.scale };
  }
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
    const pts = ids.map(id => ({ id, ...project(rid, id), k: kindOf(id) }));
    // roads / waterways: connect every landmark to its two nearest neighbours (local route-like
    // links instead of a mesh of every pair under 27 px, which looked like a tangle)
    const edgeMap = new Map();
    const keyOf = (a, b) => a < b ? a + '-' + b : b + '-' + a;
    for (let i = 0; i < pts.length; i++) {
      const near = [];
      for (let j = 0; j < pts.length; j++) {
        if (i === j) continue;
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        near.push({ j, d });
      }
      near.sort((a, b) => a.d - b.d);
      for (const n of near.slice(0, 2)) {
        const a = pts[i], b = pts[n.j];
        if (a.k === 'town' && b.k === 'town' && n.d > 28) continue;
        const key = keyOf(i, n.j);
        if (!edgeMap.has(key) || edgeMap.get(key).d > n.d) edgeMap.set(key, { a, b, d: n.d, water: a.k === 'water' && b.k === 'water' });
      }
    }
    const edges = [...edgeMap.values()].sort((p, q) => q.d - p.d);   // long roads first, short ones on top
    for (const pass of [0, 1]) {
      for (const e of edges) {
        if (pass === 0) { g.strokeStyle = e.water ? '#1F5F9E' : '#8A6A38'; g.lineWidth = 3.2; }
        else { g.strokeStyle = e.water ? '#58A8E8' : '#E7C67E'; g.lineWidth = 1.6; }
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(e.a.x, e.a.y); g.lineTo(e.b.x, e.b.y); g.stroke();
      }
    }
    // landmarks: towns as red-roof squares, routes as amber dots, water spots as blue dots
    for (const m of pts) {
      const x = Math.round(m.x), y = Math.round(m.y);
      if (m.k === 'town') {
        g.fillStyle = '#33435E'; g.fillRect(x - 4, y - 4, 9, 9);
        g.fillStyle = '#FFFFFF'; g.fillRect(x - 3, y - 3, 7, 7);
        g.fillStyle = '#E2564A'; g.fillRect(x - 2, y - 2, 5, 5);
      } else if (m.k === 'water') {
        g.fillStyle = '#1F4F86'; g.fillRect(x - 2, y - 2, 5, 5);
        g.fillStyle = '#6FC0F2'; g.fillRect(x - 1, y - 1, 3, 3);
      } else {
        g.fillStyle = '#5D4424'; g.fillRect(x - 2, y - 2, 5, 5);
        g.fillStyle = '#E7C67E'; g.fillRect(x - 1, y - 1, 3, 3);
      }
    }
    const sel = opts.selectedId != null && lm[String(opts.selectedId)] ? { m: lm[String(opts.selectedId)], p: project(rid, opts.selectedId) } : null;
    if (sel && sel.m.r === rid) {
      const x = Math.round(sel.p.x), y = Math.round(sel.p.y);
      g.fillStyle = '#2B55B8'; g.fillRect(x - 8, y - 8, 17, 17);
      g.fillStyle = '#FFFFFF'; g.fillRect(x - 7, y - 7, 15, 15);
      g.fillStyle = 'rgba(61,111,224,.22)'; g.fillRect(x - 6, y - 6, 13, 13);
    }
    const cur = opts.currentId != null && lm[String(opts.currentId)] ? { m: lm[String(opts.currentId)], p: project(rid, opts.currentId) } : null;
    if (cur && cur.m.r === rid) {
      const x = Math.round(cur.p.x), y = Math.round(cur.p.y);
      g.fillStyle = '#FFFFFF'; g.fillRect(x - 5, y - 5, 11, 11);
      g.fillStyle = '#CB0707'; g.fillRect(x - 4, y - 4, 9, 9);
      g.fillStyle = '#FFFFFF'; g.fillRect(x - 1, y - 1, 3, 3);
    }
    return true;
  }
  api.ready = () => true;
  api.landmark = (id) => lm[String(id)] || null;
  api.regionOf = (id) => { const m = lm[String(id)]; return m ? m.r : 0; };
  api.pos = (rid, id) => project(rid, id);
  api.pick = (rid, px, py) => {
    let best = null, bd = 13;
    for (const id of (idsByRegion[rid] || [])) {
      const p = project(rid, id);
      const d = Math.hypot(p.x - px, p.y - py);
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
