// ENGINE kit "money" (11_money, a 16:9 explainer): the STUDIO where Max presents (0, 0, -300): back wall with a big screen, desk,
// shelves, plants, lamps, a money jar. The screen is ONE canvas texture redrawn every frame from a chart state:
//   income (lifestyle creep lines), happy (hedonic treadmill), compare (you vs highlight reel), debt (borrowed vs interest),
//   leak ($5/day compound curve), bugs (three brain bugs), moves (the five moves list), paths (two paths over ten years), title.
// Geometries + materials + the canvas are built ONCE.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {type V3} from '../../core/clock';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', HAND = '"Patrick Hand", "Comic Sans MS", cursive';
export const STUDIO: V3 = [0, 0, -300];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 14, 10), cone = new THREE.ConeGeometry(1, 1, 10);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };

// ---------- chart screen ----------
export type ChartKind = 'title' | 'income' | 'happy' | 'compare' | 'debt' | 'leak' | 'bugs' | 'moves' | 'paths' | 'blank';
export type ChartState = {kind: ChartKind; k: number; step?: number; text?: string; sub?: string};
const SW = 1600, SH = 900;
const BLUE = '#3d8be0', RED = '#e0503d', GREEN = '#3fb06a', GOLD = '#f2b234', BG = '#16233a', GRID = 'rgba(255,255,255,.08)', TXT = '#f4f0e6';
let SC: {c: HTMLCanvasElement; g: CanvasRenderingContext2D; t: THREE.CanvasTexture; m: THREE.Material} | null = null;
const screen = () => { if (!SC) { const c = cv(SW, SH), g = c.getContext('2d')!, t = tex(c); SC = {c, g, t, m: new THREE.MeshBasicMaterial({map: t, toneMapped: false})}; } return SC; };
const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
function axes(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, xl: string[], yl: string[]) {
  g.strokeStyle = GRID; g.lineWidth = 2; for (let i = 0; i < yl.length; i++) { const y = y1 - (i / (yl.length - 1)) * (y1 - y0); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.fillStyle = 'rgba(244,240,230,.6)'; g.font = `700 26px ${FONT}`; g.textAlign = 'right'; g.fillText(yl[i], x0 - 14, y + 9); }
  g.textAlign = 'center'; xl.forEach((t, i) => g.fillText(t, x0 + (i / (xl.length - 1)) * (x1 - x0), y1 + 44));
}
function line(g: CanvasRenderingContext2D, pts: [number, number][], k: number, col: string, w = 9) {
  const n = Math.max(2, Math.ceil(pts.length * k)); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < Math.min(n, pts.length); i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.stroke();
  const e = pts[Math.min(n, pts.length) - 1]; g.fillStyle = col; g.beginPath(); g.arc(e[0], e[1], w * 1.4, 0, 7); g.fill(); return e;
}
function title(g: CanvasRenderingContext2D, t: string, sub?: string) { g.fillStyle = TXT; g.font = `900 56px ${FONT}`; g.textAlign = 'left'; g.fillText(t, 80, 100); if (sub) { g.fillStyle = GOLD; g.font = `700 30px ${FONT}`; g.fillText(sub, 82, 146); } }
function draw(s: ChartState, t: number) {
  const {g} = screen(); const k = ease(s.k);
  g.fillStyle = BG; g.fillRect(0, 0, SW, SH); g.strokeStyle = '#2a3a58'; g.lineWidth = 16; g.strokeRect(8, 8, SW - 16, SH - 16);
  const X0 = 220, X1 = 1500, Y0 = 210, Y1 = 760, px = (u: number) => X0 + u * (X1 - X0), py = (v: number) => Y1 - v * (Y1 - Y0);
  switch (s.kind) {
    case 'title': case 'blank': {
      if (s.kind === 'blank') break;
      g.textAlign = 'center'; g.fillStyle = GOLD; g.font = `900 44px ${FONT}`; g.fillText(s.sub ?? '', SW / 2, 360); g.fillStyle = TXT; g.font = `900 ${s.text && s.text.length > 16 ? 96 : 120}px ${FONT}`;
      g.globalAlpha = k; g.fillText(s.text ?? '', SW / 2, 500); g.globalAlpha = 1; g.fillStyle = GOLD; g.fillRect(SW / 2 - 200 * k, 560, 400 * k, 10); break;
    }
    case 'income': {
      title(g, 'INCOME vs SPENDING', "SAM, AGE 25 → 35");
      axes(g, X0, Y0, X1, Y1, ['25', '27', '29', '31', '33', '35'], ['$0', '$20K', '$40K', '$60K', '$80K']);
      const inc: [number, number][] = [], sp: [number, number][] = [];
      for (let i = 0; i <= 50; i++) { const u = i / 50, I = 40 + 40 * u, S = I - 2.5 - Math.sin(u * 9) * 0.8; inc.push([px(u), py(I / 80)]); sp.push([px(u), py(S / 80)]); }
      const n = Math.ceil(51 * k);
      if (s.step && s.step >= 2) { g.fillStyle = 'rgba(63,176,106,.45)'; g.beginPath(); inc.slice(0, n).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); sp.slice(0, n).reverse().forEach((p) => g.lineTo(p[0], p[1])); g.fill();
        g.fillStyle = GREEN; g.font = `900 34px ${FONT}`; g.textAlign = 'left'; g.fillText('← SAVINGS (never grows)', px(0.5), py(0.53)); }
      const e1 = line(g, inc, k, BLUE); g.fillStyle = BLUE; g.font = `900 30px ${FONT}`; g.textAlign = 'left'; g.fillText('INCOME', e1[0] - 130, e1[1] - 30);
      if (s.step && s.step >= 1) { const e2 = line(g, sp, k, RED); g.fillStyle = RED; g.fillText('SPENDING', e2[0] - 170, e2[1] + 50); }
      break;
    }
    case 'happy': {
      title(g, 'THE HAPPINESS TREADMILL', 'NEW THING → JOY → NEW NORMAL');
      axes(g, X0, Y0, X1, Y1, ['buy', '', '', '', 'buy', '', '', '', 'buy'], ['', 'normal', '', 'joy!']);
      const pts: [number, number][] = [];
      for (let i = 0; i <= 120; i++) { const u = i / 120, ph = (u * 3) % 1, bump = Math.exp(-ph * 7) * 0.62; pts.push([px(u), py(0.33 + bump)]); }
      line(g, pts, k, GOLD, 8);
      g.setLineDash([16, 14]); g.strokeStyle = 'rgba(244,240,230,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X0, py(0.33)); g.lineTo(X1, py(0.33)); g.stroke(); g.setLineDash([]);
      if (s.step && s.step >= 1) { g.fillStyle = RED; g.font = `900 34px ${FONT}`; g.textAlign = 'right'; g.fillText('the joy fades… the payment stays', X1, py(0.12)); }
      break;
    }
    case 'compare': {
      title(g, 'YOUR LIFE vs THEIR HIGHLIGHT REEL', 'WHAT YOU SEE ONLINE');
      const items: [string, number, string][] = [['YOUR WHOLE YEAR', 0.42, BLUE], ['THEIR BEST TRIP', 0.95, GOLD], ['THEIR NEW CAR', 0.88, GOLD], ['THEIR NEW HOUSE', 0.92, GOLD]];
      items.forEach(([lb, v, col], i) => { const x = X0 + 60 + i * 320, h = (Y1 - Y0) * v * cl(k * 1.6 - i * 0.2); g.fillStyle = col; g.fillRect(x, Y1 - h, 200, h); g.fillStyle = TXT; g.font = `900 24px ${FONT}`; g.textAlign = 'center'; g.fillText(lb, x + 100, Y1 + 44); });
      break;
    }
    case 'debt': {
      title(g, '$5,000 AT 22% — MINIMUM PAYMENTS', 'WHAT YOU BORROWED vs WHAT YOU PAY EXTRA');
      const bw = 300, base = Y1, H = 480, b1 = 0.5, b2 = 0.5 + 0.55 * k;
      g.fillStyle = BLUE; g.fillRect(X0 + 220, base - H * b1, bw, H * b1); g.fillStyle = RED; g.fillRect(X0 + 700, base - H * b1 * Math.min(1, b2 * 1.0), bw, H * b1 * Math.min(1, b2 * 1.0));
      g.fillStyle = TXT; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('BORROWED', X0 + 370, base + 50); g.fillText('INTEREST', X0 + 850, base + 50);
      g.font = `900 52px ${FONT}`; g.fillText('$5,000', X0 + 370, base - H * b1 - 24); g.fillStyle = RED; g.fillText('THOUSANDS', X0 + 850, base - H * b1 * Math.min(1, b2) - 24);
      if (s.step && s.step >= 1) { g.fillStyle = GOLD; g.font = `900 40px ${FONT}`; g.fillText('10+ YEARS to pay off', SW / 2, 820); }
      break;
    }
    case 'leak': {
      title(g, '$5 A DAY, INVESTED AT 7%', '≈ $1,825 A YEAR');
      axes(g, X0, Y0, X1, Y1, ['0', '5', '10', '15', '20', '25', '30 yrs'], ['$0', '$50K', '$100K', '$150K', '$200K']);
      const pts: [number, number][] = []; let v = 0;
      for (let y = 0; y <= 30; y++) { pts.push([px(y / 30), py(v / 200000)]); v = v * 1.07 + 1825; }
      const e = line(g, pts, k, GREEN, 10); const yrs = Math.min(30, Math.round(k * 30)); let val = 0; for (let y = 0; y < yrs; y++) val = val * 1.07 + 1825;
      g.fillStyle = GREEN; g.font = `900 58px ${FONT}`; g.textAlign = 'right'; g.fillText(money(val), Math.min(e[0] + 20, X1), Math.max(e[1] - 30, Y0 + 40));
      break;
    }
    case 'bugs': {
      title(g, 'THREE BRAIN BUGS', 'NONE OF THEM MAKE YOU BAD WITH MONEY');
      const cards: [string, string, string][] = [['1', 'PRESENT BIAS', 'today > tomorrow'], ['2', 'MENTAL ACCOUNTING', '"free money"'], ['3', '"I DESERVE IT"', 'spending = reward']];
      cards.forEach(([n, a, b], i) => { if ((s.step ?? 0) < i) return; const x = 120 + i * 470, y = 260; g.fillStyle = '#22355a'; g.fillRect(x, y, 420, 460); g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(x, y, 420, 460);
        g.fillStyle = GOLD; g.font = `900 120px ${FONT}`; g.textAlign = 'center'; g.fillText(n, x + 210, y + 150); g.fillStyle = TXT; g.font = `900 34px ${FONT}`; g.fillText(a, x + 210, y + 270); g.font = `40px ${HAND}`; g.fillStyle = 'rgba(244,240,230,.8)'; g.fillText(b, x + 210, y + 340); });
      break;
    }
    case 'moves': {
      title(g, 'FIVE MOVES OFF THE TREADMILL', '');
      const mv = ['Pay yourself first', 'Save half of every raise', 'Kill high-interest debt', 'Wait 72 hours', 'Compare to your past self'];
      mv.forEach((m, i) => { if ((s.step ?? 0) < i) return; const y = 220 + i * 120; g.fillStyle = i === (s.step ?? 0) ? GOLD : GREEN; g.beginPath(); g.arc(160, y + 30, 36, 0, 7); g.fill();
        g.fillStyle = BG; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.fillText(String(i + 1), 160, y + 44); g.fillStyle = TXT; g.textAlign = 'left'; g.font = `900 52px ${FONT}`; g.fillText(m, 230, y + 48); });
      break;
    }
    case 'paths': {
      title(g, 'SAME INCOME. TWO PATHS.', 'WHAT SAM OWNS AFTER 10 YEARS');
      axes(g, X0, Y0, X1, Y1, ['0', '2', '4', '6', '8', '10 yrs'], ['$0', '$25K', '$50K', '$75K', '$100K']);
      const a: [number, number][] = [], b: [number, number][] = []; let w = 0;
      for (let y = 0; y <= 40; y++) { const u = y / 40; a.push([px(u), py(0.03 + Math.sin(u * 10) * 0.01)]); b.push([px(u), py(w / 100000)]); w = w * 1.018 + 1400 + 60 * y; }
      line(g, a, k, RED); const e = line(g, b, k, GREEN, 10);
      g.font = `900 34px ${FONT}`; g.textAlign = 'right'; g.fillStyle = RED; g.fillText('PATH 1: bigger lifestyle', X1, py(0.1)); g.fillStyle = GREEN; g.fillText('PATH 2: keep half of every raise', Math.min(X1, e[0] + 40), Math.max(Y0 + 30, e[1] - 30));
      break;
    }
  }
  void t;
}
/** the big studio screen: w x h m, faces +z */
export const ChartScreen: React.FC<{p: V3; w?: number; h?: number; s: ChartState; t: number}> = ({p, w = 4.0, h = 2.25, s, t}) => {
  const S = screen(); draw(s, t); S.t.needsUpdate = true; const M = mats();
  return <group position={p}>{M_([0, 0, -0.05], [w + 0.2, h + 0.2, 0.08], M.frame)}<mesh geometry={plane} material={S.m} scale={[w, h, 1]} />{M_([0, -h / 2 - 0.16, -0.02], [0.4, 0.1, 0.1], M.frame)}</group>; };

