// Themes, glass presets and the background: the same built-ins and values as the Eclipse client
// (core/theme/BuiltInThemes.java and core/glass/GlassPreset.java), so both look alike. The default,
// Eclipse (white to black), is the launcher's own.

export const BUILT_IN_THEMES = [
  { id: 'eclipse', name: 'Eclipse', colors: ['#FFFFFF', '#000000'] },
  { id: 'glacier', name: 'Glacier', colors: ['#5AC8FA', '#0A84FF'] },
  { id: 'venom', name: 'Venom', colors: ['#B4FF39', '#00E58F'] },
  { id: 'crimson', name: 'Crimson', colors: ['#FF4D6D', '#C9184A'] },
  { id: 'nebula', name: 'Nebula', colors: ['#B388FF', '#6C3BFF'] },
  { id: 'rainbow', name: 'Rainbow', colors: [], rainbow: true },
];

// The default theme's colours (Eclipse: white to black), also used when a theme has none.
const DEFAULT_COLORS = ['#FFFFFF', '#000000'];

// bend, bendSize, flowSpeed, softness, stretch, edgeWidth, colorSplit, dim, roundness, shine,
// cursorLight, saturation, brightness, tintAmount, fillOpacity, grain, border, tint
const PRESET_ROWS = {
  liquid: ['Liquid', 100, 20, 100, 8, 50, 44, 30, 0, 200, 100, 100, 110, -50, 0, 0, 0, 20, '#5AC8FA'],
  frosted: ['Frosted', 10, 12, 0, 8, 0, 20, 0, 0, 100, 40, 20, 90, 15, 18, 10, 35, 30, '#FFFFFF'],
  smoked: ['Smoked', 25, 16, 8, 6, 10, 30, 4, 45, 100, 60, 30, 70, -30, 35, 25, 10, 15, '#101014'],
  clear: ['Clear', 35, 14, 0, 2, 10, 35, 6, 0, 100, 80, 50, 100, 0, 5, 0, 0, 35, 'primary'],
  prism: ['Prism', 70, 40, 35, 5, 25, 60, 24, 10, 120, 160, 80, 140, -10, 12, 5, 0, 40, 'secondary'],
  solid: ['Solid', 0, 0, 0, 0, 0, 30, 0, 0, 100, 50, 0, 100, 0, 10, 72, 0, 20, 'primary'],
};
const PRESET_KEYS = ['bend', 'bendSize', 'flowSpeed', 'softness', 'stretch', 'edgeWidth', 'colorSplit', 'dim', 'roundness', 'shine',
  'cursorLight', 'saturation', 'brightness', 'tintAmount', 'fillOpacity', 'grain', 'border', 'tint'];

export const GLASS_PRESETS = Object.fromEntries(Object.entries(PRESET_ROWS).map(([id, row]) => {
  const values = {};
  PRESET_KEYS.forEach((k, i) => { values[k] = row[i + 1]; });
  return [id, { name: row[0], values }];
}));

/** The glass settings page, in the client's sections and order. */
export const GLASS_FIELDS = [
  { section: 'Surface' },
  { key: 'softness', label: 'Softness', hint: 'Backdrop blur amount.', min: 0, max: 8, step: 0.5 },
  { key: 'tintAmount', label: 'Tint amount', hint: 'How strongly the tint colours the glass.', min: 0, max: 100, unit: '%' },
  { key: 'tint', label: 'Tint', hint: 'Tint colour.', color: true },
  { key: 'fillOpacity', label: 'Fill opacity', hint: 'Solid base fill over the glass.', min: 0, max: 100, unit: '%' },
  { key: 'roundness', label: 'Roundness', hint: 'Corner radius multiplier.', min: 0, max: 200, step: 5, unit: '%' },
  { section: 'Refraction' },
  { key: 'bend', label: 'Bend', hint: 'Refraction strength at the edges.', min: 0, max: 100 },
  { key: 'bendSize', label: 'Bend size', hint: 'How far in from the edge refraction reaches.', min: 0, max: 200, unit: ' px' },
  { key: 'stretch', label: 'Stretch', hint: 'Lens-like magnification near edges.', min: 0, max: 50 },
  { key: 'flowSpeed', label: 'Flow speed', hint: 'Animated liquid wobble.', min: 0, max: 100 },
  { key: 'colorSplit', label: 'Color split', hint: 'Rainbow fringe in refracted areas.', min: 0, max: 30 },
  { section: 'Light' },
  { key: 'edgeWidth', label: 'Edge width', hint: 'Width of the bright rim.', min: 0, max: 100 },
  { key: 'shine', label: 'Shine', hint: 'Rim highlight intensity.', min: 0, max: 250, step: 5, unit: '%' },
  { key: 'border', label: 'Border', hint: '1 px outline brightness.', min: 0, max: 100 },
  { key: 'cursorLight', label: 'Cursor light', hint: 'Highlight that follows the mouse.', min: 0, max: 100, unit: '%' },
  { section: 'Colour' },
  { key: 'saturation', label: 'Saturation', hint: 'Backdrop saturation.', min: 0, max: 200, step: 5, unit: '%' },
  { key: 'brightness', label: 'Brightness', hint: 'Backdrop brightness.', min: -50, max: 50 },
  { key: 'dim', label: 'Dim', hint: 'Darkens the backdrop.', min: 0, max: 100 },
  { key: 'grain', label: 'Grain', hint: 'Frosted noise.', min: 0, max: 100 },
];

