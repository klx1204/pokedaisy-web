// Delta controller skins (.deltaskin: a zip with info.json and its pictures), read in the page.
// The format is the app's shared-ui/.../DeltaSkin.kt: representations[device][display][portrait|landscape]
// with assets (resizable = a PDF, else small/medium/large), items (touch areas, their inputs), screens
// (inputFrame -> outputFrame, or the older gameScreenFrame) and mappingSize. PNG assets are drawn here;
// a PDF needs a rasteriser the page doesn't bundle yet, so such a skin is refused with a clear reason.

/** Read a zip: the central directory, then each entry's local header; deflate entries through
 *  DecompressionStream('deflate-raw') (Chromium / Edge / Safari 16.4+). */
export async function unzip(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = o => dv.getUint16(o, true), u32 = o => dv.getUint32(o, true);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 0x10000 - 22); i--) {
    if (u32(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('not a zip');
  const count = u16(eocd + 10), cdOff = u32(eocd + 16);
  const out = {};
  let p = cdOff;
  for (let i = 0; i < count; i++) {
    if (u32(p) !== 0x02014b50) break;
    const method = u16(p + 10), comp = u32(p + 20), nameLen = u16(p + 28), extra = u16(p + 30), comment = u16(p + 32);
    const local = u32(p + 42);
    const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extra + comment;
    if (name.endsWith('/')) continue;
    const lNameLen = u16(local + 26), lExtra = u16(local + 28);
    const start = local + 30 + lNameLen + lExtra;
    const raw = bytes.subarray(start, start + comp);
    if (method === 0) out[name] = raw.slice();
    else if (method === 8) {
      const ds = new DecompressionStream('deflate-raw');
      const buf = await new Response(new Blob([raw]).stream().pipeThrough(ds)).arrayBuffer();
      out[name] = new Uint8Array(buf);
    }
  }
  return out;
}

const rectOf = (f) => f && typeof f.x === 'number'
  ? { x: f.x, y: f.y, w: f.width, h: f.height } : null;

/** The representation closest to the window's shape: landscape or portrait, any device / display. */
function pickRepresentation(info, landscape) {
  const reps = info.representations || {};
  const want = landscape ? 'landscape' : 'portrait', other = landscape ? 'portrait' : 'landscape';
  const devices = Object.keys(reps);
  for (const pass of [want, other]) {
    for (const device of devices) {
      const displays = reps[device] || {};
      for (const display of Object.keys(displays)) {
        const rep = displays[display] && displays[display][pass];
        if (rep) return { rep, device, display, portrait: pass === 'portrait' };
      }
    }
  }
  return null;
}

/**
 * [bytes] a .deltaskin; [landscape] the window's shape. Returns { name, identifier, gameType, system,
 * assetName, asset, screen, mapping, items, translucent } where [asset] is the picture's bytes (PNG) and
 * [screen] / [items] are in mapping points. Throws with a player-facing reason otherwise.
 */
export async function readDeltaskin(bytes, landscape) {
  const entries = await unzip(bytes);
  const infoRaw = entries['info.json'];
  if (!infoRaw) throw new Error('no info.json');
  let info;
  try { info = JSON.parse(new TextDecoder().decode(infoRaw)); } catch (e) { throw new Error('bad info.json'); }
  const picked = pickRepresentation(info, landscape);
  if (!picked) throw new Error('no representation');
  const { rep, portrait } = picked;
  const assets = rep.assets || {};
  const assetName = assets.resizable || assets.large || assets.medium || assets.small;
  if (!assetName) throw new Error('no picture');
  let asset = entries[assetName];
  if (!asset) throw new Error('missing picture ' + assetName);
  // A PDF skin's picture is its first page, rendered at the mapping's width (pdf.js, vendored Apache-2.0).
  if (/\.pdf$/i.test(assetName)) {
    const mappingW = rep.mappingSize && rep.mappingSize.width;
    asset = await pdfPage(asset, mappingW || 480);
  }
  const gameType = String(info.gameTypeIdentifier || info.gameType || '');
  const system = gameType.split('.').pop().toLowerCase();
  const scr = (rep.screens && rep.screens[0] && rectOf(rep.screens[0].outputFrame)) || rectOf(rep.gameScreenFrame);
  const items = (rep.items || []).map(it => ({
    frame: rectOf(it.frame),
    edges: it.extendedEdges || null,
    inputs: it.inputs || null,
  })).filter(it => it.frame);
  return {
    name: String(info.name || 'skin'), identifier: String(info.identifier || ''), gameType, system,
    portrait, assetName, asset, screen: scr, mapping: rep.mappingSize && typeof rep.mappingSize.width === 'number'
      ? { x: 0, y: 0, w: rep.mappingSize.width, h: rep.mappingSize.height } : { x: 0, y: 0, w: 0, h: 0 },
    items, translucent: !!rep.translucent,
  };
}

/** The first page of a PDF skin's picture, as PNG bytes at [width] points (pdf.js, loaded on demand). */
async function pdfPage(bytes, width) {
  const pdfjs = await import('./vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.mjs';
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  try {
    const page = await doc.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: width / base.width });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vp.width));
    canvas.height = Math.max(1, Math.round(vp.height));
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
    return new Uint8Array(await blob.arrayBuffer());
  } finally { doc.destroy(); }
}

/** The GBA / GB button bits a skin item's inputs name (the page's KEY bits). */
export const SKIN_BITS = {
  a: 1, b: 2, select: 4, start: 8, right: 16, left: 32, up: 64, down: 128, r: 256, l: 512,
};
