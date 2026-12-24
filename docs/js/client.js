// The client page: the main menu switcher, the cosmetics and knives, and the module list.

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

// ---------- the main menu switcher ----------

const MENUS = [
  ['panorama', 'Minecraft', 'Minecraft’s own spinning world'],
  ['liquid', 'Liquid', 'slow flowing liquid'],
  ['aurora', 'Aurora', 'northern lights'],
  ['waves', 'Waves', 'layered waves'],
  ['nebula', 'Nebula', 'the clouds of a nebula'],
  ['synthwave', 'Synthwave', 'a striped sun over a grid'],
  ['bokeh', 'Bokeh', 'soft drifting lights'],
  ['gradient', 'Gradient', 'a smooth gradient'],
  ['warp', 'Warp', 'streaking stars'],
];
const STEP_MS = 4200;

const stage = document.getElementById('menu-stage');
const picker = document.getElementById('menu-picker');
if (stage && picker) {
  const bar = document.getElementById('menu-bar');
  let current = 0;
  let timer = 0;
  let started = 0;
  let paused = reduceMotion.matches;
  let stoppedByUser = false;

  const buttons = MENUS.map(([id, name], i) => el('button', {
    type: 'button', class: 'choice', 'aria-pressed': String(i === 0),
    onclick: () => { stoppedByUser = true; show(i); stopCycle(); },
  }, name));
  picker.append(...buttons);

  const cache = new Map();
  const load = (i) => {
    const [id] = MENUS[i];
    if (!cache.has(id)) {
      const img = new Image();
      img.src = `img/client/menu-${id}.jpg`;
      cache.set(id, img.decode().catch(() => {}).then(() => img));
    }
    return cache.get(id);
  };

  async function show(i) {
    if (i === current) return;
    current = i;
    const [, , desc] = MENUS[i];
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const img = await load(i);
    if (current !== i) return;
    const next = el('img', { class: 'menu-img', src: img.src, width: '1600', height: '900', alt: `Eclipse’s main menu over ${desc}` });
    stage.insertBefore(next, stage.querySelector('.menu-progress'));
    // Fade the new one in over the old one, then drop the old one.
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('on')));
    const old = [...stage.querySelectorAll('.menu-img')].filter((n) => n !== next);
    setTimeout(() => old.forEach((n) => n.remove()), 900);
    load((i + 1) % MENUS.length);
  }

  function tick(now) {
    if (paused || stoppedByUser) return;
    const t = (now - started) / STEP_MS;
    bar.style.transform = `scaleX(${Math.min(1, t)})`;
    if (t >= 1) {
      started = now;
      show((current + 1) % MENUS.length);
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

// ---------- every module: pick one and watch it ----------

// Id (its clip and icon), name, and what it does. The clips come from -Ponly=SiteModules and tools/site-modules.py.
const MODULES = {
  Cosmetic: [
    ['air_effects', 'Air Effects', 'Fireflies, embers, snow or petals drift around you.'],
    ['block_outline', 'Block Outline', 'Colour, width and a soft fill for the block you look at.'],
    ['break_animation', 'Break Animation', 'Mining progress, round your crosshair.'],
    ['cosmetics', 'Cosmetics', 'Wings, swords, halos, auras and capes. Only you see them.'],
    ['crosshair', 'Crosshair', 'Pick a shape, a size and a colour.'],
    ['death_effects', 'Death Effects', 'Your kills go out with fireworks, lightning, confetti and more.'],
    ['font', 'Font', 'Swaps the pixel font everywhere: Inter, Barlow, Poppins or your own.'],
    ['glass_ui', 'Glass UI', 'Minecraft’s own menus, in glass.'],
    ['glint_color', 'Glint Color', 'Any colour for the enchantment shimmer.'],
    ['hand_chams', 'Hand Chams', 'Galaxy, fire, hologram and more on whatever you hold.'],
    ['hand_tweaks', 'Hand Tweaks', 'Move, resize and turn what you hold.'],
    ['hit_color', 'Hit Color', 'The colour things flash when you hit them.'],
    ['hit_markers', 'Hit Markers', 'A marker round the crosshair when your hit lands.'],
    ['hit_particles', 'Hit Particles', 'A burst of stars, hearts or sparks on every hit.'],
    ['hit_sounds', 'Hit Sounds', 'A sound for every hit and every kill. Yours, if you like.'],
    ['item_physics', 'Item Physics', 'Dropped items tumble and lie flat.'],
    ['jump_circles', 'Jump Circles', 'A ring spreads over the ground when you jump.'],
    ['knives', 'Knives', 'A knife instead of your sword, with its own swings and tricks.'],
    ['low_health', 'Low Health', 'The screen edges pulse red when you’re low.'],
    ['main_menu', 'Main Menu', 'A glass title screen with nine moving backgrounds.'],
    ['nametags', 'Nametags', 'Restyle every nametag, and see your own.'],
    ['particles', 'Particles', 'More hit particles, in your colours.'],
    ['place_break_animation', 'Place/Break', 'Blocks grow in when placed and shrink when broken.'],
    ['projectile_trails', 'Projectile Trails', 'Trails behind arrows, pearls and snowballs.'],
    ['skybox', 'Skybox', 'A moving sky in place of Minecraft’s.'],
    ['trails', 'Trails', 'A glowing ribbon follows you.'],
    ['waving_foliage', 'Waving Foliage', 'Grass, flowers and leaves sway in the wind.'],
    ['wet_ground', 'Wet Ground', 'Puddles that reflect the world.'],
  ],
  Rendering: [
    ['aspect_ratio', 'Aspect Ratio', 'Stretch the game to 4:3, or any shape.'],
    ['bloom', 'Bloom', 'A soft glow round bright things.'],
    ['clear_vision', 'Clear Vision', 'Takes away pumpkins and other things that block your view.'],
    ['color_grading', 'Color Grading', 'Vivid, cinematic, neon, noir and more.'],
    ['fog', 'Fog', 'Clears the fog, even in the rain.'],
    ['fullbright', 'Fullbright', 'Nights and caves, lit up.'],
    ['motion_blur', 'Motion Blur', 'The world streaks when you turn.'],
    ['no_view_bobbing', 'No View Bobbing', 'Keeps the camera steady while you walk.'],
    ['time_changer', 'Time Changer', 'Your own time of day. Only you see it.'],
    ['zoom', 'Zoom', 'Hold C to look closer.'],
  ],
  'Quality of life': [
    ['better_tooltips', 'Better Tooltips', 'See inside shulker boxes, how filling food is and what’s left of a tool.'],
    ['music_player', 'Music Player', 'What’s playing on your PC, with lyrics. Windows only.'],
    ['smooth_chat', 'Smooth Chat', 'New messages slide in.'],
    ['smooth_hotbar', 'Smooth Hotbar', 'The selection glides from slot to slot.'],
  ],
};
// Id, name, and where it is on the picture: left, top and width in percent (printed by tools/SiteHud.java).
const HUD = [
  ['fps', 'FPS', 0.703, 1.25, 8.438],
  ['keystrokes', 'Keystrokes', 0.703, 51.806, 11.094],
  ['armor_status', 'Armor Status', 91.328, 40.3, 7.969],
  ['potion_effects', 'Potion Effects', 86.641, 25.694, 12.656],
  ['now_playing', 'Now Playing', 66.016, 69.583, 33.281],
  ['coordinates', 'Coordinates', 0.703, 25.694, 14.219],
  ['direction', 'Direction', 38.047, 9.028, 23.906],
  ['cps', 'CPS', 0.703, 13.472, 8.906],
  ['ping', 'Ping', 0.703, 7.361, 5.625],
  ['combo', 'Combo', 45.313, 60.972, 9.375],
  ['reach', 'Reach', 46.563, 54.306, 6.875],
  ['speed', 'Speed', 0.703, 19.583, 7.188],
  ['clock', 'Clock', 93.203, 1.25, 6.094],
  ['session_time', 'Session Time', 88.359, 13.472, 10.938],
  ['server', 'Server', 88.672, 19.583, 10.625],
  ['memory', 'Memory', 88.359, 7.361, 10.938],
];

const player = document.getElementById('player');
if (player) {
  const screen = document.getElementById('player-screen');
  const nameLine = document.getElementById('player-name');
  const textLine = document.getElementById('player-text');
  const tabs = document.getElementById('player-tabs');
  const tiles = document.getElementById('player-tiles');
  const icon = (id) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `img/client/icons.svg#${id}`);
    svg.append(use);
    return svg;
  };
  const say = (name, text) => { nameLine.textContent = name; textLine.textContent = text; };

  // Clips play only on screen, and with controls instead for people who asked for less motion.
  let inView = false;
  let video = null;
  // Until someone picks a module, it goes through them by itself.
  let touring = !reduceMotion.matches;
  const play = () => {
    if (!video) return;
    if (reduceMotion.matches) video.controls = true;
    else if (inView && !document.hidden) video.play().catch(() => {});
    else video.pause();
  };

  const clips = new Map();
  const clip = ([id, name]) => {
    if (!clips.has(id)) {
      const v = el('video', { src: `img/client/mod/${id}.mp4`, poster: `img/client/mod/${id}.jpg`, width: '960', height: '540', playsinline: '', preload: 'auto', 'aria-label': `${name} in the game` });
      v.muted = true;
      const ready = new Promise((done) => { v.addEventListener('loadeddata', done, { once: true }); v.addEventListener('error', done, { once: true }); setTimeout(done, 2500); });
      v.addEventListener('timeupdate', () => { if (v === video && v.duration) tiles.style.setProperty('--done', v.currentTime / v.duration); });
      v.addEventListener('ended', () => {
        if (v !== video) return;
        if (touring) next();
        else { v.currentTime = 0; play(); }
      });
      clips.set(id, [v, ready]);
    }
    return clips.get(id);
  };

  // Fades to whatever is picked last, once it can be shown.
  let wanted = null;
  async function show(node, ready) {
    wanted = node;
    await ready;
    if (wanted !== node) return;
    if (video && video !== node) video.pause();
    video = node.tagName === 'VIDEO' ? node : null;
    if (video) video.currentTime = 0;
    if (!node.isConnected) screen.append(node);
    void node.offsetWidth; // so that it fades in from nothing
    for (const n of screen.children) n.classList.toggle('on', n === node);
    play();
    setTimeout(() => { if (wanted === node) for (const n of [...screen.children]) if (n !== node) n.remove(); }, 450);
  }

  let list = [];
  let picked = null;
  function pick(module) {
    picked = module;
    tiles.style.setProperty('--done', 0);
    [...tiles.children].forEach((b, i) => b.setAttribute('aria-pressed', String(list[i] === module)));
    say(module[1], module[2]);
    show(...clip(module));
  }
  const next = () => pick(list[(list.indexOf(picked) + 1) % list.length]);

  // The HUD tab: one picture without a HUD, and each element laid over it where it was.
  const hudOn = new Set(['fps', 'keystrokes', 'armor_status']);
  let hudStage = null;
  function openHud() {
    if (!hudStage) {
      const base = el('img', { src: 'img/client/mod/hud-base.jpg', width: '1280', height: '720', alt: 'Minecraft with the HUD elements you switch on' });
      hudStage = el('div', { class: 'hud-stage' }, base, HUD.map(([id, , x, y, w]) => {
        const img = el('img', { src: `img/client/mod/hud-${id}.png`, alt: '', 'data-hud': id, style: `left:${x}%;top:${y}%;width:${w}%` });
        img.classList.toggle('in', hudOn.has(id));
        return img;
      }));
      hudStage.ready = base.decode().catch(() => {});
    }
    say('HUD elements', 'Switch some on. In the game you can drag them anywhere.');
    show(hudStage, hudStage.ready);
  }

  const TABS = [...Object.keys(MODULES), 'HUD'];
  function open(tab) {
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(TABS[i] === tab)));
    const hud = tab === 'HUD';
    tiles.setAttribute('aria-label', hud ? 'HUD elements' : `${tab} modules`);
    tiles.classList.toggle('switches', hud);
    list = hud ? HUD : MODULES[tab];
    tiles.replaceChildren(...list.map((item) => {
      const [id, name] = item;
      if (hud) {
        return el('button', { type: 'button', class: 'tile', 'aria-pressed': String(hudOn.has(id)), onclick: (e) => {
          const on = !hudOn.has(id);
          if (on) hudOn.add(id); else hudOn.delete(id);
          e.currentTarget.setAttribute('aria-pressed', String(on));
          hudStage.querySelector(`[data-hud="${id}"]`).classList.toggle('in', on);
        } }, icon(`hud-${id}`), el('span', null, name));
      }
      return el('button', { type: 'button', class: 'tile', 'aria-pressed': 'false', onpointerenter: () => clip(item), onfocus: () => clip(item),
        onclick: () => { touring = false; tiles.classList.remove('touring'); pick(item); } }, icon(id), el('span', null, name));
    }));
    tiles.classList.toggle('touring', touring && !hud);
    if (hud) { picked = null; openHud(); } else pick(list[0]);
  }
  tabs.append(...TABS.map((tab) => el('button', { type: 'button', class: 'choice', 'aria-pressed': 'false', onclick: () => open(tab) },
    tab, el('span', { class: 'count' }, String((MODULES[tab] || HUD).length)))));

  // Nothing loads until it's nearly on screen.
  let opened = false;
  new IntersectionObserver(([e], seen) => { if (e.isIntersecting && !opened) { opened = true; open(TABS[0]); seen.disconnect(); } }, { rootMargin: '500px' }).observe(player);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; play(); }, { threshold: 0.4 }).observe(screen);
  document.addEventListener('visibilitychange', play);
}