export const BACKGROUND_STYLES = [
  ['liquid', 'Liquid'], ['nebula', 'Nebula'], ['aurora', 'Aurora'], ['waves', 'Waves'],
  ['synthwave', 'Synthwave'], ['bokeh', 'Bokeh'], ['gradient', 'Gradient'], ['warp', 'Warp'],
];

export function defaultAppearance() {
  return {
    theme: 'eclipse',
    customThemes: [],
    glass: { preset: 'liquid', ...GLASS_PRESETS.liquid.values },
    background: { style: 'liquid', animated: true, stars: true, cursorLight: true, parallax: true, brightness: 100 },
    uiScale: 100,
    reduceMotion: false,
  };
}

/** Fills in anything missing from saved appearance (older saves, new fields). */
export function normaliseAppearance(saved) {
  const base = defaultAppearance();
  const a = { ...base, ...(saved || {}) };
  a.glass = { ...base.glass, ...(saved?.glass || {}) };
  a.background = { ...base.background, ...(saved?.background || {}) };
  a.customThemes = Array.isArray(a.customThemes) ? a.customThemes : [];
  return a;
}

export function glassEdited(glass) {
  const preset = GLASS_PRESETS[glass.preset];
  if (!preset) return true;
  return PRESET_KEYS.some((k) => String(preset.values[k]).toLowerCase() !== String(glass[k]).toLowerCase());
}

export function allThemes(appearance) {
  return [...BUILT_IN_THEMES, ...appearance.customThemes];
}

function hsv(h, s, v) {
  const f = (n) => {
    const k = (n + h * 6) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return rgbHex([f(5), f(3), f(1)]);
}

export function hexRgb(hex) {
  const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbHex(rgb) {
  return '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function mixHex(a, b, t) {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return rgbHex(x.map((c, i) => c + (y[i] - c) * t));
}

/**
 * The theme's two colours right now. Rainbow cycles the hue like the client's; a custom theme with
 * "Animate" on glides through all its colours, the secondary half a step behind.
 */
export function themeColors(theme, seconds) {
  if (!theme) return DEFAULT_COLORS;
  if (theme.rainbow) {
    const h = (seconds * 0.1) % 1;
    return [hsv(h, 0.65, 1), hsv((h + 0.12) % 1, 0.65, 1)];
  }
  const colors = theme.colors && theme.colors.length ? theme.colors : DEFAULT_COLORS;
  if (!theme.animated || colors.length < 2) return [colors[0], colors[1] || colors[0]];
  const speed = (theme.speed ?? 30) / 100;
  const at = (phase) => {
    const n = colors.length;
    const p = ((phase % n) + n) % n;
    const i = Math.floor(p);
    const t = p - i;
    const smooth = t * t * (3 - 2 * t);
    return mixHex(colors[i], colors[(i + 1) % n], smooth);
  };
  const phase = seconds * speed;
  return [at(phase), at(phase + 0.5)];
}

export function isAnimatedTheme(theme) {
  return !!theme && (theme.rainbow || (theme.animated && (theme.colors?.length ?? 0) > 1));
}

/** Readable text colour on top of the accent gradient. */
export function onAccent(primary, secondary) {
  const lum = (hex) => {
    const [r, g, b] = hexRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  return (lum(primary) + lum(secondary)) / 2 > 0.42 ? '#0A0C10' : '#FFFFFF';
}

export function resolveTint(tint, primary, secondary) {
  if (tint === 'primary') return primary;
  if (tint === 'secondary') return secondary;
  return tint || '#FFFFFF';
}

function luminance(hex) {
  const [r, g, b] = hexRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Where the gradient behind text and icons (buttons, switches) ends. A theme whose two colours are
 * far apart in lightness (white to black) would leave no text colour readable across the whole
 * button, so those end partway, at a grey that keeps the label readable.
 */
export function fillEnd(primary, secondary) {
  return Math.abs(luminance(primary) - luminance(secondary)) > 0.6 ? mixHex(primary, secondary, 0.45) : secondary;
}
