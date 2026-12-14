// Builds the HyperFrames project (index.html + compositions/*.html) from the edit data.
//   node tools/build.mjs          (run from the project folder)
// Inputs:  edit/timing.json, edit/shots.json, edit/anim.json, edit/words_global.json,
//          src/character.svg.html, src/icons.js, assets/*
// Edit the CUES section below to move, retime or restyle any graphic.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'fs';
import * as I from '../src/icons.mjs';

const J = (p) => JSON.parse(readFileSync(p, 'utf8'));
const T = J('edit/timing.json'), SHOTS = J('edit/shots.json'), A = J('edit/anim.json'), WORDS = J('edit/words_global.json');
const CHAR = readFileSync('src/character.svg.html', 'utf8');
const FPSR = 24000 / 1001;
const r3 = (x) => Math.round(x * 1000) / 1000;
const fr = (t) => Math.floor(t * FPSR + 1e-6) / FPSR; // snap to frame start
const BUMP0 = T.bumper_start, BUMP1 = T.bumper_start + T.bumper_dur, END0 = T.end_start, TOTAL = r3(T.end_start + T.end_dur);
mkdirSync('compositions', { recursive: true });

// ---------- word lookup ----------
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function W(text, after = 0) {
  const n = norm(text);
  const w = WORDS.find((x) => x.s >= after - 1e-3 && norm(x.w) === n);
  if (!w) throw new Error(`word not found: ${text} after ${after}`);
  return w;
}

// ---------- camera framings: scale s, face (640,170) placed at (fx,fy) ----------
const FR = {
  W: [0.9, 640, 140], W2: [0.8, 640, 132], WL: [0.9, 470, 140], WR: [0.9, 820, 140], WR2: [0.98, 850, 152],
  C: [1.75, 640, 250], CL: [1.75, 445, 250], CR: [1.75, 835, 250], C2: [2.1, 640, 268],
};
// shot overrides (reference shot index -> time) where the word mapping needs a nudge
const SHOT_T = { 5: BUMP1, 15: W('Neanderthal.', 50).s - 0.25, 48: W('even', 173).s - 0.35 };
let shots = SHOTS.filter((s) => FR[s.frame]).map((s) => ({ ...s, t: s.i in SHOT_T ? SHOT_T[s.i] : s.t }));
// card window
const CARD0 = W('pubic', 160).s - 0.08, CARD1 = W('No!', 171).s - 0.12;
shots.find((s) => s.i === 47).t = CARD1;
shots = shots.filter((s) => s.t != null).sort((a, b) => a.t - b.t);

// ---------- shared CSS ----------
const FONTS = `@font-face{font-family:'League Gothic';src:url('assets/fonts/league-gothic-latin-400-normal.woff2') format('woff2');}
@font-face{font-family:'Lobster';src:url('assets/fonts/lobster-latin-400-normal.woff2') format('woff2');}`;

