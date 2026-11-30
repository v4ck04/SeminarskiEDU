// ENGINE kit "junk" (07_junk): five new places, each at its own origin (no downtown / grocery):
//   STREET  (200,0,0)  bank front: glass facade with the ATM, sidewalk, road, a backdrop block across the road
//   HOUSE   (300,0,0)  his house + 2 neighbours, lawns, mailbox, trash bins
//   LIVING  (400,0,0)  living room: armchair, calendar, window, lamp, rug
//   BANKIN  (500,0,0)  bank hall: teller counter + glass, the round vault door, marble floor, rope posts
//   OFFICE  (600,0,0)  the president's office: desk, paper pile, window, shelves, name plate
// + props: the junk-mail check (front / back / signed / his own / PAID), envelope, pen, phone, calendar page,
// money bag, money stacks, papers (lawsuit / apology / deadline), the PAID stamp. Flat toon materials, canvas textures.
// Geometries are built ONCE at module level; materials lazily once. Never create either inside render.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawPlaque} from '../../look/draw';
import {pop, type V3} from '../../core/clock';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', HAND = '"Patrick Hand", "Comic Sans MS", cursive', SERIF = 'Georgia, "Times New Roman", serif';
export const STREET: V3 = [200, 0, 0], HOUSE: V3 = [300, 0, 0], LIVING: V3 = [400, 0, 0], BANKIN: V3 = [500, 0, 0], OFFICE: V3 = [600, 0, 0];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 24), plane = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 32), sph = new THREE.SphereGeometry(1, 16, 12);
const skyG = new THREE.SphereGeometry(140, 24, 12), ringG = new THREE.TorusGeometry(1, 0.08, 10, 40), spokeG = new THREE.CylinderGeometry(0.03, 0.03, 1, 8), bagG = new THREE.SphereGeometry(1, 18, 12);
const roofG = new THREE.ConeGeometry(1, 1, 4);
const lidG = new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, 0, Math.PI);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const plq = (l: [string, number, string?][], o: Parameters<typeof drawPlaque>[1]) => lookToon({map: drawPlaque(l, o), emissive: '#1a1410'});
const lit = (c: HTMLCanvasElement, e = '#202020') => lookToon({map: tex(c), emissive: e});

