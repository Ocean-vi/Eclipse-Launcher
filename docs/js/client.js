// The client page: the sky switcher, the cosmetics and knives, and the module list.

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const el = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter((k) => k != null));
  return e;
};

// ---------- the sky switcher ----------

const SKIES = [
  ['synthwave', 'Synthwave', 'a striped sun on a purple horizon'],
  ['aurora', 'Aurora', 'green northern lights over a dark sky'],
  ['nebula', 'Nebula', 'purple and pink clouds of a nebula'],
  ['sunset', 'Sunset', 'a warm orange and violet sunset'],
  ['crystal', 'Crystal', 'glowing cyan crystal cells'],
  ['eclipse', 'Eclipse', 'a black sun ringed with blue light'],
  ['ripples', 'Ripples', 'slow pink and blue waves'],
  ['matrix', 'Matrix', 'falling green code'],
  ['liquid', 'Liquid', 'flowing blue and violet colour'],
  ['contours', 'Contours', 'green contour lines like a map'],
  ['clouds', 'Clouds', 'soft pink and blue clouds'],
  ['plasma', 'Plasma', 'red and blue plasma'],
];
const STEP_MS = 4200;

const stage = document.getElementById('sky-stage');
const picker = document.getElementById('sky-picker');
if (stage && picker) {
  const nameEl = document.getElementById('sky-name');
  const bar = document.getElementById('sky-bar');
  let current = 0;
  let timer = 0;
  let started = 0;
  let paused = reduceMotion.matches;
  let stoppedByUser = false;

  const buttons = SKIES.map(([id, name], i) => el('button', {
    type: 'button', class: 'choice', 'aria-pressed': String(i === 0),
    onclick: () => { stoppedByUser = true; show(i); stopCycle(); },
  }, name));
  picker.append(...buttons);

  const cache = new Map();
  const load = (i) => {
    const [id] = SKIES[i];
    if (!cache.has(id)) {
      const img = new Image();
      img.src = `img/client/sky-${id}.jpg`;
      cache.set(id, img.decode().catch(() => {}).then(() => img));
    }
    return cache.get(id);
  };

  async function show(i) {
    if (i === current) return;
    current = i;
    const [id, name, desc] = SKIES[i];
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const img = await load(i);
    if (current !== i) return;
    const next = el('img', { class: 'sky-img', src: img.src, width: '1600', height: '900', alt: `The ${name} sky: ${desc}` });
    stage.insertBefore(next, stage.querySelector('.sky-caption'));
    // Fade the new sky in over the old one, then drop the old one.
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('on')));
    const old = [...stage.querySelectorAll('.sky-img')].filter((n) => n !== next);
    setTimeout(() => old.forEach((n) => n.remove()), 900);
    nameEl.classList.remove('swap');
    void nameEl.offsetWidth;
    nameEl.textContent = name;
    nameEl.classList.add('swap');
    load((i + 1) % SKIES.length);
  }

  function tick(now) {
    if (paused || stoppedByUser) return;
    const t = (now - started) / STEP_MS;
    bar.style.transform = `scaleX(${Math.min(1, t)})`;
    if (t >= 1) {
      started = now;
      show((current + 1) % SKIES.length);
    }
    timer = requestAnimationFrame(tick);
  }
  function startCycle() {
    if (stoppedByUser || reduceMotion.matches) return;
    paused = false;
    started = performance.now();
    cancelAnimationFrame(timer);
    timer = requestAnimationFrame(tick);
  }
  function stopCycle() {
    paused = true;
    cancelAnimationFrame(timer);
    bar.style.transform = 'scaleX(0)';
  }

  // Cycle only while the stage is on screen and nobody is pointing at it.
  new IntersectionObserver(([e]) => (e.isIntersecting ? startCycle() : stopCycle()), { threshold: 0.35 }).observe(stage);
  stage.addEventListener('pointerenter', stopCycle);
  stage.addEventListener('pointerleave', startCycle);
  document.addEventListener('visibilitychange', () => (document.hidden ? stopCycle() : startCycle()));
  load(1);
}

// ---------- cosmetics and knives ----------