// =====================================================================
// HOST scene: backdrop + animated presenter + camera
// =====================================================================
function buildHost() {
  const tl = [];
  const P = (s) => tl.push(s);
  // camera
  for (const s of shots) {
    const [sc, fx, fy] = FR[s.frame];
    const tx = fx - sc * 640, ty = fy - sc * 170;
    const bs = 1.12 + (sc - 0.9) * 0.35; // backdrop parallax (always overscanned)
    const cl = (v, m) => Math.max(-m, Math.min(m, v));
    const bx = cl((fx - 640) * 0.25, (bs - 1) * 600), by = cl((fy - 140) * 0.1, (bs - 1) * 280);
    P(`tl.set('#h-cam',{x:${r3(tx)},y:${r3(ty)},scale:${sc}},${r3(fr(s.t))});`);
    P(`tl.set('#h-bg',{x:${r3(bx)},y:${r3(by)},scale:${r3(bs)}},${r3(fr(s.t))});`);
  }
  // visemes
  for (const [t, v] of A.visemes) P(`tl.set('#h-mouth',{attr:{'data-v':'${v}'}},${r3(t)});`);
  // blinks (3 frames)
  for (const t of A.blinks) {
    P(`tl.fromTo('#h-eyes',{scaleY:1},{scaleY:0.08,duration:0.05,svgOrigin:'640 161',ease:'none',immediateRender:false},${r3(t)});`);
    P(`tl.fromTo('#h-eyes',{scaleY:0.08},{scaleY:1,duration:0.07,svgOrigin:'640 161',ease:'none',immediateRender:false},${r3(t + 0.09)});`);
  }
  // head drift
  const hk = A.head;
  for (let k = 0; k + 1 < hk.length; k++) {
    const a = hk[k], b = hk[k + 1];
    P(`tl.fromTo('#h-hdrift',{rotation:${a.rot},x:${a.x},y:${a.y}},{rotation:${b.rot},x:${b.x},y:${b.y},duration:${r3(b.t - a.t)},ease:'sine.inOut',svgOrigin:'640 250',immediateRender:${k === 0}},${a.t});`);
    P(`tl.fromTo('#h-head .h-iris',{x:${a.look}},{x:${b.look},duration:0.18,ease:'power2.out',immediateRender:${k === 0}},${r3(b.t)});`);
  }
  // nods
  for (const t of A.nods) {
    P(`tl.fromTo('#h-head',{rotation:0,y:0},{rotation:2.2,y:3,duration:0.11,ease:'power2.out',svgOrigin:'640 250',immediateRender:false},${r3(t - 0.06)});`);
    P(`tl.fromTo('#h-head',{rotation:2.2,y:3},{rotation:0,y:0,duration:0.26,ease:'power2.inOut',svgOrigin:'640 250',immediateRender:false},${r3(t + 0.05)});`);
  }
  // brows
  for (const t of A.brows) {
    P(`tl.fromTo('#h-brow-l,#h-brow-r',{y:0},{y:-6,duration:0.12,immediateRender:false},${r3(t)});`);
    P(`tl.fromTo('#h-brow-l,#h-brow-r',{y:-6},{y:0,duration:0.3,immediateRender:false},${r3(t + 0.9)});`);
  }
  // breathing / body sway
  for (let t = 0, k = 0; t < END0; t += 2.4, k++) {
    const a = k % 2 ? 2 : -2, b = -a;
    P(`tl.fromTo('#host',{y:${a},x:${a * 0.6}},{y:${b},x:${b * 0.6},duration:2.4,ease:'sine.inOut',immediateRender:${k === 0}},${r3(t)});`);
  }
  // gestures: [ua, fa, hd, faScale] per side
  const POSE = {
    rest: [[12, -78, 0, 1], [12, -78, 0, 1]],
    open: [[30, -108, -25, 1], [30, -108, -25, 1]],
    explainL: [[26, -128, -30, 1], [12, -78, 0, 1]],
    explainR: [[12, -78, 0, 1], [26, -128, -30, 1]],
    chopR: [[12, -78, 0, 1], [18, -100, 10, 1]],
    shrug: [[46, -142, -42, 1], [46, -142, -42, 1]],
    shrugS: [[34, -118, -35, 1], [34, -118, -35, 1]],
    fists: [[40, -150, 0, 1], [40, -150, 0, 1]],
    facepalm: [[-40, -134, 8, 1.42], [-40, -134, 8, 1.42]],
    chin: [[12, -78, 0, 1], [-22, -148, 0, 1.05]],
    chest: [[-10, -118, 10, 1], [12, -78, 0, 1]],
    pointV: [[12, -78, 0, 1], [22, -120, -20, 1]],
    scrub: [[-18, -125, 20, 1], [-18, -125, 20, 1]],
    wave: [[12, -78, 0, 1], [55, -150, -15, 1]],
  };
  let cur = POSE.rest;
  const G = A.gestures.filter((g) => g.t > 0);
  for (const g of G) {
    const nx = POSE[g.pose] || POSE.rest;
    const t0 = g.t < BUMP0 || g.t >= BUMP1 ? g.t : BUMP1;
    for (const [side, k] of [['l', 0], ['r', 1]]) {
      const a = cur[k], b = nx[k];
      const o = `duration:0.32,ease:'power2.inOut',immediateRender:false`;
      P(`tl.fromTo('#h-ua-${side}',{rotation:${a[0]}},{rotation:${b[0]},svgOrigin:'505 300',${o}},${r3(t0)});`);
      P(`tl.fromTo('#h-fa-${side}',{rotation:${a[1]},scaleY:${a[3]}},{rotation:${b[1]},scaleY:${b[3]},svgOrigin:'507 450',${o}},${r3(t0)});`);
      P(`tl.fromTo('#h-hd-${side}',{rotation:${a[2]}},{rotation:${b[2]},svgOrigin:'507 566',${o}},${r3(t0)});`);
    }
    cur = nx;
  }
  const visCss = ['X', 'M', 'B', 'E', 'A', 'O', 'U', 'F'].map((v) => `#h-mouth[data-v="${v}"]>.v${v}{display:inline}`).join('');
  const init = POSE.rest;
  const html = `<template>
<style>
#root{position:absolute;inset:0;overflow:hidden;background:#022a1c}
#h-bg{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:640px 300px}
#h-bg img{width:1280px;height:720px;display:block}
#h-cam{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0}
#h-cam svg{position:absolute;left:0;top:0;overflow:visible}
#h-mouth>g{display:none}
${visCss}
</style>
<div id="root" data-composition-id="host" data-width="1280" data-height="720" data-layout-allow-overflow>
  <div id="h-bg"><img src="assets/img/backdrop.jpg" alt=""></div>
  <div id="h-cam"><svg viewBox="0 0 1280 720" width="1280" height="720">
${CHAR}
  </svg></div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
${(() => { const [sc, fx, fy] = FR[shots[0].frame]; return `gsap.set('#h-cam',{x:${r3(fx - sc * 640)},y:${r3(fy - sc * 170)},scale:${sc}});`; })()}
gsap.set('#h-ua-l,#h-ua-r',{rotation:${init[0][0]},svgOrigin:'505 300'});
gsap.set('#h-fa-l,#h-fa-r',{rotation:${init[0][1]},svgOrigin:'507 450'});
gsap.set('#h-hd-l,#h-hd-r',{rotation:0,svgOrigin:'507 566'});
${tl.join('\n')}
tl.set({}, {}, ${END0});
window.__timelines["host"] = tl;
</script>
</template>`;
  writeFileSync('compositions/host.html', html);
  return tl.length;
}

// =====================================================================
// B-ROLL scene: licensed stock footage and photos, cut to the voiceover (edit/broll.json)
// =====================================================================
const MODE = process.env.MODE || 'broll'; // 'broll' (v2, default) or 'host' (v1 animated presenter)
const BR = J('edit/broll.json').cuts;
function buildBroll() {
  const els = [], tl = [];
  BR.forEach((c, i) => {
    if (!c.a) return;
    const t0 = c.t, d = r3(BR[i + 1].t - c.t), z = c.z || 1, id = `b${i}`;
    const photo = !existsSync(`assets/broll/c${String(i).padStart(2, '0')}_${c.a}.mp4`);
    const src = photo ? `assets/broll/${c.a}.jpg` : `assets/broll/c${String(i).padStart(2, '0')}_${c.a}.mp4`;
    const st = `position:absolute;left:0;top:0;width:1280px;height:720px;object-fit:cover;object-position:${c.p || '50% 50%'};transform-origin:${c.o || '50% 50%'}`;
    els.push(photo
      ? `<img id="${id}" class="clip" src="${src}" data-start="${r3(t0)}" data-duration="${d}" data-track-index="${i % 2}" style="${st}" alt="">`
      : `<video id="${id}" class="clip" src="${src}" data-start="${r3(t0)}" data-duration="${d}" data-track-index="${i % 2}" muted playsinline style="${st}"></video>`);
    const k = 0.1 * Math.min(1, d / 4) + 0.03; // move size scales with cut length
    const M = {
      in: [{ scale: z }, { scale: z * (1 + k) }],
      out: [{ scale: z * (1 + k) }, { scale: z }],
      L: [{ scale: z * 1.12, x: 45 }, { scale: z * 1.12, x: -45 }],
      R: [{ scale: z * 1.12, x: -45 }, { scale: z * 1.12, x: 45 }],
      up: [{ scale: z * 1.12, y: 40 }, { scale: z * 1.12, y: -40 }],
      down: [{ scale: z * 1.12, y: -40 }, { scale: z * 1.12, y: 40 }],
      hold: [{ scale: z }, { scale: z * 1.025 }],
    }[c.m || 'in'];
    const f = JSON.stringify(M[0]), g = JSON.stringify(M[1]).slice(0, -1);
    tl.push(`tl.fromTo('#${id}',${f},${g},"duration":${d},"ease":"none"},${r3(t0)});`);
  });
  const html = `<template>
<style>
#root{position:absolute;inset:0;background:#000;overflow:hidden}
#vig{position:absolute;inset:0;z-index:50;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,rgba(0,0,0,0) 55%,rgba(0,0,0,.42) 100%)}
</style>
<div id="root" data-composition-id="broll" data-width="1280" data-height="720" data-layout-allow-overlap>
${els.join('\n')}
<div id="vig"></div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
${tl.join('\n')}
tl.set({}, {}, ${END0});
window.__timelines["broll"] = tl;
</script>
</template>`;
  writeFileSync('compositions/broll.html', html);
  return els.length;
}