// ---------- textures ----------
const pattern = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => { const c = cv(w, h); f(c.getContext('2d')!); return lookToon({map: tex(c, rep)}); };
function checkCanvas(kind: 'front' | 'back' | 'mine' | 'paid', sign = 1, mark = 0) {
  const W = 1024, H = 460, c = cv(W, H), g = c.getContext('2d')!;
  if (kind === 'back') { g.fillStyle = '#eef3ea'; g.fillRect(0, 0, W, H); g.strokeStyle = '#9ab0a0'; g.lineWidth = 3; for (let y = 120; y < 400; y += 70) { g.beginPath(); g.moveTo(80, y); g.lineTo(W - 80, y); g.stroke(); }
    g.fillStyle = '#5a6a60'; g.font = `700 30px ${FONT}`; g.textAlign = 'center'; g.fillText('ENDORSE HERE', W / 2, 70);
    if (sign > 0) { g.save(); g.beginPath(); g.rect(0, 0, 120 + (W - 240) * sign, H); g.clip(); g.fillStyle = '#1a3a9a'; g.font = `64px ${HAND}`; g.textAlign = 'left'; g.fillText('Pat Combs  ~ just kidding!', 120, 175); g.restore(); }
    return c; }
  const mine = kind === 'mine';
  const grd = g.createLinearGradient(0, 0, W, H);
  if (mine) { grd.addColorStop(0, '#e8f0f8'); grd.addColorStop(1, '#d4e2f0'); } else { grd.addColorStop(0, '#ffd86a'); grd.addColorStop(0.35, '#ff9ac0'); grd.addColorStop(0.7, '#9ad8ff'); grd.addColorStop(1, '#b8f0a0'); }
  g.fillStyle = grd; g.fillRect(0, 0, W, H); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  if (!mine) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(W * 0.86, H * 0.2, 30 + i * 22, 0, 7); g.stroke(); } }
  g.fillStyle = INK; g.textAlign = 'left'; g.font = `900 40px ${FONT}`; g.fillText(mine ? 'PAT COMBS' : '★ MEGA SAVINGS CLUB ★', 40, 70);
  g.font = `700 26px ${FONT}`; g.fillText('PAY TO THE ORDER OF', 40, 150); g.font = `48px ${HAND}`; g.fillText(mine ? 'First City Bank' : 'PATRICK COMBS', 380, 152);
  g.fillRect(370, 162, 600, 3);
  g.fillStyle = '#fff'; g.fillRect(620, 200, 360, 90); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(620, 200, 360, 90);
  g.fillStyle = mine ? '#1a3a9a' : '#0f6a2a'; g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.fillText('$95,093.35', 800, 268);
  g.fillStyle = INK; g.textAlign = 'left'; g.font = `700 24px ${FONT}`; g.fillText('NINETY-FIVE THOUSAND NINETY-THREE & 35/100', 40, 250);
  g.font = `48px ${HAND}`; if (mine) { g.fillStyle = '#1a3a9a'; g.fillText('Pat Combs', 620, 380); } else { g.font = `700 22px ${FONT}`; g.fillText('THIS IS NOT A CHECK · SAMPLE ONLY', 40, 410); }
  g.fillStyle = INK; g.fillRect(600, 392, 380, 3);
  // the NON-NEGOTIABLE stamp in the corner (his own check: scribbled by hand, revealed by mark)
  if (!mine) { g.save(); g.translate(170, 330); g.rotate(-0.12); g.strokeStyle = '#c8202a'; g.lineWidth = 7; g.strokeRect(-140, -36, 280, 70); g.fillStyle = '#c8202a'; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('NON-NEGOTIABLE', 0, 12); g.restore(); }
  else if (mark > 0) { g.save(); g.beginPath(); g.rect(0, 280, 60 + 420 * mark, 120); g.clip(); g.translate(180, 340); g.rotate(-0.1); g.fillStyle = '#c8202a'; g.font = `44px ${HAND}`; g.textAlign = 'center'; g.fillText('non-negotiable!', 0, 12); g.restore(); }
  if (kind === 'paid') { g.save(); g.translate(W / 2, H / 2); g.rotate(-0.25); g.globalAlpha = 0.88; g.strokeStyle = '#1f8a3a'; g.lineWidth = 16; g.strokeRect(-230, -90, 460, 180); g.fillStyle = '#1f8a3a'; g.font = `900 140px ${FONT}`; g.textAlign = 'center'; g.fillText('PAID', 0, 50); g.restore(); }
  return c;
}
function phoneCanvas(state: 0 | 1) {
  const c = cv(400, 800), g = c.getContext('2d')!; g.fillStyle = state ? '#0e2a1a' : '#10182a'; g.fillRect(0, 0, 400, 800);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 34px ${FONT}`; g.fillText('FIRST CITY BANK', 200, 90); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(40, 120, 320, 3);
  g.fillStyle = '#9ab0c8'; g.font = `700 30px ${FONT}`; g.fillText('BALANCE', 200, 220);
  g.fillStyle = state ? '#7dff9a' : '#ffffff'; g.font = `900 ${state ? 64 : 80}px ${FONT}`; g.fillText(state ? '$95,105.75' : '$12.40', 200, 310);
  if (state) { g.fillStyle = '#1f8a3a'; g.fillRect(30, 380, 340, 170); g.fillStyle = '#fff'; g.font = `900 40px ${FONT}`; g.fillText('DEPOSIT', 200, 440); g.font = `900 54px ${FONT}`; g.fillText('+$95,093.35', 200, 515);
    g.fillStyle = '#7dff9a'; g.font = `700 26px ${FONT}`; g.fillText('✔ FUNDS AVAILABLE', 200, 610); }
  else { g.fillStyle = '#6a7a90'; g.font = `700 24px ${FONT}`; g.fillText('no new activity', 200, 420); }
  return c;
}
function calCanvas(day: string, sub: string, red = false) {
  const c = cv(512, 640), g = c.getContext('2d')!; g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 512, 640); g.fillStyle = red ? '#c8202a' : '#d0402a'; g.fillRect(0, 0, 512, 150);
  g.fillStyle = '#fff'; g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.fillText(sub, 256, 100); g.fillStyle = INK; g.font = `900 ${day.length > 3 ? 120 : 260}px ${FONT}`; g.fillText(day, 256, day.length > 3 ? 420 : 500);
  for (const x of [120, 392]) { g.fillStyle = '#888'; g.beginPath(); g.arc(x, 30, 16, 0, 7); g.fill(); }
  return c;
}
function paperCanvas(kind: 'lawsuit' | 'apology' | 'deadline' | 'sorry' | 'blunders') {
  const c = cv(640, 860), g = c.getContext('2d')!; g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 640, 860); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 632, 852); g.textAlign = 'center'; g.fillStyle = INK;
  const lines = (y0: number, n: number) => { g.fillStyle = 'rgba(36,23,38,.35)'; for (let i = 0; i < n; i++) g.fillRect(70, y0 + i * 44, 500 - (i % 3) * 60, 10); g.fillStyle = INK; };
  if (kind === 'lawsuit') { g.font = `900 92px ${FONT}`; g.fillStyle = '#b2202a'; g.fillText('LAWSUIT', 320, 150); g.fillStyle = INK; g.font = `700 34px ${SERIF}`; g.fillText('FIRST CITY BANK', 320, 230); g.fillText('v.', 320, 280); g.fillText('PATRICK COMBS', 320, 330);
    lines(400, 6); g.font = `900 54px ${FONT}`; g.fillStyle = '#b2202a'; g.fillText('RETURN $95,093', 320, 720); g.font = `900 46px ${FONT}`; g.fillText('OR JAIL!', 320, 790); }
  if (kind === 'apology') { g.font = `700 36px ${SERIF}`; g.fillText('FIRST CITY BANK', 320, 90); g.fillRect(80, 110, 480, 4); g.font = `italic 700 64px ${SERIF}`; g.fillStyle = '#1f5f9a'; g.fillText('We Apologize.', 320, 230);
    lines(300, 7); g.fillStyle = '#1a3a9a'; g.font = `60px ${HAND}`; g.fillText('Sincerely, the President', 320, 720); }
  if (kind === 'deadline') { g.font = `900 70px ${FONT}`; g.fillText('DEADLINE', 320, 140); g.font = `700 34px ${SERIF}`; g.fillText('to bounce a check:', 320, 200); g.font = `900 80px ${FONT}`; g.fillText('MIDNIGHT', 320, 320); g.font = `700 34px ${SERIF}`; g.fillText('next banking day', 320, 380);
    g.save(); g.translate(320, 600); g.rotate(-0.2); g.strokeStyle = '#c8202a'; g.lineWidth = 14; g.strokeRect(-260, -90, 520, 170); g.fillStyle = '#c8202a'; g.font = `900 92px ${FONT}`; g.fillText('MISSED', 0, 30); g.restore(); }
  if (kind === 'sorry') { g.fillStyle = '#fff4c0'; g.fillRect(8, 8, 624, 844); g.fillStyle = INK; g.font = `900 120px ${FONT}`; g.fillText('JUST', 320, 260); g.fillText('SAY', 320, 400); g.fillStyle = '#c8202a'; g.fillText('SORRY', 320, 560); g.font = `120px ${FONT}`; g.fillText('🙂', 320, 740); }
  if (kind === 'blunders') { g.font = `900 52px ${FONT}`; g.fillText('ERRORS · Q2', 320, 90); lines(140, 12); g.font = `900 40px ${FONT}`; g.fillStyle = '#b2202a'; g.fillText('JUNK MAIL $95,093 ??', 320, 760); }
  return c;
}

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const r = R(11);
  const sky = (() => { const c = cv(16, 256), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5fa8e8'); gr.addColorStop(0.55, '#a8d8f4'); gr.addColorStop(1, '#f4ecd8'); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); return new THREE.MeshBasicMaterial({map: tex(c), side: THREE.BackSide, fog: false, depthWrite: false}); })();
  const asphalt = pattern(256, 256, (g) => { g.fillStyle = '#4a4a54'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.12)'; g.fillRect(r() * 256, r() * 256, 2, 2); } }, [20, 4]);
  const walk = pattern(256, 256, (g) => { g.fillStyle = '#cfc8bc'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(80,70,60,.35)'; g.lineWidth = 3; for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); }, [30, 2]);
  const grass = pattern(256, 256, (g) => { g.fillStyle = '#6fae4a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(40,90,30,.25)' : 'rgba(200,240,140,.2)'; g.fillRect(r() * 256, r() * 256, 2, 5); } }, [12, 6]);
  const siding = (c1: string) => pattern(256, 256, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 4); }, [3, 3]);
  const marble = pattern(256, 256, (g) => { g.fillStyle = '#ece6dc'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c8bcae'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = 'rgba(120,100,90,.25)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(r() * 256, r() * 256); g.lineTo(r() * 256, r() * 256); g.stroke(); } }, [8, 8]);
  const wood = pattern(256, 256, (g) => { g.fillStyle = '#b07a48'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(70,40,20,.22)'; for (let y = 0; y < 256; y += 42) g.fillRect(0, y, 256, 3); for (let i = 0; i < 40; i++) g.fillRect(r() * 256, r() * 256, 40 + r() * 60, 1); }, [6, 6]);
  const wall = (c1: string, c2: string) => pattern(256, 256, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 256, 256); g.fillStyle = c2; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 22, 256); }, [6, 2]);
  const glass = pattern(256, 512, (g) => { const gr = g.createLinearGradient(0, 0, 256, 512); gr.addColorStop(0, '#9cc8e8'); gr.addColorStop(0.5, '#5a8ab8'); gr.addColorStop(1, '#3a5a88'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(90, 0); g.lineTo(10, 160); g.lineTo(-50, 160); g.fill(); });
  const bldg = (c1: string) => pattern(256, 512, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 256, 512); for (let y = 30; y < 500; y += 80) for (let x = 24; x < 240; x += 74) { g.fillStyle = '#2f4a6a'; g.fillRect(x, y, 48, 52); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 4, y + 4, 14, 44); } });
  const atmScr = (() => { const c = cv(256, 200), g = c.getContext('2d')!; g.fillStyle = '#1a4a8a'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#fff'; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.fillText('DEPOSIT', 128, 80); g.font = `700 20px ${FONT}`; g.fillText('INSERT CHECK ▼', 128, 130); return lit(c, '#4a6aa0'); })();
  const winView = (() => { const c = cv(256, 256), g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8cc4ec'); gr.addColorStop(1, '#d8eef8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#7aa8c8'; for (let x = 0; x < 256; x += 40) g.fillRect(x, 140 - (x % 80), 32, 120); g.fillStyle = '#5f9a4a'; g.fillRect(0, 220, 256, 36); return lit(c, '#506070'); })();
  return {
    sky, asphalt, walk, grass, marble, wood, glass, atmScr, winView, sidingA: siding('#e8d8b8'), sidingB: siding('#b8d0e0'), sidingC: siding('#f0c0b0'),
    wallLiving: wall('#f2e2c4', '#ead6b2'), wallBank: wall('#e8e0d0', '#ddd2bc'), wallOffice: wall('#d8e0d0', '#ccd6c2'),
    bldgA: bldg('#c87a5a'), bldgB: bldg('#d8b878'), bldgC: bldg('#8aa0b8'),
    ink: toon(INK), white: toon('#f8f6f0'), cream: toon('#f4ead6'), stone: toon('#d8d2c4'), stoneD: toon('#b0a898'), navy: toon('#1f3a6a'), gold: toon('#d9a84a', {emissive: '#3a2a08'}),
    steel: toon('#a8b0bc'), steelD: toon('#707884'), dark: toon('#2a2e36'), red: toon('#c8322a'), green: toon('#2f8a4a'), roof: toon('#7a4a3a'), roofB: toon('#4a5a6a'),
    door: toon('#6a3a22'), frame: toon('#f8f4ea'), curb: toon('#a8a29a'), line: toon('#f2d24a'), trunk: toon('#6a4428'), leaf: toon('#4f9a3a'), leafD: toon('#3f7a30'),
    sofa: toon('#c8503a'), sofaD: toon('#a03a2a'), rug: toon('#3a6a8a'), lampSh: toon('#f8e0a0', {emissive: '#6a5020'}), shelf: toon('#7a4a2a'), books: [toon('#c8322a'), toon('#2f6f8a'), toon('#e8b040'), toon('#4a8a4a')],
    desk: toon('#5a3420'), deskTop: toon('#3a2214'), leather: toon('#2a1a14'), counter: toon('#3a4a5a'), counterTop: toon('#d8d0c0'), glassP: new THREE.MeshToonMaterial({color: '#cfe8f4', transparent: true, opacity: 0.28, depthWrite: false}),
    rope: toon('#b2202a'), bin: toon('#3a6a4a'), binB: toon('#5a5a66'), mailbox: toon('#2a4a8a'), flag: toon('#d8322a'), bag: toon('#c8b088'), bagD: toon('#8a7050'), cash: toon('#7ab05a'), cashD: toon('#4a8a3a'), band: toon('#f8f0d0'),
    phone: toon('#1a1a22'), envelope: toon('#f0e8d8'), envFlap: toon('#e2d6c0'), pen: toon('#1a3a9a'), vault: toon('#9aa2ae'), vaultD: toon('#6a727e'),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.25, depthWrite: false}),
    bankSign: plq([['FIRST CITY BANK', 1.6, '#f8f0d8'], ['SINCE 1921', 0.6, '#d9a84a']], {w: 1024, h: 288, bg: '#1f3a6a', border: '#d9a84a', rivets: true}),
    atmSign: plq([['ATM', 1, '#ffffff']], {w: 512, h: 192, bg: '#c8322a', border: '#ffffff'}),
    junkCo: plq([['MEGA SAVINGS CLUB', 1, '#241726'], ['★ YOU ARE A WINNER ★', 0.7, '#c8202a']], {w: 1024, h: 320, bg: '#ffd86a', border: '#241726'}),
    plate: plq([['PRESIDENT', 1, '#d9a84a']], {w: 768, h: 192, bg: '#241726', border: '#d9a84a'}),
    tellerSign: plq([['TELLER', 1, '#f8f0d8']], {w: 512, h: 160, bg: '#1f3a6a', border: '#d9a84a'}),
    mbName: plq([['COMBS', 1, '#ffffff']], {w: 512, h: 160, bg: '#2a4a8a', border: '#ffffff'}),
  };
}
const mats = () => (MM ??= makeMats());
const cache = new Map<string, THREE.Material>();
const cached = (k: string, f: () => THREE.Material) => { let m = cache.get(k); if (!m) { m = f(); cache.set(k, m); } return m; };
const M_ = (p: V3, s: V3, m: THREE.Material, g: THREE.BufferGeometry = box, r: V3 = [0, 0, 0], sh = true) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

export const Sky: React.FC<{p: V3}> = ({p}) => <mesh geometry={skyG} material={mats().sky} position={[p[0], 0, p[2]]} renderOrder={-10} />;
const Tree: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => { const M = mats(); return <group position={p} scale={s}>
  {M_([0, 0.8, 0], [0.12, 1.6, 0.12], M.trunk, cyl)}{M_([0, 2.0, 0], [0.9, 0.85, 0.9], M.leaf, sph)}{M_([0.35, 2.4, 0.2], [0.55, 0.5, 0.55], M.leafD, sph)}{M_([-0.4, 1.8, 0.1], [0.5, 0.45, 0.5], M.leafD, sph)}</group>; };

// ---------- STREET: the bank front (facade z 0, faces +z), ATM at x +1.8 ----------
export const ATM_P: V3 = [STREET[0] + 1.8, 0, 0.0];
export const StreetSet: React.FC = () => { const M = mats(), X = STREET[0];
  return <group>
    <Sky p={STREET} />
    {M_([X, -0.05, 2.0], [60, 0.1, 4.0], M.walk)}{M_([X, 0.06, 4.05], [60, 0.12, 0.2], M.curb)}
    <mesh geometry={plane} material={M.asphalt} rotation={[-Math.PI / 2, 0, 0]} position={[X, 0.0, 8.5]} scale={[60, 8.8, 1]} receiveShadow />
    {[-24, -18, -12, -6, 0, 6, 12, 18, 24].map((x) => M_([X + x, 0.006, 8.5], [2.2, 0.01, 0.16], M.line, box, [0, 0, 0], false))}
    {M_([X, -0.05, 14.5], [60, 0.1, 3.0], M.walk)}
    {[[-14, 'bldgA', 7], [-6.5, 'bldgB', 9], [1.5, 'bldgC', 6.5], [9, 'bldgA', 8], [16, 'bldgB', 6]].map(([x, m, h]) => <group key={x as number}>{M_([X + (x as number), (h as number) / 2, 18.5], [7.4, h as number, 4], (M as any)[m as string])}</group>)}
    {/* the bank: stone base, glass facade, columns, sign, doors */}
    {M_([X, 3.2, -2.5], [12, 6.4, 5], M.stone)}
    {M_([X - 2.8, 1.6, 0.03], [4.2, 2.8, 0.05], M.glass)}{M_([X + 3.4, 2.4, 0.03], [2.6, 2.2, 0.05], M.glass)}
    {[-5.4, -0.4, 4.9].map((x) => M_([X + x, 1.9, 0.25], [0.5, 3.8, 0.5], M.white))}
    {M_([X, 4.15, 0.3], [12.2, 0.5, 0.7], M.white)}{M_([X, 4.9, 0.08], [6, 0.9, 0.08], M.bankSign, box, [0, 0, 0], false)}
    {M_([X - 0.4, 0.05, 0.9], [2.4, 0.1, 1.2], M.stoneD)}
    {/* ATM in the wall */}
    <group position={[ATM_P[0], 0, 0.06]}>
      {M_([0, 0.7, 0.05], [0.8, 1.4, 0.16], M.steel)}{M_([0, 1.55, 0.06], [0.8, 0.28, 0.12], M.atmSign, box, [0, 0, 0], false)}
      {M_([0, 1.08, 0.14], [0.52, 0.36, 0.02], M.atmScr, box, [0, 0, 0], false)}{M_([0, 0.8, 0.16], [0.4, 0.05, 0.04], M.dark)}
      {M_([0, 0.68, 0.16], [0.36, 0.14, 0.03], M.steelD)}{M_([0, 0.3, 0.14], [0.6, 0.4, 0.02], M.steelD)}</group>
    {[-9, 9].map((x) => <Tree key={x} p={[X + x, 0, 3.2]} />)}
    {M_([X - 7, 1.6, 3.6], [0.06, 3.2, 0.06], M.dark, cyl)}{M_([X - 7, 3.25, 3.6], [0.2, 0.2, 0.2], M.lampSh, sph)}
  </group>; };

// ---------- HOUSE: three house fronts (his in the middle), lawns, mailbox at the path, bins at the neighbours ----------
export const MAILBOX_P: V3 = [HOUSE[0] + 1.6, 0, 4.2];
export const BINS_P: V3[] = [[HOUSE[0] - 9.2, 0, 4.0], [HOUSE[0] - 7.6, 0, 4.0], [HOUSE[0] + 8.4, 0, 4.0]];
const House: React.FC<{x: number; m: THREE.Material; roof: THREE.Material}> = ({x, m, roof}) => { const M = mats();
  return <group position={[x, 0, 0]}>
    {M_([0, 1.5, -3], [6.4, 3, 6], m)}
    <mesh geometry={roofG} material={roof} position={[0, 4.0, -3]} rotation={[0, Math.PI / 4, 0]} scale={[4.9, 2.0, 4.6]} castShadow />
    {M_([0, 0.95, 0.03], [1.0, 1.9, 0.06], M.door)}{M_([0, 0.95, 0.01], [1.2, 2.05, 0.04], M.frame)}{M_([0.35, 0.95, 0.08], [0.06, 0.06, 0.06], M.gold, sph)}
    {[-1.9, 1.9].map((wx) => <group key={wx}>{M_([wx, 1.5, 0.02], [1.3, 1.1, 0.04], M.frame)}{M_([wx, 1.5, 0.04], [1.1, 0.9, 0.04], M.glass, box, [0, 0, 0], false)}</group>)}
    {M_([0, 0.08, 0.55], [1.6, 0.16, 1.0], M.stoneD)}
  </group>; };
export const HouseSet: React.FC = () => { const M = mats(), X = HOUSE[0];
  return <group>
    <Sky p={HOUSE} />
    <mesh geometry={plane} material={M.grass} rotation={[-Math.PI / 2, 0, 0]} position={[X, 0.0, 2.5]} scale={[60, 6, 1]} receiveShadow />
    {M_([X, 0.01, 2.6], [1.2, 0.02, 5.0], M.walk, box, [0, 0, 0], false)}
    {M_([X, -0.05, 6.4], [60, 0.1, 2.0], M.walk)}
    <mesh geometry={plane} material={M.asphalt} rotation={[-Math.PI / 2, 0, 0]} position={[X, 0.0, 11]} scale={[60, 7, 1]} receiveShadow />
    <House x={X - 8.4} m={M.sidingB} roof={M.roofB} /><House x={X} m={M.sidingA} roof={M.roof} /><House x={X + 8.4} m={M.sidingC} roof={M.roof} />
    {[-12.6, -4.2, 4.2, 12.6].map((x) => <Tree key={x} p={[X + x, 0, 1.0]} s={1.1} />)}
    {/* the mailbox on its post */}
    <group position={MAILBOX_P}>{M_([0, 0.45, 0], [0.07, 0.9, 0.07], M.wood)}{M_([0, 0.98, 0], [0.3, 0.26, 0.5], M.mailbox)}<mesh geometry={lidG} material={M.mailbox} position={[0, 1.11, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[0.15, 0.5, 0.15]} castShadow />
      {M_([0.16, 1.05, 0.1], [0.02, 0.24, 0.06], M.flag)}{M_([0, 0.85, 0.26], [0.28, 0.08, 0.005], M.mbName, box, [0, 0, 0], false)}</group>
  </group>; };
/** a trash bin; open 0..1 tilts the lid back */
export const Bin: React.FC<{p: V3; open?: number}> = ({p, open = 0}) => { const M = mats();
  return <group position={p}>{M_([0, 0.005, 0], [0.4, 0.01, 0.4], M.blob, circ, [-Math.PI / 2, 0, 0], false)}
    <mesh geometry={cyl} material={M.bin} position={[0, 0.42, 0]} scale={[0.3, 0.84, 0.3]} castShadow />
    <group position={[0, 0.86, -0.3]} rotation={[-open * 1.9, 0, 0]}><mesh geometry={cyl} material={M.binB} position={[0, 0.02, 0.3]} scale={[0.32, 0.05, 0.32]} castShadow /></group></group>; };

// ---------- LIVING room (back wall z -3, side walls x +-3.6, ceiling 3.0); his armchair; calendar on the back wall ----------
export const CHAIR_P: V3 = [LIVING[0] + 0.9, 0, -1.2];
export const CAL_P: V3 = [LIVING[0] - 1.6, 1.75, -2.88];
export const LivingSet: React.FC = () => { const M = mats(), X = LIVING[0];
  return <group>
    {M_([X, -0.05, 0], [7.4, 0.1, 6.4], M.wood)}{M_([X, 1.5, -3.05], [7.4, 3, 0.1], M.wallLiving, box, [0, 0, 0], false)}{[-3.65, 3.65].map((x) => <group key={x}>{M_([X + x, 1.5, 0], [0.1, 3, 6.2], M.wallLiving, box, [0, 0, 0], false)}</group>)}
    {M_([X, 0.07, -2.98], [7.3, 0.14, 0.04], M.door)}
    <group position={[X + 1.6, 1.7, -2.98]}>{M_([0, 0, 0], [1.7, 1.3, 0.06], M.frame)}{M_([0, 0, 0.035], [1.5, 1.1, 0.02], M.winView, box, [0, 0, 0], false)}{M_([0, 0, 0.05], [0.05, 1.1, 0.02], M.frame)}</group>
    {M_([X + 0.5, 0.012, -0.6], [2.2, 0.02, 1.6], M.rug, box, [0, 0, 0], false)}
    {/* armchair (seat 0.5) */}
    <group position={CHAIR_P}>{M_([0, 0.25, 0], [0.9, 0.5, 0.8], M.sofa)}{M_([0, 0.8, -0.35], [0.9, 0.7, 0.18], M.sofaD)}{[-0.48, 0.48].map((x) => <group key={x}>{M_([x, 0.45, 0], [0.16, 0.5, 0.8], M.sofaD)}</group>)}</group>
    {/* side table + lamp */}
    <group position={[X + 1.85, 0, -1.4]}>{M_([0, 0.3, 0], [0.5, 0.04, 0.5], M.shelf)}{M_([0, 0.15, 0], [0.06, 0.3, 0.06], M.shelf, cyl)}{M_([0, 0.55, 0], [0.04, 0.5, 0.04], M.dark, cyl)}{M_([0, 0.85, 0], [0.22, 0.24, 0.22], M.lampSh, cyl)}</group>
    {/* shelf with books */}
    <group position={[X - 2.9, 0, -2.6]}>{M_([0, 0.9, 0], [1.0, 1.8, 0.4], M.shelf)}{[0.35, 0.85, 1.35].map((y, i) => <group key={y}>{[0, 1, 2, 3, 4].map((k) => M_([-0.36 + k * 0.17, y + 0.14, 0.12], [0.12, 0.3, 0.26], M.books[(i + k) % 4]))}</group>)}</group>
  </group>; };
/** wall calendar: day text + sub line (red = alarm) */
export const Calendar: React.FC<{p: V3; day: string; sub: string; red?: boolean; flip?: number}> = ({p, day, sub, red, flip = 0}) => {
  const m = cached('cal' + day + sub + red, () => lit(calCanvas(day, sub, red), '#202020'));
  return <group position={p}>{M_([0, 0, -0.01], [0.62, 0.78, 0.02], mats().ink)}{M_([0, 0, 0], [0.58, 0.74, 0.02], m, box, [flip * 1.2, 0, 0], false)}</group>; };

// ---------- BANK hall: counter (top 0.78) along x at z -1.2, teller behind at z -1.8; vault door on the back wall (z -3.4) at x +2.6 ----------
export const VAULT_P: V3 = [BANKIN[0] + 2.6, 1.15, -3.32];
export const BankHall: React.FC<{vault?: number; cash?: number}> = ({vault = 0, cash = 0}) => { const M = mats(), X = BANKIN[0];
  return <group>
    {M_([X, -0.05, 0], [9, 0.1, 8], M.marble)}{M_([X, 1.75, -3.45], [9, 3.5, 0.1], M.wallBank, box, [0, 0, 0], false)}{[-4.5, 4.5].map((x) => <group key={x}>{M_([X + x, 1.75, 0], [0.1, 3.5, 8], M.wallBank, box, [0, 0, 0], false)}</group>)}
    {[-3.4, -1.0, 1.4].map((x) => M_([X + x, 1.75, -3.1], [0.4, 3.5, 0.4], M.white))}
    {M_([X - 1.0, 2.7, -3.38], [3.2, 0.8, 0.05], M.bankSign, box, [0, 0, 0], false)}
    {/* counter + glass + teller sign */}
    {M_([X - 1.6, 0.38, -1.2], [3.6, 0.76, 0.6], M.counter)}{M_([X - 1.6, 0.79, -1.2], [3.7, 0.05, 0.7], M.counterTop)}
    {M_([X - 1.6, 1.25, -1.42], [3.6, 0.9, 0.02], M.glassP, box, [0, 0, 0], false)}{M_([X - 1.6, 1.72, -1.42], [3.7, 0.06, 0.06], M.gold)}{M_([X - 1.6, 1.85, -1.42], [0.9, 0.24, 0.04], M.tellerSign, box, [0, 0, 0], false)}
    {/* the vault: door ring + wheel; open 0..1 swings it to the left; inside: shelves of cash */}
    <group position={VAULT_P}>
      {M_([0, 0, -0.12], [1.15, 1.15, 0.05], M.dark, circ)}
      {vault > 0 && [0.6, 0.15, -0.3].map((y) => <group key={y}>{M_([0, y, -0.1], [1.4, 0.04, 0.3], M.steelD)}{Array.from({length: Math.round(5 * Math.min(1, cash))}, (_, i) => M_([-0.5 + i * 0.25, y + 0.09, -0.08], [0.2, 0.14, 0.14], M.cash))}</group>)}
      <group position={[-1.1, 0, 0]} rotation={[0, vault * 1.6, 0]}><group position={[1.1, 0, 0]}>
        <mesh geometry={cyl} material={M.vault} rotation={[Math.PI / 2, 0, 0]} scale={[1.08, 0.24, 1.08]} castShadow />
        <mesh geometry={ringG} material={M.vaultD} position={[0, 0, 0.13]} scale={0.85} />
        <group position={[0, 0, 0.2]} rotation={[0, 0, vault * 4]}>{[0, 1, 2].map((i) => <mesh key={i} geometry={spokeG} material={M.steelD} rotation={[0, 0, i * Math.PI / 3]} scale={[1, 0.9, 1]} />)}<mesh geometry={ringG} material={M.steelD} scale={0.45} /></group>
      </group></group>
    </group>
    {[-3.2, -2.0].map((x) => <group key={x}>{M_([X + x, 0.45, 1.2], [0.05, 0.9, 0.05], M.gold, cyl)}</group>)}{M_([X - 2.6, 0.82, 1.2], [1.2, 0.04, 0.04], M.rope, cyl, [0, 0, Math.PI / 2])}
  </group>; };

// ---------- OFFICE: desk (top 0.74) at z -1.3, the president behind at z -2.0; window + shelf + name plate ----------
export const DESK_P: V3 = [OFFICE[0], 0, -1.3];
export const OfficeSet: React.FC = () => { const M = mats(), X = OFFICE[0];
  return <group>
    {M_([X, -0.05, 0], [8, 0.1, 7], M.wood)}{M_([X, 1.6, -3.05], [8, 3.2, 0.1], M.wallOffice, box, [0, 0, 0], false)}{[-4, 4].map((x) => <group key={x}>{M_([X + x, 1.6, 0], [0.1, 3.2, 7], M.wallOffice, box, [0, 0, 0], false)}</group>)}
    {M_([X, 0.012, -0.6], [3.4, 0.02, 2.6], M.rug, box, [0, 0, 0], false)}
    <group position={[X + 1.7, 1.75, -2.98]}>{M_([0, 0, 0], [2.0, 1.5, 0.06], M.frame)}{M_([0, 0, 0.035], [1.8, 1.3, 0.02], M.winView, box, [0, 0, 0], false)}</group>
    <group position={[X - 2.4, 0, -2.75]}>{M_([0, 1.1, 0], [1.6, 2.2, 0.4], M.shelf)}{[0.4, 1.0, 1.6].map((y, i) => <group key={y}>{[0, 1, 2, 3, 4, 5, 6].map((k) => M_([-0.6 + k * 0.2, y + 0.15, 0.12], [0.14, 0.32, 0.26], M.books[(i + k) % 4]))}</group>)}</group>
    <group position={DESK_P}>{M_([0, 0.37, 0], [2.0, 0.74, 0.9], M.desk)}{M_([0, 0.755, 0], [2.1, 0.04, 1.0], M.deskTop)}{M_([0.55, 0.85, 0.42], [0.7, 0.18, 0.05], M.plate, box, [-0.3, 0, 0], false)}</group>
    {M_([X, 0.45, -2.1], [0.8, 0.9, 0.6], M.leather)}{M_([X, 1.1, -2.35], [0.8, 0.8, 0.15], M.leather)}
  </group>; };

// ---------- props ----------
export type CheckKind = 'front' | 'back' | 'mine' | 'paid';
/** a check (0.62 x 0.28 m at s 1), double-sided: front kind + back; sign 0..1 signature on the back; mark 0..1 his scribble */
export const Check: React.FC<{p: V3; r?: V3; s?: number; kind?: CheckKind; sign?: number; mark?: number; k?: number}> = ({p, r = [0, 0, 0], s = 1, kind = 'front', sign = 0, mark = 0, k = 1}) => {
  const q = Math.round(sign * 8) / 8, qm = Math.round(mark * 8) / 8, sc = s * pop(k); if (sc <= 0.001) return null;
  const front = cached('ck' + kind + qm, () => lookToon({map: tex(checkCanvas(kind, 1, qm)), emissive: '#202020'})), back = cached('cb' + q, () => lookToon({map: tex(checkCanvas('back', q)), emissive: '#202020'}));
  return <group position={p} rotation={r} scale={sc}>
    <mesh geometry={plane} material={front} scale={[0.62, 0.28, 1]} position={[0, 0, 0.002]} /><mesh geometry={plane} material={back} scale={[0.62, 0.28, 1]} rotation={[0, Math.PI, 0]} position={[0, 0, -0.002]} /></group>; };
/** an envelope (junk mail), open 0..1 */
export const Envelope: React.FC<{p: V3; r?: V3; s?: number; open?: number}> = ({p, r = [0, 0, 0], s = 1, open = 0}) => { const M = mats();
  return <group position={p} rotation={r} scale={s}>{M_([0, 0, 0], [0.5, 0.26, 0.01], M.envelope, box, [0, 0, 0], false)}{M_([0, -0.03, 0.007], [0.42, 0.1, 0.002], M.junkCo, box, [0, 0, 0], false)}
    <group position={[0, 0.13, 0.006]} rotation={[-open * 2.6, 0, 0]}>{M_([0, -0.06, 0], [0.5, 0.12, 0.004], M.envFlap, box, [0, 0, 0], false)}</group></group>; };
export const Pen: React.FC<{p: V3; r?: V3}> = ({p, r = [0, 0, 0.6]}) => { const M = mats(); return <group position={p} rotation={r}>{M_([0, 0, 0], [0.012, 0.16, 0.012], M.pen, cyl)}{M_([0, -0.085, 0], [0.008, 0.02, 0.008], M.gold, cyl)}</group>; };
/** the phone: state 0 = $12.40, 1 = DEPOSIT +$95,093.35 */
export const Phone: React.FC<{p: V3; r?: V3; s?: number; state: 0 | 1}> = ({p, r = [0, 0, 0], s = 1, state}) => { const M = mats();
  const scr = cached('ph' + state, () => lit(phoneCanvas(state), state ? '#103018' : '#101828'));
  return <group position={p} rotation={r} scale={s}>{M_([0, 0, 0], [0.1, 0.2, 0.012], M.phone)}{M_([0, 0, 0.0065], [0.088, 0.18, 0.001], scr, box, [0, 0, 0], false)}</group>; };
/** a money bag, fill 0..1 (flat -> fat), with a $ */
export const MoneyBag: React.FC<{p: V3; fill: number; s?: number}> = ({p, fill, s = 1}) => { const M = mats(), f = 0.35 + 0.65 * Math.max(0, Math.min(1, fill));
  const dol = cached('dollar', () => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#c8b088'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f6a2a'; g.font = `900 200px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 128, 140); return lookToon({map: tex(c)}); });
  return <group position={p} scale={s}>{M_([0, 0.005, 0], [0.4, 0.01, 0.4], M.blob, circ, [-Math.PI / 2, 0, 0], false)}
    <mesh geometry={bagG} material={M.bag} position={[0, 0.32 * f, 0]} scale={[0.36 * f + 0.08, 0.34 * f, 0.3 * f + 0.06]} castShadow />
    <mesh geometry={plane} material={dol} position={[0, 0.34 * f, 0.31 * f + 0.07]} scale={0.26 * f} />
    {M_([0, 0.68 * f + 0.02, 0], [0.12, 0.12, 0.12], M.bagD, sph)}{M_([0, 0.68 * f + 0.1, 0], [0.18, 0.06, 0.18], M.bagD, cyl)}</group>; };
