// Step 7 (v37): the WebGL post-process pipeline over the game's 2D canvas.
// The 2D #screen canvas stays the canonical frame (thumbnails / probes read it); when a WebGL effect is on
// (smooth, GBA colours, a screen filter) an opaque GL canvas is laid exactly over it and draws the processed frame.
// With no effect it hides itself, so the pixel-for-pixel original picture is what everyone sees (and every older probe).
export const FX_FILTERS = ['none', 'scanlines', 'lcd', 'crt'];
export const FX_SMOOTH = ['pixel', 'smooth', 'xbr'];

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uOut;
uniform float uSmooth;
uniform float uColors;
uniform int uFilter;
varying vec2 vUv;
vec3 sampleAt(vec2 uv) { return texture2D(uTex, clamp(uv, 0.0, 1.0)).rgb; }
void main() {
  vec2 uv = vUv;
  // our texture is uploaded with UNPACK_FLIP_Y_WEBGL, so vUv.y already runs top to bottom
  if (uFilter == 3) {
    vec2 c = uv * 2.0 - 1.0;
    c *= 1.0 + 0.012 * vec2(c.y * c.y, c.x * c.x);
    uv = c * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  }
  vec3 col;
  if (uSmooth > 0.5) {
    // smooth: a 9-tap tent over the neighbouring source pixels
    vec2 px = 1.0 / uRes;
    col = vec3(0.0);
    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        float w = (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0);
        col += sampleAt(uv + vec2(float(i), float(j)) * px * 0.75) * w;
      }
    }
    col /= 16.0;
    // sharpen a little so pixel art stays crisp after the blend
    vec3 blur = texture2D(uTex, uv).rgb;
    col = mix(blur, col, 0.85);
  } else {
    col = texture2D(uTex, uv).rgb;
  }
  if (uColors > 0.5) {
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(l), col, 1.35);
    col = (col - 0.5) * 1.06 + 0.5;
    col *= 1.02;
  }
  // filters work in GBA-pixel space (uRes), so their grid follows the game's own pixels at any scale
  vec2 sp = uv * uRes;
  if (uFilter == 1) {
    float dark = step(0.5, fract(sp.y * 0.5));
    col *= mix(1.0, 0.82, dark * 0.85);
  } else if (uFilter == 2) {
    vec2 f = fract(sp);
    float gx = smoothstep(0.0, 0.10, f.x) * smoothstep(0.0, 0.10, 1.0 - f.x);
    float gy = smoothstep(0.0, 0.10, f.y) * smoothstep(0.0, 0.10, 1.0 - f.y);
    col *= mix(0.88, 1.0, gx * gy) * 1.04;   // was 0.68: too dark; the grid now only slightly shades the lines
  } else if (uFilter == 3) {
    float scan = 0.84 + 0.16 * sin(gl_FragCoord.y * 3.14159265);
    float mask = 0.92 + 0.08 * sin(gl_FragCoord.x * 2.0943951);
    vec2 c = uv * 2.0 - 1.0;
    float vig = 1.0 - 0.16 * dot(c, c);
    col *= scan * mask * vig;
  }
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export function createGfx(canvas2d) {
  if (!canvas2d || !canvas2d.parentNode) return { ok: false, supported: false };
  let glc = null, gl = null, prog = null, tex = null, buf = null, loc = null;
  let state = { smooth: 'pixel', colors: 'off', filter: 'none', active: false };
  let lost = false;
  try {
    glc = document.createElement('canvas');
    glc.id = 'glscreen'; glc.setAttribute('aria-hidden', 'true');
    glc.style.cssText = 'position:absolute;left:0;top:0;display:none;pointer-events:none;background:#000;image-rendering:auto;z-index:1;';
    canvas2d.parentNode.insertBefore(glc, canvas2d.nextSibling);
    gl = glc.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false }) || glc.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) throw new Error('no webgl');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
    gl.useProgram(prog);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos'); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    loc = { tex: gl.getUniformLocation(prog, 'uTex'), res: gl.getUniformLocation(prog, 'uRes'), out: gl.getUniformLocation(prog, 'uOut'), smooth: gl.getUniformLocation(prog, 'uSmooth'), colors: gl.getUniformLocation(prog, 'uColors'), filter: gl.getUniformLocation(prog, 'uFilter') };
    canvas2d.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; }, false);
    canvas2d.addEventListener('webglcontextrestored', () => { lost = false; }, false);
    glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; }, false);
    glc.addEventListener('webglcontextrestored', () => { lost = false; }, false);
  } catch (e) {
    if (glc && glc.parentNode) glc.parentNode.removeChild(glc);
    return { ok: false, supported: false, error: String(e && e.message || e) };
  }
  function set(next) {
    state = Object.assign({}, state, next);
    state.smooth = FX_SMOOTH.includes(state.smooth) ? state.smooth : 'pixel';
    state.filter = FX_FILTERS.includes(state.filter) ? state.filter : 'none';
    // GBA COLOURS alone must not start the GL canvas (uploading the texture every frame stutters on weak GPUs): it is a CSS filter instead; with a filter/smooth on, the shader adds it for free.
    state.active = state.smooth !== 'pixel' || state.filter !== 'none';
    if (glc) glc.style.display = state.active ? 'block' : 'none';
    return state;
  }
  function syncRect() {
    const stage = canvas2d.parentNode;
    if (!stage || !glc) return null;
    // layout box (offset*), never the transformed bounding rect: EXPAND zoom scales both canvases together in CSS
    let left = canvas2d.offsetLeft, top = canvas2d.offsetTop, cssW = canvas2d.offsetWidth, cssH = canvas2d.offsetHeight;
    if (!cssW || !cssH) { const r = canvas2d.getBoundingClientRect(); if (!r.width || !r.height) return null; cssW = r.width; cssH = r.height; left = 0; top = 0; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    glc.style.left = left + 'px'; glc.style.top = top + 'px';
    glc.style.width = cssW + 'px'; glc.style.height = cssH + 'px';
    const w = Math.max(1, Math.round(cssW * dpr)), h = Math.max(1, Math.round(cssH * dpr));
    if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; }
    return { w, h, cssW, cssH };
  }
  function render() {
    if (!state.active || lost) return false;
    const dim = syncRect(); if (!dim) return false;
    try {
      gl.viewport(0, 0, dim.w, dim.h);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas2d);
      const smooth = state.smooth === 'pixel' ? 0 : 1;
      const filter = state.filter === 'scanlines' ? 1 : state.filter === 'lcd' ? 2 : state.filter === 'crt' ? 3 : 0;
      gl.uniform1i(loc.tex, 0); gl.uniform2f(loc.res, canvas2d.width || 240, canvas2d.height || 160); gl.uniform2f(loc.out, dim.w, dim.h);
      gl.uniform1f(loc.smooth, smooth); gl.uniform1f(loc.colors, state.colors === 'on' ? 1 : 0); gl.uniform1i(loc.filter, filter);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    } catch (e) { return false; }
  }
  return { ok: true, supported: true, canvas: glc, gl, set, render, syncRect, state: () => Object.assign({}, state) };
}