// =====================================================================
// OVERLAYS (graphics over the host)  -- CUES
// =====================================================================
const SFX = []; // {name, t, vol}
function overlays() {
  const els = [], tl = [];
  let n = 0;
  const P = (s) => tl.push(s);
  const add = (start, end, style, inner, z = 10) => {
    const id = `o${++n}`;
    els.push(`<div id="${id}" class="clip ov" data-start="${r3(start)}" data-duration="${r3(end - start)}" data-track-index="${1 + (n % 3)}" style="${style};z-index:${z}"><div class="in" id="${id}i">${inner}</div></div>`);
    return `#${id}i`;
  };
  // entrance/exit library (motion-blur look: stretch + blur, 3-5 frames)
  const ENTER = {
    drop: `{opacity:0,y:-160,scaleY:1.7,filter:'blur(10px)'},{opacity:1,y:0,scaleY:1,filter:'blur(0px)',duration:0.17,ease:'power3.out'}`,
    rise: `{opacity:0,y:160,scaleY:1.6,filter:'blur(10px)'},{opacity:1,y:0,scaleY:1,filter:'blur(0px)',duration:0.17,ease:'power3.out'}`,
    flyL: `{opacity:0,x:-260,scaleX:1.8,filter:'blur(12px)'},{opacity:1,x:0,scaleX:1,filter:'blur(0px)',duration:0.16,ease:'power3.out'}`,
    flyR: `{opacity:0,x:260,scaleX:1.8,filter:'blur(12px)'},{opacity:1,x:0,scaleX:1,filter:'blur(0px)',duration:0.16,ease:'power3.out'}`,
    flyRot: `{opacity:0,x:-220,y:60,rotation:-28,filter:'blur(12px)'},{opacity:1,x:0,y:0,rotation:0,filter:'blur(0px)',duration:0.2,ease:'back.out(1.6)'}`,
    pop: `{opacity:0,scale:0.2,filter:'blur(6px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:0.22,ease:'back.out(2.2)'}`,
    fade: `{opacity:0},{opacity:1,duration:0.2}`,
  };
  const EXIT = {
    blurR: `{x:300,scaleX:1.8,opacity:0,filter:'blur(14px)',duration:0.14,ease:'power2.in'}`,
    blurL: `{x:-300,scaleX:1.8,opacity:0,filter:'blur(14px)',duration:0.14,ease:'power2.in'}`,
    drop: `{y:220,scaleY:1.7,opacity:0,filter:'blur(12px)',duration:0.14,ease:'power2.in'}`,
    up: `{y:-220,scaleY:1.7,opacity:0,filter:'blur(12px)',duration:0.14,ease:'power2.in'}`,
    shrink: `{scale:0,opacity:0,duration:0.18,ease:'back.in(2)'}`,
  };
  const anim = (sel, start, end, enter = 'drop', exit = 'blurR', sfx = 'whoosh_in') => {
    P(`tl.fromTo('${sel}',${ENTER[enter]},${r3(start)});`);
    if (exit) P(`tl.to('${sel}',${EXIT[exit]},${r3(end - 0.16)});`);
    if (sfx) SFX.push({ name: sfx, t: start, vol: 0.5 });
  };
  const word = (txt, color, size, big = false) => {
    const t = txt.toUpperCase();
    const body = big ? `<span style="font-size:1.32em">${t[0]}</span>${t.slice(1)}` : t;
    return `<span class="w" style="color:${color};font-size:${size}px">${body}</span>`;
  };
  // typewriter: stacked states, one visible at a time
  const typer = (start, end, pos, color, size, states, exit = 'blurR') => {
    const sel = add(start, end, pos, states.map((s, k) => `<span class="ty" id="ty${n + 1}_${k}" style="opacity:${k ? 0 : 1};${k ? 'position:absolute;left:0;top:0' : ''}">${word(s.text, color, size, s.big)}</span>`).join(''));
    const base = sel.replace('#', '').replace('i', '');
    states.forEach((s, k) => {
      if (k === 0) return;
      P(`tl.set('#ty${base.slice(1)}_${k - 1}',{opacity:0},${r3(s.t)});tl.set('#ty${base.slice(1)}_${k}',{opacity:1},${r3(s.t)});`);
      SFX.push({ name: 'tick', t: s.t, vol: 0.6 });
    });
    anim(sel, start, end, 'drop', exit, 'thump');
    return sel;
  };
  const svgAt = (svg, w, h) => `<div style="width:${w}px;height:${h}px">${svg.replace(/width="\d+" height="\d+"/, `width="${w}" height="${h}"`)}</div>`;
  const walk = (sel, start, end, dx = 0) => {
    // leg swing + bob, 0.16 s step
    for (let t = start, k = 0; t < end - 0.1; t += 0.16, k++) {
      P(`tl.set('${sel} .leg-a',{rotation:${k % 2 ? 10 : -10},svgOrigin:'30 110'},${r3(t)});tl.set('${sel} .leg-b',{rotation:${k % 2 ? -10 : 10},svgOrigin:'40 110'},${r3(t)});`);
    }
    if (dx) P(`tl.fromTo('${sel}',{x:0},{x:${dx},duration:${r3(end - start - 0.2)},ease:'none',immediateRender:false},${r3(start + 0.2)});`);
  };
  const shotT = (i) => shots.find((s) => s.i === i).t;

  // 1. corner flask (bottom right) while "scientists are gossiping" (v1 only)
  if (MODE === 'host') { const s = W('gossiping', 18).s, e = shotT(6) - 0.02;
    const sel = add(s, e, 'right:34px;bottom:26px', svgAt(I.flask, 46, 92));
    anim(sel, s, e, 'rise', 'drop', 'pop');
    for (let t = s + 0.4; t < e - 0.5; t += 0.9) P(`tl.fromTo('${sel}',{rotation:-6},{rotation:6,duration:0.45,ease:'sine.inOut',yoyo:true,repeat:1,transformOrigin:'50% 100%',immediateRender:false},${r3(t)});`); }
  // 2. HOMOSAPIENS + walking figure (host CL)
  { const s = W('Homo', 30).s + 0.05, e = shotT(8) - 0.02;
    const t1 = add(s, e, 'left:690px;top:54px', word('HOMO SAPIENS', '#fff', 112)); anim(t1, s, e, 'drop', 'up');
    if (MODE === 'host') { const f = add(s + 0.1, e, 'left:960px;top:250px', svgAt(I.sapiens, 70, 170)); anim(f, s + 0.1, e, 'rise', 'drop', null); walk(f, s + 0.1, e); } }
  // 3. globe (Africa) + star + AFRICA + 200,000 YEARS AGO (host CL)
  { const s = shotT(8) + 0.05, e = shotT(10) - 0.02, af = W('Africa', 33).s, two = W('two', 34).s, yrs = W('years', 35.5).s, ago = W('ago.', 35.5).s;
    const g = add(s, e, 'left:860px;top:150px', `<img src="assets/img/globe-africa.svg" style="width:330px;height:330px;display:block">`);
    anim(g, s, e, 'pop', 'blurR', 'pop');
    const st = add(af, e, 'left:1000px;top:278px', svgAt(I.star, 62, 62), 12); anim(st, af, e, 'pop', 'shrink', 'pop');
    const tx = add(af + 0.05, e, 'left:1068px;top:560px', word('Africa', '#f7f21a', 92)); anim(tx, af + 0.05, e, 'flyR', 'blurR', 'whoosh_in');
    const n2 = add(two, e, 'left:905px;top:62px', word('200,000', '#ff5a10', 104), 13); anim(n2, two, e, 'drop', 'up', 'thump');
    const y = add(yrs, e, 'left:850px;top:150px', word('Years', MODE === 'host' ? '#111' : '#fff', 120, true), 14); anim(y, yrs, e, 'flyRot', 'blurL', 'whoosh_in');
    const a2 = add(ago, e, 'left:1085px;top:160px', word('Ago', '#fff', 110), 14); anim(a2, ago, e, 'flyR', 'blurR', 'whoosh_in'); }
  // 4. 140,000 YEARS (typewriter, top-left, host WR)
  { const one = W('one', 39).s, forty = W('forty', 40).s, th = W('thousand', 40.5).s, yrs = W('years', 41).s, e = shotT(13) - 0.02;
    typer(one, e, 'left:70px;top:62px', '#ff5a10', 150, [{ t: one, text: '1' }, { t: forty, text: '140' }, { t: th, text: '140,000' }], 'up');
    const y = add(yrs, e, 'left:40px;top:190px', word('Years', '#fff', 150, true), 14); anim(y, yrs, e, 'flyRot', 'blurL', 'whoosh_in'); }
  // 5. NEANDERTHAL + figure walking up (host CL)
  { const s = W('Neanderthal.', 50).s, e = shotT(16) + 1.8;
    const t1 = add(s, e, 'left:770px;top:330px', word('Neanderthal', '#fff', 120)); anim(t1, s, e, 'flyR', 'blurR');
    if (MODE === 'host') { const f = add(s + 0.15, e, 'left:980px;top:520px', svgAt(I.neander(), 64, 155)); anim(f, s + 0.15, e, 'rise', 'drop', null); walk(f, s + 0.15, e); } }
  // 6. "getting it on?" -> rustling bushes (v1 only)
  if (MODE === 'host') { const s = W('getting', 80).s, e = W('No!', 83).e + 0.6;
    const b = add(s, e, 'left:930px;top:470px', svgAt(I.bush, 300, 250)); anim(b, s, e, 'rise', 'drop', 'slide');
    for (let t = s + 0.3; t < e - 0.3; t += 0.12) P(`tl.set('${b} .lv-a',{rotation:${(Math.sin(t * 37) * 6).toFixed(1)},svgOrigin:'130 200'},${r3(t)});tl.set('${b} .lv-b',{rotation:${(Math.cos(t * 41) * 7).toFixed(1)},svgOrigin:'130 200'},${r3(t)});`);
    SFX.push({ name: 'slide', t: s + 0.6, vol: 0.4 }); }
  // 7. 350,000 YEARS (yellow, top-left, host WR)
  { const th3 = W('three', 74).s, fifty = W('fifty', 74).s, th = W('thousand', 75).s, yrs = W('years', 75.5).s, e = shotT(20) - 0.02;
    typer(th3, e, 'left:70px;top:62px', '#f7f21a', 150, [{ t: th3, text: '3' }, { t: fifty, text: '350' }, { t: th, text: '350,000' }], 'up');
    const y = add(yrs, e, 'left:40px;top:190px', word('Years', '#eafff4', 150, true), 14); anim(y, yrs, e, 'flyRot', 'blurL', 'whoosh_in'); }
  // 8. 1 - 4 PERCENT, then NEANDERTHAL (host WR / WL)
  { const one = W('one', 98).s, four = W('four', 98).s, pc = W('percent', 98).s, e = shotT(25) + 0.6;
    typer(one, e, 'left:180px;top:60px', '#f7f21a', 130, [{ t: one, text: '1' }, { t: four, text: '1 - 4' }], 'up');
    const p = add(pc, e, 'left:40px;top:175px', word('Percent', '#ff5a10', 150, true), 14); anim(p, pc, e, 'flyRot', 'blurL', 'whoosh_in');
    const s2 = shotT(26), e2 = shotT(27) - 0.02;
    const t2 = add(s2, e2, 'left:760px;top:60px', word('Neanderthal', '#eafff4', 118)); anim(t2, s2, e2, 'flyR', 'blurR'); }
  // 9. DENISOVANS (typewriter) + figure (host CR)
  { const w = W('Denisovans,', 110), e = shotT(31) - 0.02;
    typer(w.s, e, 'left:60px;top:140px', '#eafff4', 130, [{ t: w.s, text: 'Denis' }, { t: w.s + 0.32, text: 'Denisovans' }], 'blurL');
    if (MODE === 'host') { const f = add(w.s + 0.1, e, 'left:80px;top:430px', svgAt(I.neander('#c4521a', '#6b3d22'), 70, 170)); anim(f, w.s + 0.1, e, 'rise', 'drop', null); walk(f, w.s + 0.1, e, 120); } }
  // 10. globe (Asia)
  { const s = W('Southeast', 118).s - 0.1, e = shotT(33) - 0.02;
    const g = add(s, e, 'left:900px;top:190px', `<img src="assets/img/globe-asia.svg" style="width:290px;height:290px;display:block">`); anim(g, s, e, 'pop', 'shrink', 'pop'); }
  // 11. gorilla badge -> shrinks to a dot, then LICE (host CL)
  { const s = shotT(37) + 0.1, shr = W('genome', 137).s, e = shr + 0.5;
    const b = add(s, e, 'left:890px;top:120px', `<div class="badge"><div class="ring"></div><div class="pic">${MODE === 'host' ? svgAt(I.gorilla, 220, 220) : '<img src="assets/broll/gorilla_badge.jpg" style="width:220px;height:220px;display:block">'}</div><div class="orb"><div class="dot"></div></div></div>`);
    anim(b, s, e, 'pop', null, 'pop');
    P(`tl.fromTo('${b} .orb',{rotation:0},{rotation:540,duration:${r3(e - s)},ease:'none',immediateRender:false},${r3(s)});`);
    P(`tl.to('${b} .pic',{scale:0.08,duration:0.35,ease:'power3.in'},${r3(shr - 0.2)});tl.to('${b}',{scale:0,opacity:0,duration:0.2,ease:'back.in(2)'},${r3(e - 0.22)});`);
    const l = W('lice.', 140), le = l.e + 1.6;
    const t2 = add(l.s, le, 'left:870px;top:150px', word('Lice', '#ff5a10', 240, true)); anim(t2, l.s, le, 'drop', 'blurR', 'thump'); }
  // 12. AUSTRALOPITHECUS (yellow typewriter, bottom-left, host C)
  { const w = W('Australopithecus...', 190), e = W('dirty', 194).e + 0.5;
    const word_ = 'Australopithecus', k = 7, st = [];
    for (let i = 1; i <= k; i++) st.push({ t: w.s + (w.e - w.s) * ((i - 1) / k), text: word_.slice(0, Math.ceil((word_.length * i) / k)), big: true });
    typer(w.s, e, 'left:30px;top:540px', '#f7f21a', 140, st, 'blurR'); }
  // 13. social lower thirds (host WL; v1 only, the v2 voiceover names no social handles)
  if (MODE === 'host') { const tw = W('Twitter', 211).s, fb = W('Facebook,', 212).s, e = END0;
    const box = (t) => `<div class="lt">${t}</div>`;
    const a = add(tw, e, 'right:34px;top:458px', box('TWITTER.COM/CURIOLAB')); anim(a, tw, e, 'flyR', null, 'swipe');
    const b = add(fb, e, 'right:34px;top:540px', box('FACEBOOK.COM/CURIOLAB')); anim(b, fb, e, 'flyR', null, 'swipe'); }

  const html = `<template>
<style>
${FONTS}
#root{position:absolute;inset:0;pointer-events:none}
.ov{position:absolute}
.ov .in{position:relative;will-change:transform,filter}
.w{font-family:'League Gothic',sans-serif;line-height:0.86;white-space:nowrap;text-shadow:${MODE === 'host' ? '3px 4px 0 rgba(0,0,0,.18)' : '3px 4px 0 rgba(0,0,0,.55),0 0 22px rgba(0,0,0,.6)'};display:inline-block}
.badge{position:relative;width:250px;height:250px}
.badge .ring{position:absolute;inset:0;border-radius:50%;background:#ee6a12}
.badge .pic{position:absolute;left:15px;top:15px;width:220px;height:220px;border-radius:50%;overflow:hidden;background:#dff8ec}
.badge .orb{position:absolute;inset:0}
.badge .dot{position:absolute;left:-10px;top:110px;width:40px;height:40px;border-radius:50%;background:#f7f21a;opacity:.9}
.lt{font-family:'League Gothic',sans-serif;font-size:46px;color:#fff;padding:6px 18px 2px;border:3px solid #e6fff4;border-radius:12px;background:linear-gradient(#1b7f8f,#0b4b5a);box-shadow:0 3px 0 rgba(0,0,0,.25);letter-spacing:.5px}
</style>
<div id="root" data-composition-id="overlays" data-width="1280" data-height="720" data-layout-allow-overflow data-layout-allow-overlap>
${els.join('\n')}
</div>
<script>
const tl = gsap.timeline({ paused: true });
${tl.join('\n')}
tl.set({}, {}, ${END0});
window.__timelines["overlays"] = tl;
</script>
</template>`;
  writeFileSync('compositions/overlays.html', html);
  return els.length;
}