/** money stacks: n bundles in a grid (on a counter / in the vault) */
export const Cash: React.FC<{p: V3; n: number; ry?: number}> = ({p, n, ry = 0}) => { const M = mats(), N = Math.max(0, Math.min(24, Math.round(n)));
  return <group position={p} rotation={[0, ry, 0]}>{Array.from({length: N}, (_, i) => { const c = i % 4, row = Math.floor(i / 4) % 2, lay = Math.floor(i / 8);
    return <group key={i} position={[-0.27 + c * 0.18, 0.025 + lay * 0.05, -0.05 + row * 0.11]}>{M_([0, 0, 0], [0.16, 0.045, 0.09], M.cash)}{M_([0, 0, 0], [0.03, 0.047, 0.092], M.band, box, [0, 0, 0], false)}</group>; })}</group>; };
export type PaperKind = 'lawsuit' | 'apology' | 'deadline' | 'sorry' | 'blunders';
export const Paper: React.FC<{p: V3; kind: PaperKind; r?: V3; s?: number; k?: number}> = ({p, kind, r = [0, 0, 0], s = 1, k = 1}) => { const sc = s * pop(k); if (sc <= 0.001) return null;
  const m = cached('pp' + kind, () => lookToon({map: tex(paperCanvas(kind)), emissive: '#202020', side: THREE.DoubleSide}));
  return <mesh geometry={plane} material={m} position={p} rotation={r} scale={[0.42 * sc, 0.56 * sc, 1]} />; };
/** a pile of papers on the desk (h sheets) */
export const PaperPile: React.FC<{p: V3; n: number}> = ({p, n}) => { const M = mats(), r = R(5);
  return <group position={p}>{Array.from({length: n}, (_, i) => M_([(r() - 0.5) * 0.06, 0.004 + i * 0.012, (r() - 0.5) * 0.06], [0.42, 0.01, 0.56], M.white, box, [0, (r() - 0.5) * 0.4, 0], false))}</group>; };
/** a hand stamp: k 0..1 (0 = up, 1 = slammed down) */
export const Stamp: React.FC<{p: V3; k: number}> = ({p, k}) => { const M = mats(), y = 0.28 * (1 - Math.max(0, Math.min(1, k)));
  return <group position={[p[0], p[1] + y, p[2]]}>{M_([0, 0.03, 0], [0.16, 0.06, 0.1], M.green)}{M_([0, 0.12, 0], [0.04, 0.12, 0.04], M.shelf, cyl)}{M_([0, 0.22, 0], [0.07, 0.07, 0.07], M.red, sph)}</group>; };