// One picture out of a set, swapped by grouped buttons. make(item) gives the new picture; it fades in over the old one
// once it's ready.
function wardrobe(stageId, pickerId, groups, make, onPick) {
  const stage = document.getElementById(stageId);
  const picker = document.getElementById(pickerId);
  if (!stage || !picker) return;
  const buttons = [];
  let current = groups[0][1][0];
  async function show(item, button) {
    if (item === current) return;
    current = item;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    if (onPick) onPick(item);
    const [next, ready] = make(item);
    await ready;
    if (current !== item) return;
    const old = [...stage.children];
    stage.append(next);
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('on')));
    setTimeout(() => old.forEach((n) => n.remove()), 500);
  }
  for (const [title, items] of groups) {
    const row = el('div', { class: 'choices', role: 'group', 'aria-label': title || 'Knife' });
    for (const item of items) {
      const b = el('button', { type: 'button', class: 'choice', 'aria-pressed': String(item === current), onclick: () => show(item, b) }, item[1]);
      buttons.push(b);
      row.append(b);
    }
    picker.append(el('div', { class: 'ward-group' }, title ? el('h3', null, title) : null, row));
  }
}

wardrobe('wear-stage', 'wear-picker', [
  ['Wings', [['wings-dragon', 'Dragon', 'wearing the Dragon wings'], ['wings-falcon', 'Falcon', 'wearing the Falcon wings'], ['wings-steel', 'Steel', 'wearing the Steel wings'],
    ['wings-wraith', 'Wraith', 'wearing the Wraith wings'], ['wings-phoenix', 'Phoenix', 'wearing the Phoenix wings']]],
  ['On your back', [['back-katanas', 'Katanas', 'with two crossed katanas on his back'], ['back-greatsword', 'Greatsword', 'with a greatsword on his back']]],
  ['Aura and halo', [['aura-flames', 'Flames', 'with fire round his feet'], ['aura-storm', 'Storm', 'with lightning round him'], ['aura-runes', 'Runes', 'on a glowing circle of runes'],
    ['halo', 'Double halo', 'with two glowing rings over his head']]],
], ([id, , what]) => {
  const img = el('img', { src: `img/client/wear-${id}.jpg`, width: '1200', height: '900', alt: `Steve from behind, ${what}` });
  return [img, img.decode().catch(() => {})];
});

const knifeStage = document.getElementById('knife-stage');
let knivesInView = false;
// Plays only on screen, and not on its own for people who asked for less motion (they get the controls instead).
const playKnife = () => {
  const video = knifeStage && knifeStage.lastElementChild;
  if (!video) return;
  if (reduceMotion.matches) video.controls = true;
  else if (knivesInView && !document.hidden) video.play().catch(() => {});
  else video.pause();
};
wardrobe('knife-stage', 'knife-picker', [
  ['', [['butterfly', 'Butterfly', 'The handles flip open and shut round the blade.'], ['karambit', 'Karambit', 'A curved claw that spins on its finger ring.'],
    ['eclipse', 'Eclipse', 'Crystal shards break apart, circle a black moon and snap back together.'], ['wyrmfang', 'Wyrmfang', 'A dragon’s head with a lava blade. It beats its wings and breathes fire.'],
    ['volt', 'Volt', 'Two rails open with lightning between them, then relight the blade.']]],
], ([id, name]) => {
  const video = el('video', { src: `img/client/knife-${id}.mp4`, poster: `img/client/knife-${id}.jpg`, width: '960', height: '720', loop: '', playsinline: '', preload: 'auto', 'aria-label': `The ${name} knife’s inspect animation` });
  video.muted = true;
  const ready = new Promise((done) => { video.addEventListener('loadeddata', done, { once: true }); video.addEventListener('error', done, { once: true }); setTimeout(done, 2500); });
  ready.then(() => requestAnimationFrame(playKnife));
  return [video, ready];
}, ([, , text]) => { document.getElementById('knife-text').textContent = text; });
if (knifeStage) {
  new IntersectionObserver(([e]) => { knivesInView = e.isIntersecting; playKnife(); }, { threshold: 0.3 }).observe(knifeStage);
  document.addEventListener('visibilitychange', playKnife);
}

// ---------- every module ----------