// =====================================================================
// BUMPER (original "Curio Lab" logo sting)
// =====================================================================
function bumper() {
  const D = T.bumper_dur;
  const html = `<template>
<style>
${FONTS}
#root{position:absolute;inset:0;background:#000;overflow:hidden}
#b-ring{position:absolute;left:340px;top:60px;width:600px;height:600px;border-radius:50%;border:30px solid #e8480c;box-sizing:border-box}
#b-disk{position:absolute;left:370px;top:90px;width:540px;height:540px;border-radius:50%;overflow:hidden;
  background:radial-gradient(circle at 45% 40%,#2ab3d8 0%,#11789f 45%,#0a4a6a 80%,#062f47 100%)}
#b-disk:after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 60px 20px rgba(0,20,40,.6)}
.b-spk{position:absolute;width:4px;height:4px;border-radius:50%;background:#bff3ff;opacity:.7}
#b-word{position:absolute;left:0;top:228px;width:540px;text-align:center;font-family:'Lobster',cursive;font-size:94px;color:#3fdc2a;
  -webkit-text-stroke:3px #127a14;text-shadow:0 6px 0 #0d5a10,0 10px 20px rgba(0,0,0,.4)}
#b-lab{position:absolute;left:340px;top:330px;font-family:'Lobster',cursive;font-size:96px;color:#ffffff;-webkit-text-stroke:2px #127a14;transform:rotate(-8deg)}
#b-atom{position:absolute;left:210px;top:120px;width:120px;height:120px}
#b-shine{position:absolute;left:-200px;top:0;width:160px;height:540px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-18deg)}
</style>
<div id="root" data-composition-id="bumper" data-width="1280" data-height="720">
  <div id="b-ring"></div>
  <div id="b-disk">
    ${Array.from({ length: 40 }, (_, k) => `<div class="b-spk" style="left:${(k * 137) % 520 + 10}px;top:${(k * 89) % 520 + 10}px"></div>`).join('')}
    <div id="b-atom">${I.atom}</div>
    <div id="b-word">Underdoodle</div>
    <div id="b-shine"></div>
  </div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
tl.fromTo('#b-ring',{scale:0.15},{scale:1,duration:0.35,ease:'power3.out'},0);
tl.fromTo('#b-disk',{clipPath:'circle(0% at 0% 50%)'},{clipPath:'circle(75% at 50% 50%)',duration:0.3,ease:'power2.out'},0.3);
tl.fromTo('#b-word',{scale:0.3,opacity:0,y:40},{scale:1,opacity:1,y:0,duration:0.3,ease:'back.out(2.5)'},0.42);
tl.fromTo('#b-atom',{x:0,y:0,rotation:0,scale:0.4},{x:300,y:-20,rotation:360,scale:0.8,duration:1.1,ease:'sine.inOut'},0.55);
tl.to('#b-atom',{x:150,y:280,scale:0,rotation:720,duration:0.6,ease:'power2.in'},1.65);
tl.fromTo('#b-word',{scaleX:1},{scaleX:1.08,scaleY:0.92,duration:0.1,yoyo:true,repeat:1,immediateRender:false},2.25);
tl.fromTo('#b-word',{scale:1},{scale:1.12,duration:0.14,yoyo:true,repeat:1,ease:'power2.out',immediateRender:false},2.6);
tl.fromTo('#b-shine',{x:0},{x:900,duration:0.6,ease:'power2.inOut'},2.85);
tl.to('#b-disk',{clipPath:'circle(0% at 50% 50%)',duration:0.25,ease:'power2.in'},${r3(D - 0.6)});
tl.to('#b-ring',{scale:0.2,opacity:0,duration:0.28,ease:'power3.in'},${r3(D - 0.42)});
tl.set({}, {}, ${r3(D)});
window.__timelines["bumper"] = tl;
</script>
</template>`;
  writeFileSync('compositions/bumper.html', html);
}