// ---------- the studio ----------
let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const pat = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => { const c = cv(w, h); f(c.getContext('2d')!); return lookToon({map: tex(c, rep)}); };
  return {
    wall: pat(256, 256, (g) => { g.fillStyle = '#2a4a6a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f5276'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 30, 256); }, [6, 2]),
    floor: pat(256, 256, (g) => { g.fillStyle = '#8a6a48'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(40,25,15,.3)'; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3); }, [8, 8]),
    frame: toon('#1e1e26'), desk: toon('#c8925a'), deskD: toon('#8a5a32'), rug: toon('#c8432a'), shelf: toon('#5a3a22'), leaf: toon('#3f8a4a'), pot: toon('#e8dcc0'),
    lamp: toon('#f8e0a0', {emissive: '#a07020'}), steel: toon('#9aa2ae'), glass: new THREE.MeshToonMaterial({color: '#cfe8f4', transparent: true, opacity: 0.35, depthWrite: false}), coin: toon('#e9b64a', {emissive: '#3a2a08'}), bill: toon('#7ab05a'),
    books: ['#c8322a', '#2f6f8a', '#e8b040', '#4a8a4a', '#8a5ab0'].map((c) => toon(c)), mug: toon('#f8f4ea'), neon: toon('#f2b234', {emissive: '#c08010'}),
  };
}
const mats = () => (MM ??= makeMats());
const M_ = (p: V3, s: V3, m: THREE.Material, g: THREE.BufferGeometry = box, r: V3 = [0, 0, 0], sh = true) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
export const SCREEN_P: V3 = [STUDIO[0] + 0.9, 1.95, STUDIO[2] - 2.9];
export const MAX_P: V3 = [STUDIO[0] - 2.0, 0, STUDIO[2] - 1.6];
export const StudioSet: React.FC<{chart: ChartState; t: number}> = ({chart, t}) => { const M = mats(), [X, , Z] = STUDIO;
  return <group>
    {M_([X, -0.05, Z], [14, 0.1, 9], M.floor)}{M_([X, 2.2, Z - 3.05], [14, 4.4, 0.1], M.wall, box, [0, 0, 0], false)}{[-7, 7].map((x) => <group key={x}>{M_([X + x, 2.2, Z], [0.1, 4.4, 9], M.wall, box, [0, 0, 0], false)}</group>)}
    {M_([X, 0.012, Z - 1.0], [6.4, 0.02, 3.2], M.rug, box, [0, 0, 0], false)}
    <ChartScreen p={SCREEN_P} s={chart} t={t} />
    {/* desk with a laptop, mug and a money jar */}
    <group position={[X + 0.9, 0, Z - 1.3]}>{M_([0, 0.37, 0], [2.4, 0.74, 0.8], M.deskD)}{M_([0, 0.76, 0], [2.5, 0.05, 0.9], M.desk)}
      <group position={[-0.6, 0.79, 0]}>{M_([0, 0.01, 0.05], [0.5, 0.02, 0.34], M.frame)}{M_([0, 0.17, -0.12], [0.5, 0.32, 0.02], M.frame, box, [-0.2, 0, 0])}</group>
      {M_([0.2, 0.84, 0.1], [0.06, 0.12, 0.06], M.mug, cyl)}
      <group position={[0.8, 0.79, 0]}>{M_([0, 0.16, 0], [0.14, 0.32, 0.14], M.glass, cyl, [0, 0, 0], false)}{M_([0, 0.08, 0], [0.12, 0.16, 0.12], M.coin, cyl)}{M_([0, 0.24, 0], [0.03, 0.08, 0.06], M.bill, box, [0, 0, 0.3])}</group></group>
    {/* shelves with books + plants + lamps + neon $ */}
    {[-1, 1].map((sx) => <group key={sx} position={[X + sx * 5.2, 0, Z - 2.7]}>{M_([0, 1.2, 0], [1.6, 2.4, 0.4], M.shelf)}
      {[0.5, 1.2, 1.9].map((y, i) => <group key={y}>{[0, 1, 2, 3, 4, 5].map((k) => M_([-0.6 + k * 0.24, y + 0.15, 0.12], [0.16, 0.32, 0.26], M.books[(i + k + (sx > 0 ? 2 : 0)) % 5]))}</group>)}</group>)}
    {[-3.6, 3.6].map((x) => <group key={x} position={[X + x, 0, Z - 2.3]}>{M_([0, 0.25, 0], [0.22, 0.5, 0.22], M.pot, cyl)}{[0, 1.2, 2.4, 3.6, 4.8].map((a, i) => <mesh key={i} geometry={cone} material={M.leaf} position={[Math.sin(a) * 0.15, 0.85, Math.cos(a) * 0.15]} rotation={[Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6]} scale={[0.1, 0.8, 0.14]} castShadow />)}</group>)}
    {[-2.6, 4.2].map((x) => <group key={x} position={[X + x, 0, Z - 2.6]}>{M_([0, 0.02, 0], [0.2, 0.04, 0.2], M.frame, cyl)}{M_([0, 0.8, 0], [0.02, 1.6, 0.02], M.frame, cyl)}{M_([0, 1.68, 0], [0.22, 0.2, 0.22], M.lamp, cone)}</group>)}
    <group position={[X - 2.3, 3.2, Z - 2.98]}>{M_([0, 0, 0], [0.5, 0.7, 0.04], M.neon, box, [0, 0, 0], false)}</group>
    {/* a slow spinning coin on the desk corner for life */}
    <mesh geometry={cyl} material={M.coin} position={[X + 2.0, 0.84, Z - 1.1]} rotation={[Math.PI / 2, t * 2, 0]} scale={[0.07, 0.012, 0.07]} castShadow />
  </group>; };
void sph;
