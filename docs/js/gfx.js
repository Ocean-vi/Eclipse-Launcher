// The window's background and glass, drawn with WebGL2 using ports of Eclipse's own shaders:
// menu_background.fsh (the animated background), kawase_down/up.fsh (the blur) and glass.fsh
// (refraction, tint, rim light, cursor light, grain). Elements marked data-glass get a glass panel
// drawn underneath them; the DOM on top stays transparent.
//
// It only draws when something changed: an animated background ticks at 30 fps while the window
// has focus and stops when it doesn't, and a still background draws once.

const FULLSCREEN_VS = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const BACKGROUND_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec3 uA;
uniform vec3 uB;
uniform float uTime;
uniform int uStyle;
uniform float uAspect;
uniform vec2 uMouse;
uniform float uBrightness;
uniform float uStars;
uniform float uCursorLight;
// 1 lets the background lean toward the mouse; 0 keeps it still (the cursor light still follows).
uniform float uParallax;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0; float amp = 0.5;
  for (int i = 0; i < 5; i++) { sum += noise(p) * amp; p = p * 2.02 + vec2(3.1, 1.7); amp *= 0.5; }
  return sum;
}
vec3 stars(vec2 p, float t) {
  vec2 cell = floor(p * 90.0);
  float h = hash12(cell);
  if (h < 0.985) return vec3(0.0);
  vec2 center = cell + 0.5 + (vec2(hash12(cell + 1.3), hash12(cell + 7.1)) - 0.5) * 0.6;
  float d = length(p * 90.0 - center);
  float twinkle = 0.55 + 0.45 * sin(t * (1.0 + h * 3.0) + h * 50.0);
  return vec3(1.0) * smoothstep(0.35, 0.0, d) * twinkle;
}
void main() {
  vec3 A = uA; vec3 B = uB; float t = uTime;
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 p = vec2(uv.x * uAspect, uv.y);
  vec2 drift = (uMouse - 0.5) * 0.04 * uParallax;
  vec3 base = mix(vec3(0.020, 0.022, 0.035), vec3(0.035, 0.030, 0.055), uv.y);
  vec3 col = base;
  if (uStyle == 0) {
    vec2 q = p * 1.6 + drift;
    vec2 w1 = vec2(fbm(q + t * 0.035), fbm(q + vec2(5.2, 1.3) - t * 0.03));
    vec2 w2 = vec2(fbm(q + 2.4 * w1 + vec2(1.7, 9.2) + t * 0.02), fbm(q + 2.4 * w1 + vec2(8.3, 2.8)));
    float n = fbm(q + 2.6 * w2);
    vec3 tint = mix(A, B, smoothstep(0.25, 0.8, w2.x));
    col += tint * pow(smoothstep(0.35, 0.95, n), 1.7) * 0.95;
    col += vec3(1.0) * pow(smoothstep(0.72, 0.98, n), 5.0) * 0.18;
  } else if (uStyle == 1) {
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float x = p.x * (1.4 + fk * 0.35) + drift.x * 4.0;
      float h = 0.32 + 0.10 * sin(x * 2.1 + t * (0.18 + fk * 0.05) + fk * 2.3) + (fbm(vec2(x * 1.3, t * 0.06 + fk)) - 0.5) * 0.22;
      float d = uv.y - h;
      float curtain = exp(-d * d * 55.0) + 0.5 * exp(-max(d, 0.0) * 6.0) * smoothstep(-0.02, 0.06, d) * 0.4;
      float rays = 0.55 + 0.45 * fbm(vec2(x * 9.0, uv.y * 2.0 - t * 0.25 + fk * 3.0));
      col += mix(A, B, fk / 2.0) * curtain * rays * 0.75;
    }
  } else if (uStyle == 4) {
    vec2 q = p * 1.3 + drift * 2.0 + vec2(t * 0.012, -t * 0.008);
    float n1 = fbm(q * 1.4);
    float n2 = fbm(q * 2.3 + vec2(4.1, 7.7) + n1 * 1.5);
    vec3 tint = mix(A, B, smoothstep(0.3, 0.75, n2));
    col += tint * pow(smoothstep(0.38, 0.9, n1 * 0.6 + n2 * 0.6), 2.2) * 1.1;
    col += mix(B, vec3(1.0), 0.4) * pow(smoothstep(0.7, 0.95, n2), 6.0) * 0.35;
  } else if (uStyle == 5) {
    float horizon = 0.62;
    vec2 sunPos = vec2(uAspect * 0.5, 0.4) + drift;
    float sd = length(p - sunPos);
    float bands = step(0.0, sin((uv.y - 0.25) * 120.0 - t * 2.0)) + step(uv.y, sunPos.y + 0.02);
    float sun = smoothstep(0.205, 0.2, sd) * clamp(bands, 0.0, 1.0);
    col += mix(B, A, smoothstep(0.2, 0.6, uv.y)) * sun * 1.1;
    col += A * exp(-sd * 4.0) * 0.35;
    if (uv.y > horizon) {
      float depth = (uv.y - horizon) / (1.0 - horizon);
      float z = 1.0 / max(depth, 0.02);
      float gx = abs(fract((p.x - uAspect * 0.5) * z * 0.6) - 0.5);
      float gz = abs(fract(z * 0.5 + t * 0.6) - 0.5);
      float line = smoothstep(0.06 * depth + 0.01, 0.0, min(gx, gz) / z * 3.0);
      col = mix(col, base, 0.6) + A * line * depth * 1.4;
    }
    col += B * exp(-abs(uv.y - horizon) * 60.0) * 0.6;
  } else if (uStyle == 6) {
    for (int k = 0; k < 24; k++) {
      float fk = float(k);
      float h = hash12(vec2(fk, 3.7));
      float size = 0.04 + 0.1 * hash12(vec2(fk, 9.1));
      vec2 c = vec2(hash12(vec2(fk, 1.3)) * uAspect, fract(hash12(vec2(fk, 5.5)) - t * (0.01 + 0.02 * h)));
      c += drift * (1.0 + h * 2.0);
      float d = length(p - c);
      float disc = smoothstep(size, size * 0.8, d) * (0.6 + 0.4 * smoothstep(size * 0.6, size, d));
      col += mix(A, B, h) * disc * (0.18 + 0.12 * sin(t * 0.7 + fk));
    }
  } else if (uStyle == 7) {
    vec2 c1 = vec2(uAspect * (0.3 + 0.2 * sin(t * 0.11)), 0.3 + 0.2 * cos(t * 0.13));
    vec2 c2 = vec2(uAspect * (0.7 + 0.2 * cos(t * 0.09)), 0.7 + 0.2 * sin(t * 0.12));
    float w1 = exp(-dot(p - c1, p - c1) * 2.5);
    float w2 = exp(-dot(p - c2, p - c2) * 2.5);
    col += A * w1 * 0.85 + B * w2 * 0.85;
    col += mix(A, B, 0.5) * 0.12 * fbm(p * 2.0 + t * 0.05);
  } else if (uStyle == 8) {
    vec2 c = p - vec2(uAspect * 0.5, 0.5) - drift * 2.0;
    float ang = atan(c.y, c.x);
    float rad = length(c);
    float lanes = 90.0;
    float lane = floor((ang + 3.14159) / 6.28318 * lanes);
    float h = hash12(vec2(lane, 2.0));
    float z = fract(h * 7.0 + t * (0.15 + h * 0.25));
    float head = z * 1.2;
    float streak = smoothstep(0.08 * z, 0.0, abs(rad - head) - 0.04 * z) * smoothstep(0.0, 0.2, rad);
    float laneCentre = abs(fract((ang + 3.14159) / 6.28318 * lanes) - 0.5);
    streak *= smoothstep(0.5, 0.1, laneCentre) * step(0.55, h);
    col += mix(A, B, h) * streak * 1.6 + vec3(1.0) * streak * 0.3;
    col += mix(A, B, 0.5) * exp(-rad * 5.0) * 0.25;
  } else {
    for (int k = 0; k < 5; k++) {
      float fk = float(k);
      float y = 0.55 + 0.06 * fk + 0.08 * sin(p.x * (1.6 + fk * 0.25) + t * (0.35 + fk * 0.07) + fk * 1.9)
        + 0.03 * sin(p.x * 4.3 - t * 0.6 + fk) + drift.y;
      float d = abs(uv.y - y);
      float glow = 0.0035 / (d + 0.004) + exp(-d * 30.0) * 0.25;
      col += mix(A, B, fk / 4.0) * glow * (0.55 - fk * 0.07);
    }
    col += mix(A, B, uv.x) * 0.12 * smoothstep(0.4, 1.0, uv.y);
  }
  if (uStars > 0.5) col += stars(p + drift * 0.5, t) * (1.0 - smoothstep(0.2, 0.9, length(col)));
  vec2 m = vec2(uMouse.x * uAspect, uMouse.y);
  if (uCursorLight > 0.5) col += mix(A, B, 0.5) * 0.10 * exp(-dot(p - m, p - m) * 6.0);
  vec2 c = uv - 0.5;
  col *= 1.0 - dot(c, c) * 0.9;
  col *= uBrightness;
  col += (hash12(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.018;
  fragColor = vec4(max(col, 0.0), 1.0);
}`;

const DOWN_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTex;
uniform float uOffset;
void main() {
  vec2 o = uOffset / vec2(textureSize(uTex, 0));
  vec3 sum = texture(uTex, vUv).rgb * 4.0;
  sum += texture(uTex, vUv + vec2(-o.x, -o.y)).rgb;
  sum += texture(uTex, vUv + vec2( o.x, -o.y)).rgb;
  sum += texture(uTex, vUv + vec2(-o.x,  o.y)).rgb;
  sum += texture(uTex, vUv + vec2( o.x,  o.y)).rgb;
  fragColor = vec4(sum / 8.0, 1.0);
}`;

const UP_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTex;
uniform float uOffset;
void main() {
  vec2 o = uOffset / vec2(textureSize(uTex, 0));
  vec3 sum = texture(uTex, vUv + vec2(-2.0 * o.x, 0.0)).rgb;
  sum += texture(uTex, vUv + vec2( 2.0 * o.x, 0.0)).rgb;
  sum += texture(uTex, vUv + vec2(0.0, -2.0 * o.y)).rgb;
  sum += texture(uTex, vUv + vec2(0.0,  2.0 * o.y)).rgb;
  sum += texture(uTex, vUv + vec2(-o.x,  o.y)).rgb * 2.0;
  sum += texture(uTex, vUv + vec2( o.x,  o.y)).rgb * 2.0;
  sum += texture(uTex, vUv + vec2( o.x, -o.y)).rgb * 2.0;
  sum += texture(uTex, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
  fragColor = vec4(sum / 12.0, 1.0);
}`;

const COPY_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTex;
void main() { fragColor = vec4(texture(uTex, vUv).rgb, 1.0); }`;

// One glass panel: a quad over the element's rectangle (CSS px, top-left origin).
const GLASS_VS = `#version 300 es
uniform vec4 uRect;
uniform vec2 uScreen;
uniform float uDpr;
out vec2 localPos;
void main() {
  vec2 corners[6] = vec2[6](vec2(0,0), vec2(1,0), vec2(0,1), vec2(0,1), vec2(1,0), vec2(1,1));
  vec2 c = corners[gl_VertexID];
  vec2 css = uRect.xy - 1.0 + c * (uRect.zw + 2.0);
  localPos = css - uRect.xy;
  vec2 px = css * uDpr;
  gl_Position = vec4(px.x / uScreen.x * 2.0 - 1.0, 1.0 - px.y / uScreen.y * 2.0, 0.0, 1.0);
}`;

// glass.fsh with the same maths; "GUI px" are CSS px here and the GUI scale is devicePixelRatio.
const GLASS_FS = `#version 300 es
precision highp float;
in vec2 localPos;
out vec4 fragColor;
uniform sampler2D uBackdrop;
uniform vec4 uRect;
uniform vec2 uScreen;
uniform float uDpr;
uniform float uRadius;
uniform float uOpacity;
uniform vec4 uTint;
uniform vec4 uP0;
uniform vec4 uP1;
uniform vec4 uP2;
uniform vec4 uP3;
uniform vec4 uP4;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 backdrop(vec2 windowPx) {
  return textureLod(uBackdrop, clamp(windowPx / uScreen, vec2(0.001), vec2(0.999)), 0.0).rgb;
}
void main() {
  float bend = uP0.x; float bendSize = max(uP0.y, 0.001); float flow = uP0.z; float stretch = uP0.w;
  float edgeWidth = uP1.x; float split = uP1.y; float dim = uP1.z; float shine = uP1.w;
  float cursorLight = uP2.x; float saturation = uP2.y; float brightness = uP2.z; float grain = uP2.w;
  float fillOpacity = uP3.x; float border = uP3.y; vec2 cursor = uP3.zw;
  float guiScale = max(uDpr, 1.0); float time = uP4.y; bool useBackdrop = uP4.z > 0.5;

  vec2 panelSize = uRect.zw;
  vec2 halfSize = panelSize * 0.5;
  vec2 p = localPos - halfSize;
  float radius = min(uRadius, min(halfSize.x, halfSize.y));
  float d = sdRoundBox(p, halfSize, radius);
  float aa = max(fwidth(d), 1e-4);
  float coverage = clamp(0.5 - d / aa, 0.0, 1.0);
  if (coverage <= 0.0) discard;

  vec2 e = vec2(0.5, 0.0);
  vec2 n = vec2(sdRoundBox(p + e.xy, halfSize, radius) - sdRoundBox(p - e.xy, halfSize, radius),
                sdRoundBox(p + e.yx, halfSize, radius) - sdRoundBox(p - e.yx, halfSize, radius));
  n = length(n) > 1e-5 ? normalize(n) : vec2(0.0);
  float inside = max(-d, 0.0);
  float f = 1.0 - smoothstep(0.0, bendSize, inside);
  f *= f;

  vec2 offset = n * bend * f * bendSize * 0.6;
  offset -= p * stretch * f * 0.12;
  if (flow > 0.0) offset += flow * f * 2.0 * vec2(sin(p.y * 0.09 + time * 2.1), cos(p.x * 0.08 + time * 1.7));

  vec3 fill = mix(vec3(0.045, 0.05, 0.065), uTint.rgb, 0.25);
  vec3 color;
  float alpha;
  if (useBackdrop) {
    vec2 toWindow = vec2(guiScale, -guiScale);
    vec2 s = n * split * 3.0 * f;
    color.r = backdrop(gl_FragCoord.xy + (offset + s) * toWindow).r;
    color.g = backdrop(gl_FragCoord.xy + offset * toWindow).g;
    color.b = backdrop(gl_FragCoord.xy + (offset - s) * toWindow).b;
    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = mix(vec3(luma), color, saturation);
    color *= (1.0 + brightness) * (1.0 - dim * 0.8);
    color = mix(color, uTint.rgb, uTint.a);
    color = mix(color, fill, fillOpacity);
    alpha = 1.0;
  } else {
    color = mix(fill, uTint.rgb, uTint.a * 0.5);
    alpha = fillOpacity;
  }
  float bright = smoothstep(0.5, 1.0, dot(color, vec3(0.2126, 0.7152, 0.0722)));
  color *= 1.0 - bright * 0.38;

  float rim = 1.0 - smoothstep(0.0, max(edgeWidth * 6.0, 0.001), inside);
  float lit = max(dot(n, normalize(vec2(-0.6, -0.8))), 0.0) * 0.85 + 0.15;
  vec2 cursorLocal = (gl_FragCoord.xy - cursor) / guiScale;
  float glow = exp(-dot(cursorLocal, cursorLocal) / (2.0 * 70.0 * 70.0));
  color += rim * rim * lit * shine * 0.35 * (1.0 + glow * cursorLight * 1.5);
  float borderLine = 1.0 - smoothstep(0.0, 1.0, inside);
  color = mix(color, vec3(1.0), border * 0.45 * borderLine);
  color += glow * cursorLight * 0.07;
  if (!useBackdrop) alpha = max(alpha, rim * rim * 0.6 * min(shine, 1.0));

  float noise = hash(gl_FragCoord.xy + fract(time) * 61.0) - 0.5;
  color += noise * (grain * 0.10 + 1.0 / 255.0);
  fragColor = vec4(clamp(color, 0.0, 1.0), alpha * coverage * uOpacity);
}`;

const STYLES = { liquid: 0, aurora: 1, waves: 2, nebula: 4, synthwave: 5, bokeh: 6, gradient: 7, warp: 8 };
const MAX_LEVELS = 5;

function compile(gl, vs, fs) {
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, u: uniforms };
}

function target(gl, w, h) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fbo, w, h };
}