// =====================================================================
// PUBIC LICE card (full-screen mint paper)
// =====================================================================
function card() {
  const L = (t) => r3(t - CARD0);
  const lice1 = W('lice.', 162.3).s, out1 = W('lice.', 164.5).s - 0.6, pub2 = W('pubic', 165.5).s, simi = W('similar', 167).s, lives = W('lives', 168).s, on = W('on', 170).s, gor = W('gorillas.', 170).s;
  SFX.push({ name: 'thump', t: CARD0, vol: 0.6 }, { name: 'thump', t: lice1, vol: 0.6 }, { name: 'pop', t: pub2 + 0.2, vol: 0.6 }, { name: 'boing', t: simi, vol: 0.5 }, { name: 'thump', t: on, vol: 0.5 }, { name: 'thump', t: gor, vol: 0.6 });
  const fig = (svg, x) => `<div class="c-fig" style="left:${x}px">${svg.replace(/width="\d+" height="\d+"/, 'width="56" height="136"')}</div>`;
  const html = `<template>
<style>
${FONTS}
#root{position:absolute;inset:0;background:url('assets/img/paper.png');overflow:hidden}
.c-w{position:absolute;font-family:'League Gothic',sans-serif;line-height:.86;white-space:nowrap}
#c-pubic{left:250px;top:250px;font-size:190px;color:#111}
#c-lice{left:640px;top:120px;font-size:190px;color:#ff5a10}
#c-badge{position:absolute;left:520px;top:70px;width:240px;height:240px}
#c-badge .ring{position:absolute;inset:0;border-radius:50%;background:#ee6a12}
#c-badge .pic{position:absolute;left:14px;top:14px;width:212px;height:212px;border-radius:50%;overflow:hidden;background:#e6fbf1}
#c-badge .orb{position:absolute;inset:0}
#c-badge .dot{position:absolute;left:-12px;top:100px;width:40px;height:40px;border-radius:50%;background:#f7f21a;opacity:.9}
#c-figs{position:absolute;left:520px;top:400px;width:260px;height:200px}
.c-fig{position:absolute;top:50px}
.c-q{position:absolute;top:0;font-family:'League Gothic',sans-serif;font-size:56px;color:#111}
#c-on{left:300px;top:150px;font-size:150px;color:#ff5a10}
#c-gor{left:420px;top:190px;font-size:190px;color:#0d5d74}
</style>
<div id="root" data-composition-id="card" data-width="1280" data-height="720" data-layout-allow-overlap>
  <div class="c-w" id="c-pubic"><span style="font-size:1.32em">P</span>UBIC</div>
  <div class="c-w" id="c-lice">LICE</div>
  <div id="c-badge"><div class="ring"></div><div class="pic">${MODE === 'host' ? I.gorilla.replace('width="200" height="200"', 'width="212" height="212"') : '<img src="assets/broll/gorilla_badge.jpg" style="width:212px;height:212px;display:block">'}</div><div class="orb"><div class="dot"></div></div></div>
  <div id="c-figs">${fig(I.neander(), 30)}${fig(I.neander(), 100)}${fig(I.sapiens, 170)}
    <div class="c-q" style="left:44px">?</div><div class="c-q" style="left:114px">?</div><div class="c-q" style="left:186px">?</div></div>
  <div class="c-w" id="c-on">ON</div>
  <div class="c-w" id="c-gor">GORILLAS</div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
const B = "{opacity:0,y:-170,scaleY:1.7,filter:'blur(10px)'}";
tl.fromTo('#c-pubic',{opacity:0,x:-300,scaleX:1.8,filter:'blur(12px)'},{opacity:1,x:0,scaleX:1,filter:'blur(0px)',duration:0.15,ease:'power3.out'},0);
tl.fromTo('#c-lice',{opacity:0,y:-170,scaleY:1.7,filter:'blur(10px)'},{opacity:1,y:0,scaleY:1,filter:'blur(0px)',duration:0.16,ease:'power3.out'},${L(lice1)});
tl.to('#c-pubic',{y:260,scaleY:1.8,opacity:0,filter:'blur(12px)',duration:0.15,ease:'power2.in'},${L(out1)});
tl.to('#c-lice',{scale:0.15,x:-40,y:120,opacity:0,duration:0.3,ease:'power3.in'},${L(out1 + 0.25)});
tl.fromTo('#c-badge',{scale:0,opacity:0},{scale:1,opacity:1,duration:0.25,ease:'back.out(2)'},${L(pub2)});
tl.fromTo('#c-badge .orb',{rotation:0},{rotation:720,duration:${r3(lives - pub2 + 0.4)},ease:'none'},${L(pub2)});
tl.fromTo('.c-fig',{y:180,opacity:0},{y:0,opacity:1,duration:0.2,stagger:0.07,ease:'power3.out'},${L(pub2 + 0.1)});
tl.fromTo('.c-q',{scale:0,opacity:0},{scale:1,opacity:1,duration:0.18,stagger:0.08,ease:'back.out(3)'},${L(simi)});
tl.to('#c-badge .pic',{scale:0.06,duration:0.35,ease:'power3.in'},${L(lives - 0.7)});
tl.to('#c-badge',{scale:0,opacity:0,duration:0.2,ease:'back.in(2)'},${L(lives - 0.25)});
tl.fromTo('#c-on',{opacity:0,y:-170,scaleY:1.7,filter:'blur(10px)'},{opacity:1,y:0,scaleY:1,filter:'blur(0px)',duration:0.14,ease:'power3.out'},${L(on)});
tl.fromTo('#c-gor',{opacity:0,x:300,scaleX:1.8,filter:'blur(12px)'},{opacity:1,x:0,scaleX:1,filter:'blur(0px)',duration:0.16,ease:'power3.out'},${L(gor)});
tl.set({}, {}, ${L(CARD1)});
window.__timelines["card"] = tl;
</script>
</template>`;
  writeFileSync('compositions/card.html', html);
}

