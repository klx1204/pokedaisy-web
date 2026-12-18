// Step 7 (v37): pure helpers for the advanced screen / control features: gamepad mapping, smart fast-forward,
// EXPAND zoom camera maths, HUD part visibility and vibration gating. The DOM glue lives in player.html.
export const KEYBITS = { A: 1, B: 2, SELECT: 4, START: 8, RIGHT: 16, LEFT: 32, UP: 64, DOWN: 128, R: 256, L: 512 };

/** Standard-mapping controller -> GBA button bits. Sticks act as the D-pad past 0.45; triggers 6 / 7 as L / R. */
export function gamepadBits(pad, prevBits = 0) {
  if (!pad || !pad.connected && pad.connected !== undefined) return 0;
  let bits = 0;
  const b = (i) => !!(pad.buttons && pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5));
  if (b(0)) bits |= KEYBITS.A;
  if (b(1)) bits |= KEYBITS.B;
  if (b(2)) bits |= KEYBITS.A;
  if (b(3)) bits |= KEYBITS.B;
  if (b(8)) bits |= KEYBITS.SELECT;
  if (b(9)) bits |= KEYBITS.START;
  if (b(12)) bits |= KEYBITS.UP;
  if (b(13)) bits |= KEYBITS.DOWN;
  if (b(14)) bits |= KEYBITS.LEFT;
  if (b(15)) bits |= KEYBITS.RIGHT;
  if (b(4) || b(6)) bits |= KEYBITS.L;
  if (b(5) || b(7)) bits |= KEYBITS.R;
  const ax = (pad.axes && pad.axes[0]) || 0, ay = (pad.axes && pad.axes[1]) || 0;
  if (ax < -0.45) bits |= KEYBITS.LEFT; else if (ax > 0.45) bits |= KEYBITS.RIGHT;
  if (ay < -0.45) bits |= KEYBITS.UP; else if (ay > 0.45) bits |= KEYBITS.DOWN;
  return bits;
}

/** First connected pad from navigator.getGamepads(), or null. */
export function firstPad(nav) {
  try {
    const pads = nav && typeof nav.getGamepads === 'function' ? nav.getGamepads() : null;
    if (!pads) return null;
    for (let i = 0; i < pads.length; i++) if (pads[i] && (pads[i].connected !== false)) return pads[i];
  } catch (e) {}
  return null;
}

/**
 * Smart FF (the app's SmartFf.kt): a battle stays fast except where it waits for the player (the action / move /
 * party / bag menus slow to 1x); NORMAL is fast everywhere. Returns the effective multiplier-ready flag.
 */
export function ffEffective(fastForward, mode, inBattle, battleState) {
  if (!fastForward) return false;
  if (mode === 'smart' && inBattle && (battleState === 'action' || battleState === 'move' || battleState === 'party' || battleState === 'bag')) return false;
  return true;
}

export const ZOOM_LEVELS = [1, 1.25, 1.5, 2];
/** The EXPAND zoom the camera should sit at for a scene, from the ZOOM level and the AUTO ZOOM rows. */
export function zoomForScene(zoom, scene, auto) {
  const base = ZOOM_LEVELS.includes(Number(zoom)) ? Number(zoom) : 1;
  const a = auto || {};
  const pick = scene === 'text' ? a.text : scene === 'menu' ? a.menu : scene === 'battle' ? a.battle : scene === 'other' ? a.other : 'keep';
  if (pick === 'off') return 1;
  if (pick === 'keep') return base;
  const n = Number(String(pick).replace('x', ''));
  return ZOOM_LEVELS.includes(n) ? n : base;
}

/** Clamp a pan offset (CSS px) to what the zoomed view overflows on each side. */
export function clampPan(x, y, width, height, zoom) {
  const mx = Math.max(0, (width * zoom - width) / 2), my = Math.max(0, (height * zoom - height) / 2);
  return { x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)), maxX: mx, maxY: my };
}

/** A spring step towards (tx, ty): returns the new offset and velocity (a light under-damped ease for the camera). */
export function springStep(pos, vel, target, stiffness = 0.16, damping = 0.78) {
  const vx = (vel.x + (target.x - pos.x) * stiffness) * damping;
  const vy = (vel.y + (target.y - pos.y) * stiffness) * damping;
  return { pos: { x: pos.x + vx, y: pos.y + vy }, vel: { x: vx, y: vy } };
}

/** The FieldHud parts that are on (defaults: everything on). */
export function hudParts(get) {
  const on = (k, d = true) => { const v = get(k); return v == null ? d : v !== 'off'; };
  return { party: on('hudParty'), minimap: on('hudMinimap'), balls: on('hudBalls'), buttons: on('hudButtons'), repel: on('hudRepel'), clock: on('hudClock'), pc: on('hudPc') };
}

/** Vibration: only when VIBRATION is on and the device offers navigator.vibrate; returns true when asked. */
export function vibrateNow(nav, pattern, enabled = true) {
  if (!enabled) return false;
  try { if (nav && typeof nav.vibrate === 'function') { nav.vibrate(pattern); return true; } } catch (e) {}
  return false;
}