function hexToRgb(hex) {
  const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class Gfx {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    this.bg = compile(gl, FULLSCREEN_VS, BACKGROUND_FS);
    this.down = compile(gl, FULLSCREEN_VS, DOWN_FS);
    this.up = compile(gl, FULLSCREEN_VS, UP_FS);
    this.copy = compile(gl, FULLSCREEN_VS, COPY_FS);
    this.glass = compile(gl, GLASS_VS, GLASS_FS);
    this.vao = gl.createVertexArray();
    this.colors = [hexToRgb('#FFFFFF'), hexToRgb('#000000')];
    this.background = { style: 'liquid', animated: true, stars: true, cursorLight: true, parallax: true, brightness: 100 };
    this.glassStyle = null;
    this.mouse = [-10000, -10000];
    this.focused = document.hasFocus();
    this.start = performance.now();
    this.time = 0;
    this.lastBg = -1e9;
    this.bgDirty = true;
    this.frame = 0;
    this.panels = [];
    this.raf = 0;
    this.targets = null;
    this.scan();

    new MutationObserver(() => { this.scan(); this.invalidate(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-glass', 'style', 'class', 'hidden'] });
    window.addEventListener('resize', () => { this.bgDirty = true; this.invalidate(); });
    window.addEventListener('pointermove', (ev) => { this.mouse = [ev.clientX, ev.clientY]; this.invalidate(); }, { passive: true });
    document.addEventListener('pointerleave', () => { this.mouse = [-10000, -10000]; this.invalidate(); });
    window.addEventListener('focus', () => { this.focused = true; this.invalidate(); });
    window.addEventListener('blur', () => { this.focused = false; this.invalidate(); });
    document.addEventListener('visibilitychange', () => this.invalidate());
    document.addEventListener('scroll', () => this.invalidate(), { capture: true, passive: true });
    canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); cancelAnimationFrame(this.raf); this.raf = 0; });
    canvas.addEventListener('webglcontextrestored', () => location.reload());
    this.invalidate();
  }

  scan() {
    this.panels = Array.from(document.querySelectorAll('[data-glass]'));
  }

  setColors(primary, secondary) {
    this.colors = [hexToRgb(primary), hexToRgb(secondary)];
    this.bgDirty = true;
    this.invalidate();
  }

  setBackground(background) {
    this.background = { ...this.background, ...background };
    this.bgDirty = true;
    this.invalidate();
  }

  /** Glass values as stored in settings (Eclipse's units), with the tint already resolved to hex. */
  setGlass(style) {
    this.glassStyle = style;
    this.bgDirty = true;
    this.invalidate();
  }

  animating() {
    if (document.hidden || !this.focused) return false;
    return this.background.animated || (this.glassStyle && this.glassStyle.flowSpeed > 0);
  }

  invalidate() {
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.draw(t));
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(window.innerWidth * dpr));
    const h = Math.max(1, Math.round(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    const bw = Math.max(1, w >> 1);
    const bh = Math.max(1, h >> 1);
    if (!this.targets || this.targets.bg.w !== bw || this.targets.bg.h !== bh) {
      const gl = this.gl;
      if (this.targets) {
        for (const t of [this.targets.bg, ...this.targets.down, ...this.targets.up]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
      }
      const down = [];
      const up = [];
      for (let i = 1; i < MAX_LEVELS; i++) down[i] = target(gl, Math.max(1, bw >> i), Math.max(1, bh >> i));
      for (let i = 0; i < MAX_LEVELS - 1; i++) up[i] = target(gl, Math.max(1, bw >> i), Math.max(1, bh >> i));
      this.targets = { bg: target(gl, bw, bh), down, up };
      this.bgDirty = true;
    }
    this.dpr = dpr;
  }

  pass(prog, to, tex, offset) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
    gl.viewport(0, 0, to ? to.w : this.canvas.width, to ? to.h : this.canvas.height);
    gl.useProgram(prog.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(prog.u.uTex, 0);
    if (prog.u.uOffset) gl.uniform1f(prog.u.uOffset, offset);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  draw(now) {
    this.raf = 0;
    const gl = this.gl;
    if (gl.isContextLost()) return;
    this.resize();
    const animate = this.animating();
    if (animate) this.time = (now - this.start) / 1000;
    const g = this.glassStyle || {};
    gl.bindVertexArray(this.vao);
    gl.disable(gl.BLEND);

    // Background at half size, then the blurred copy the glass samples.
    if (this.bgDirty || (this.background.animated && animate && now - this.lastBg > 33)) {
      const t = this.targets.bg;
      const b = this.background;
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, t.w, t.h);
      const p = this.bg;
      gl.useProgram(p.program);
      gl.uniform3fv(p.u.uA, this.colors[0]);
      gl.uniform3fv(p.u.uB, this.colors[1]);
      gl.uniform1f(p.u.uTime, this.time);
      gl.uniform1i(p.u.uStyle, STYLES[b.style] ?? 0);
      gl.uniform1f(p.u.uAspect, t.w / t.h);
      gl.uniform2f(p.u.uMouse, this.mouse[0] < -1000 ? 0.5 : this.mouse[0] / window.innerWidth, this.mouse[1] < -1000 ? 0.5 : this.mouse[1] / window.innerHeight);
      gl.uniform1f(p.u.uBrightness, (b.brightness ?? 100) / 100);
      gl.uniform1f(p.u.uStars, b.stars ? 1 : 0);
      gl.uniform1f(p.u.uCursorLight, b.cursorLight ? 1 : 0);
      gl.uniform1f(p.u.uParallax, b.parallax === false ? 0 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const softness = g.softness ?? 8;
      const levels = Math.min(MAX_LEVELS, Math.max(1, 1 + Math.ceil(softness / 2)));
      const offset = softness <= 0 ? 0 : 0.5 + softness * 0.12;
      let source = t;
      for (let i = 1; i < levels; i++) { this.pass(this.down, this.targets.down[i], source.tex, offset); source = this.targets.down[i]; }
      for (let i = levels - 2; i >= 0; i--) { this.pass(this.up, this.targets.up[i], source.tex, offset); source = this.targets.up[i]; }
      this.blurred = source;
      this.bgDirty = false;
      this.lastBg = now;
    }

    // Screen: the background, then a glass panel under every data-glass element.
    this.pass(this.copy, null, this.targets.bg.tex, 0);
    if (this.glassStyle) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const p = this.glass;
      gl.useProgram(p.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.blurred.tex);
      gl.uniform1i(p.u.uBackdrop, 0);
      gl.uniform2f(p.u.uScreen, this.canvas.width, this.canvas.height);
      gl.uniform1f(p.u.uDpr, this.dpr);
      const tint = hexToRgb(g.tintHex || '#5AC8FA');
      gl.uniform4f(p.u.uTint, tint[0], tint[1], tint[2], (g.tintAmount ?? 0) / 100);
      const useBackdrop = (g.softness ?? 0) > 0 || (g.bend ?? 0) > 0;
      gl.uniform4f(p.u.uP0, (g.bend ?? 0) / 100, g.bendSize ?? 0, (g.flowSpeed ?? 0) / 100, (g.stretch ?? 0) / 50);
      gl.uniform4f(p.u.uP1, (g.edgeWidth ?? 0) / 100, (g.colorSplit ?? 0) / 30, (g.dim ?? 0) / 100, (g.shine ?? 0) / 100);
      gl.uniform4f(p.u.uP2, (g.cursorLight ?? 0) / 100, (g.saturation ?? 100) / 100, (g.brightness ?? 0) / 100, (g.grain ?? 0) / 100);
      gl.uniform4f(p.u.uP3, (g.fillOpacity ?? 0) / 100, (g.border ?? 0) / 100, this.mouse[0] * this.dpr, this.canvas.height - this.mouse[1] * this.dpr);
      gl.uniform4f(p.u.uP4, this.dpr, this.time % (Math.PI * 200), useBackdrop ? 1 : 0, 0);
      const roundness = (g.roundness ?? 100) / 100;
      for (const el of this.panels) {
        if (!el.isConnected || el.offsetParent === null) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        const opacity = el.style.opacity === '' ? 1 : parseFloat(el.style.opacity);
        if (!(opacity > 0)) continue;
        const radius = (parseFloat(el.dataset.radius) || 16) * roundness;
        gl.uniform4f(p.u.uRect, r.left, r.top, r.width, r.height);
        gl.uniform1f(p.u.uRadius, radius);
        gl.uniform1f(p.u.uOpacity, opacity);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    this.frame++;
    if (animate) this.invalidate();
  }
}