const MODULES = {
  Cosmetic: [
    ['Air Effects', 'Fireflies, embers, snow or petals drifting around you.'],
    ['Block Outline', 'Colour, width and a soft fill for the outline of the block you look at.'],
    ['Break Animation', 'Shows mining progress around the crosshair.'],
    ['Cosmetics', 'Wings, swords, a halo, an aura and a cape. Only you see them.'],
    ['Crosshair', 'A custom crosshair with styles, outline, hit flash and theme colours.'],
    ['Death Effects', 'Plays an effect where your kill dies, and when you die.'],
    ['Font', 'Replaces the pixel font everywhere: Inter, Barlow, Poppins or your own.'],
    ['Glass UI', 'Glass style for vanilla menus, tooltips and HUD so everything matches.'],
    ['Glint Color', 'Recolours the enchantment shimmer and changes its speed.'],
    ['Hand Chams', 'Restyles your hands and held items with shader materials and a glow.'],
    ['Hand Tweaks', 'Moves, scales and rotates held items and changes swing speed.'],
    ['Hit Color', 'The colour entities flash when they get hit.'],
    ['Hit Markers', 'A marker around the crosshair when your hit lands.'],
    ['Hit Particles', 'A burst of particles where your hit lands.'],
    ['Hit Sounds', 'A sound when your hit lands and when you get a kill.'],
    ['Item Physics', 'Dropped items tumble as they fall and lie flat.'],
    ['Jump Circles', 'A glowing ring spreads out on the ground when you jump.'],
    ['Knives', 'A knife in your hand instead of your sword, with its own animations.'],
    ['Low Health', 'Red pulsing screen edges when you’re low.'],
    ['Main Menu', 'An animated title screen with a glass sidebar.'],
    ['Nametags', 'See your own nametag, and restyle every nametag.'],
    ['Particles', 'More and recoloured hit particles; hide the ones in the way.'],
    ['Place/Break Animation', 'Placed blocks grow in; broken blocks shrink away.'],
    ['Projectile Trails', 'Trails behind arrows, pearls and other projectiles.'],
    ['Skybox', 'Replaces the sky with an animated shader sky.'],
    ['Trails', 'A glowing ribbon follows you as you move.'],
    ['Waving Foliage', 'Grass, flowers and crops sway; leaves rustle.'],
    ['Wet Ground', 'Rain-soaked ground with puddles that reflect the sky.'],
  ],
  Rendering: [
    ['Aspect Ratio', 'Play at 4:3, or any ratio, stretched to your screen.'],
    ['Bloom', 'A soft glow around torches, lava, the sun and other bright things.'],
    ['Clear Vision', 'Removes overlays that block your view.'],
    ['Color Grading', 'Vivid, cinematic, warm, noir and more.'],
    ['Fog', 'Removes the fog at the edge of your render distance.'],
    ['Fullbright', 'Lights up caves and nights without touching the sky.'],
    ['Motion Blur', 'Streaks when you turn and move, or the classic ghosting.'],
    ['No View Bobbing', 'Keeps the camera steady while walking.'],
    ['Time Changer', 'Your own time of day and weather; only you see it.'],
    ['Zoom', 'Hold C to zoom in.'],
  ],
  'Quality of life': [
    ['Better Tooltips', 'Shulker and ender chest previews, food values and durability.'],
    ['Music Player', 'Now playing from Spotify, browsers and other apps, with synced lyrics. Windows only.'],
    ['Smooth Chat', 'New messages slide in and scrolling eases.'],
    ['Smooth Hotbar', 'The hotbar selection glides between slots.'],
  ],
};
const HUD = ['Armor Status', 'Clock', 'Combo', 'Coordinates', 'CPS', 'Direction', 'FPS', 'Keystrokes', 'Memory', 'Now Playing', 'Ping', 'Potion Effects', 'Reach', 'Server', 'Session Time', 'Speed'];

const cols = document.getElementById('module-cols');
if (cols) {
  const group = (title, items) => el('div', { class: 'module-group' },
    el('h3', null, title, el('span', { class: 'count' }, String(items.length))),
    el('dl', null, items.map(([name, text]) => el('div', { class: 'module' }, el('dt', null, name), el('dd', null, text)))));
  cols.append(
    group('Cosmetic', MODULES.Cosmetic),
    el('div', { class: 'module-stack' },
      group('Rendering', MODULES.Rendering),
      group('Quality of life', MODULES['Quality of life']),
      el('div', { class: 'module-group' },
        el('h3', null, 'HUD elements', el('span', { class: 'count' }, String(HUD.length))),
        el('ul', { class: 'hud-list' }, HUD.map((n) => el('li', null, n))))));
}
