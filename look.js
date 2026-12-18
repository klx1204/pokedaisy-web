// MY LOOK helpers (Step 6, v36 in progress): the limits and validators every user file goes through -
// backgrounds, fonts and theme JSON - plus the canvas resize that keeps a stored picture small.

export const LOOK_LIMITS = {
  imageBytes: 6 * 1024 * 1024,
  fontBytes: 2 * 1024 * 1024,
  themeBytes: 64 * 1024,
  nameLen: 20,
  bgEdge: 1600,
  fontName: 'PDCustomFont',
};

const HEX = /^#[0-9a-fA-F]{6}$/;
export function validHexColor(s) { return typeof s === 'string' && HEX.test(s); }

/** The picture kind by its magic bytes: png / jpeg / gif / webp, or null (never by the file's extension). */
export function sniffImage(bytes) {
  const b = bytes;
  if (!b || b.length < 12) return null;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'png';
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpeg';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return 'gif';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
  return null;
}

/** A font file's kind by its magic: TrueType ('00 01 00 00' / 'true') or OpenType CFF ('OTTO'). */
export function sniffFont(bytes) {
  if (!bytes || bytes.length < 12) return null;
  if (bytes[0] === 0x00 && bytes[1] === 0x01 && bytes[2] === 0x00 && bytes[3] === 0x00) return 'ttf';
  if (bytes[0] === 0x74 && bytes[1] === 0x72 && bytes[2] === 0x75 && bytes[3] === 0x65) return 'ttf';
  if (bytes[0] === 0x4F && bytes[1] === 0x54 && bytes[2] === 0x54 && bytes[3] === 0x4F) return 'otf';
  return null;
}

/**
 * Validates a theme .json file (the format in docs/manual/screen.md): only `name` and `color` are required;
 * every other field wins over what the colour would work out. Returns { ok, theme } or { ok:false, error }.
 */
export function parseThemeJson(text) {
  if (typeof text !== 'string' || text.length > LOOK_LIMITS.themeBytes) return { ok: false, error: 'theme_too_large' };
  let o;
  try { o = JSON.parse(text); } catch (e) { return { ok: false, error: 'invalid_json' }; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { ok: false, error: 'invalid_theme' };
  const rawName = String(o.name == null ? '' : o.name).trim();
  if (!rawName) return { ok: false, error: 'name_required' };
  if (rawName.length > LOOK_LIMITS.nameLen) return { ok: false, error: 'name_too_long' };
  if (!validHexColor(o.color)) return { ok: false, error: 'color_required' };
  const out = { name: rawName, color: o.color.toUpperCase() };
  for (const k of ['darkColor', 'page', 'textColor', 'darkTextColor', 'secondColor']) {
    if (o[k] != null) { if (!validHexColor(o[k])) return { ok: false, error: 'bad_color' }; out[k] = o[k].toUpperCase(); }
  }
  if (o.gameTint === null) out.gameTint = null;
  else if (o.gameTint != null) { if (!validHexColor(o.gameTint)) return { ok: false, error: 'bad_color' }; out.gameTint = o.gameTint.toUpperCase(); }
  if (o.tint != null) { const n = Number(o.tint); if (!(n >= 0 && n <= 1)) return { ok: false, error: 'bad_tint' }; out.tint = n; }
  if (o.darkPage != null) out.darkPage = !!o.darkPage;
  if (o.glows != null) {
    if (!Array.isArray(o.glows) || o.glows.length < 2 || o.glows.length > 5 || !o.glows.every(validHexColor)) return { ok: false, error: 'bad_glows' };
    out.glows = o.glows.map((c) => c.toUpperCase());
  }
  return { ok: true, theme: out };
}

/** Picks the next free custom id (1000..1999) from a list of stored specs. */
export function nextCustomThemeId(list) {
  const used = new Set((Array.isArray(list) ? list : []).map((x) => Number(x && x.id)).filter((n) => n >= 1000));
  for (let id = 1000; id < 2000; id++) if (!used.has(id)) return id;
  return 1999;
}

/**
 * Reads a picture file, checks its bytes and size, and scales it to maxEdge px as a JPEG / WebP / PNG data URL
 * (small enough for localStorage). Browser only. Returns { ok, dataUrl, width, height, kind } or { ok:false, error }.
 */
export async function pictureToDataUrl(file, opts = {}) {
  if (!file) return { ok: false, error: 'no_file' };
  const max = opts.maxBytes || LOOK_LIMITS.imageBytes;
  if (file.size > max) return { ok: false, error: 'too_large' };
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const kind = sniffImage(head);
  if (!kind) return { ok: false, error: 'not_image' };
  let bmp;
  try { bmp = await createImageBitmap(file); } catch (e) { try { bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); }); } catch (e2) { return { ok: false, error: 'bad_image' }; } }
  const w0 = bmp.width || bmp.naturalWidth, h0 = bmp.height || bmp.naturalHeight;
  if (!w0 || !h0) return { ok: false, error: 'bad_image' };
  const edge = opts.maxEdge || LOOK_LIMITS.bgEdge;
  const scale = Math.min(1, edge / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (kind === 'jpeg') { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); }
  g.drawImage(bmp, 0, 0, w, h);
  let dataUrl = '';
  try { dataUrl = c.toDataURL('image/webp', 0.8); } catch (e) {}
  if (!dataUrl || dataUrl.indexOf('data:image/webp') !== 0) dataUrl = c.toDataURL('image/jpeg', 0.82);
  if (opts.maxDataLength && dataUrl.length > opts.maxDataLength) dataUrl = c.toDataURL('image/jpeg', 0.62);
  if (opts.maxDataLength && dataUrl.length > opts.maxDataLength) return { ok: false, error: 'too_big_after_resize' };
  return { ok: true, dataUrl, width: w, height: h, kind };
}

/** Base64 for storing a small font file in localStorage (the upload cap keeps it well under the quota). */
export function bytesToBase64(bytes) {
  let bin = ''; const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(bin);
}
export function base64ToBytes(b64) {
  const bin = atob(b64); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