// =====================================================================
// END CARD
// =====================================================================
function endcard() {
  const D = T.end_dur;
  const thumbHost = MODE !== 'host' ? `<img src="assets/broll/gorilla_badge.jpg" style="position:absolute;left:0;top:-60px;width:340px">` : `<svg viewBox="300 40 680 382" width="340" height="191" style="position:absolute;inset:0">${CHAR.replace(/id="/g, 'data-x="')}</svg>`;
  const html = `<template>
<style>
${FONTS}
#root{position:absolute;inset:0;background:url('assets/img/paper.png');overflow:hidden}
#e-sub{position:absolute;left:430px;top:40px;width:420px;height:64px;border-radius:14px;background:linear-gradient(#4fe04a,#21a832);border:3px solid #138a22;
  font-family:'League Gothic',sans-serif;font-size:44px;color:#fff;text-align:center;line-height:62px;text-shadow:0 2px 0 rgba(0,0,0,.25)}
.e-lab{position:absolute;font-family:'League Gothic',sans-serif;font-size:34px;color:#e8480c}
.e-th{position:absolute;top:220px;width:360px;height:211px;border:10px solid #2fbf3c;border-radius:6px;overflow:hidden;box-shadow:0 6px 0 rgba(0,0,0,.18)}
#e-th1{left:110px;background:url('assets/img/backdrop.jpg') center/cover}
#e-th2{left:810px;background:#0c6e8a}
.e-cap{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.55);color:#fff;font-family:'League Gothic',sans-serif;font-size:30px;text-align:center;padding:2px 0}
#e-curl{position:absolute;right:0;bottom:0;width:260px;height:200px}
[data-x="h-mouth"]>g{display:none}[data-x="h-mouth"]>.vX{display:inline}
#e-logo{position:absolute;right:30px;bottom:24px;width:78px;height:78px;border-radius:50%;background:radial-gradient(#2ab3d8,#0a4a6a);border:6px solid #e8480c;
  font-family:'Lobster',cursive;font-size:30px;color:#3fdc2a;text-align:center;line-height:66px}
</style>
<div id="root" data-composition-id="endcard" data-width="1280" data-height="720" data-layout-allow-overlap>
  <div id="e-sub">SUBSCRIBE TO UNDERDOODLE</div>
  <div class="e-lab" style="left:110px;top:170px">MORE UNDERDOODLE!</div>
  <div class="e-lab" style="left:1045px;top:170px">AND MORE!</div>
  <div class="e-th" id="e-th1">${thumbHost}<div class="e-cap">THE SEX LIVES OF EARLY HUMANS</div></div>
  <div class="e-th" id="e-th2"><img src="assets/img/globe-africa.svg" style="position:absolute;left:100px;top:10px;width:160px"><div class="e-cap">WHERE DID WE COME FROM?</div></div>
  <svg id="e-curl" viewBox="0 0 260 200"><path d="M260,0 L260,200 L60,200 Z" fill="#2fbf3c"/><path d="M260,0 L60,200 Q150,170 200,120 Q240,70 260,0Z" fill="#7be57a"/></svg>
  <div id="e-logo">U</div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
tl.fromTo('#e-curl',{x:260,y:200},{x:0,y:0,duration:0.35,ease:'power3.out'},0);
tl.fromTo('#e-logo',{scale:0},{scale:1,duration:0.3,ease:'back.out(2)'},0.25);
tl.fromTo('#e-sub',{y:-140},{y:0,duration:0.3,ease:'back.out(1.6)'},0.15);
tl.fromTo('.e-th',{scale:0,opacity:0},{scale:1,opacity:1,duration:0.3,stagger:0.12,ease:'back.out(1.8)'},0.3);
tl.fromTo('.e-lab',{opacity:0,y:20},{opacity:1,y:0,duration:0.2,stagger:0.1},0.6);
for (let t = 1.2; t < ${D - 1}; t += 1.0) tl.fromTo('#e-sub',{scale:1},{scale:1.06,duration:0.25,yoyo:true,repeat:1,ease:'sine.inOut',immediateRender:false},t);
tl.set({}, {}, ${D});
window.__timelines["endcard"] = tl;
</script>
</template>`;
  writeFileSync('compositions/endcard.html', html);
}

