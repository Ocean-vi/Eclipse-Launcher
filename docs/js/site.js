// The website's look: the launcher's own background and glass renderer (gfx.js) and themes
// (theme.js), both copied from the app by tools/site.js. "Try the look" changes the whole page.

import { Gfx } from './gfx.js';
import { BUILT_IN_THEMES, GLASS_PRESETS, BACKGROUND_STYLES, themeColors, isAnimatedTheme, onAccent, fillEnd, resolveTint } from './theme.js';

const KEY = 'eclipse-site-look';
const DEFAULT = { theme: 'eclipse', background: 'liquid', glass: 'liquid' };
const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let look = { ...DEFAULT };
try { look = { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* first visit */ }

let gfx = null;
try {
  gfx = new Gfx(document.getElementById('gfx'));
} catch {
  root.classList.add('no-gl');
}

const theme = () => BUILT_IN_THEMES.find((t) => t.id === look.theme) || BUILT_IN_THEMES[0];

function applyColors() {
  const [p, s] = themeColors(theme(), performance.now() / 1000);
  const fill = fillEnd(p, s);
  root.style.setProperty('--p', p);
  root.style.setProperty('--s', s);
  root.style.setProperty('--s-fill', fill);
  root.style.setProperty('--on-accent', onAccent(p, fill));
  root.style.setProperty('--on-p', onAccent(p, p));
  gfx?.setColors(p, s);
  return [p, s];
}

let ticker = 0;
function apply() {
  const [p, s] = applyColors();
  clearInterval(ticker);
  if (isAnimatedTheme(theme()) && !reduceMotion.matches) ticker = setInterval(() => { if (!document.hidden) applyColors(); }, 66);

  const g = (GLASS_PRESETS[look.glass] || GLASS_PRESETS.liquid).values;
  const glass = reduceMotion.matches ? { ...g, flowSpeed: 0 } : g;
  const tintHex = resolveTint(g.tint, p, s);
  gfx?.setGlass({ ...glass, tintHex });
  // The CSS glass (no WebGL, and the menus) follows the same values, as in the app.
  const n = parseInt(tintHex.slice(1), 16);
  root.style.setProperty('--g-tint', `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${(g.tintAmount / 100) * 0.6})`);
  root.style.setProperty('--g-blur', `${Math.max(10, g.softness * 3.2)}px`);
  root.style.setProperty('--g-fill', `rgba(11, 12, 17, ${Math.max(0.5, g.fillOpacity / 100)})`);
  root.style.setProperty('--g-border', `rgba(255, 255, 255, ${0.05 + (g.border / 100) * 0.2})`);
  root.style.setProperty('--round', String(g.roundness / 100));

  gfx?.setBackground({ style: look.background, animated: !reduceMotion.matches, stars: true, cursorLight: true, brightness: 100 });
  paintControls();
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(look)); } catch { /* kept for this visit */ }
}

// ---------- Try the look ----------

const el = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'style') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter((k) => k != null));
  return e;
};

const swatch = (t) => (t.rainbow
  ? 'linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff, #c77dff, #ff6b6b)'
  : `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})`);

function choice(group, value, label, extra) {
  return el('button', {
    type: 'button', class: 'choice', 'data-group': group, 'data-value': value, 'aria-pressed': 'false',
    onclick: () => { look[group] = value; save(); apply(); },
  }, extra, el('span', null, label));
}

function buildControls() {
  const host = document.getElementById('look-controls');
  if (!host) return;
  host.replaceChildren(
    el('div', { class: 'control' },
      el('h3', null, 'Theme'),
      el('div', { class: 'choices themes' }, BUILT_IN_THEMES.map((t) => choice('theme', t.id, t.name, el('i', { class: 'swatch', style: { background: swatch(t) } }))))),
    el('div', { class: 'control' },
      el('h3', null, 'Background'),
      el('div', { class: 'choices' }, BACKGROUND_STYLES.map(([id, name]) => choice('background', id, name)))),
    el('div', { class: 'control' },
      el('h3', null, 'Glass'),
      el('div', { class: 'choices' }, Object.entries(GLASS_PRESETS).map(([id, p]) => choice('glass', id, p.name)))),
    el('div', { class: 'control-foot' },
      el('p', { id: 'look-note' }),
      el('button', { type: 'button', class: 'reset', onclick: () => { look = { ...DEFAULT }; save(); apply(); } }, 'Back to the default')));
}

function paintControls() {
  document.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', String(look[b.dataset.group] === b.dataset.value)));
  const note = document.getElementById('look-note');
  if (note) {
    const bg = (BACKGROUND_STYLES.find(([id]) => id === look.background) || [])[1];
    const gl = GLASS_PRESETS[look.glass]?.name;
    note.textContent = gfx
      ? `${theme().name} theme, ${bg} background, ${gl} glass. Your pick stays when you come back.`
      : 'Your browser can’t draw the animated backgrounds (it has no WebGL2), so this shows the colours only.';
  }
  const reset = document.querySelector('.reset');
  if (reset) reset.disabled = look.theme === DEFAULT.theme && look.background === DEFAULT.background && look.glass === DEFAULT.glass;
}

reduceMotion.addEventListener?.('change', apply);
buildControls();
apply();

// ---------- the download button: the newest installer ----------

fetch('https://api.github.com/repos/Ocean-vi/Eclipse-Launcher/releases/latest')
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((rel) => {
    const exe = (rel.assets || []).find((a) => /setup\.exe$/i.test(a.name));
    if (!exe) return;
    const button = document.getElementById('download');
    const meta = document.getElementById('meta');
    if (!button || !meta) return;
    button.href = exe.browser_download_url;
    const version = String(rel.tag_name || '').replace(/^v/, '');
    meta.textContent = `Version ${version}, ${Math.round(exe.size / 1048576)} MB. Windows 10 and 11, 64-bit. Free.`;
  })
  .catch(() => { /* the button still opens the latest release page */ });

// ---------- motion on the home page ----------

// The launcher picture stands up from lying back as it scrolls into view.
const heroShot = document.querySelector('.hero-shot img');
if (heroShot && !reduceMotion.matches) {
  let queued = false;
  const tilt = () => {
    queued = false;
    const r = heroShot.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9)));
    heroShot.style.setProperty('--tilt', `${(14 * (1 - t)).toFixed(2)}deg`);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(tilt); } }, { passive: true });
  tilt();
}

// The client teaser runs through a few skies while it's on screen.
const teaser = document.getElementById('teaser-view');
if (teaser && !reduceMotion.matches) {
  const skies = ['synthwave', 'aurora', 'eclipse', 'sunset', 'crystal', 'nebula'];
  let i = 0;
  let timer = 0;
  const step = () => {
    i = (i + 1) % skies.length;
    const img = new Image();
    img.src = `img/client/sky-${skies[i]}.jpg`;
    img.alt = 'Minecraft under one of Eclipse’s animated skies';
    img.decode().catch(() => {}).then(() => {
      teaser.append(img);
      requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add('on')));
      const old = [...teaser.querySelectorAll('img')].filter((n) => n !== img);
      setTimeout(() => old.forEach((n) => n.remove()), 1200);
    });
  };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(() => { if (!document.hidden) step(); }, 3200);
  }, { threshold: 0.4 }).observe(teaser);
}
