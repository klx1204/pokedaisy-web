// PokeDaisy app-style UI runtime (v1.7.2-beta.3 look): option picker overlay, confirm sheet and toast.
// Markup and CSS live in app-ui.css; icons come from app-icons.js (TabIcons / PixelIcons exports).
import { appIcon } from './app-icons.js?v=45';
import { t } from './i18n.js?v=45';

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function layer() {
  let el = document.getElementById('ui-layer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ui-layer';
    document.body.appendChild(el);
  }
  return el;
}

let toastTimer = 0;
/** A short notice at the bottom of the screen (app's notice popup look). */
export function toast(text, ms = 2200) {
  let el = document.getElementById('ui-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ui-toast';
    el.className = 'ui-toast';
    el.setAttribute('role', 'status');
    layer().appendChild(el);
  }
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

let activePicker = null;

function closePicker() {
  if (!activePicker) return;
  const { el, onKey, onClose } = activePicker;
  activePicker = null;
  document.removeEventListener('keydown', onKey, true);
  el.remove();
  if (onClose) onClose();
}

/** Option picker sheet (app's OptionOverlay): title band, current value marked with a pixel cursor. */
export function openPicker({ title = '', options = [], value = null, onPick = null, onClose = null } = {}) {
  closePicker();
  const el = document.createElement('div');
  el.className = 'ui-overlay ui-picker-overlay';
  el.dataset.ui = 'picker';
  let current = options.findIndex(o => String(o.value) === String(value));
  if (current < 0) current = 0;
  let active = current;

  const render = () => {
    el.innerHTML = '<div class="ui-sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">'
      + '<div class="ui-sheet-head"><span class="ui-sheet-title">' + esc(title) + '</span>'
      + '<button type="button" class="ui-btn icon small ghost" data-act="close" aria-label="' + esc(t('关闭')) + '">' + appIcon('px-close') + '</button></div>'
      + '<div class="ui-options" role="listbox" aria-label="' + esc(title) + '">'
      + options.map((o, i) => {
        const on = i === current;
        const act = i === active;
        return '<div class="ui-option' + (on ? ' on' : '') + (act ? ' active' : '') + '" role="option" aria-selected="' + on + '" data-i="' + i + '">'
          + '<span class="ui-marker">' + (on ? appIcon('px-cursorLeft') : '') + '</span>'
          + (o.icon ? '<span class="ui-opt-ico">' + appIcon(o.icon) + '</span>' : '')
          + '<span class="ui-opt-label">' + esc(o.label) + (o.sub ? '<span class="ui-opt-sub">' + esc(o.sub) + '</span>' : '') + '</span>'
          + '</div>';
      }).join('')
      + '</div></div>';
  };

  const pick = (i) => {
    const o = options[i];
    if (!o) return;
    closePicker();
    if (onPick) onPick(o.value, o);
  };

  const onKey = (e) => {
    if (!activePicker || activePicker.el !== el) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePicker(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); e.stopPropagation();
      const n = options.length; if (!n) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      render();
      const node = el.querySelector('[data-i="' + active + '"]');
      if (node && node.scrollIntoView) node.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); e.stopPropagation();
      if (el === document.activeElement || el.contains(document.activeElement) || activePicker && activePicker.focused) pick(active);
    }
  };
  const onPickClick = (e) => {
    const opt = e.target.closest && e.target.closest('.ui-option');
    if (opt) { pick(Number(opt.dataset.i)); return; }
    if (e.target.closest && e.target.closest('[data-act="close"]')) { closePicker(); return; }
    if (e.target === el) closePicker();
  };

  render();
  el.addEventListener('click', onPickClick);
  el.addEventListener('keydown', onKey);
  layer().appendChild(el);
  document.addEventListener('keydown', onKey, true);
  activePicker = { el, onKey, onClose };
  // Focus the sheet so keys work without stealing focus visually.
  const sheet = el.querySelector('.ui-sheet');
  if (sheet) {
    sheet.tabIndex = -1;
    try { sheet.focus({ preventScroll: true }); } catch (e) {}
  }
  return { close: closePicker };
}

/** Confirm sheet (app's OptionConfirm). Resolves true on OK, false on cancel / backdrop / Esc. */
export function confirmSheet({ title = '', message = '', okLabel = '', cancelLabel = '', danger = false } = {}) {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'ui-overlay ui-confirm-overlay';
    el.dataset.ui = 'confirm';
    let done = false;
    const finish = (v) => {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', onKey, true);
      el.remove();
      resolve(v);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
      else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); finish(true); }
    };
    el.innerHTML = '<div class="ui-sheet ui-confirm" role="alertdialog" aria-modal="true" aria-label="' + esc(title) + '">'
      + '<div class="ui-sheet-head"><span class="ui-sheet-title">' + esc(title) + '</span></div>'
      + '<div class="ui-confirm-body"><div class="ui-confirm-msg">' + esc(message) + '</div>'
      + '<div class="ui-btn-row ui-confirm-actions">'
      + '<button type="button" class="ui-btn" data-act="cancel">' + esc(cancelLabel || t('取消')) + '</button>'
      + '<button type="button" class="ui-btn ' + (danger ? 'danger' : 'primary') + '" data-act="ok">' + esc(okLabel || t('确定')) + '</button>'
      + '</div></div></div>';
    el.addEventListener('click', (e) => {
      if (e.target === el) { finish(false); return; }
      const b = e.target.closest && e.target.closest('[data-act]');
      if (!b) return;
      finish(b.dataset.act === 'ok');
    });
    document.addEventListener('keydown', onKey, true);
    layer().appendChild(el);
    const ok = el.querySelector('[data-act="ok"]');
    if (ok) { try { ok.focus({ preventScroll: true }); } catch (e) {} }
  });
}

/** Keeps a slider's filled part in step with its value (`style="--pct"`). */
export function syncSlider(input) {
  if (!input) return;
  const min = Number(input.min || 0), max = Number(input.max || 100);
  const pct = max > min ? Math.round(((Number(input.value) - min) / (max - min)) * 100) : 0;
  input.style.setProperty('--pct', pct + '%');
}

window.appUI = { openPicker, confirmSheet, toast, esc, syncSlider };