// =====================================================================
// ROOT
// =====================================================================
const nHost = MODE === 'host' ? buildHost() : buildBroll();
const nOv = overlays();
bumper(); card(); endcard();
SFX.push({ name: 'whoosh_in', t: CARD0 - 0.05, vol: 0.5 }, { name: 'whoosh_out', t: CARD1 - 0.1, vol: 0.5 });
for (const f of ['hook', 'body']) copyFileSync(`voiceover/${f}.mp3`, `assets/audio/vo-${f}.mp3`);
const wavDur = (n) => { const b = readFileSync(`assets/audio/${n}.wav`); return r3((b.length - 44) / (44100 * 4)); };
const sfxTags = SFX.sort((a, b) => a.t - b.t).map((s, k) =>
  `<audio id="sfx${k + 1}" class="clip" src="assets/audio/${s.name}.wav" data-start="${r3(s.t)}" data-duration="${wavDur(s.name)}" data-track-index="${12 + (k % 2)}" data-volume="${s.vol}"></audio>`).join('\n      ');
const durHook = J('voiceover/hook.alignment.json').character_end_times_seconds.at(-1);
const durBody = J('voiceover/body.alignment.json').character_end_times_seconds.at(-1);
const index = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1280, height=720" />
    <title>The Sex Lives of Early Humans (Underdoodle)</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1280px; height: 720px; overflow: hidden; background: #000; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1280" data-height="720" data-fps="24000/1001">
      <div id="${MODE === 'host' ? 'host' : 'broll'}" data-composition-id="${MODE === 'host' ? 'host' : 'broll'}" data-composition-src="compositions/${MODE === 'host' ? 'host' : 'broll'}.html" data-start="0" data-duration="${r3(END0)}" data-track-index="0" data-track-kind="graphics" data-width="1280" data-height="720" style="z-index:1"></div>
      <div id="overlays" data-composition-id="overlays" data-composition-src="compositions/overlays.html" data-start="0" data-duration="${r3(END0)}" data-track-index="1" data-track-kind="graphics" data-width="1280" data-height="720" style="z-index:5"></div>
      <div id="bumper" data-composition-id="bumper" data-composition-src="compositions/bumper.html" data-start="${r3(fr(BUMP0))}" data-duration="${r3(T.bumper_dur)}" data-track-index="2" data-track-kind="graphics" data-width="1280" data-height="720" style="z-index:20"></div>
      <div id="card" data-composition-id="card" data-composition-src="compositions/card.html" data-start="${r3(fr(CARD0))}" data-duration="${r3(CARD1 - CARD0)}" data-track-index="2" data-track-kind="graphics" data-width="1280" data-height="720" style="z-index:20"></div>
      <div id="endcard" data-composition-id="endcard" data-composition-src="compositions/endcard.html" data-start="${r3(fr(END0))}" data-duration="${r3(T.end_dur)}" data-track-index="2" data-track-kind="graphics" data-width="1280" data-height="720" style="z-index:20"></div>
      <audio id="vo-hook" class="clip" src="assets/audio/vo-hook.mp3" data-start="${T.hook_start}" data-duration="${r3(durHook)}" data-track-index="10" data-volume="1"></audio>
      <audio id="vo-body" class="clip" src="assets/audio/vo-body.mp3" data-start="${T.body_start}" data-duration="${r3(durBody)}" data-track-index="10" data-volume="1"></audio>
      <audio id="mus-bumper" class="clip" src="assets/audio/bumper_sting.wav" data-start="${r3(BUMP0)}" data-duration="${wavDur('bumper_sting')}" data-track-index="11" data-volume="0.55"></audio>
      <audio id="mus-end" class="clip" src="assets/audio/endcard_music.wav" data-start="${r3(END0)}" data-duration="${wavDur('endcard_music')}" data-track-index="11" data-volume="0.5"></audio>
      ${sfxTags}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
writeFileSync('index.html', index);
writeFileSync('edit/cues_resolved.json', JSON.stringify({ shots, card: [CARD0, CARD1], sfx: SFX }, null, 1));
console.log(`built: host tweens ${nHost}, overlays ${nOv}, sfx ${SFX.length}, duration ${TOTAL}s, shots ${shots.length}`);
